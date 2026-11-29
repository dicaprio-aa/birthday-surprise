import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const publicDirectory = resolve(root, "public");
const stickerDirectory = resolve(publicDirectory, "stickers");

await mkdir(stickerDirectory, { recursive: true });
await copyFile(
  resolve(root, "stickers", "dance.webm"),
  resolve(stickerDirectory, "dance.webm"),
);
await copyFile(
  resolve(root, "guide.css"),
  resolve(publicDirectory, "guide.css"),
);
