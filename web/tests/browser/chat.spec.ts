import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { chat as words } from "../../content/chat";

// The chat window. The answers are made up here, so no AI is asked.

const OUT = "test-results/chat";
mkdirSync(OUT, { recursive: true });
const shot = (page: Page, name: string) => page.screenshot({ path: `${OUT}/${test.info().project.name}-${name}.png`, animations: "disabled" });
const phone = () => test.info().project.name === "390";

interface Asked { history: { role: string; content: string }[]; signature: string; question: string; language: string }

/** Answers every question with the same result and keeps what was asked. */
async function fake(page: Page, result: (asked: Asked) => object) {
  const all: Asked[] = [];
  await page.route("**/api/chat", async (route) => {
    const asked = route.request().postDataJSON() as Asked;
    all.push(asked);
    await route.fulfill({ json: result(asked) });
  });
  return all;
}
const says = (content: string, person = false) => ({ history, question }: Asked) =>
  ({ history: [...history, { role: "user", content: question }, { role: "assistant", content }], signature: `signed-${history.length}`, person });

async function start(page: Page, address: string, language: "en" | "hu" = "en") {
  await page.addInitScript(() => { window.KEEP = true; });
  await page.goto(address);
  await page.getByRole("button", { name: words.open[language] }).click();
  return page.getByRole("dialog");
}

for (const [address, language] of [["/", "en"], ["/hu/services", "hu"]] as const) {
  test(`${address}: says it is an AI, answers and remembers`, async ({ page }) => {
    const all = await fake(page, says("Yes. <b>We</b> connect to Gmail."));
    const chat = await start(page, address, language);
    await expect(chat.locator(".ai").first()).toHaveText(words.hello[language]);
    await expect(chat).toContainText(words.notPerson[language]);
    const input = chat.getByLabel(words.question[language], { exact: true });
    await expect(input).toBeFocused();
    await shot(page, `${language}-start`);
    await input.fill("Gmail?");
    await input.press("Enter");
    await expect(chat.locator(".ai").last()).toContainText("<b>We</b> connect");
    await expect(input).toHaveValue("");
    await input.fill("And WhatsApp?");
    await chat.getByRole("button", { name: words.send[language], exact: true }).click();
    await expect(chat.locator(".me")).toHaveCount(2);
    expect(all[1]).toMatchObject({ question: "And WhatsApp?", language, signature: "signed-0", history: [{ content: "Gmail?" }, {}] });
    await shot(page, `${language}-answers`);

    // It survives a change of page in the same tab.
    await page.goto(language === "hu" ? "/hu/about" : "/about");
    await page.getByRole("button", { name: words.open[language] }).click();
    await expect(page.getByRole("dialog").locator(".me")).toHaveCount(2);
  });
}

test("offers a person, and details need consent", async ({ page }) => {
  await fake(page, says("I do not know that. A person can answer it.", true));
  const chat = await start(page, "/services");
  await chat.getByLabel("Your question").fill("What does it cost exactly?");
  await chat.getByLabel("Your question").press("Enter");
  await expect(chat.getByRole("link", { name: "ramwanikirtan@gmail.com" })).toBeVisible();
  await shot(page, "person");
  await chat.getByRole("button", { name: "Leave your details" }).click();
  await expect(chat.getByLabel("What would you like to know?")).toHaveValue("What does it cost exactly?");
  await expect(chat.getByRole("checkbox")).not.toBeChecked();
  await chat.getByLabel("Your name").fill("Teszt Éva");
  await chat.getByLabel("Work email").fill("eva@example.com");
  await chat.locator(".details").scrollIntoViewIfNeeded();
  await shot(page, "details");

  let posts = 0;
  page.on("request", (request) => { if (request.method() === "POST") posts++; });
  await chat.getByRole("button", { name: "Send to a person" }).click();
  expect(posts).toBe(0);
  // Also refused by the server, when the browser's own check is switched off.
  await chat.locator("form.details").evaluate((form: HTMLFormElement) => { form.noValidate = true; });
  await chat.getByRole("button", { name: "Send to a person" }).click();
  await expect(chat.locator(".outcome")).toContainText("tick the box");
  await expect(chat.getByLabel("Your name")).toHaveValue("Teszt Éva");
  // The made-up chat in this test is not signed by the server, so it is refused too.
  await chat.getByRole("checkbox").check();
  await chat.getByRole("button", { name: "Send to a person" }).click();
  await expect(chat.locator(".outcome")).toContainText("Please check your name");
});

test("a problem keeps the question and shows other ways", async ({ page }) => {
  let problem = "busy";
  await fake(page, () => ({ problem }));
  const chat = await start(page, "/contact"), input = chat.getByLabel("Your question");
  await input.fill("Hello?");
  await input.press("Enter");
  await expect(chat.locator(".problem")).toContainText("try again in a minute");
  await expect(input).toHaveValue("Hello?");
  problem = "off";
  await input.press("Enter");
  await expect(chat.locator(".problem")).toContainText("not available");
  await expect(chat.locator(".people")).toBeVisible();
  problem = "full";
  await input.press("Enter");
  await expect(input).toHaveCount(0);
  await chat.getByRole("button", { name: "Start a new chat" }).click();
  await expect(input).toBeFocused();
  await expect(chat.locator(".problem")).toHaveCount(0);
});

test("works with the keyboard and fits the screen", async ({ page }) => {
  await fake(page, says("Word ".repeat(120) + "x".repeat(200)));
  const chat = await start(page, "/");
  await chat.getByLabel("Your question").fill("y".repeat(600));
  await expect(chat.getByLabel("Your question")).toHaveValue("y".repeat(500));
  await chat.getByLabel("Your question").press("Enter");
  await expect(chat.locator(".me")).toHaveCount(1);
  await chat.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const size = await chat.evaluate((el) => ({ box: el.getBoundingClientRect().toJSON(), wide: el.scrollWidth > el.clientWidth || el.querySelector(".log")!.scrollWidth > el.clientWidth, w: innerWidth, h: innerHeight }));
  expect(size.wide).toBe(false);
  expect(size.box.left).toBeGreaterThanOrEqual(0);
  expect(size.box.top).toBeGreaterThanOrEqual(0);
  expect(size.box.bottom).toBeLessThanOrEqual(size.h);
  if (phone()) expect(size.box.width).toBe(size.w);
  await page.keyboard.press("Escape");
  await expect(chat).toBeHidden();
  await expect(page.getByRole("button", { name: "Ask our AI" })).toBeFocused();
});

test("without a key the server says the AI is off", async ({ request }) => {
  const ask = (data: unknown, type = "application/json") => request.post("/api/chat", { data: JSON.stringify(data), headers: { "content-type": type } }).then((r) => r.json());
  const good = { history: [], signature: "", question: "Hi", language: "en" };
  expect(await ask(good)).toEqual({ problem: "off" });
  expect(await ask({ ...good, signature: "x" })).toEqual({ problem: "invalid" });
  expect(await ask(good, "text/plain")).toEqual({ problem: "invalid" });
});
