import { expect, server, signIn, test } from "./helpers";

test("a chat reaches the dashboard only after consent", async ({ page, account, tag }) => {
  const email = `chat.${tag}@example.com`, question = `Question ${tag}`;
  const saved = async () => (await server.from("leads").select("id, type, chat, notification_email").eq("email_key", email).throwOnError()).data!;
  try {
    await page.goto("/services");
    await page.getByRole("button", { name: "Ask our AI" }).click();
    const chat = page.getByRole("dialog");
    await chat.getByLabel("Your question").fill(question);
    await chat.getByLabel("Your question").press("Enter");
    await expect(chat.locator(".ai").last()).toHaveText(`AI: Stand-in answer to: ${question}`);
    // Nothing about the chat is stored so far.
    expect((await server.from("leads").select("id").ilike("chat::text", `%${tag}%`)).data ?? []).toEqual([]);

    await chat.getByRole("button", { name: "Leave your details" }).click();
    await chat.getByLabel("Your name").fill(`Test ${tag}`);
    await chat.getByLabel("Work email").fill(email);
    await chat.getByRole("button", { name: "Send to a person" }).click();
    expect(await saved()).toEqual([]);
    await chat.getByRole("checkbox").check();
    await chat.getByRole("button", { name: "Send to a person" }).click();
    await expect(chat.locator(".outcome")).toContainText("Your message has arrived");
    const [lead] = await saved();
    expect(lead).toMatchObject({ type: "question", notification_email: "sent", chat: [{ role: "user", content: question }, { role: "assistant" }] });

    await signIn(page, await account("admin"));
    await expect(page.getByRole("heading", { name: "Leads" })).toBeVisible();
    await page.goto(`/admin/leads/${lead.id}`);
    await expect(page.locator(".chat")).toContainText(`Visitor${question}`);
    await expect(page.locator(".chat")).toContainText("Stand-in answer");
  } finally {
    await server.from("leads").delete().eq("email_key", email).throwOnError();
  }
});
