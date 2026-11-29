const privateMedia = new Set([
  ...Array.from({ length: 10 }, (_, index) => `memory-${index}.jpg`),
  "our/WhatsApp Image 2026-11-25 at 10.02.02 PM.jpeg",
  "our/WhatsApp Image 2026-11-25 at 10.02.03 PM.jpeg",
  "our/WhatsApp Image 2026-11-25 at 10.02.57 PM.jpeg",
  "our/WhatsApp Image 2026-11-25 at 10.04.01 PM.jpeg",
  "our/WhatsApp Video 2026-11-25 at 10.02.00 PM.mp4",
  "our/WhatsApp Video 2026-11-25 at 10.02.01 PM.mp4",
]);

export function isPrivateMediaPath(value) {
  return typeof value === "string" && privateMedia.has(value);
}
