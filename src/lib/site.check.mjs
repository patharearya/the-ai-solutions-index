// Run: node src/lib/site.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { money, slugOf, splitName } from "./site.js";

const expected = {
  "ASI (formerly Air Space Intelligence)": ["ASI", "formerly Air Space Intelligence"],
  "Air (formerly Govini)": ["Air", "formerly Govini"],
  "Character.ai (sold in bankruptcy, Dec 2026)": ["Character.ai", "sold in bankruptcy, Dec 2026"],
  "Current (formerly Crete Professionals Alliance)": ["Current", "formerly Crete Professionals Alliance"],
  "Hyphenate (formerly Maximor)": ["Hyphenate", "formerly Maximor"],
  "Scale AI (Physical AI Data Engine)": ["Scale AI", "Physical AI Data Engine"],
  "Vantaca (powered by HOAi)": ["Vantaca", "powered by HOAi"],
};

// Every bracketed name in the real data must be one of these, and split as expected.
const problems = JSON.parse(readFileSync(new URL("../../website-data/solutions.json", import.meta.url), "utf8"));
const names = new Set(problems.flatMap((p) => p.startups.map((s) => s.name)));
const bracketed = [...names].filter((n) => n.includes("("));
assert.deepEqual(bracketed.sort(), Object.keys(expected).sort());
for (const [raw, [name, note]] of Object.entries(expected)) assert.deepEqual(splitName(raw), { name, note });
for (const n of names) if (!n.includes("(")) assert.deepEqual(splitName(n), { name: n, note: null });

assert.equal(money(130000000), "$130 million");
assert.equal(money(3600000000), "$3.6 billion");
assert.equal(money(null), "Amount not disclosed");
// Every entry needs its own title, short enough for the city card.
const titles = JSON.parse(readFileSync(new URL("../../website-data/titles.json", import.meta.url), "utf8"));
assert.deepEqual(Object.keys(titles).sort(), problems.map((p) => p.id).sort());
assert.equal(new Set(Object.values(titles)).size, problems.length, "two pages share a title");
for (const [id, t] of Object.entries(titles)) assert.ok(t && t.length <= 70, `${id}: title missing or over 70 characters`);
assert.equal(slugOf("Bacterial or viral? A drug's test"), "bacterial-or-viral-a-drugs-test");
assert.equal(new Set(Object.values(titles).map(slugOf)).size, problems.length, "two pages share an address");
console.log(`ok: ${problems.length} titles, ${names.size} names, ${bracketed.length} with notes`);
