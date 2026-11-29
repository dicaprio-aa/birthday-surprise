import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const html = readFileSync(resolve(root, "index.html"), "utf8");

test("the site opens on the envelope and keeps the slide sequence navigable", () => {
  const sections = [...html.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/g)];
  assert.equal(sections.length, 8);
  assert.match(sections[0][0], /class="screen active center torn letter-screen"/);
  assert.match(sections[0][0], /class="opening-letter"/);
  assert.ok(html.includes("document.querySelector('#prev').onclick=()=>show(i-1)"));
  assert.ok(html.includes("document.querySelector('#forward').onclick=()=>show(i+1)"));
  assert.match(sections[sections.length - 1][0], /class="screen center final-slide"/);
});

test("the six gallery items use public media paths", () => {
  const gallery = html.match(/const galleryMedia=\[([\s\S]*?)\];/)?.[1] ?? "";
  const paths = [...gallery.matchAll(/src:'([^']+)'/g)].map((match) => match[1]);

  assert.equal(paths.length, 6);
  assert.ok(paths.every((path) => path.startsWith("our/")));
  assert.doesNotMatch(html, /\/api\/private-media/);
});

test("the final slide keeps its dancing sticker and restart control", () => {
  const finalSlide =
    html.match(/<section class="screen center final-slide">[\s\S]*?<\/section>/)?.[0] ?? "";

  assert.match(finalSlide, /See you there!/);
  assert.match(finalSlide, /src="stickers\/dance\.webm" muted playsinline loop/);
  assert.match(finalSlide, /id="restart"/);
  assert.doesNotMatch(finalSlide, /portrait|memory-[0-9]+\.jpg/);
  assert.match(html, /\.final-dancer\{display:block;width:min\(30vw,240px\);height:min\(32svh,280px\)/);
  assert.match(html, /object-position:center/);
  assert.match(html, /\.final-dancer\{width:min\(34vw,124px\);height:min\(17svh,112px\)/);
  assert.ok(existsSync(resolve(root, "stickers", "dance.webm")));
});

test("the static build includes every referenced photo, video, and sticker", () => {
  const gallery = html.match(/const galleryMedia=\[([\s\S]*?)\];/)?.[1] ?? "";
  const paths = [
    "index.html",
    ...Array.from({ length: 10 }, (_, index) => `memory-${index}.jpg`),
    ...[...gallery.matchAll(/src:'([^']+)'/g)].map((match) => match[1]),
    "stickers/dance.webm",
  ];

  for (const path of paths) {
    assert.ok(existsSync(resolve(root, "public", path)), `Missing public/${path}`);
  }

  assert.deepEqual(
    readFileSync(resolve(root, "stickers", "dance.webm")),
    readFileSync(resolve(root, "public", "stickers", "dance.webm")),
  );
});

test("Vercel deploys a static site without login APIs or credentials", () => {
  const config = JSON.parse(readFileSync(resolve(root, "vercel.json"), "utf8"));

  assert.equal(config.outputDirectory, "public");
  assert.equal("functions" in config, false);
  assert.equal("rewrites" in config, false);
  assert.equal(existsSync(resolve(root, "api")), false);
  assert.equal(existsSync(resolve(root, ".env.example")), false);
});
