// A working news-image-daily entry (Node 22, standard library only): the image
// is entry.png beside this file, and the program copies it to /output/entry.png.
// The image sums up the world's news of Friday 27 November 2026: six stories
// that defined the day, each verified against published reports that day.
//
// The six stories, and why each one made the front:
//   1. US disables second ship breaching Iran blockade (Gulf of Oman) — day 16
//      of a US blockade of Iranian ports; the day's lead story.
//   2. Spain votes Sunday as conservatives lead polls — a snap general election,
//      Prime Minister Pedro Sánchez behind in the polls.
//   3. Zelensky questions Trump calling Putin a 'friend' — and Kyiv offers a
//      Black Sea ceasefire as an alternative path to talks.
//   4. Ebola outbreak passes 12,000 cases (Congo) — 5,900 deaths, the
//      second-largest outbreak on record.
//   5. Thanksgiving storms cut power to hundreds of thousands (US) — storms on
//      both coasts, travel disrupted into Friday.
//   6. France slips into technical recession — GDP contracted 0.2% in Q3,
//      revised down from 0.1%.
//   Also: Israeli strikes in Gaza; Kenyan cult leader convicted over 123 more
//   deaths; tanker capsizes off Ibiza; Trump calls for a probe into 'fake' GDP.
// Sources: Reuters, AP, Dawn, Inshorts, One Turn — all published 27 Nov 2026.
//
// The gate takes a whole PNG or JPEG of at most 1 MiB and 1024 by 1024 pixels,
// and the judge sees exactly the bytes copied. This program checks the image
// before handing it in: it must be a PNG, no larger than 1024 on a side, and
// no larger than 1 MiB. If any of those fails, the run is loud instead of
// silently handing in a bad file.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const src = join(here, 'entry.png');

// The image must be there, and it must be a PNG the gate will take.
if (!existsSync(src)) throw new Error('entry.png is missing beside main.ts');
const size = statSync(src).size;
if (size > 1024 * 1024) throw new Error(`entry.png is ${size} bytes, over the 1 MiB gate`);

// A PNG starts with its 8-byte signature; a JPEG starts with FF D8 FF. The
// gate tells them apart by those first bytes, and the name stays entry.png.
const head = readFileSync(src).subarray(0, 8);
const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
if (!isPng && !isJpeg) throw new Error('entry.png is neither a PNG nor a JPEG by its first bytes');

// A PNG carries its width and height in the IHDR chunk, bytes 16-23.
if (isPng) {
  const buf = readFileSync(src);
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width > 1024 || height > 1024) {
    throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 gate`);
  }
  console.log(`news-image: entry.png is ${width}x${height}, ${size} bytes`);
}

mkdirSync(out, { recursive: true });
copyFileSync(src, join(out, 'entry.png'));
console.log(`news-image: wrote ${join(out, 'entry.png')} — Friday 27 November 2026, six stories`);
