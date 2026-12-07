#!/usr/bin/env node
/**
 * Downloads a title-relevant photo for every seeded product.
 *
 * - Searches Openverse (CC-licensed images) using keywords derived from the
 *   product title.
 * - Saves the images to public/products/.
 * - Writes scripts/product-images.json (title -> local image path), which
 *   seed-products.mjs picks up automatically.
 *
 * Usage: npm run seed:images
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT, "public", "products");
const SEED_JSON = path.join(__dirname, "products-seed.json");
const OUTPUT_JSON = path.join(__dirname, "product-images.json");

fs.mkdirSync(PUBLIC_DIR, { recursive: true });

/* ------------------------------------------------------------------ */
/*  Title -> search query rules (first match wins, specific first)      */
/* ------------------------------------------------------------------ */
const RULES = [
  // Backpacks & bags (before "laptop" so "Laptop Backpack" matches)
  [/laptop backpack|rucksack|backpack|school bag|sling|crossbody/i, "backpack"],
  [/camera backpack/i, "camera backpack"],

  // Sports (before furniture so "Table Tennis" doesn't match "table")
  [/badminton/i, "badminton racket"],
  [/cricket bat/i, "cricket bat"],
  [/football/i, "football"],
  [/basketball/i, "basketball"],
  [/table tennis/i, "table tennis racket"],
  [/skating/i, "inline skates"],
  [/yoga mat/i, "yoga mat"],
  [/dumbbell/i, "dumbbell"],
  [/chess/i, "chessboard"],
  [/carrom/i, "carrom board"],
  [/helmet/i, "bicycle helmet"],
  [/jump rope|resistance band/i, "jump rope"],

  // Furniture & room items
  [/bean bag/i, "bean bag chair"],
  [/bar stool/i, "bar stool"],
  [/shoe rack/i, "shoe rack"],
  [/almirah|wardrobe/i, "wardrobe"],
  [/sofa/i, "sofa"],
  [/coffee table/i, "coffee table"],
  [/mattress/i, "mattress"],
  [/fridge/i, "refrigerator"],
  [/curtain/i, "curtains"],
  [/lamp/i, "desk lamp"],
  [/bookshelf/i, "bookshelf"],
  [/bedside table/i, "bedside table"],
  [/study desk|desk/i, "desk"],
  [/chair/i, "office chair"],

  // Tech
  [/kindle/i, "ebook reader"],
  [/ipad|tablet/i, "tablet computer"],
  [/mx master|mouse/i, "computer mouse"],
  [/keychron|keyboard/i, "mechanical keyboard"],
  [/monitor/i, "computer monitor"],
  [/hard drive|hdd/i, "external hard drive"],
  [/raspberry pi/i, "raspberry pi"],
  [/power bank/i, "power bank"],
  [/calculator/i, "scientific calculator"],
  [/airpods|buds|65t|earbud/i, "earbuds"],
  [/neckband/i, "earphones"],
  [/xm4|hd 599|m40x|hesh|rockerz|tune 760|jabra elite|gaming headset|headphone/i, "headphones"],
  [/macbook|ideapad|inspiron|pavilion|vivobook/i, "laptop"],

  // Stationery
  [/notebook/i, "notebook"],
  [/fineliner|marker|highlighter|pen set/i, "pens"],
  [/mechanical pencil|pencil set/i, "pencils"],
  [/drawing board/i, "drawing board"],
  [/whiteboard/i, "whiteboard"],
  [/geometry|compass box/i, "geometry set"],
  [/sticky notes|index tabs/i, "sticky notes"],
  [/desk organizer/i, "desk organizer"],
  [/writing pad/i, "notepad"],
  [/sketching/i, "sketchbook"],
  [/drafting/i, "drafting tools"],

  // Books (generic fallback for textbooks)
  [
    /book|physics|mathematics|mechanics|materials|algorithms|operating systems|networks|database|signals|electronics|thermodynamics|gate|drawing/i,
    "textbook",
  ],
];

