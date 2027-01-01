import assert from "node:assert/strict";
import { test } from "node:test";
import worker from "../src/index.js";
import { SECTION_LINKS } from "../src/projects.generated.js";
import { questionFocus } from "../src/knowledge.js";
import guide from "../../ask.js";
import { readFileSync } from "node:fs";

test("portfolio questions distinguish general testing from directly requested performance and limitations", () => {
  for (const question of ["那它测试过吗？", "Has the project been tested?", "Did real users test it?"]) {
    assert.match(questionFocus(question), /General overview of testing/);
  }
  for (const question of ["那误差降低了多少？这个结果可靠了吗？", "哪些还没做？", "What are its limitations?"]) {
    assert.match(questionFocus(question), /Specific evidence or evaluation/);
  }
  for (const question of ["Does Coralline have measured odor-removal performance?", "有没有实际测量数据？"]) {
    assert.match(questionFocus(question), /Brief measurement or validation status/);
  }
  assert.match(questionFocus("Why should a recruiter consider Nevena?"), /Portfolio introduction/);
});

test("Claude receives all four public case studies and the page history", async (t) => {
  let sent;
  t.mock.method(globalThis, "fetch", async (_url, init) => {
    sent = JSON.parse(init.body);
    return Response.json({
      id: "test", type: "message", role: "assistant", model: "test",
      stop_reason: "end_turn", stop_sequence: null,
      content: [{ type: "text", text: '{"answer":"Example","links":["pets"]}' }],
      usage: { input_tokens: 1, output_tokens: 1 },
    });
  });
  const response = await worker.fetch(new Request("https://worker.test", {
    method: "POST",
    headers: { Origin: "https://www.nevenayin.com" },
    body: JSON.stringify({
      page: "pets",
      question: "那这个项目又测试了什么？",
      history: [{ page: "beecue", question: "这个项目做了什么？", answer: "Bee Cue 帮助养蜂人做决策。" }],
    }),
  }), {
    ALLOWED_ORIGINS: "https://www.nevenayin.com",
    ANTHROPIC_API_KEY: "test",
    MODEL: "test",
    DAILY: {
      idFromName: (name) => name,
      get: () => ({ fetch: async () => new Response(null, { status: 204 }) }),
    },
  });
  assert.equal(response.status, 200);
  const source = sent.system[0].text.split("Public case studies:")[1];
  assert.match(source, /Project: Bee Cue\n#top/);
  assert.match(source, /Project: From the Pet's Perspective\n#top/);
  assert.match(source, /Project: Coralline\n#top/);
  assert.match(source, /Project: He Said It's Clean\n#top/);
  assert.match(source, /Existing clinic layouts often prioritize operational convenience/);
  assert.match(source, /I wanted to know what makes someone start cleaning/);
  assert.doesNotMatch(source, /Next on the street/);
  assert.match(sent.messages[0].content, /visitor was on the Bee Cue page/);
  assert.match(sent.messages.at(-1).content, /visitor is on the From the Pet's Perspective page/);
  assert.match(sent.system[1].text, /General overview of testing/);
  assert.deepEqual((await response.json()).links, ["pets"]);
});

test("all generated section links resolve to real public anchors in the browser", () => {
  for (const id of SECTION_LINKS) {
    const [href, en, zh] = guide.resolveAILink(id);
    const [file, anchor] = href.split("#");
    const html = readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
    assert.ok(html.includes(`id="${anchor}"`), id);
    assert.ok(en && zh);
  }
  assert.equal(guide.resolveAILink("https://example.com"), null);
  assert.equal(guide.resolveAILink("email#research"), null);
  assert.equal(guide.resolveAILink("pets#outcome-waiting#extra"), null);
});

test("section-aware clients get precise links and old clients get working project links", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({
    id: "test", type: "message", role: "assistant", model: "test",
    stop_reason: "end_turn", stop_sequence: null,
    content: [{ type: "text", text: '{"answer":"Example","links":["pets#outcome-waiting","pets#research"]}' }],
    usage: { input_tokens: 1, output_tokens: 1 },
  }));
  const env = {
    ALLOWED_ORIGINS: "https://www.nevenayin.com", ANTHROPIC_API_KEY: "test", MODEL: "test",
    DAILY: { idFromName: name => name, get: () => ({ fetch: async () => new Response(null, { status: 204 }) }) },
  };
  const request = (sectionLinks) => worker.fetch(new Request("https://worker.test", {
    method: "POST", headers: { Origin: "https://www.nevenayin.com" },
    body: JSON.stringify({ question: "What are the waiting bench dimensions?", page: "pets", sectionLinks }),
  }), env);
  assert.deepEqual((await (await request(true)).json()).links, ["pets#outcome-waiting", "pets#research"]);
  assert.deepEqual((await (await request(undefined)).json()).links, ["pets"]);
});

const regionalEnv = (extra = {}) => ({
  ALLOWED_ORIGINS: "https://www.nevenayin.com", ANTHROPIC_API_KEY: "test-claude", MODEL: "test",
  DEEPSEEK_API_KEY: "test-deepseek", DEEPSEEK_MODEL: "deepseek-flash",
  DAILY: { idFromName: name => name, get: () => ({ fetch: async () => new Response(null, { status: 204 }) }) },
  ...extra,
});
function regionalRequest(country, body = {}) {
  const request = new Request("https://worker.test", {
    method: "POST", headers: { Origin: "https://www.nevenayin.com" },
    body: JSON.stringify({ question: "为什么要这样设计？", page: "pets", sectionLinks: true, multiProvider: true, ...body }),
  });
  Object.defineProperty(request, "cf", { value: { country } });
  return request;
}

test("mainland China uses DeepSeek with the same portfolio, history and safe section links", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://api.deepseek.com/chat/completions");
    assert.equal(init.headers.Authorization, "Bearer test-deepseek");
    const body = JSON.parse(init.body);
    assert.equal(body.model, "deepseek-flash");
    assert.equal(body.response_format.type, "json_object");
    assert.equal(body.thinking.type, "disabled");
    assert.match(body.messages[0].content, /Project: Bee Cue\n#top/);
    assert.match(body.messages[0].content, /Project: From the Pet's Perspective\n#top/);
    assert.match(body.messages[0].content, /Project: Coralline\n#top/);
    assert.match(body.messages[0].content, /Project: He Said It's Clean\n#top/);
    assert.match(body.messages[1].content, /visitor was on the Bee Cue page/);
    assert.deepEqual(JSON.parse(body.messages[2].content), { answer: "养蜂工具。", links: [] });
    assert.match(body.messages.at(-1).content, /visitor is on the From the Pet's Perspective page/);
    return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify({ answer: "测试回答", links: ["https://evil.example", "pets#research", "pets#research", "pets#outcome-waiting", "email"] }) } }] });
  });
  const response = await worker.fetch(regionalRequest("CN", { history: [{ page: "beecue", question: "Bee Cue 是什么？", answer: "养蜂工具。" }] }), regionalEnv());
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { answer: "测试回答", links: ["pets#research", "pets#outcome-waiting"] });
  assert.equal(fetch.mock.calls.length, 1);
});

