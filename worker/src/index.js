/* Meme's small backend. It keeps API keys out of the website and limits how often people can ask.
   POST { question, page, history: [{ question, answer }] }  ->  { answer, links }
   Errors are reported to the visitor as temporary unavailability. Questions are never logged or stored here. */
import Anthropic from "@anthropic-ai/sdk";
import { jsonSchemaOutputFormat } from "@anthropic-ai/sdk/helpers/json-schema";
import { SYSTEM, questionFocus } from "./knowledge.js";
import { SECTION_LINKS } from "./projects.generated.js";

const MAX_QUESTION = 200;
const MAX_ANSWER = 1200;
const MAX_TURNS = 4;
const MAX_BODY = 12000;
const LINKS = ["beecue", "pets", "coralline", "clean", "play", "resume", "email"]; // ask.js knows the same names
const ALL_LINKS = [...LINKS, ...SECTION_LINKS];
const PAGES = { beecue: "Bee Cue", pets: "From the Pet's Perspective", coralline: "Coralline", clean: "He Said It's Clean" };

const FORMAT = jsonSchemaOutputFormat({
  type: "object",
  properties: {
    answer: { type: "string", description: "The reply to show the visitor, as plain text." },
    links: { type: "array", items: { type: "string", enum: ALL_LINKS } },
  },
  required: ["answer", "links"],
  additionalProperties: false,
});

const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

/* Turns the request body into messages for either model, or null when there is no usable question. */
function readMessages(body) {
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  if (!question || question.length > MAX_QUESTION) return null;
  const messages = [];
  for (const turn of Array.isArray(body.history) ? body.history.slice(-MAX_TURNS) : []) {
    const asked = text(turn?.question, MAX_QUESTION);
    const answered = text(turn?.answer, MAX_ANSWER);
    if (asked && answered) {
      const page = Object.hasOwn(PAGES, turn.page) ? `(The visitor was on the ${PAGES[turn.page]} page.)\n` : "";
      messages.push({ role: "user", content: page + asked }, { role: "assistant", content: answered });
    }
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

function formatAnswer(result, sectionLinks) {
  const answer = typeof result?.answer === "string" ? result.answer.trim() : "";
  if (!answer || !Array.isArray(result?.links)) throw new Error("Invalid AI answer");
  const validLinks = result.links.filter((name) => ALL_LINKS.includes(name));
  // Older deployed pages understand only project names. Keep those links working.
  const links = [...new Set(validLinks.map((name) => sectionLinks ? name : name.split("#")[0]))].slice(0, 2);
  return { answer: answer.slice(0, MAX_ANSWER), links };
}

async function askClaude(env, messages, sectionLinks, focus) {
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL || undefined, maxRetries: 1, timeout: 8_000 });
  const response = await client.messages.parse({
    model: env.MODEL,
    max_tokens: 2000, // includes the model's thinking
    system: [{ type: "text", text: SYSTEM + "\nThe model writing this particular answer is Claude (Anthropic).", cache_control: { type: "ephemeral" } }, { type: "text", text: focus }],
    messages,
    output_config: { effort: "low", format: FORMAT },
  });
  if (response.stop_reason !== "end_turn") throw new Error("No usable Claude answer");
  return formatAnswer(response.parsed_output, sectionLinks);
}

class DeepSeekError extends Error {
  constructor(code, retryable = true) {
    super(code);
    this.code = code;
    this.retryable = retryable;
  }
}

