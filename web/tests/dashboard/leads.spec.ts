import { readFileSync } from "node:fs";
import { expect, server, signIn, test } from "./helpers";

test("find a lead, change its status and keep notes", async ({ page, account, lead, tag }) => {
  const { id } = await lead({ company: `100%_real ${tag}`, message: "First line\nSecond line" });
  await lead({ name: `Other ${tag}`, status: "won" });
  await signIn(page, await account("admin"));
  const search = page.getByRole("searchbox"), rows = page.locator("tbody tr");

  await search.fill(tag.toUpperCase());
  await search.press("Enter");
  await expect(rows).toHaveCount(2);
  await page.getByRole("link", { name: "Won", exact: true }).click();
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText(`Other ${tag}`);
  await page.getByRole("link", { name: "All", exact: true }).click();
  await expect(rows).toHaveCount(2);
  for (const [text, count] of [[`100%_real ${tag}`, 1], [`100__real ${tag}`, 0], [`%${tag}`, 0], [`',) or (${tag}`, 0]] as const) {
    await search.fill(text);
    await search.press("Enter");
    await expect(page).toHaveURL((url) => url.searchParams.get("q") === text);
    await expect(rows, text).toHaveCount(count);
  }

  await page.goto(`/admin/leads/${id}`);
  await page.getByRole("button", { name: "Quoted" }).click();
  await expect(page.getByRole("button", { name: "Quoted" })).toHaveAttribute("aria-pressed", "true");
  expect((await server.from("leads").select("status").eq("id", id).single()).data!.status).toBe("quoted");

  await page.getByLabel("New note").fill("Call on Friday\n<b>not bold</b>");
  await page.getByRole("button", { name: "Add note" }).click();
  await expect(page.locator(".notes li")).toContainText("<b>not bold</b>");
  await expect(page.getByLabel("New note")).toHaveValue("");
  await page.locator(".notes summary").click();
  await page.getByRole("button", { name: "Yes, delete this note" }).click();
  await expect(page.locator(".notes li")).toHaveCount(0);
});

test("export and delete one person, and nobody else", async ({ page, account, lead, tag }) => {
  const email = `Person.${tag}@Example.com`;
  const { id } = await lead({ email });
  await lead({ email: email.toLowerCase(), type: "question" });
  const other = await lead({ email: `other.${tag}@example.com` });
  await server.from("lead_notes").insert({ lead_id: id, body: `Note ${tag}` }).throwOnError();
  await signIn(page, await account("admin"));
  await expect(page.getByRole("heading", { name: "Leads" })).toBeVisible();

  await page.goto(`/admin/leads/${id}`);
  await page.getByRole("link", { name: "Export or delete" }).click();
  await expect(page.locator("tbody tr")).toHaveCount(2);
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download the data" }).click()]);
  const file = JSON.parse(readFileSync(await download.path(), "utf8"));
  expect(file.leads).toHaveLength(2);
  expect(JSON.stringify(file)).toContain(`Note ${tag}`);
  expect(JSON.stringify(file)).not.toContain(`other.${tag}`);

  await page.getByLabel("Type the email address to confirm").fill(`other.${tag}@example.com`);
  await page.getByRole("button", { name: "Delete everything" }).click();
  await expect(page.getByText("Type the same email address")).toBeVisible();
  expect((await server.from("leads").select("id").eq("email_key", email.toLowerCase())).data).toHaveLength(2);

  await page.getByLabel("Type the email address to confirm").fill(email);
  await page.getByRole("button", { name: "Delete everything" }).click();
  await expect(page.getByText("2 leads and their notes were deleted for good.")).toBeVisible();
  expect((await server.from("leads").select("id").eq("email_key", email.toLowerCase())).data).toEqual([]);
  expect((await server.from("lead_notes").select("id").eq("lead_id", id)).data).toEqual([]);
  expect((await server.from("leads").select("id").eq("id", other.id)).data).toHaveLength(1);
});
