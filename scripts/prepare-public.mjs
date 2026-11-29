import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const publicDirectory = resolve(root, "public");
const stickerDirectory = resolve(publicDirectory, "stickers");
const ourDirectory = resolve(publicDirectory, "our");

await Promise.all([
  mkdir(stickerDirectory, { recursive: true }),
  mkdir(ourDirectory, { recursive: true }),
]);
await copyFile(resolve(root, "index.html"), resolve(publicDirectory, "index.html"));
await copyFile(
  resolve(root, "stickers", "dance.webm"),
  resolve(publicDirectory, "stickers", "dance.webm"),
);
await copyFile(
  resolve(root, "guide.css"),
  resolve(publicDirectory, "guide.css"),
);

for (let index = 0; index < 10; index += 1) {
  const filename = `memory-${index}.jpg`;
  await copyFile(resolve(root, filename), resolve(publicDirectory, filename));
}

const galleryFiles = [
  "WhatsApp Image 2026-11-25 at 10.02.02 PM.jpeg",
  "WhatsApp Image 2026-11-25 at 10.02.03 PM.jpeg",
  "WhatsApp Image 2026-11-25 at 10.02.57 PM.jpeg",
  "WhatsApp Image 2026-11-25 at 10.04.01 PM.jpeg",
  "WhatsApp Video 2026-11-25 at 10.02.00 PM.mp4",
  "WhatsApp Video 2026-11-25 at 10.02.01 PM.mp4",
];

for (const filename of galleryFiles) {
  await copyFile(resolve(root, "our", filename), resolve(ourDirectory, filename));
}
