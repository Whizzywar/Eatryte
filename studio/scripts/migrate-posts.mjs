// Copies the blog posts from src/data.js into Sanity (text, date, summary and photo).
//
// Run it from the studio folder:
//   node scripts/migrate-posts.mjs          preview only, nothing is changed
//   node scripts/migrate-posts.mjs --run    really create the posts (needs a token, see SETUP-EATRYTE.md)
//
// Safe to run again: each post has a fixed ID, so it is updated instead of duplicated.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createClient } from "@sanity/client";
import { projectId, dataset } from "../project.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const { POSTS } = await import(pathToFileURL(path.join(root, "src/data.js")).href);
const run = process.argv.includes("--run");

const paragraph = (slug, i, text) => ({
  _type: "block",
  _key: `${slug}-${i}`,
  style: "normal",
  markDefs: [],
  children: [{ _type: "span", _key: `${slug}-${i}-s`, text, marks: [] }],
});

// "12 October 2026" becomes a proper date (noon, so time zones can never shift the day)
const toISO = (d) => {
  const t = new Date(`${d} 12:00`);
  return Number.isNaN(t.getTime()) ? new Date().toISOString() : t.toISOString();
};

const imageFile = (p) => (p.img ? path.join(root, "public", p.img) : null);

console.log(`Project ${projectId} / dataset ${dataset}. ${POSTS.length} posts found in src/data.js.\n`);

if (!run) {
  for (const p of POSTS) {
    const f = imageFile(p);
    console.log(`- ${p.title}`);
    console.log(`    address:    /blog/${p.slug}`);
    console.log(`    date:       ${toISO(p.date)}`);
    console.log(`    paragraphs: ${p.body.length}`);
    console.log(`    photo:      ${f ? (fs.existsSync(f) ? "found, will upload" : `NOT FOUND at ${f}`) : "none"}`);
  }
  console.log("\nThis was a preview. Run again with --run to create these posts in Sanity.");
  process.exit(0);
}

if (!process.env.SANITY_WRITE_TOKEN) {
  console.error("Missing token. Create one at sanity.io/manage > your project > API > Tokens (Editor),");
  console.error("then run:  SANITY_WRITE_TOKEN=your_token node scripts/migrate-posts.mjs --run");
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: "2025-01-01",
  token: process.env.SANITY_WRITE_TOKEN,
  useCdn: false,
});

for (const p of POSTS) {
  let mainImage;
  const f = imageFile(p);
  if (f && fs.existsSync(f)) {
    const asset = await client.assets.upload("image", fs.createReadStream(f), { filename: path.basename(f) });
    mainImage = { _type: "image", asset: { _type: "reference", _ref: asset._id }, alt: p.title };
  } else if (f) {
    console.warn(`  ! photo not found for "${p.title}" (${f}). Add it in the studio.`);
  }

  await client.createOrReplace({
    _id: `post-${p.slug}`,
    _type: "post",
    title: p.title,
    slug: { _type: "slug", current: p.slug },
    publishedAt: toISO(p.date),
    excerpt: p.excerpt,
    ...(mainImage && { mainImage }),
    body: p.body.map((text, i) => paragraph(p.slug, i, text)),
  });
  console.log(`  created: ${p.title}`);
}
console.log("\nDone. Open the studio and check your posts. They are already published.");
