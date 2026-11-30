// main.ts — news-image-20261129 round 11 entry (make.fun).
// Stdlib only. The entry image is built by draw_image.py (PIL, in the
// build session) and shipped beside this file as entry.png; this program
// copies it to $MAKEFUN_OUTPUT_DIR/entry.png after validating it:
// JPEG magic bytes, an end-of-image marker, and the 1 MiB size limit.
// Deterministic: identical input bytes in, identical output bytes out.
import { copyFileSync, existsSync, readFileSync, statSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  console.error("MAKEFUN_OUTPUT_DIR is not set");
  process.exit(1);
}

const here = fileURLToPath(new URL(".", import.meta.url));
const src = join(here, "entry.png");
if (!existsSync(src)) {
  console.error("entry.png not found beside main.ts");
  process.exit(1);
}

const buf = readFileSync(src);
if (buf.length < 2 || buf[0] !== 0xff || buf[1] !== 0xd8) {
  console.error("entry.png is not a JPEG (missing SOI marker)");
  process.exit(1);
}
if (buf[buf.length - 2] !== 0xff || buf[buf.length - 1] !== 0xd9) {
  console.error("entry.png is not a complete JPEG (missing EOI marker)");
  process.exit(1);
}
if (buf.length > 1_048_576) {
  console.error(`entry.png is ${buf.length} bytes, over the 1,048,576 limit`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(src, join(outDir, "entry.png"));
console.log(`wrote entry.png (${buf.length} bytes) to ${outDir}`);