test("outside mainland China still uses Claude, regardless of question language", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async (url) => {
    assert.match(String(url), /api\.anthropic\.com/);
    return Response.json({ id: "test", type: "message", role: "assistant", model: "test", stop_reason: "end_turn", stop_sequence: null, content: [{ type: "text", text: '{"answer":"Example","links":[]}' }], usage: { input_tokens: 1, output_tokens: 1 } });
  });
  assert.equal((await worker.fetch(regionalRequest("US"), regionalEnv())).status, 200);
  assert.equal(fetch.mock.calls.length, 1);
});

test("mainland China never falls back to Claude and old privacy notices do not send data to DeepSeek", async (t) => {
  t.mock.method(console, "error", () => {});
  t.mock.method(console, "warn", () => {});
  const fetch = t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(url, "https://api.deepseek.com/chat/completions");
    return Response.json({ error: "unavailable" }, { status: 503 });
  });
  assert.equal((await worker.fetch(regionalRequest("CN"), regionalEnv({ DEEPSEEK_API_KEY: undefined }))).status, 502);
  assert.equal((await worker.fetch(regionalRequest("CN", { multiProvider: undefined }), regionalEnv())).status, 502);
  assert.equal(fetch.mock.calls.length, 0);
  assert.equal((await worker.fetch(regionalRequest("CN"), regionalEnv())).status, 502);
  assert.equal(fetch.mock.calls.length, 2);
});

test("DeepSeek recovers from an empty JSON answer in ordinary text mode with the same conversation", async (t) => {
  const warning = t.mock.method(console, "warn", () => {});
  const sent = [];
  t.mock.method(globalThis, "fetch", async (_url, init) => {
    sent.push(JSON.parse(init.body));
    const content = sent.length === 1 ? "   " : "正常回答";
    return Response.json({ choices: [{ finish_reason: "stop", message: { content } }] });
  });
  const response = await worker.fetch(regionalRequest("CN", { question: "那为什么要把猫狗分开等候？", history: [{ question: "这个项目是什么？", answer: "这是宠物医院设计。" }] }), regionalEnv());
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { answer: "正常回答", links: [] });
  assert.equal(sent.length, 2);
  assert.equal(sent[0].response_format.type, "json_object");
  assert.equal(sent[1].response_format.type, "text");
  assert.deepEqual(JSON.parse(sent[0].messages[2].content), { answer: sent[1].messages[2].content, links: [] });
  assert.deepEqual(sent[0].messages[1], sent[1].messages[1]);
  assert.deepEqual(sent[0].messages.at(-1), sent[1].messages.at(-1));
  assert.match(warning.mock.calls[0].arguments.join(" "), /empty_json/);
});

test("DeepSeek authentication failures are not retried", async (t) => {
  t.mock.method(console, "error", () => {});
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ error: "invalid api key" }, { status: 401 }));
  const response = await worker.fetch(regionalRequest("CN"), regionalEnv());
  assert.equal(response.status, 502);
  assert.equal(fetch.mock.calls.length, 1);
});
