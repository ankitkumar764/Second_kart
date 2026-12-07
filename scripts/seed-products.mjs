#!/usr/bin/env node
/**
 * Seed SecondCart with ~117 demo products across all marketplace categories.
 *
 * Usage:
 *   npm run seed                              # insert into MongoDB (skips duplicates)
 *   npm run seed -- --fresh                   # replace previously seeded products
 *   npm run seed -- --seller=you@college.edu   # list products under an existing account
 *   npm run seed:export                       # only write scripts/products-seed.json
 *
 * By default products are listed under a dedicated demo seller account:
 *   demo-seller@secondcart.local / demo123456
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

/* ------------------------------------------------------------------ */
/*  Load .env.local without extra dependencies                          */
/* ------------------------------------------------------------------ */
function loadEnv() {
  const file = path.join(ROOT, ".env.local");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match || process.env[match[1]] !== undefined) continue;
    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[match[1]] = value;
  }
}
loadEnv();

/* ------------------------------------------------------------------ */
/*  Arg parsing                                                        */
/* ------------------------------------------------------------------ */
const args = process.argv.slice(2);
const EXPORT_ONLY = args.includes("--export-only");
const FRESH = args.includes("--fresh");
const SELLER_EMAIL = args
  .find((a) => a.startsWith("--seller="))
  ?.slice("--seller=".length);

/* ------------------------------------------------------------------ */
/*  Images (verified Unsplash URLs, allowed by next.config.ts)         */
/* ------------------------------------------------------------------ */
const IMG = {
  books1:
    "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
  books2:
    "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80",
  calculator:
    "https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=800&q=80",
  laptop1:
    "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80",
  laptop2:
    "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80",
  headphones1:
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
  headphones2:
    "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80",
  chair1:
    "https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=800&q=80",
  chair2:
    "https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=800&q=80",
  chair3:
    "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=800&q=80",
  chair4:
    "https://images.unsplash.com/photo-1589384267710-7a170981ca78?auto=format&fit=crop&w=800&q=80",
  desk1:
    "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80",
  desk2:
    "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
  backpack:
    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
  stationery1:
    "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=800&q=80",
  stationery2:
    "https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=800&q=80",
  sports1:
    "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80",
  sports2:
    "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80",
};

// Each category rotates through a pool so the same photo doesn't repeat
// for every listing. All URLs above were verified to return HTTP 200.
const IMAGE_POOLS = {
  "Engineering Books": [IMG.books1, IMG.books2, IMG.stationery2, IMG.laptop2],
  "Scientific Calculators": [IMG.calculator, IMG.stationery1, IMG.books2],
  "Laptops & Tech": [IMG.laptop1, IMG.laptop2, IMG.desk1],
  Headphones: [IMG.headphones1, IMG.headphones2],
  "Study Chairs": [IMG.chair1, IMG.chair2, IMG.chair3, IMG.chair4],
  "Desks & Furniture": [IMG.desk1, IMG.desk2, IMG.chair1, IMG.chair4],
  Backpacks: [IMG.backpack, IMG.sports1, IMG.laptop2],
  Stationery: [IMG.stationery1, IMG.stationery2, IMG.books1, IMG.calculator],
  "Sports Equipment": [IMG.sports1, IMG.sports2, IMG.backpack],
};

// Optional per-title overrides downloaded by scripts/fetch-product-images.mjs
let IMAGE_OVERRIDES = {};
try {
  const overridesFile = path.join(__dirname, "product-images.json");
  if (fs.existsSync(overridesFile)) {
    IMAGE_OVERRIDES = JSON.parse(fs.readFileSync(overridesFile, "utf8"));
  }
} catch {
  IMAGE_OVERRIDES = {};
}

const LOCATIONS = [
  "North Campus",
  "South Campus",
  "Engineering Block",
  "Hostel Block B",
  "Hostel Quad",
  "Central Library",
];

