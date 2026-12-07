// Adds the demo listings to Supabase.
// 1. Put one photo per product in /seed-images, named like the "file" below (.jpg/.jpeg/.png/.webp).
// 2. Run:  node --env-file=.env.local scripts/seed.mjs
// Safe to run again: products that already exist (same title) are skipped.
import { createClient } from "@supabase/supabase-js";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);

const DAY = 24 * 60 * 60 * 1000;
const P = [
  // file, title, price, category, location, seller, days ago, description
  ["iphone-13", "iPhone 13 – 128GB, Unlocked", 250, "Electronics", "Palo Alto, CA", "jessica.lee@example.com", 0.1, "Unlocked iPhone 13 in Midnight, 128GB. Battery health 87%. Always used with a case and screen protector, no cracks. Comes with original box and USB-C to Lightning cable."],
  ["macbook-air", "MacBook Air M1 – 8GB / 256GB", 550, "Electronics", "Stanford, CA", "daniel.kim@example.com", 0.3, "13-inch MacBook Air with M1 chip, 8GB RAM, 256GB SSD. Great for school. 210 battery cycles, keyboard and screen in excellent condition. Charger included."],
  ["samsung-galaxy-s22", "Samsung Galaxy S22 – 128GB", 180, "Electronics", "Menlo Park, CA", "priya.shah@example.com", 1.2, "Galaxy S22 in Phantom Black, 128GB, unlocked. Minor scuffs on the frame, screen is perfect. Includes charger and a clear case."],
  ["wireless-headphones", "Wireless Noise-Cancelling Headphones", 35, "Electronics", "Mountain View, CA", "marcus.j@example.com", 2.5, "Over-ear Bluetooth headphones with active noise cancelling. About 30 hours of battery. Ear pads are clean, comes with carrying case and charging cable."],
  ["electric-scooter", "Electric Scooter – 15 mph, Foldable", 220, "Vehicles", "Palo Alto, CA", "kevin.nguyen@example.com", 0.6, "Foldable electric scooter, top speed 15 mph, range about 12 miles. Perfect for getting around campus. New tires last month. Charger included."],
  ["road-bike", "Road Bike – 54cm Aluminum Frame", 150, "Vehicles", "Redwood City, CA", "sarah.miller@example.com", 3.4, "Lightweight aluminum road bike, 54cm frame, fits riders around 5'6\"–5'10\". 16 speeds, recently tuned. Some cosmetic scratches."],
  ["office-chair", "Ergonomic Office Chair", 45, "Furniture", "Palo Alto, CA", "alex.chen@example.com", 1.8, "Mesh-back office chair with adjustable height, armrests and lumbar support. Very comfortable for long study sessions. Smoke-free home."],
  ["study-desk", "Study Desk with Drawers", 70, "Furniture", "Stanford, CA", "emily.davis@example.com", 4.2, "Solid wood-look study desk, 47 x 24 inches, with two drawers. Sturdy and easy to take apart for moving. Pick up only."],
  ["bookshelf", "5-Tier Bookshelf", 60, "Furniture", "Menlo Park, CA", "ryan.patel@example.com", 6, "Tall 5-shelf bookcase in walnut finish. Holds plenty of books and decor. Minor wear on one corner. Must pick up."],
  ["nike-sneakers", "Nike Sneakers – Size 10", 60, "Clothing & Accessories", "Palo Alto, CA", "jordan.white@example.com", 0.9, "Men's Nike running sneakers, US size 10. Worn a handful of times, very clean. No box."],
  ["backpack", "Laptop Backpack – Water Resistant", 25, "Clothing & Accessories", "Stanford, CA", "lily.zhang@example.com", 2.1, "Water-resistant backpack with padded 15.6\" laptop sleeve, USB charging port and lots of pockets. Like new."],
  ["wristwatch", "Classic Analog Wristwatch", 75, "Clothing & Accessories", "Mountain View, CA", "omar.hassan@example.com", 5.3, "Stainless steel analog watch with leather strap. Keeps perfect time, new battery installed. Comes with box."],
  ["playstation-5", "PlayStation 5 Console – Disc Edition", 350, "Gaming", "Palo Alto, CA", "chris.brown@example.com", 0.2, "PS5 disc edition with one DualSense controller, all cables included. Runs quiet and cool. Factory reset and ready to go."],
  ["gaming-controller", "Wireless Gaming Controller", 40, "Gaming", "Menlo Park, CA", "nina.garcia@example.com", 1.5, "Wireless controller in great condition. No stick drift, buttons all responsive. USB-C charging cable included."],
  ["gaming-monitor", "27\" Gaming Monitor – 144Hz", 180, "Gaming", "Redwood City, CA", "tyler.evans@example.com", 3.8, "27-inch 1440p gaming monitor, 144Hz, 1ms response time. No dead pixels. Stand and DisplayPort cable included."],
  ["badminton-racket", "Badminton Racket Set (2 Rackets)", 20, "Sporting Goods", "Stanford, CA", "mei.tan@example.com", 2.7, "Two lightweight carbon badminton rackets with a carry bag and 3 shuttlecocks. Strings in good shape."],
  ["football", "Football – Size 5", 15, "Sporting Goods", "Palo Alto, CA", "lucas.martin@example.com", 4.6, "Official size 5 soccer ball, used for a few casual games. Holds air well."],
  ["dumbbell-set", "Adjustable Dumbbell Set", 45, "Sporting Goods", "Mountain View, CA", "sam.wilson@example.com", 5.9, "Pair of adjustable dumbbells, 5 to 25 lb each, with plates and spin-lock collars. Great for a home gym."],
  ["yoga-mat", "Yoga Mat – Non-Slip, 6mm", 12, "Sporting Goods", "Menlo Park, CA", "ava.thompson@example.com", 6.5, "Thick 6mm non-slip yoga mat with carrying strap. Cleaned and in great condition."],
];

const DIR = "seed-images";
const files = readdirSync(DIR);
const TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };

const { data: existing, error: readError } = await supabase.from("listings").select("title");
if (readError) throw new Error("Cannot reach Supabase: " + readError.message);
const existingTitles = new Set(existing.map((r) => r.title));

let added = 0;
const missing = [];
for (const [file, title, price, category, location, seller_email, daysAgo, description] of P) {
  if (existingTitles.has(title)) { console.log("skip (already exists):", title); continue; }
  const photo = files.find((f) => f.toLowerCase().startsWith(file + ".") && TYPES[extname(f).toLowerCase()]);
  if (!photo) { missing.push(file); continue; }

  const path = join(DIR, photo);
  if (statSync(path).size > 5 * 1024 * 1024) { console.log("too big (max 5 MB):", photo); continue; }

  const ext = extname(photo).toLowerCase();
  const key = `seed-${file}-${Date.now()}${ext}`;
  const { error: upErr } = await supabase.storage
    .from("listing-images")
    .upload(key, readFileSync(path), { contentType: TYPES[ext] });
  if (upErr) { console.log("upload failed:", photo, upErr.message); continue; }
  const image_url = supabase.storage.from("listing-images").getPublicUrl(key).data.publicUrl;

  const { error } = await supabase.from("listings").insert({
    title, price, category, location, seller_email, description, image_url,
    created_at: new Date(Date.now() - daysAgo * DAY).toISOString(),
  });
  if (error) { console.log("save failed:", title, error.message); continue; }
  console.log("added:", title);
  added++;
}

console.log(`\nDone. Added ${added} listing(s).`);
if (missing.length) console.log("No photo found for:", missing.join(", "));
