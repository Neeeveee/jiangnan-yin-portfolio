/* Meme's small backend. It keeps the API key out of the website, limits how often people can ask, and asks Claude.
   POST { question, page, history: [{ question, answer }] }  ->  { answer, links }
   Any error answer makes the website fall back to its prepared answers. Questions are never logged or stored here. */
import Anthropic from "@anthropic-ai/sdk";
import { jsonSchemaOutputFormat } from "@anthropic-ai/sdk/helpers/json-schema";
import { SYSTEM } from "./knowledge.js";

const MAX_QUESTION = 200;
const MAX_ANSWER = 1200;
const MAX_TURNS = 4;
const MAX_BODY = 12000;
const LINKS = ["beecue", "pets", "coralline", "clean", "play", "resume", "email"]; // ask.js knows the same names
const PAGES = { beecue: "Bee Cue", pets: "From the Pet's Perspective", coralline: "Coralline", clean: "He Said It's Clean" };

const FORMAT = jsonSchemaOutputFormat({
  type: "object",
  properties: {
    answer: { type: "string", description: "The reply to show the visitor, as plain text." },
    links: { type: "array", items: { type: "string", enum: LINKS } },
  },
  required: ["answer", "links"],
  additionalProperties: false,
});

const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

/* Turns the request body into messages for Claude, or null when there is no usable question. */
function readMessages(body) {
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  if (!question || question.length > MAX_QUESTION) return null;
  const messages = [];
  for (const turn of Array.isArray(body.history) ? body.history.slice(-MAX_TURNS) : []) {
    const asked = text(turn?.question, MAX_QUESTION);
    const answered = text(turn?.answer, MAX_ANSWER);
    if (asked && answered) messages.push({ role: "user", content: asked }, { role: "assistant", content: answered });
  }
  const page = Object.hasOwn(PAGES, body.page) ? `(The visitor is on the ${PAGES[body.page]} page.)\n` : "";
  messages.push({ role: "user", content: page + question });
  return messages;
}

/* The counter only needs to tell visitors apart, so it never sees the address itself. */
async function shortHash(value) {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
  return [...bytes.slice(0, 8)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function ask(env, messages) {
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL || undefined, maxRetries: 1, timeout: 8_000 });
  const response = await client.messages.parse({
    model: env.MODEL,
    max_tokens: 2000, // includes the model's thinking
    system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
    messages,
    output_config: { effort: "low", format: FORMAT },
  });
  const answer = response.parsed_output?.answer?.trim();
  if (response.stop_reason !== "end_turn" || !answer) throw new Error(`No usable answer: ${response.stop_reason}`);
  const links = [...new Set(response.parsed_output.links)].filter((name) => LINKS.includes(name)).slice(0, 2);
  return { answer: answer.slice(0, MAX_ANSWER), links };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    if (!env.ALLOWED_ORIGINS.split(",").includes(origin)) return new Response("Forbidden", { status: 403 });
    const headers = { "Access-Control-Allow-Origin": origin, Vary: "Origin", "Cache-Control": "no-store" };
    const reply = (status, data) => Response.json(data, { status, headers });

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: { ...headers, "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" } });
    }
    if (request.method !== "POST") return reply(405, { error: "method" });

    const raw = await request.text();
    let messages = null;
    try { messages = raw.length <= MAX_BODY ? readMessages(JSON.parse(raw)) : null; } catch { /* Not JSON. */ }
    if (!messages) return reply(400, { error: "question" });

    try {
      const visitor = await shortHash(request.headers.get("CF-Connecting-IP") || "local");
      const query = new URLSearchParams({ visitor, minute: env.PER_MINUTE, day: env.DAILY_LIMIT });
      const allowed = await env.DAILY.get(env.DAILY.idFromName("all")).fetch(`https://daily/?${query}`);
      if (!allowed.ok) return reply(429, { error: await allowed.text() });
      return reply(200, await ask(env, messages));
    } catch (error) {
      // Only the kind of failure goes to the log, never the question.
      if (error instanceof Anthropic.AuthenticationError) console.error("Claude rejected the API key");
      else if (error instanceof Anthropic.RateLimitError) console.error("Claude rate or spend limit reached");
      else if (error instanceof Anthropic.APIConnectionError) console.error("Could not reach Claude in time");
      else if (error instanceof Anthropic.APIError) console.error("Claude API error", error.status, error.type);
      else console.error("Failed:", error?.name);
      return reply(502, { error: "unavailable" });
    }
  },
};

/* Counts questions exactly: per visitor over the last minute, and for the whole site today,
   so nobody can use up the month's budget in one night. Cloudflare's own rate limit is only approximate. */
export class DailyCounter {
  constructor(state) { this.storage = state.storage; }

  async fetch(request) {
    const params = new URL(request.url).searchParams;
    const visitor = params.get("visitor");
    const now = Date.now();
    const recent = ((await this.storage.get("recent")) || []).filter((item) => now - item.time < 60_000);
    if (!(recent.filter((item) => item.visitor === visitor).length < Number(params.get("minute")))) return new Response("slow_down", { status: 429 });

    const day = new Date(now).toISOString().slice(0, 10);
    const saved = await this.storage.get("today");
    const count = saved?.day === day ? saved.count : 0;
    if (!(count < Number(params.get("day")))) return new Response("daily_limit", { status: 429 });
    await this.storage.put({ recent: [...recent, { visitor, time: now }], today: { day, count: count + 1 } });
    return new Response(null, { status: 204 });
  }
}
