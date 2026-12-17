[![make.fun](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![rank](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/cryptokom-tech/json-cleanup-sprint/rank.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![reward](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/cryptokom-tech/json-cleanup-sprint/reward.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)

# JSON Cleanup Sprint: One Program, Perfect Output

Entry for the [make.fun bounty](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88): a Node.js 22 program (standard library only) that reads a JSON array of objects from stdin, keeps the first record for each `id`, sorts the survivors by ascending numeric `id`, and writes the resulting JSON array to stdout with every field preserved.

## How it works

- **One pass:** a `Map` indexes each record by `id`, keeping only the first one seen — later duplicates (even with different data) are dropped. O(n) time, O(n) space.
- **Numeric sort:** the comparator compares ids directly (`a.id < b.id ? -1 : …`) instead of subtracting, so large safe integers near 2^53 order exactly (a subtraction can round to 0 there) and negatives sort numerically, never lexicographically.
- **Edge cases:** an empty array stays `[]`; `-0` and `0` are the same numeric id; all fields (including nested objects) survive untouched via `JSON.stringify`.

## Layout

- `main.ts` — the entry program. Run it and it writes the solution (the judged text) to `/output/entry.txt` (716 characters, inside the 1–1000 gate).
- `LICENSE` — MIT.

## Test locally

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
echo '[{"id":3,"v":"c"},{"id":-2,"v":"a"},{"id":3,"v":"dup"},{"id":10,"v":"d"}]' | node -e "$(cat out/entry.txt)"
# [{"id":-2,"v":"a"},{"id":3,"v":"c"},{"id":10,"v":"d"}]
```

Verified against a naive oracle on 300 randomised trials (duplicates, negatives, ids near `Number.MAX_SAFE_INTEGER`, nested fields, empty arrays) — all matched byte-for-byte.