async function deepSeekAttempt(env, messages, sectionLinks, focus, plain = false) {
  const identity = "\nThe model writing this particular answer is DeepSeek.";
  const instructions = plain
    ? identity + " For this response only, answer in ordinary plain text. Do not output JSON, markdown, links or link identifiers. The website will package the answer for you."
    : identity + ` Return exactly one JSON object, e.g. {"answer":"Your answer here","links":["pets#research"]}. The links array may be empty. Use only these link identifiers: ${ALL_LINKS.join(", ")}.`;
  // Keep earlier assistant turns consistent with the requested output format.
  // The browser stores plain answer text, not the original model JSON.
  const conversation = plain ? messages : messages.map(message => message.role === "assistant"
    ? { ...message, content: JSON.stringify({ answer: message.content, links: [] }) }
    : message);
  let response;
  try { response = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.DEEPSEEK_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: env.DEEPSEEK_MODEL || "deepseek-flash",
      messages: [{ role: "system", content: SYSTEM + instructions + "\n" + focus }, ...conversation],
      response_format: { type: plain ? "text" : "json_object" },
      thinking: { type: "disabled" },
      max_tokens: 1200,
      stream: false,
    }),
    signal: AbortSignal.timeout(7000),
  }); } catch { throw new DeepSeekError("network_or_timeout"); }
  if (!response.ok) throw new DeepSeekError(`http_${response.status}`, response.status === 429 || response.status >= 500);
  let choice;
  try { choice = (await response.json()).choices?.[0]; } catch { throw new DeepSeekError("invalid_envelope"); }
  if (choice?.finish_reason !== "stop") throw new DeepSeekError("incomplete_response", choice?.finish_reason !== "content_filter");
  if (typeof choice.message?.content !== "string" || !choice.message.content.trim()) throw new DeepSeekError(plain ? "empty_text" : "empty_json");
  if (plain) {
    // In case the model still follows an earlier format rule, accept valid JSON
    // (with the same link validation), but normally return the plain answer.
    const content = choice.message.content.trim();
    if (content.startsWith("{")) {
      try { return formatAnswer(JSON.parse(content), sectionLinks); } catch { throw new DeepSeekError("invalid_json", false); }
    }
    return formatAnswer({ answer: content, links: [] }, sectionLinks);
  }
  try { return formatAnswer(JSON.parse(choice.message.content), sectionLinks); } catch { throw new DeepSeekError("invalid_json"); }
}

async function askDeepSeek(env, messages, sectionLinks, focus) {
  // JSON mode can repeatedly return empty answers for a particular question.
  // Retry in plain-text mode for format failures. Never switch providers.
  // Two 7s attempts fit the browser's 18s budget.
  try { return await deepSeekAttempt(env, messages, sectionLinks, focus, false); }
  catch (error) {
    if (!(error instanceof DeepSeekError) || !error.retryable) throw error;
    console.warn("DeepSeek retry:", error.code);
    if (error.code === "http_429") await new Promise(resolve => setTimeout(resolve, 250));
    const plain = ["empty_json", "invalid_json", "incomplete_response"].includes(error.code);
    return deepSeekAttempt(env, messages, sectionLinks, focus, plain);
  }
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
    let body;
    try {
      if (raw.length <= MAX_BODY) {
        body = JSON.parse(raw);
        messages = readMessages(body);
      }
    } catch { /* Not JSON. */ }
    if (!messages) return reply(400, { error: "question" });

    // Use Cloudflare's server-side geolocation, not a visitor-provided location.
    const inMainlandChina = request.cf?.country === "CN";
    // Old pages disclose Claude only. Don't send their questions to another provider.
    // Never fall back to Claude for mainland China if DeepSeek is unavailable.
    if (inMainlandChina && (!env.DEEPSEEK_API_KEY || body.multiProvider !== true)) return reply(502, { error: "unavailable" });

    try {
      const visitor = await shortHash(request.headers.get("CF-Connecting-IP") || "local");
      const query = new URLSearchParams({ visitor, minute: env.PER_MINUTE, day: env.DAILY_LIMIT });
      const allowed = await env.DAILY.get(env.DAILY.idFromName("all")).fetch(`https://daily/?${query}`);
      if (!allowed.ok) return reply(429, { error: await allowed.text() });
      const ask = inMainlandChina ? askDeepSeek : askClaude;
      return reply(200, await ask(env, messages, body.sectionLinks === true, questionFocus(body.question)));
    } catch (error) {
      // Only the kind of failure goes to the log, never the question.
      if (inMainlandChina) console.error("DeepSeek request failed:", error instanceof DeepSeekError ? error.code : "unexpected_error");
      else if (error instanceof Anthropic.AuthenticationError) console.error("Claude rejected the API key");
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
