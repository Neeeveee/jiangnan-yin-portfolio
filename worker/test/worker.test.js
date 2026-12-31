import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import worker, { DailyCounter } from "../src/index.js";
import { fakeClaude } from "./fake-claude.js";

const SITE = "https://www.nevenayin.com";
let fake;
before(async () => { fake = await fakeClaude(); });
after(() => { fake.server.closeAllConnections(); fake.server.close(); });

function makeEnv(extra = {}) {
  const store = new Map();
  const counter = new DailyCounter({ storage: { get: async (key) => store.get(key), put: async (entries) => { for (const [key, value] of Object.entries(entries)) store.set(key, value); } } });
  return {
    MODEL: "claude-haiku-5-5", ALLOWED_ORIGINS: `${SITE},https://nevenayin.com`, DAILY_LIMIT: "3", PER_MINUTE: "100",
    ANTHROPIC_API_KEY: "test", ANTHROPIC_BASE_URL: fake.url,
    DAILY: { idFromName: (name) => name, get: () => ({ fetch: (url) => counter.fetch(new Request(url)) }) },
    ...extra,
  };
}
const post = (body, env = makeEnv(), origin = SITE, address = "192.0.2.1") => worker.fetch(new Request("https://worker/", {
  method: "POST", headers: { Origin: origin, "Content-Type": "application/json", "CF-Connecting-IP": address }, body: typeof body === "string" ? body : JSON.stringify(body),
}), env);

test("answers with text and at most two known links", async () => {
  const response = await post({ question: "What is Bee Cue?", page: "beecue", history: [{ question: "Hi", answer: "Hello" }] });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), SITE);
  const data = await response.json();
  assert.match(data.answer, /Test answer/);
  assert.deepEqual(data.links, ["beecue", "email"]);

  const { body } = fake.seen.at(-1);
  assert.equal(body.model, "claude-haiku-5-5");
  assert.equal(body.output_config.effort, "low");
  assert.deepEqual(body.system[0].cache_control, { type: "ephemeral" });
  assert.deepEqual(body.messages.map((message) => message.role), ["user", "assistant", "user"]);
  assert.match(body.messages.at(-1).content, /on the Bee Cue page/);
  assert.equal("temperature" in body, false);
});

test("refuses other websites before spending anything", async () => {
  const calls = fake.seen.length;
  assert.equal((await post({ question: "hi" }, makeEnv(), "https://evil.example")).status, 403);
  assert.equal((await worker.fetch(new Request("https://worker/", { method: "POST", body: "{}" }), makeEnv())).status, 403);
  assert.equal(fake.seen.length, calls);
});

test("rejects empty, long and broken questions", async () => {
  const calls = fake.seen.length;
  for (const body of [{}, { question: "  " }, { question: "a".repeat(201) }, { question: 5 }, "not json", "null", { question: "ok", history: [{ answer: "x".repeat(20000) }] }]) {
    assert.equal((await post(body)).status, 400);
  }
  assert.equal(fake.seen.length, calls);
});

test("ignores strange history and page values", async () => {
  const response = await post({ question: "ok?", page: "constructor", history: [null, 3, { question: "a" }, { question: "b", answer: {} }] });
  assert.equal(response.status, 200);
  assert.deepEqual(fake.seen.at(-1).body.messages, [{ role: "user", content: "ok?" }]);
});

test("stops one busy visitor and the whole site at their limits", async (t) => {
  const busy = makeEnv({ PER_MINUTE: "2", DAILY_LIMIT: "100" });
  const hi = (address) => post({ question: "hi" }, busy, SITE, address);
  assert.deepEqual([(await hi("192.0.2.1")).status, (await hi("192.0.2.1")).status], [200, 200]);
  const stopped = await hi("192.0.2.1");
  assert.deepEqual([stopped.status, await stopped.json()], [429, { error: "slow_down" }]);
  assert.equal((await hi("192.0.2.2")).status, 200, "another visitor is not affected");
  t.mock.timers.enable({ apis: ["Date"], now: Date.now() + 61_000 });
  assert.equal((await hi("192.0.2.1")).status, 200, "free again after a minute");
  t.mock.timers.reset();
  assert.equal((await post({ question: "hi" }, makeEnv({ PER_MINUTE: undefined }))).status, 429, "a missing limit must not mean no limit");

  const env = makeEnv();
  const statuses = [];
  for (let i = 0; i < 4; i++) statuses.push((await post({ question: "hi" }, env)).status);
  assert.deepEqual(statuses, [200, 200, 200, 429]);
  assert.equal((await post({ question: "hi" }, makeEnv({ DAILY_LIMIT: undefined }))).status, 429, "a missing limit must not mean no limit");
});

test("failures, refusals and cut-off answers become a plain error", async (t) => {
  const logged = t.mock.method(console, "error", () => {});
  for (const word of ["FAIL", "REFUSE", "CUT"]) {
    const response = await post({ question: `secret ${word}` });
    assert.equal(response.status, 502, word);
    assert.deepEqual(await response.json(), { error: "unavailable" });
  }
  for (const call of logged.mock.calls) assert.doesNotMatch(call.arguments.join(" "), /secret/);
});

test("answers the browser's permission check", async () => {
  const response = await worker.fetch(new Request("https://worker/", { method: "OPTIONS", headers: { Origin: SITE } }), makeEnv());
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("Access-Control-Allow-Headers"), "Content-Type");
});
