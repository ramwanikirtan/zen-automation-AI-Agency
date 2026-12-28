import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const design = read("../../../design/zen-home.html");

test("the garden code is the design's, character for character", () => {
  const original = design.match(/<script>\n(\/\* Raked-sand garden[\s\S]*?)<\/script>/)![1].trimEnd();
  expect(read("../../lib/garden/garden.js")).toBe(original + "\n\nexport { GARDEN, FRAG, garden };\n");
});

test("the stylesheet is the design's, except for the font addresses", () => {
  const original = [...design.matchAll(/<style>\n([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
  const ours = read("../../styles/site.css").split("\n").slice(1).join("\n");
  const cdn = "https://cdn.jsdelivr.net/npm/@fontsource-variable/mona-sans@6.0.1/files/";
  expect(ours.replaceAll("./fonts/", cdn)).toBe(original);
});
