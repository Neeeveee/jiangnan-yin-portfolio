const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const { ANSWERS, ORDER, AI_LINKS, match, prepared } = require(path.join(root, "ask.js"));

test("every page loads the guide after the shared script", () => {
  for (const page of fs.readdirSync(root).filter((name) => name.endsWith(".html"))) {
    const html = fs.readFileSync(path.join(root, page), "utf8");
    assert.match(html, /href="ask\.css/, page);
    assert.ok(html.search(/src="ask\.js/) > html.search(/src="script\.js/), page);
  }
});

test("answers exist in both languages and link to real files", () => {
  for (const [id, answer] of Object.entries(ANSWERS)) {
    assert.ok(answer.a.en && answer.a.zh, id);
    for (const [href] of answer.links || []) {
      if (!href.startsWith("mailto:")) assert.ok(fs.existsSync(path.join(root, href)), href);
    }
  }
});

test("suggested questions lead to their own answers when typed", () => {
  for (const id of ORDER) {
    assert.equal(match(ANSWERS[id].q.en), id);
    assert.equal(match(ANSWERS[id].q.zh), id);
  }
});

test("typed questions reach a sensible answer", () => {
  const cases = {
    "Which project should I start with?": "best",
    "tell me about the bee project": "beecue",
    "你怎么用AI做设计": "ai",
    "do you have any dogs?": "pets",
    "有没有做过硬件": "coralline",
    "can I play the game": "clean",
    "Where did you study?": "background",
    "你在哪个学校": "background",
    "are you open to internships?": "contact",
    "你的邮箱是多少": "contact",
    "can you code": "skills",
    "有实习经历吗": "experience",
    "are you a robot": "robot",
    "are you an AI?": "robot",
    "who is Meme?": "robot",
    "你叫什么名字": "robot",
    "hi": "hello",
    "hi, how do you test your ideas": "testing",
    "谢谢": "thanks",
    "what is your salary expectation": "unknown",
    "今天天气怎么样": "unknown",
    "???": "unknown",
  };
  for (const [question, id] of Object.entries(cases)) assert.equal(match(question), id, question);
});

test("only exact prepared questions and plain greetings skip the AI", () => {
  for (const id of ORDER) {
    assert.equal(prepared(ANSWERS[id].q.en), id);
    assert.equal(prepared(ANSWERS[id].q.zh), id);
  }
  assert.equal(prepared("Hi!"), "hello");
  assert.equal(prepared("谢谢"), "thanks");
  assert.equal(prepared("???"), "unknown");
  assert.equal(prepared("hi, what is your salary expectation"), null);
  assert.equal(prepared("Did Bee Cue get tested with beekeepers?"), null);
});

test("the backend and the page agree on link names, and the links exist", () => {
  const backend = fs.readFileSync(path.join(root, "worker/src/index.js"), "utf8");
  const names = JSON.parse(backend.match(/const LINKS = (\[.*?\]);/)[1]);
  assert.deepEqual(names, Object.keys(AI_LINKS));
  for (const [href] of Object.values(AI_LINKS)) {
    if (!href.startsWith("mailto:")) assert.ok(fs.existsSync(path.join(root, href)), href);
  }
});

test("no API key or phone number is in the files visitors can open", () => {
  for (const file of ["ask.js", "worker/src/index.js", "worker/src/knowledge.js", "worker/wrangler.jsonc"]) {
    const source = fs.readFileSync(path.join(root, file), "utf8");
    assert.doesNotMatch(source, /sk-ant-|\+1 \d{3}|\d{3}-\d{3}-\d{4}/, file);
  }
});
