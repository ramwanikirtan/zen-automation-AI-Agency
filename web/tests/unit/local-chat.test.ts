import { expect, test } from "vitest";
import { homeEn } from "../../content/home";
import { homeHu } from "../../content/home.hu";
import { answerLocally, matchAgencyAnswer } from "../../lib/chat/local-answer";
import { sign } from "../../lib/chat/signature";

const getContent = async (lang: "en" | "hu") => (lang === "hu" ? homeHu : homeEn);
const SECRET = "local-test-secret";

test("answers common English AI agency questions and tool lookups", () => {
  const build = matchAgencyAnswer("What do you build?", homeEn, homeHu, "en");
  expect(build.text).toContain("workflows and AI agents");
  expect(build.person).toBe(false);

  const tool = matchAgencyAnswer("Do you connect to Billingo?", homeEn, homeHu, "en");
  expect(tool.text).toContain("Billingo");
  expect(tool.person).toBe(false);

  const pricing = matchAgencyAnswer("What does it cost?", homeEn, homeHu, "en");
  expect(pricing.text).toContain("fixed price");
  expect(pricing.person).toBe(true);

  const person = matchAgencyAnswer("Can I talk to a person?", homeEn, homeHu, "en");
  expect(person.person).toBe(true);

  const offTopic = matchAgencyAnswer("Can you give me a pizza recipe?", homeEn, homeHu, "en");
  expect(offTopic.person).toBe(false);
  expect(offTopic.text).toMatch(/only help with questions about Zen Automation/i);
});

test("answers Hungarian questions politely as Ön", () => {
  const pricing = matchAgencyAnswer("Mennyibe kerül?", homeEn, homeHu, "en");
  expect(pricing.text).toContain("fix árat");
  expect(pricing.person).toBe(true);

  const tool = matchAgencyAnswer("Kapcsolódtok a Számlázz.hu-hoz?", homeEn, homeHu, "hu");
  expect(tool.text).toContain("Számlázz.hu");
  expect(tool.person).toBe(false);

  const unsure = matchAgencyAnswer("Mi történik, ha bizonytalan az AI?", homeEn, homeHu, "hu");
  expect(unsure.text).toContain("Önt");
  expect(unsure.person).toBe(false);
});

test("introduces itself as Zee and answers team/founder questions", () => {
  const hiEn = matchAgencyAnswer("Hello!", homeEn, homeHu, "en");
  expect(hiEn.text).toContain("Zee");
  expect(hiEn.text).not.toMatch(/not a person/i);

  const hiHu = matchAgencyAnswer("Szia!", homeEn, homeHu, "hu");
  expect(hiHu.text).toContain("Zee");

  const teamEn = matchAgencyAnswer("Who is behind Zen Automation?", homeEn, homeHu, "en");
  expect(teamEn.text).toContain("Kirtan Ramwani");
  expect(teamEn.text).toContain("Umer Shehzad");
  expect(teamEn.person).toBe(false);

  const teamHu = matchAgencyAnswer("Kik állnak a csapat mögött?", homeEn, homeHu, "hu");
  expect(teamHu.text).toContain("Kirtan Ramwani");
  expect(teamHu.text).toContain("Umer Shehzad");
  expect(teamHu.person).toBe(false);
});

test("keeps signed multi-turn history and enforces the 20-question limit", async () => {
  const first = await answerLocally({ history: [], signature: "", question: "What do you build?", language: "en" }, getContent, SECRET);
  expect("problem" in first).toBe(false);
  if ("problem" in first) return;
  expect(first.history).toHaveLength(2);
  expect(first.signature).toBe(sign(first.history, SECRET));

  const tampered = await answerLocally(
    { history: first.history, signature: "bad-signature", question: "And Gmail?", language: "en" },
    getContent,
    SECRET,
  );
  expect(tampered).toEqual({ problem: "invalid" });

  const fullHistory = Array.from({ length: 40 }, (_, i) => ({
    role: (i % 2 ? "assistant" : "user") as "user" | "assistant",
    content: `m${i}`,
  }));
  const full = await answerLocally(
    { history: fullHistory, signature: sign(fullHistory, SECRET), question: "One more?", language: "en" },
    getContent,
    SECRET,
  );
  expect(full).toEqual({ problem: "full" });
});