function queryFor(product) {
  for (const [pattern, query] of RULES) {
    if (pattern.test(product.title)) return query;
  }
  return product.category.toLowerCase();
}

/* ------------------------------------------------------------------ */
/*  Openverse search (cached per query)                                 */
/* ------------------------------------------------------------------ */
const searchCache = new Map();

async function search(query) {
  if (searchCache.has(query)) return searchCache.get(query);

  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(
    query
  )}&page_size=10`;
  const res = await fetch(url, {
    headers: { "User-Agent": "SecondCartSeed/1.0 (student project)" },
  });
  if (!res.ok) throw new Error(`Openverse search failed (${res.status})`);

  const data = await res.json();
  const entry = { results: data.results || [], cursor: 0 };
  searchCache.set(query, entry);
  return entry;
}

async function download(url, file) {
  const res = await fetch(url, {
    headers: { "User-Agent": "SecondCartSeed/1.0 (student project)" },
  });
  if (!res.ok) throw new Error(`Download failed (${res.status})`);
  const buffer = Buffer.from(await res.arrayBuffer());
  if (buffer.length < 1024) throw new Error("Downloaded file looks empty");
  fs.writeFileSync(file, buffer);
}

function slugify(text, index) {
  const slug = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
  return `${String(index + 1).padStart(3, "0")}-${slug || "product"}`;
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */
async function main() {
  if (!fs.existsSync(SEED_JSON)) {
    throw new Error("scripts/products-seed.json not found. Run npm run seed:export first.");
  }

  const products = JSON.parse(fs.readFileSync(SEED_JSON, "utf8"));
  const onlyMissing = process.argv.includes("--only-missing");
  const mapping = {};
  if (onlyMissing && fs.existsSync(OUTPUT_JSON)) {
    Object.assign(mapping, JSON.parse(fs.readFileSync(OUTPUT_JSON, "utf8")));
  }
  let downloaded = 0;
  const failed = [];

  for (const [index, product] of products.entries()) {
    if (onlyMissing && mapping[product.title]) continue;

    const query = queryFor(product);
    const label = `[${index + 1}/${products.length}] ${product.title}`;

    try {
      const entry = await search(query);
      if (entry.results.length === 0) throw new Error(`no results for "${query}"`);

      const fileName = `${slugify(product.title, index)}.jpg`;
      const destination = path.join(PUBLIC_DIR, fileName);

      // Try up to 3 results: some Openverse thumbnails fail to render (424).
      let lastError;
      for (let attempt = 0; attempt < 3; attempt++) {
        const result = entry.results[entry.cursor % entry.results.length];
        entry.cursor += 1;
        try {
          const source = result.thumbnail || result.url;
          if (!source) throw new Error("no image URL in result");
          await download(source, destination);
          mapping[product.title] = `/products/${fileName}`;
          downloaded += 1;
          console.log(`${label} -> ${query}`);
          lastError = undefined;
          break;
        } catch (err) {
          lastError = err;
        }
      }
      if (lastError) throw lastError;
    } catch (err) {
      failed.push(product.title);
      console.error(`${label} FAILED: ${err instanceof Error ? err.message : err}`);
    }

    // Be polite to the free API
    await new Promise((resolve) => setTimeout(resolve, 120));
  }

  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(mapping, null, 2) + "\n");

  console.log("");
  console.log(`Downloaded : ${downloaded}`);
  console.log(`Failed     : ${failed.length}`);
  if (failed.length > 0) {
    console.log("Failed titles fall back to the old category image:");
    for (const title of failed) console.log(`  - ${title}`);
  }
  console.log(`Mapping    : ${path.relative(ROOT, OUTPUT_JSON)}`);
  console.log("Now run: npm run seed -- --fresh");
}

main().catch((err) => {
  console.error("Image fetch failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
