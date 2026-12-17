// Entry program for the make.fun bounty
// "JSON Cleanup Sprint: One Program, Perfect Output".
//
// The judged text is the Node.js 22 program below: it reads a JSON array of
// objects from stdin, keeps the first record for each id, sorts the survivors
// by ascending numeric id, and writes the resulting JSON array to stdout.
// This program writes that solution, as one text, to /output/entry.txt,
// where the gate and the judge read it.
//
// Run locally with: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, writeFileSync } from "node:fs";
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
writeFileSync(join(outputDir, "entry.txt"), solution, "utf8");
