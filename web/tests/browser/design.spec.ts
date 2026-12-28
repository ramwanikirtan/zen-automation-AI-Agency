import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { expect, test, type Browser, type Page } from "@playwright/test";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

// Opens the approved design and the website side by side and compares them.

const DESIGN = pathToFileURL(resolve(__dirname, "../../../design/zen-home.html")).href;
const OUT = resolve(__dirname, "../../test-results/compare");
mkdirSync(OUT, { recursive: true });

async function open(browser: Browser, url: string, options: { frozen?: boolean; reducedMotion?: "reduce"; recordEmail?: boolean } = {}) {
  const { viewport, baseURL } = test.info().project.use;
  const context = await browser.newContext({ viewport, baseURL, reducedMotion: options.reducedMotion });
  // The design loads its fonts from a CDN. Ours are the same files, so a slow network cannot affect the result.
  await context.route("https://cdn.jsdelivr.net/**", (route) =>
    route.fulfill({
      path: resolve(__dirname, "../../styles/fonts", route.request().url().split("/").pop()!),
      headers: { "access-control-allow-origin": "*", "content-type": "font/woff2" },
    }));
  // Never open the email app of whoever runs the tests: store the link instead of following it.
  let swapped = 0;
  if (options.recordEmail) {
    await context.route(/zen-home\.html$|\/_next\/static\/.*\.js/, async (route) => {
      const url = route.request().url();
      const code = url.startsWith("file:") ? readFileSync(fileURLToPath(url), "utf8") : await (await route.fetch()).text();
      swapped += code.split("location.href=`mailto:").length - 1;
      await route.fulfill({
        body: code.replaceAll("location.href=`mailto:", "window.emailLink=`mailto:"),
        contentType: url.startsWith("file:") ? "text/html; charset=utf-8" : "text/javascript; charset=utf-8",
      });
    });
  }
  const page = await context.newPage();
  if (options.frozen) await page.addInitScript(() => { window.KEEP = true; });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  if (options.recordEmail) expect(swapped, "the email link must be recorded, not opened").toBe(1);
  return page;
}

const openBoth = (browser: Browser, options?: Parameters<typeof open>[2]) =>
  Promise.all([open(browser, DESIGN, options), open(browser, "/", options)]);

async function setMoment(page: Page, u: number) {
  await page.evaluate((value) => { window.U = value; dispatchEvent(new Event("resize")); }, u);
  await page.waitForTimeout(400);
}

/** Waits until smooth scrolling and one-off animations have ended. */
async function settle(page: Page) {
  await page.evaluate(async () => {
    const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));
    for (let last = -1, calm = 0; calm < 8; last = scrollY) {
      await pause(80);
      await new Promise(requestAnimationFrame);
      calm = scrollY === last ? calm + 1 : 0;
    }
  });
}

/** Every element with its words, attributes, position and full computed style. */
async function snapshot(page: Page) {
  // Sent as one string, which is many times faster than sending the objects.
  const json: string = await page.evaluate(() => {
    for (const a of document.getAnimations()) {
      if (a.effect?.getComputedTiming().endTime === Infinity) a.cancel(); else a.finish();
    }
    // The CSS compiler adds two variables of its own, which nothing uses.
    const standard = [...getComputedStyle(document.body)].filter((p) => !p.startsWith("--"));
    const own = ["--w", "--b", "--f", "--c", "--g", "--n", "--h", "--stem", "--night", "--night2", "--plum", "--sun", "--sand", "--sky", "--mist", "--ink", "--soft", "--line", "--ok"];
    const styles = (el: Element, pseudo?: string) => {
      const s = getComputedStyle(el, pseudo);
      const all: Record<string, string> = {};
      for (const p of standard) all[p] = s.getPropertyValue(p);
      for (const p of own) all[p] = s.getPropertyValue(p);
      // It also shortens "background: none", which moves an image that is not there.
      if (all["background-image"] === "none" && all["background-position"] === "0% 0%") all["background-position"] = "0px 0px";
      return all;
    };
    return JSON.stringify([...document.body.querySelectorAll("*")]
      .filter((el) => !el.matches("script,style,link,template,next-route-announcer,[hidden]"))
      .map((el) => {
        const r = el.getBoundingClientRect();
        const attributes = Object.fromEntries(
          [...el.attributes].filter((a) => a.name !== "style" && a.value !== "").map((a) => [a.name, a.value]),
        );
        const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").replace(/\s+/g, " ").trim();
        const pseudo = ["::before", "::after"].map((p) => (getComputedStyle(el, p).content === "none" ? null : styles(el, p)));
        return {
          tag: el.tagName, text, attributes,
          box: [r.x, r.y, r.width, r.height].map((n) => Math.round(n * 10) / 10),
          style: styles(el), pseudo,
        };
      }));
  });
  return json;
}

