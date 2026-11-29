import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { loginPage } from "./lib/login-page.js";
import { authorizeRecipient, ConfigurationError } from "./lib/supabase.js";

const dashboardStylesheet = '<link rel="stylesheet" href="/private-dashboard.css">';
const dashboardMarkup = `
<aside class="private-tools" aria-label="Private birthday controls">
  <button type="button" id="private-sign-out">Sign out</button>
</aside>
<script src="/private-dashboard.js" defer></script>`;

export function preparePrivatePage(html) {
  return html
    .replace(/(src|poster)="(memory-[0-9]+\.jpg)"/g, '$1="/api/private-media?file=$2"')
    .replace('href="guide.css"', 'href="/guide.css"')
    .replace('src="stickers/dance.webm"', 'src="/stickers/dance.webm"')
    .replace(
      "const galleryMedia=[",
      "function privateMediaUrl(file){return \"/api/private-media?file=\"+encodeURIComponent(file)}\nconst galleryMedia=[",
    )
    .replaceAll("image.src=media.src", "image.src=privateMediaUrl(media.src)")
    .replaceAll("video.src=media.src", "video.src=privateMediaUrl(media.src)")
    .replace("</head>", `${dashboardStylesheet}</head>`)
    .replace("</body>", `${dashboardMarkup}</body>`);
}

function sendHtml(res, status, html, cookies = []) {
  res.statusCode = status;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (cookies.length > 0) {
    res.setHeader("Set-Cookie", cookies);
  }
  res.end(html);
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.statusCode = 405;
    return res.end("Method not allowed.");
  }

  try {
    const authorization = await authorizeRecipient(req);
    if (authorization.kind === "error") {
      console.error("Could not verify birthday recipient.", authorization.error.code || authorization.error.name);
      return sendHtml(res, 503, "<!doctype html><title>Temporarily unavailable</title><p>Sign-in is temporarily unavailable.</p>", authorization.cookiesToSet);
    }
    if (authorization.kind !== "authorized") {
      return sendHtml(
        res,
        authorization.kind === "forbidden" ? 403 : 200,
        loginPage,
        authorization.cookiesToSet,
      );
    }

    const filePath = join(process.cwd(), "private", "surprise.html");
    const source = await readFile(filePath, "utf8");
    const html = preparePrivatePage(source);

    return sendHtml(res, 200, html, authorization.cookiesToSet);
  } catch (error) {
    if (error instanceof ConfigurationError) {
      return sendHtml(
        res,
        503,
        "<!doctype html><title>Birthday surprise not configured</title><p>The private surprise is not configured yet.</p>",
      );
    }
    console.error("Could not serve the private birthday page.", error.code || error.name || "UnknownError");
    return sendHtml(
      res,
      500,
      "<!doctype html><title>Birthday surprise unavailable</title><p>The private surprise could not be loaded.</p>",
    );
  }
}
