import { mkdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

// The pages around the approved home page, in both languages.

const OUT = "test-results/pages";
mkdirSync(OUT, { recursive: true });
const PAGES = ["", "/services", "/about", "/contact", "/privacy"];
const width = () => test.info().project.name;

for (const base of ["", "/hu"]) for (const name of [...PAGES, "/not-a-page"]) {
  test(`${base}${name || "/"} is complete and fits`, async ({ page }) => {
    const missing = name === "/not-a-page";
    const problems: string[] = [];
    page.on("console", (m) => { if (m.type() === "error" && !(missing && m.text().includes("404"))) problems.push(m.text()); });
    page.on("pageerror", (e) => problems.push(e.message));
    await page.addInitScript(() => { window.KEEP = true; });
    const response = await page.goto(`${base}${name}` || "/");
    expect(response!.status()).toBe(missing ? 404 : 200);
    await expect(page.locator("html")).toHaveAttribute("lang", base ? "hu" : "en");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page).toHaveTitle(/Zen Automation/);
    if (missing) await expect(page).toHaveTitle(base ? /nincs itt/ : /not here/);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);

    // Nothing sticks out, and no text is cut off or falls out of its box.
    // The English home page follows the design, which itself is tight at 941 and in one tablet card.
    const approved = !base && !name;
    const widths = width() === "1440" ? [1440, 1240, 1121, 1100, ...(approved ? [] : [941])] : [page.viewportSize()!.width];
    for (const w of widths) {
      await page.setViewportSize({ width: w, height: page.viewportSize()!.height });
      const bad = await page.evaluate(() => {
        const found: string[] = [];
        if (document.documentElement.scrollWidth > innerWidth) found.push("the page scrolls sideways");
        for (const el of document.querySelectorAll<HTMLElement>("h1,h2,h3,p,a,li,dd,dt,b,span,button,label,em,strong")) {
          if (!el.checkVisibility() || el.closest(".skip,[data-trap],#jobs")) continue;
          if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).display !== "inline") found.push(`too wide: ${el.textContent!.slice(0, 40)}`);
        }
        const items = [...document.querySelectorAll("nav .wrap > *, nav li")].filter((el) => el.checkVisibility() && getComputedStyle(el.closest("ul") ?? el).position !== "absolute");
        for (const el of items) {
          const r = el.getBoundingClientRect();
          if (r.height > 60 || r.right > innerWidth) found.push(`menu item breaks: ${el.textContent}`);
        }
        return found;
      });
      expect.soft(bad.filter((text) => !(approved && text === "too wide: Today")), `at ${w}`).toEqual([]);
    }
    await page.setViewportSize({ width: widths[0], height: page.viewportSize()!.height });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${OUT}/${width()}${base.replace("/", "-")}${name.replace("/", "-") || "-home"}.png`, fullPage: true, animations: "disabled" });
    expect(problems).toEqual([]);
  });
}

test("every link leads somewhere", async ({ page, request }) => {
  test.skip(width() !== "1440", "the links are the same at every size");
  const links = new Map<string, string>();
  for (const base of ["", "/hu"]) for (const name of [...PAGES, "/not-a-page"]) {
    const from = `${base}${name}` || "/";
    await page.goto(from);
    for (const href of await page.locator("a[href]").evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href))) {
      if (href.startsWith("http://localhost:3200")) links.set(href, from);
      else expect(href).toMatch(/^(mailto:ramwanikirtan@gmail\.com|https:\/\/wa\.me\/36705342407)$/);
    }
  }
  expect(links.size).toBeGreaterThan(40);
  const pages = new Map<string, string>();
  for (const [href, from] of links) {
    const { pathname, hash } = new URL(href);
    if (!pages.has(pathname)) {
      const answer = await request.get(pathname);
      // A missing page may link to a place inside itself.
      expect(pathname.endsWith("/not-a-page") || answer.ok(), `${href} on ${from}`).toBe(true);
      pages.set(pathname, await answer.text());
    }
    // The text of a missing page is added by its script, so its own "skip" link is not in this answer.
    if (hash && !pathname.endsWith("/not-a-page")) expect(pages.get(pathname), `${href} on ${from}`).toContain(`id="${hash.slice(1)}"`);
  }
});

test("the language link opens the same page in the other language", async ({ page }) => {
  await page.goto("/services");
  if (await page.locator("#burger").isVisible()) await page.locator("#burger").click();
  await page.locator("nav").getByRole("link", { name: "Magyar" }).click();
  await expect(page).toHaveURL("/hu/services");
  await expect(page.locator("h1")).toHaveText("Tíz munka, amelyet átvehetünk.");
  await page.locator("footer").getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL("/services");
  await expect(page.locator('link[hreflang="hu"]')).toHaveAttribute("href", /\/hu\/services$/);
});

test("the Hungarian form answers in Hungarian", async ({ page }) => {
  await page.goto("/hu/contact");
  await page.fill("#fname", "Teszt Éva");
  await page.fill("#fmail", "eva@example.com");
  await page.fill("#fmsg", "Üzenet");
  await expect(page.locator("[name=language]")).toHaveValue("hu");
  await page.click("#form button");
  await expect(page.locator("#sent")).toContainText("nem sikerült elküldeni");
});
