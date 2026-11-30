// Entry point: validate entry.png and copy it to the output directory.
// Node stdlib only. Deterministic: same input bytes in, same output bytes out.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576; // 1 MiB cap

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  fail("MAKEFUN_OUTPUT_DIR is not set");
}

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const bytes = readFileSync(source);

// Must be a JPEG: starts with SOI (FF D8) and ends with EOI (FF D9).
if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
  fail("entry.png is not a JPEG (missing FF D8 start marker)");
}
if (bytes[bytes.length - 2] !== 0xff || bytes[bytes.length - 1] !== 0xd9) {
  fail("entry.png is truncated (missing FF D9 end marker)");
}
if (bytes.length > MAX_BYTES) {
  const kib = (bytes.length / 1024).toFixed(1);
  fail(`entry.png is ${bytes.length} bytes (${kib} KiB), over the ${MAX_BYTES} byte limit`);
}

mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.png");
copyFileSync(source, target);
console.log(`wrote ${target} (${bytes.length} bytes)`);
