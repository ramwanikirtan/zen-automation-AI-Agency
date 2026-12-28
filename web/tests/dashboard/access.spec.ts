import { randomUUID } from "node:crypto";
import { expect, server, signIn, test } from "./helpers";

const PAGES = ["/admin", "/admin/leads/00000000-0000-0000-0000-000000000000", "/admin/team", "/admin/projects/new", "/admin/faqs", "/admin/privacy", "/admin/password"];

test("a logged-out visitor reaches no dashboard page and no lead", async ({ page, request, lead, tag }) => {
  const { id, email } = await lead();
  for (const path of [...PAGES, `/admin/leads/${id}`, `/admin?q=${tag}`, `/admin/privacy?email=${email}`]) {
    const answer = await request.get(path, { maxRedirects: 0 });
    expect(answer.status(), path).toBe(303);
    expect(await answer.text()).not.toContain(tag);
    await page.goto(path);
    await expect(page).toHaveURL(/\/admin\/login$/);
  }
  const download = await request.post("/admin/privacy/export", { form: { email }, maxRedirects: 0 });
  expect(download.status()).toBe(303);
  expect(await download.text()).not.toContain(tag);
});

test("wrong passwords and accounts without the admin role are refused alike", async ({ page, account }) => {
  const admin = await account("admin"), other = await account();
  for (const attempt of [{ ...admin, password: "not the password" }, other, { email: "nobody@example.com", password: "x" }]) {
    await signIn(page, attempt);
    await expect(page.getByRole("alert").filter({ hasText: "wrong" })).toBeVisible();
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login$/);
  }
});

test("sign in, session cookie, sign out", async ({ page, account, context }) => {
  await signIn(page, await account("admin"));
  await expect(page.getByRole("heading", { name: "Leads" })).toBeVisible();
  const cookies = (await context.cookies("http://localhost:3300/admin")).filter((c) => c.name.startsWith("sb-"));
  expect(cookies.length).toBeGreaterThan(0);
  for (const cookie of cookies) expect(cookie).toMatchObject({ httpOnly: true, secure: true, sameSite: "Lax", path: "/admin" });
  await page.getByText("Account").click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  expect(await page.locator("table, .bar").count(), "nothing of the dashboard stays in the tab").toBe(0);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("losing the admin role ends access at once, also for actions", async ({ page, account, lead, tag }) => {
  const admin = await account("admin"), { id } = await lead();
  await signIn(page, admin);
  await expect(page.getByRole("heading", { name: "Leads" })).toBeVisible();
  await page.goto(`/admin/leads/${id}`);
  await expect(page.getByRole("heading", { name: `Test ${tag}` })).toBeVisible();
  await server.auth.admin.updateUserById(admin.id, { app_metadata: { role: null } });
  await page.getByRole("button", { name: "Won" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  expect((await server.from("leads").select("status").eq("id", id).single()).data!.status).toBe("new");
  await page.goto(`/admin/leads/${id}`);
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("too many wrong passwords are stopped", async ({ page }) => {
  const email = `${randomUUID()}@example.com`;
  for (let i = 0; i < 11; i++) {
    await signIn(page, { email, password: "wrong" });
    await expect(page.getByRole("alert").filter({ hasText: i < 10 ? "wrong" : "Too many attempts" })).toBeVisible();
  }
});

test("an emailed link sets a password once", async ({ page, account }) => {
  const admin = await account("admin");
  const { data } = await server.auth.admin.generateLink({ type: "recovery", email: admin.email });
  const link = `/admin/confirm?type=recovery&token=${data.properties!.hashed_token}`;
  await page.goto(link);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Choose a password" })).toBeVisible();
  const password = `new ${randomUUID()}`;
  await page.getByLabel("New password").fill(password);
  await page.getByLabel("The same again").fill("something different");
  await page.getByRole("button", { name: "Save password" }).click();
  await expect(page.getByText("The two passwords are different.")).toBeVisible();
  await page.getByLabel("The same again").fill(password);
  await page.getByRole("button", { name: "Save password" }).click();
  await expect(page.getByText("Your new password is saved.")).toBeVisible();

  await page.context().clearCookies();
  await page.goto(link);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("already used")).toBeVisible();
  await signIn(page, { email: admin.email, password });
  await expect(page.getByRole("heading", { name: "Leads" })).toBeVisible();
});

test("asking for a new password never tells who has an account", async ({ page }) => {
  await page.goto("/admin/forgot");
  await page.getByLabel("Email").fill(`nobody-${randomUUID()}@example.com`);
  await page.getByRole("button", { name: "Email me a link" }).click();
  await expect(page.getByText("If this address has a login")).toBeVisible();
});
