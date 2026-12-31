/* Stands in for Claude, so the backend can be tried without a key or cost.
   Run it alone with `node test/fake-claude.js`, see README. Words in the question choose what happens. */
import http from "node:http";

export function fakeClaude(port = 0) {
  const seen = [];
  const server = http.createServer(async (request, response) => {
    let raw = "";
    for await (const chunk of request) raw += chunk;
    const body = JSON.parse(raw || "{}");
    seen.push({ body, key: request.headers["x-api-key"] });
    const question = String(body.messages?.at(-1)?.content ?? "");
    const send = (status, data) => { response.writeHead(status, { "content-type": "application/json" }); response.end(JSON.stringify(data)); };
    const message = (reply, stop_reason = "end_turn") => send(200, {
      id: "msg_fake", type: "message", role: "assistant", model: body.model, stop_reason, stop_sequence: null,
      content: reply === null ? [] : [{ type: "thinking", thinking: "", signature: "x" }, { type: "text", text: reply }],
      usage: { input_tokens: 10, output_tokens: 10 },
    });
    if (question.includes("FAIL")) return send(400, { type: "error", error: { type: "invalid_request_error", message: "credit balance is too low" } });
    if (question.includes("REFUSE")) return message(null, "refusal");
    if (question.includes("CUT")) return message('{"answer":"half', "max_tokens");
    if (question.includes("SLOW")) await new Promise((done) => setTimeout(done, 3000));
    if (question.includes("HTML")) return message(JSON.stringify({ answer: "<img src=x onerror=alert(1)>", links: [] }));
    const chinese = /\p{Script=Han}/u.test(question);
    return message(JSON.stringify({
      answer: chinese ? "（测试回答）这是假的 AI，只用来检查对话框。" : "(Test answer) This is a stand-in for the AI, used to check the chat box.",
      links: ["beecue", "beecue", "email", "resume"],
    }));
  });
  return new Promise((ready) => server.listen(port, "127.0.0.1", () => ready({ server, seen, url: `http://127.0.0.1:${server.address().port}` })));
}

if (process.argv[1] === import.meta.filename) {
  const { url } = await fakeClaude(8790);
  console.log(`Fake Claude on ${url}`);
}
