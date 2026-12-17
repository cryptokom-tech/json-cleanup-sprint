// Entry program for the make.fun bounty
// "JSON Cleanup Sprint: One Program, Perfect Output".
//
// The judged text is the Node.js 22 program below: it reads a JSON array of
// objects from stdin, keeps the first record for each id, sorts the survivors
// by ascending numeric id, and writes the resulting JSON array to stdout.
// This program writes that solution, as one text, to /output/entry.txt,
// where the gate and the judge read it. After writing, it reads the entry
// back, checks the 1-1000 char gate, and runs it against targeted edge
// cases, so a broken entry can never be submitted silently.
//
// Run locally with: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const solution = `// JSON cleanup: keep the first record per id, sort by numeric id.
// Reads a JSON array of objects from stdin, writes the cleaned array to stdout.
const fs = require("node:fs");

// One pass: index each record by id, keeping only the first one seen.
const seen = new Map();
for (const record of JSON.parse(fs.readFileSync(0, "utf8"))) {
  if (!seen.has(record.id)) seen.set(record.id, record);
}

// Numeric sort, never lexicographic: -2 < 3 < 10, and large safe integers
// order exactly (a - b can round to 0 near 2^53, so compare directly).
// An empty array stays empty.
const cleaned = [...seen.values()].sort((a, b) =>
  a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
process.stdout.write(JSON.stringify(cleaned));
`;

mkdirSync(outputDir, { recursive: true });
const entryPath = join(outputDir, "entry.txt");
writeFileSync(entryPath, solution, "utf8");

// Self-check: read the entry back and verify it before anyone submits it.
// 1) It is byte-identical to what we intended to write.
// 2) It is inside the 1-1000 char gate.
// 3) It actually runs: feed it a targeted edge case (duplicate id with
//    different data, negative ids, ids near 2^53, -0 vs 0, empty array)
//    and require the exact expected output.
const written = readFileSync(entryPath, "utf8");
if (written !== solution) throw new Error("entry.txt differs from solution");
if (solution.length < 1 || solution.length > 1000) {
  throw new Error(`entry is ${solution.length} chars, outside the 1-1000 gate`);
}
const probe = JSON.stringify([
  { id: 10, v: "ten" },
  { id: -2, v: "minus-two" },
  { id: 9007199254740991, v: "max" },
  { id: 10, v: "duplicate-loses" },
  { id: 0, v: "zero" },
  { id: -0, v: "neg-zero-loses" },
  { id: 3, v: "three" },
]);
const expected = JSON.stringify([
  { id: -2, v: "minus-two" },
  { id: 0, v: "zero" },
  { id: 3, v: "three" },
  { id: 10, v: "ten" },
  { id: 9007199254740991, v: "max" },
]);
const actual = execFileSync(process.execPath, ["-e", written], {
  input: probe,
  encoding: "utf8",
});
if (actual !== expected) {
  throw new Error(`self-check failed: got ${actual}, want ${expected}`);
}
if (execFileSync(process.execPath, ["-e", written], { input: "[]", encoding: "utf8" }) !== "[]") {
  throw new Error("self-check failed: empty array must stay []");
}
console.log(`entry.txt verified: ${solution.length} chars, edge cases pass`);
