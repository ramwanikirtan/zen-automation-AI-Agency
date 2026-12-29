import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { homeEn } from "../../content/home";
import { homeHu } from "../../content/home.hu";
import { serviceDetails } from "../../content/services";

/** The structure without the words. */
const shape = (value: unknown): unknown =>
  Array.isArray(value) ? value.map(shape)
    : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]))
      : typeof value;

test("the Hungarian home page has everything the English one has", () => {
  expect(shape(homeHu)).toEqual(shape(homeEn));
  const settings = ({ hero, morning, footer, nav }: typeof homeEn) => [
    hero.jobs.map(({ at, icon, colour }) => [at, icon, colour]), morning.jobs.map((job) => job.time),
    footer.links.map((link) => link.href), nav.links.map((link) => link.href)];
  expect(settings(homeHu)).toEqual(settings(homeEn));
});

test("the ten services are in the order of the home page", () => {
  expect(Object.keys(serviceDetails)).toEqual(Object.keys(homeEn.services).slice(2));
});

test("the database steps carry all published English and Hungarian questions", () => {
  const sql = [
    readFileSync(new URL("../../supabase/migrations/20261228180000_hungarian_questions.sql", import.meta.url), "utf8"),
    readFileSync(new URL("../../supabase/migrations/20261229120000_common_agency_faqs.sql", import.meta.url), "utf8"),
  ].join("\n");
  homeHu.faq.items.forEach((item, i) => {
    for (const text of [homeEn.faq.items[i].question, item.question, item.answer]) expect(sql).toContain(`'${text}'`);
  });
});