type Snapshot = {
  tag: string;
  text: string;
  attributes: Record<string, string>;
  box: number[];
  style: Record<string, string>;
  pseudo: (Record<string, string> | null)[];
}[];

function differences(a: Snapshot, b: Snapshot) {
  const found: string[] = a.length === b.length ? [] : [`element count: ${a.length} / ${b.length}`];
  const compare = (where: string, x: unknown, y: unknown) => {
    if (x && y && typeof x === "object" && typeof y === "object") {
      for (const key of new Set([...Object.keys(x), ...Object.keys(y)])) {
        compare(`${where}.${key}`, (x as Record<string, unknown>)[key], (y as Record<string, unknown>)[key]);
      }
    } else if (x !== y) found.push(`${where}: ${x} / ${y}`);
  };
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    compare(`${i} ${a[i].tag}.${a[i].attributes.class ?? ""}`, a[i], b[i]);
  }
  return found;
}

async function expectSame(design: Page, site: Page, step: string) {
  const [x, y] = await Promise.all([snapshot(design), snapshot(site)]);
  const a: Snapshot = JSON.parse(x);
  expect(a.length, step).toBeGreaterThan(300);
  const found = x === y ? [] : differences(a, JSON.parse(y));
  expect.soft(found.slice(0, 25), `${step}: ${found.length} differences`).toEqual([]);
}

/**
 * The design places its cards once with a fallback font, before Mona Sans arrives, and Chrome
 * keeps drawing them on that sub-pixel grid. Repainting puts both pages on the final one.
 */
async function repaintCards(page: Page) {
  const display = (value: string) => page.evaluate((v) => { document.getElementById("jobs")!.style.display = v; }, value);
  await display("none");
  await page.waitForTimeout(150);
  await display("");
  await page.waitForTimeout(700);
}

async function expectSamePixels(design: Page, site: Page, name: string) {
  const shot = (page: Page) => page.screenshot({ fullPage: true, animations: "disabled" });
  const files = await Promise.all([shot(design), shot(site)]);
  const file = `${OUT}/${test.info().project.name}-${name}`;
  writeFileSync(`${file}-design.png`, files[0]);
  writeFileSync(`${file}-site.png`, files[1]);
  if (files[0].equals(files[1])) return console.log(`${test.info().project.name} ${name}: identical files`);
  const [a, b] = files.map((buffer) => PNG.sync.read(buffer));
  expect([b.width, b.height]).toEqual([a.width, a.height]);
  const diff = new PNG({ width: a.width, height: a.height });
  const count = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.05, includeAA: true });
  console.log(`${test.info().project.name} ${name}: ${count} of ${a.width * a.height} pixels differ`);
  if (count) writeFileSync(`${file}-diff.png`, PNG.sync.write(diff));
  expect.soft(count, name).toBe(0);
}

// Several moments share one page, because opening a page means compiling the garden.
for (const moments of [[0, 0.13, 0.4], [0.7, 1]]) {
  test(`same pixels and elements at moments ${moments.join(", ")}`, async ({ browser }) => {
    const [design, site] = await openBoth(browser, { frozen: true });
    for (const u of moments) {
      await Promise.all([setMoment(design, u), setMoment(site, u)]);
      await expectSame(design, site, `moment ${u}`);
      await Promise.all([repaintCards(design), repaintCards(site)]);
      await expectSamePixels(design, site, `night-${u}`);
    }
  });
}

test("same page with reduced motion", async ({ browser }) => {
  const [design, site] = await openBoth(browser, { reducedMotion: "reduce" });
  await expectSame(design, site, "reduced motion");
});

for (const part of ["choosing jobs", "keyboard and approval"]) test(`same morning report: ${part}`, async ({ browser }) => {
  const pages = await openBoth(browser, { frozen: true });
  const both = (action: (page: Page) => Promise<unknown>) => Promise.all(pages.map(action));
  const check = async (step: string) => {
    await both(settle);
    const [a, b] = await both((p) => p.evaluate(() => [document.activeElement?.id, Math.round(scrollY)]));
    expect(b, `${step}: focus and scroll`).toEqual(a);
    await expectSame(pages[0], pages[1], step);
  };
  if (part === "choosing jobs") {
    for (const i of [1, 2, 3, 4, 5, 0]) {
      await both((p) => p.locator(`#run${i}`).click());
      await check(`job ${i}`);
    }
    return;
  }
  await both((p) => p.locator("#later").click());
  await check("keep for later");
  await both((p) => p.keyboard.press("ArrowUp"));
  await check("arrow up");
  await both((p) => p.keyboard.press("ArrowUp"));
  await check("arrow up, round to the last job");
  await both((p) => p.keyboard.press("ArrowDown"));
  await check("arrow down, round to the first job");
  await both((p) => p.locator("#ok").click());
  await check("approve");
});

