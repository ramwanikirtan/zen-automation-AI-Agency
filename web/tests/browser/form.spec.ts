import { expect, test, type Page } from "@playwright/test";

// The test server has no keys, so nothing here can reach the database or send email.

async function fill(page: Page) {
  await page.locator("label:has(#k2)").click();
  await page.fill("#fname", "Teszt Éva");
  await page.fill("#fmail", "eva@example.com");
  await page.fill("#fco", "Példa & Co");
  await page.fill("#fmsg", "Line one\nLine two");
}

test("a failure is explained and keeps what was typed", async ({ page }) => {
  await page.goto("/");
  await fill(page);
  await page.click("#form button");
  await expect(page.locator("#sent")).toContainText("could not be sent");
  await expect(page.locator("#k2")).toBeChecked();
  await expect(page.locator("#fname")).toHaveValue("Teszt Éva");
  await expect(page.locator("#fmsg")).toHaveValue("Line one\nLine two");
  await expect(page.locator("#form button")).toBeEnabled();
});

test("the server refuses a bad address even without the browser's check", async ({ page }) => {
  await page.goto("/");
  await fill(page);
  await page.fill("#fmail", "not-an-address");
  await page.evaluate(() => { document.querySelector("form")!.noValidate = true; });
  await page.click("#form button");
  await expect(page.locator("#sent")).toContainText("Please check your name");
});

test("the trap field is out of reach for people", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("[name=website]")).not.toBeInViewport();
  await page.focus("#fmsg");
  await page.keyboard.press("Tab");
  await expect(page.locator("#form button")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("[name=website]")).not.toBeFocused();
});

test("the thank-you text appears and the form empties", async ({ page }) => {
  await page.goto("/");
  await fill(page);
  // A filled trap answers like a real success, without saving anything.
  await page.evaluate(() => { document.querySelector<HTMLInputElement>("[name=website]")!.value = "x"; });
  await page.click("#form button");
  await expect(page.locator("#sent")).toHaveText("Your message has arrived. We will answer you by email.");
  await expect(page.locator("#fname")).toHaveValue("");
});

test("works before scripts load, and never puts details in the address", async ({ browser, baseURL }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false, baseURL })).newPage();
  await page.goto("/");
  await fill(page);
  await page.click("#form button");
  await expect(page.locator("#sent")).toContainText("could not be sent");
  await expect(page.locator("#fname")).toHaveValue("Teszt Éva");
  expect(page.url()).not.toContain("eva");
});