/* ------------------------------------------------------------------ */
/*  Catalog: [title, price, originalPrice, condition]                  */
/* ------------------------------------------------------------------ */
const CATALOG = {
  "Engineering Books": [
    ["Higher Engineering Mathematics - B.S. Grewal (44th Ed)", 450, 895, "Like New"],
    ["Concepts of Physics Vol 1 & 2 - H.C. Verma", 380, 790, "Good"],
    ["Engineering Mechanics - R.S. Khurmi", 260, 550, "Gently Used"],
    ["Strength of Materials - R.K. Bansal", 320, 650, "Like New"],
    ["Data Structures & Algorithms Made Easy - Narasimha Karumanchi", 410, 899, "Good"],
    ["Operating Systems - Galvin (9th Edition)", 390, 780, "Gently Used"],
    ["Computer Networks - Tanenbaum (5th Edition)", 430, 850, "Like New"],
    ["Database System Concepts - Korth & Silberschatz", 360, 720, "Good"],
    ["Signals & Systems - Oppenheim", 340, 700, "Gently Used"],
    ["Digital Electronics - Morris Mano", 300, 620, "Like New"],
    ["Engineering Drawing - N.D. Bhatt", 220, 460, "Good"],
    ["Thermodynamics - P.K. Nag", 280, 590, "Gently Used"],
    ["GATE Previous Year Papers Bundle (CSE)", 550, 1200, "Good"],
  ],
  "Scientific Calculators": [
    ["Casio FX-991CW ClassWiz Scientific Calculator", 950, 1595, "Like New"],
    ["Casio FX-991EX Plus Scientific Calculator", 780, 1400, "Good"],
    ["Casio FX-82MS Scientific Calculator", 350, 650, "Gently Used"],
    ["Texas Instruments TI-84 Plus CE Graphing Calculator", 5500, 8999, "Like New"],
    ["Casio FX-100MS Scientific Calculator", 480, 850, "Good"],
    ["Sharp EL-531WH Scientific Calculator", 420, 780, "Gently Used"],
    ["Casio FX-350MS Scientific Calculator", 300, 550, "Good"],
    ["Texas Instruments TI-30X IIS Scientific Calculator", 900, 1500, "Like New"],
    ["Casio FX-9750GIII Graphing Calculator", 4200, 6500, "Like New"],
    ["Citizen SR-270N Scientific Calculator", 280, 500, "Gently Used"],
    ["Casio FX-991ES Plus (Old Edition)", 600, 1100, "Good"],
    ["HP 10bII+ Financial Calculator", 1800, 3200, "Like New"],
    ["Scientific Calculator Combo (2 Units)", 500, 900, "Fair"],
  ],
  "Laptops & Tech": [
    ["Apple MacBook Air 13-inch (M1, 8GB RAM, 256GB SSD)", 44500, 79900, "Good"],
    ["Lenovo IdeaPad Slim 3 (Ryzen 5, 8GB RAM)", 21000, 42000, "Like New"],
    ["Dell Inspiron 15 (i5, 8GB RAM, 512GB SSD)", 24000, 52000, "Gently Used"],
    ["HP Pavilion x360 (i3, 8GB RAM)", 18000, 41000, "Good"],
    ["Asus VivoBook 14 (Ryzen 3, 8GB RAM)", 16500, 38000, "Like New"],
    ["Amazon Kindle Paperwhite 10th Gen (8GB)", 4900, 9999, "Like New"],
    ["Apple iPad 9th Gen 64GB WiFi", 14000, 26000, "Good"],
    ["Logitech MX Master 3 Wireless Mouse", 4200, 7995, "Like New"],
    ["Keychron K2 Mechanical Keyboard", 3800, 6999, "Gently Used"],
    ["LG 24-inch Full HD Monitor", 6200, 11000, "Good"],
    ["WD 1TB Portable Hard Drive", 2400, 4200, "Like New"],
    ["Raspberry Pi 4 (4GB) Starter Kit", 3800, 6500, "Good"],
    ["Anker 20000mAh Power Bank", 1400, 2499, "Gently Used"],
  ],
  Headphones: [
    ["Sony WH-1000XM4 Wireless Noise-Cancelling Headphones", 11500, 22990, "Good"],
    ["Apple AirPods (2nd Gen)", 6500, 12900, "Like New"],
    ["boAt Rockerz 450 Bluetooth Headphones", 700, 1499, "Gently Used"],
    ["JBL Tune 760NC Wireless Headphones", 3200, 5999, "Like New"],
    ["Sennheiser HD 599 SE Open-Back Headphones", 8500, 14990, "Good"],
    ["OnePlus Buds Z2 True Wireless Earbuds", 1800, 3499, "Gently Used"],
    ["Sony WF-1000XM3 Noise-Cancelling Earbuds", 6800, 14990, "Good"],
    ["Mi Neckband Bluetooth Earphones", 400, 899, "Good"],
    ["Realme Buds Air 3 TWS Earbuds", 1500, 2999, "Like New"],
    ["Audio Technica ATH-M40x Studio Headphones", 5200, 8990, "Like New"],
    ["Jabra Elite 65t Wireless Earbuds", 2800, 6999, "Gently Used"],
    ["Skullcandy Hesh 3 Over-Ear Headphones", 1900, 3999, "Fair"],
    ["Redragon Wired Gaming Headset", 1100, 2200, "Good"],
  ],
  "Study Chairs": [
    ["Ergonomic Breathable Mesh High-Back Study Chair", 2200, 5600, "Like New"],
    ["Folding Study Chair (Metal Frame)", 650, 1500, "Good"],
    ["Plastic Armless Study Chair", 450, 999, "Gently Used"],
    ["Revolving Office Chair with Wheels", 1800, 4200, "Good"],
    ["Cushioned Computer Chair", 2400, 4800, "Like New"],
    ["Wooden Foldable Chair", 350, 800, "Fair"],
    ["Gaming Chair (Carbon Fibre Finish)", 6500, 13999, "Like New"],
    ["Stackable Classroom Chair", 300, 700, "Good"],
    ["Lumbar Support Ergonomic Chair", 3200, 6500, "Like New"],
    ["Bar Stool (Pair)", 900, 2000, "Gently Used"],
    ["Kids Study Chair", 400, 900, "Good"],
    ["Executive Leather Office Chair", 4500, 9000, "Gently Used"],
    ["Bean Bag Chair (Large)", 1200, 2800, "Good"],
  ],
  "Desks & Furniture": [
    ["Solid Oak Minimalist Study Desk with Storage Drawer", 1800, 4200, "Good"],
    ["Folding Study Table", 700, 1600, "Like New"],
    ["Wall-Mounted Bookshelf", 900, 2000, "Gently Used"],
    ["Bedside Table with Drawer", 600, 1400, "Good"],
    ["Metal Study Table", 1100, 2400, "Good"],
    ["Shoe Rack (4 Tier)", 500, 1200, "Gently Used"],
    ["Hostel Steel Almirah", 1500, 3500, "Good"],
    ["Sofa Cum Bed", 3500, 8000, "Gently Used"],
    ["Round Coffee Table", 800, 1800, "Fair"],
    ["Single Foam Mattress", 1200, 2800, "Good"],
    ["Architect LED Adjustable Study Lamp", 650, 1699, "Like New"],
    ["Curtains Set (2 Panels)", 300, 800, "Good"],
    ["Mini Fridge 45L", 3800, 7500, "Gently Used"],
  ],
  Backpacks: [
    ["Herschel Classic 24L Everyday College Backpack", 1200, 3800, "Like New"],
    ["Wildcraft 35L Laptop Backpack", 900, 2200, "Good"],
    ["American Tourister 30L Backpack", 1100, 2500, "Gently Used"],
    ["Skybags 28L Casual Backpack", 700, 1800, "Good"],
    ["Puma 20L Sports Backpack", 850, 1999, "Like New"],
    ["Fjallraven Kanken Classic Backpack", 3200, 6500, "Like New"],
    ["Dell 15-inch Laptop Backpack", 600, 1400, "Gently Used"],
    ["Travel Rucksack 60L", 1800, 4000, "Good"],
    ["School Bag with 3 Compartments", 400, 999, "Fair"],
    ["Nike Brasilia Training Backpack", 1000, 2299, "Good"],
    ["Camera Backpack with Rain Cover", 2200, 4500, "Like New"],
    ["Sling Crossbody Bag", 350, 899, "Good"],
    ["Laptop Backpack with USB Charging Port", 750, 1699, "Like New"],
  ],
  Stationery: [
    ["Rotring Professional Drafting & Stationery Kit", 550, 1350, "Brand New"],
    ["Casio Calculator & Geometry Box Combo", 400, 800, "Like New"],
    ["Staedtler Fineliner Pen Set (24 Colours)", 500, 999, "Brand New"],
    ["Engineering Drawing Board (A2)", 350, 700, "Good"],
    ["A4 Notebook Bundle (6 pcs)", 250, 500, "Brand New"],
    ["Highlighter & Marker Set", 180, 400, "Like New"],
    ["Mechanical Pencil Set", 220, 450, "Good"],
    ["Desk Organizer", 300, 650, "Gently Used"],
    ["Exam Writing Pad Bundle", 150, 300, "Brand New"],
    ["Faber-Castell Sketching Kit", 450, 900, "Like New"],
    ["Whiteboard (2x3 ft) with Markers", 600, 1200, "Good"],
    ["Sticky Notes & Index Tabs Pack", 120, 250, "Brand New"],
    ["Camlin Geometry Compass Box", 140, 280, "Good"],
  ],
  "Sports Equipment": [
    ["Yonex Muscle Power Badminton Racket Set", 850, 2200, "Gently Used"],
    ["Kobo Cricket Bat (Full Size)", 1200, 2800, "Good"],
    ["Cosco Football (Size 5)", 450, 900, "Gently Used"],
    ["Nivia Basketball", 500, 1100, "Good"],
    ["Table Tennis Racket Set (2 pcs)", 350, 800, "Like New"],
    ["Inline Skating Shoes (Size 8)", 1800, 3999, "Good"],
    ["Yoga Mat (6mm)", 350, 800, "Like New"],
    ["Dumbbell Set (2 x 5kg)", 900, 2000, "Gently Used"],
    ["Yonex Astrox Badminton Racket", 2200, 4500, "Like New"],
    ["Wooden Chess Board", 400, 900, "Good"],
    ["Carrom Board", 700, 1600, "Gently Used"],
    ["Cycling Helmet", 600, 1400, "Good"],
    ["Jump Rope & Resistance Band Kit", 250, 600, "Brand New"],
  ],
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const CONDITION_NOTES = {
  "Brand New": "Unused, in original packaging.",
  New: "Opened but never used.",
  "Like New": "Barely used with no visible wear.",
  "Gently Used": "Lightly used with minor signs of use.",
  Good: "Well maintained with some cosmetic wear, fully functional.",
  Fair: "Visible wear but works perfectly.",
};

const DESCRIPTION_TEMPLATES = {
  "Engineering Books": (t) =>
    `${t} for engineering coursework. Covers the syllabus well with clean pages and an intact binding. Great for semester prep and GATE revision.`,
  "Scientific Calculators": (t) =>
    `${t} in perfect working condition for exams and lab work. All functions tested, ideal for engineering and commerce students.`,
  "Laptops & Tech": (t) =>
    `${t} fully working with original charger. Battery holds a good charge and there are no major issues. Great for classes, projects and coding.`,
  Headphones: (t) =>
    `${t} with excellent sound quality. All drivers working, no crackling. Perfect for online lectures, library study and music.`,
  "Study Chairs": (t) =>
    `${t} comfortable for long study sessions. Sturdy frame with no wobble, ideal for hostel rooms and home study corners.`,
  "Desks & Furniture": (t) =>
    `${t} in solid condition. Space-saving and sturdy, perfect for hostel rooms and shared flats. Easy to move out at semester end.`,
  Backpacks: (t) =>
    `${t} with strong zips and comfortable straps. Fits a laptop and books easily, ideal for daily college use.`,
  Stationery: (t) =>
    `${t} for daily coursework and exam prep. Everything works as expected and is ready for a new student.`,
  "Sports Equipment": (t) =>
    `${t} in good playing condition. Well looked after and ready for the next game on campus.`,
};

function buildDescription(category, title, condition) {
  return `${DESCRIPTION_TEMPLATES[category](title)} ${CONDITION_NOTES[condition]} Price is negotiable for serious buyers.`;
}

function buildDocs(seller) {
  const docs = [];
  let index = 0;
  const poolCursor = {};

  for (const [category, items] of Object.entries(CATALOG)) {
    const pool = IMAGE_POOLS[category];
    for (const [title, price, originalPrice, condition] of items) {
      const cursor = poolCursor[category] || 0;
      const imageUrl = IMAGE_OVERRIDES[title] || pool[cursor % pool.length];
      poolCursor[category] = cursor + 1;

      docs.push({
        title,
        description: buildDescription(category, title, condition),
        category,
        price,
        originalPrice,
        condition,
        images: [imageUrl],
        imageUrl,
        location: LOCATIONS[index % LOCATIONS.length],
        seller: seller ? seller._id : "<YOUR_USER_OBJECTID>",
        sellerName: seller ? seller.name : "SecondCart Demo Seller",
        isVerifiedSeller: true,
        isAvailable: true,
      });
      index++;
    }
  }

  return docs;
}

function writeJson(docs) {
  const file = path.join(__dirname, "products-seed.json");
  const jsonDocs = docs.map((doc) => ({
    ...doc,
    seller:
      typeof doc.seller === "string"
        ? { $oid: doc.seller }
        : { $oid: doc.seller.toString() },
  }));
  fs.writeFileSync(file, JSON.stringify(jsonDocs, null, 2) + "\n");
  return file;
}

/* ------------------------------------------------------------------ */
/*  Mongo models (kept local so the script runs without TS tooling)    */
/* ------------------------------------------------------------------ */
function getModels() {
  const UserSchema = new mongoose.Schema(
    {
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true },
      password: { type: String, required: true },
      isVerifiedSeller: { type: Boolean, default: false },
    },
    { timestamps: true }
  );

  const ProductSchema = new mongoose.Schema(
    {
      title: String,
      description: String,
      category: String,
      price: Number,
      originalPrice: Number,
      condition: String,
      images: [String],
      imageUrl: String,
      location: String,
      seller: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      sellerName: String,
      sellerCampus: String,
      isVerifiedSeller: { type: Boolean, default: false },
      isAvailable: { type: Boolean, default: true },
    },
    { timestamps: true }
  );

  return {
    User: mongoose.models.User || mongoose.model("User", UserSchema),
    Product:
      mongoose.models.Product || mongoose.model("Product", ProductSchema),
  };
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */
async function main() {
  if (EXPORT_ONLY) {
    const docs = buildDocs(null);
    const file = writeJson(docs);
    console.log(`Exported ${docs.length} products to ${path.relative(ROOT, file)}`);
    return;
  }

  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) throw new Error("MONGODB_URI is not configured in .env.local");

  await mongoose.connect(uri);
  const { User, Product } = getModels();

  let seller;
  if (SELLER_EMAIL) {
    seller = await User.findOne({ email: SELLER_EMAIL.toLowerCase().trim() });
    if (!seller) {
      throw new Error(`No account found for seller email: ${SELLER_EMAIL}`);
    }
  } else {
    const demoEmail = "demo-seller@secondcart.local";
    seller = await User.findOne({ email: demoEmail });
    if (!seller) {
      const password = await bcrypt.hash("demo123456", 12);
      seller = await User.create({
        name: "SecondCart Demo Seller",
        email: demoEmail,
        password,
        isVerifiedSeller: true,
      });
      console.log(
        `Created demo seller: ${demoEmail} (password: demo123456)`
      );
    }
  }

  const docs = buildDocs(seller);
  const titles = docs.map((d) => d.title);

  if (FRESH) {
    const { deletedCount } = await Product.deleteMany({
      seller: seller._id,
      title: { $in: titles },
    });
    console.log(`Removed ${deletedCount} previously seeded products.`);
  }

  const existing = await Product.find({
    seller: seller._id,
    title: { $in: titles },
  })
    .select("title")
    .lean();
  const existingTitles = new Set(existing.map((e) => e.title));

  const toInsert = docs.filter((d) => !existingTitles.has(d.title));
  const inserted = await Product.insertMany(toInsert);

  const file = writeJson(docs);

  console.log("");
  console.log(`Seeded for: ${seller.name} <${seller.email}>`);
  console.log(`  Inserted : ${inserted.length}`);
  console.log(`  Skipped  : ${docs.length - toInsert.length} (already existed)`);
  console.log(`  Total    : ${docs.length} catalog products`);
  console.log(`  JSON     : ${path.relative(ROOT, file)}`);
  console.log("");
  console.log("Open http://localhost:3000 to see them in the marketplace.");
}

main()
  .then(() => mongoose.disconnect())
  .catch(async (err) => {
    console.error("Seed failed:", err instanceof Error ? err.message : err);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });
