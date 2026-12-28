import { expect, test, vi } from "vitest";
import { confirmationMessage, notificationMessage } from "../../lib/email/messages";
import { submitLead, type SubmitTools } from "../../lib/leads/submit";

const good = { type: "project", name: " Teszt Éva ", email: "eva@example.com", company: "", message: "Line one\nLine two", language: "en" };

function tools(changes: Partial<SubmitTools> = {}) {
  return {
    allowAttempt: vi.fn(async () => true),
    saveLead: vi.fn(async () => "lead-1"),
    recordEmails: vi.fn(async () => {}),
    sendNotification: vi.fn(async () => {}),
    sendConfirmation: vi.fn(async () => {}),
    report: vi.fn(),
    ...changes,
  };
}
const fail = async () => { throw new Error("down"); };

test("saves a good lead before sending both emails", async () => {
  const t = tools();
  expect(await submitLead(good, "1.2.3.4", t)).toBe("sent");
  expect(t.saveLead).toHaveBeenCalledWith({ ...good, name: "Teszt Éva", company: null });
  const order = (step: unknown) => vi.mocked(step as () => void).mock.invocationCallOrder[0];
  expect(order(t.saveLead)).toBeLessThan(order(t.sendNotification));
  expect(order(t.saveLead)).toBeLessThan(order(t.sendConfirmation));
  expect(t.recordEmails).toHaveBeenCalledWith("lead-1", "sent", "sent");
});

test.each([
  ["no name", { name: "  " }],
  ["bad email", { email: "eva@" }],
  ["no message", { message: "" }],
  ["long message", { message: "x".repeat(5001) }],
  ["unknown type", { type: "spam" }],
  ["unknown language", { language: "de" }],
  ["line break in the name", { name: "Eva\nBcc: someone@example.com" }],
  ["missing field", { company: undefined }],
])("refuses %s and saves nothing", async (_, change) => {
  const t = tools();
  expect(await submitLead({ ...good, ...change }, "1.2.3.4", t)).toBe("invalid");
  expect(t.saveLead).not.toHaveBeenCalled();
  expect(t.sendConfirmation).not.toHaveBeenCalled();
});

test("the trap field looks like success but does nothing", async () => {
  const t = tools();
  expect(await submitLead({ ...good, website: "http://spam.example" }, "1.2.3.4", t)).toBe("sent");
  expect(t.saveLead).not.toHaveBeenCalled();
  expect(t.sendNotification).not.toHaveBeenCalled();
});

test.each(["visitor", "email"])("stops at the %s limit", async (blocked) => {
  const t = tools({ allowAttempt: vi.fn(async (kind: string) => kind !== blocked) });
  expect(await submitLead(good, "1.2.3.4", t)).toBe("tooMany");
  expect(t.saveLead).not.toHaveBeenCalled();
});

test("an email failure keeps the lead and is recorded", async () => {
  const t = tools({ sendNotification: vi.fn(fail) });
  expect(await submitLead(good, "1.2.3.4", t)).toBe("sent");
  expect(t.saveLead).toHaveBeenCalledOnce();
  expect(t.recordEmails).toHaveBeenCalledWith("lead-1", "failed", "sent");
});

test("both emails and the status update may fail", async () => {
  const t = tools({ sendNotification: vi.fn(fail), sendConfirmation: vi.fn(fail), recordEmails: vi.fn(fail) });
  expect(await submitLead(good, "1.2.3.4", t)).toBe("sent");
  expect(t.saveLead).toHaveBeenCalledOnce();
});

test("says so when the lead could not be saved, and sends no email", async () => {
  const t = tools({ saveLead: vi.fn(fail) });
  expect(await submitLead(good, "1.2.3.4", t)).toBe("error");
  expect(t.sendConfirmation).not.toHaveBeenCalled();
});

test("visitor text cannot add HTML to our email", () => {
  const { html } = notificationMessage({ type: "question", name: "<b>x</b>", email: "a@b.hu", company: null, message: "<script>1</script>", language: "hu" });
  expect(html).not.toContain("<script>");
  expect(html).not.toContain("<b>x</b>");
});

test("the confirmation exists in both languages", () => {
  expect(confirmationMessage("en").subject).toBe("We received your message");
  expect(confirmationMessage("hu").html).toContain('lang="hu"');
});
