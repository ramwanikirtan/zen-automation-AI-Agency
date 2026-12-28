// Loaded into the test server. Answers in place of the AI and the email service, so that
// tests cost nothing and send nothing. The database is the real one.
const real = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const { hostname } = new URL(input instanceof Request ? input.url : input);
  if (hostname === "api.resend.com") return Response.json({ id: "not-sent" });
  if (hostname !== "api.groq.com") return real(input, init);
  const { messages } = JSON.parse(init.body);
  const knows = messages[0].content.includes("# Services") && messages[0].content.includes("# Questions");
  const content = knows ? `Stand-in answer to: ${messages.at(-1).content}\n[PERSON]` : "The website text is missing";
  return Response.json({ choices: [{ finish_reason: "stop", message: { content } }], usage: { prompt_tokens: 0, completion_tokens: 0 } });
};