for (const part of ["menu and scrolling", "questions and form"]) test(`same ${part}`, async ({ browser }) => {
  const pages = await openBoth(browser, { frozen: true });
  const both = (action: (page: Page) => Promise<unknown>) => Promise.all(pages.map(action));
  const check = async (step: string) => {
    await both(settle);
    await expectSame(pages[0], pages[1], step);
  };
  if (part === "questions and form") {
    for (let i = 0; i < 5; i++) await both((p) => p.locator("summary").nth(i).click());
    await check("questions toggled");
    await both((p) => p.locator("label:has(#k2)").click());
    await both((p) => p.locator("#fname").focus());
    await check("form choice and focus");
    await both((p) => p.setViewportSize({ width: 1100, height: 800 }));
    await check("resized");
    return;
  }
  if (await pages[0].locator("#burger").isVisible()) {
    await both((p) => p.locator("#burger").click());
    await check("menu open");
    await both((p) => p.locator("#menu a").nth(1).click());
    await check("menu link");
  }
  await both((p) => p.locator(".hero .btn").first().hover());
  await check("button hover");
  for (const id of ["services", "process", "people", "questions", "contact"]) {
    await both((p) => p.evaluate((target) => document.getElementById(target)!.scrollIntoView({ behavior: "instant" }), id));
    await check(`scrolled to ${id}`);
  }
});

test("the form prepares the same email", async ({ browser }) => {
  const pages = await openBoth(browser, { frozen: true, recordEmail: true });
  const links = await Promise.all(pages.map(async (page) => {
    await page.fill("#fname", "Teszt Éva");
    await page.fill("#fmail", "eva@example.com");
    await page.fill("#fco", "Példa & Co");
    await page.fill("#fmsg", "Line one\nLine two");
    await settle(page);
    await page.locator("#form button").click();
    await settle(page);
    return page.evaluate(() => (window as unknown as { emailLink?: string }).emailLink);
  }));
  expect(links[0]).toContain("mailto:");
  expect(links[1]).toBe(links[0]);
  await expectSame(pages[0], pages[1], "after sending");
});

test("the live garden runs at the design's pace without errors", async ({ browser }) => {
  test.skip(test.info().project.name === "768", "the narrow layout is covered at 390");
  const errors: string[] = [];
  const site = await open(browser, "/");
  site.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  site.on("pageerror", (e) => errors.push(e.message));
  const read = (page: Page) => page.evaluate(() => ({
    time: document.getElementById("time")!.textContent!,
    cards: [...document.querySelectorAll(".job")].filter((c) => c.classList.contains("on")).length,
  }));
  const minutes = (t: string) => { const [h, m] = t.split(":").map(Number); return (h * 60 + m + 120) % 1440; };
  const start = await read(site), from = Date.now();
  await site.waitForTimeout(9000);
  const end = await read(site), seconds = (Date.now() - from) / 1000;
  // 510 minutes pass in 90% of a 24 second night. Slow frames are capped, so it may lag a little.
  const pace = (minutes(end.time) - minutes(start.time)) / seconds;
  console.log(`${test.info().project.name} live: ${start.time} to ${end.time}, ${pace.toFixed(1)} of 23.6 minutes a second`);
  expect(pace).toBeGreaterThan(12);
  expect(pace).toBeLessThan(26);
  expect(end.cards).toBeGreaterThan(0);

  await site.evaluate(() => document.querySelector(".cal")!.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(site.locator(".t:has(.cal)")).toHaveClass(/on/);
  const paused = await read(site);
  await site.waitForTimeout(1000);
  expect((await read(site)).time, "the garden pauses when out of view").toBe(paused.time);
  expect(errors).toEqual([]);
});

test("fonts and everything else load from our own site", async ({ page }) => {
  const outside: string[] = [];
  page.on("request", (r) => { if (!r.url().startsWith("http://localhost:3100") && !r.url().startsWith("data:")) outside.push(r.url()); });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").length)).toBe(2);
  expect(outside).toEqual([]);
});
