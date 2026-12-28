import { mkdirSync } from "node:fs";
import { PNG } from "pngjs";
import { expect, server, signIn, test } from "./helpers";

// One after the other, because both look at the same home page.
test.describe.configure({ mode: "serial" });

test("a question is hidden until it is published, and disappears when deleted", async ({ page, browser, account, tag }) => {
  const question = `Test question ${tag}?`;
  try {
    await signIn(page, await account("admin"));
    await page.getByRole("link", { name: "Questions" }).click();
    await page.getByRole("link", { name: "Add question" }).click();
    await page.getByLabel("Question in English").fill(question);
    await page.getByLabel("Answer in English").fill("Test answer");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Saved.")).toBeVisible();
    const home = await (await browser.newContext()).newPage();
    await home.goto("http://localhost:3300/");
    await expect(home.locator(".faq summary")).toHaveCount(5);

    await page.getByRole("link", { name: "Add question" }).click();
    await expect(page.getByLabel("Question in English"), "a new entry starts empty").toHaveValue("");
    await page.goBack();
    await page.getByRole("link", { name: question }).click();
    await page.getByLabel("Show on the website").check();
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Saved.")).toBeVisible();
    await home.reload();
    await expect(home.locator(".faq summary").last()).toHaveText(question);

    await page.getByRole("link", { name: question }).click();
    await page.locator(".delete summary").click();
    await page.getByRole("button", { name: "Yes, delete this question" }).click();
    await expect(page.getByText("Deleted.")).toBeVisible();
    await home.reload();
    await expect(home.locator(".faq summary")).toHaveCount(5);
  } finally {
    await server.from("faqs").delete().eq("question_en", question);
  }
});

test("a team member with a photo appears on the website", async ({ page, browser, account, tag }) => {
  const name = `Test person ${tag}`;
  const image = new PNG({ width: 40, height: 40 });
  image.data.fill(200);
  const picture = { name: "photo.png", mimeType: "image/png", buffer: PNG.sync.write(image) };
  try {
    await signIn(page, await account("admin"));
    await expect(page.getByRole("heading", { name: "Leads" })).toBeVisible();
    await page.goto("/admin/team/new");
    await page.getByLabel("Name").fill(name);
    await page.getByLabel("Role in English").fill("Tester");
    await page.getByLabel("Show on the website").check();
    await page.getByLabel("Photo").setInputFiles({ ...picture, name: "photo.svg", mimeType: "image/svg+xml" });
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("must be a JPG, PNG or WebP")).toBeVisible();
    await expect(page.getByLabel("Name")).toHaveValue(name);
    await page.getByLabel("Photo").setInputFiles(picture);
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Saved.")).toBeVisible();

    const home = await (await browser.newContext()).newPage();
    await home.goto("http://localhost:3300/");
    const photo = home.locator(".crew article", { hasText: name }).locator("img");
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    expect(await photo.evaluate((img: HTMLImageElement) => new URL(img.currentSrc).origin)).toBe("http://localhost:3300");

    const { data } = await server.from("team_members").select("image_path").eq("name", name).single().throwOnError();
    await page.getByRole("link", { name }).click();
    await page.locator(".delete summary").click();
    await page.getByRole("button", { name: "Yes, delete this team member" }).click();
    await expect(page.getByText("Deleted.")).toBeVisible();
    expect((await server.storage.from("media").exists(data.image_path)).data).toBe(false);
    await home.reload();
    await expect(home.locator(".crew article")).toHaveCount(5);
  } finally {
    await server.from("team_members").delete().eq("name", name);
  }
});

test("a project keeps its details, refuses a bad link and appears on the About page", async ({ page, account, tag }) => {
  const title = `Test project ${tag}`;
  try {
    await signIn(page, await account("admin"));
    await expect(page.getByRole("heading", { name: "Leads" })).toBeVisible();
    await page.goto("/admin/projects/new");
    await page.getByLabel("Title in English").fill(title);
    await page.getByLabel("Link").fill("javascript:alert(1)");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("must be a full web address")).toBeVisible();
    await page.getByLabel("Link").fill("https://example.com/work");
    await page.getByRole("button", { name: "Save" }).click();
    await page.getByRole("link", { name: title }).click();
    await expect(page.getByLabel("Link")).toHaveValue("https://example.com/work");
    const about = async (path: string) => (await page.request.get(path)).text();
    expect(await about("/about"), "still a draft").not.toContain(title);
    await page.getByLabel("Show on the website").check();
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Saved.")).toBeVisible();
    expect(await about("/about")).toContain(title);
    expect(await about("/hu/about"), "has no Hungarian title").not.toContain(title);
    await page.getByRole("link", { name: title }).click();
    await page.locator(".delete summary").click();
    await page.getByRole("button", { name: "Yes, delete this project" }).click();
    await expect(page.getByText("Deleted.")).toBeVisible();
    expect(await about("/about")).not.toContain(title);
  } finally {
    await server.from("projects").delete().eq("title_en", title);
  }
});

test("pages fit a phone and a computer", async ({ page, account, lead, tag }) => {
  mkdirSync("test-results/admin", { recursive: true });
  const { id } = await lead({ name: "Nóra Szalai", company: "Példa Kft.", message: "We need our office cleaned twice a week from March. What would it cost?" });
  await server.from("lead_notes").insert({ lead_id: id, body: "Asked for the floor plan." }).throwOnError();
  await page.goto("/admin/login");
  await page.screenshot({ path: "test-results/admin/login-1280.png" });
  await signIn(page, await account("admin"));
  await expect(page.getByRole("heading", { name: "Leads" })).toBeVisible();
  const problems: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
  for (const [name, path] of [["leads", "/admin"], ["lead", `/admin/leads/${id}`], ["team", "/admin/team"], ["edit", "/admin/faqs/new"], ["privacy", `/admin/privacy?email=${tag}@example.com`]]) {
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 850 });
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name} at ${width}`).toBe(true);
      await page.screenshot({ path: `test-results/admin/${name}-${width}.png`, fullPage: true });
    }
  }
  expect(problems).toEqual([]);
});
