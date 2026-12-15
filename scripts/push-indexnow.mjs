import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const HOST = "pictkit.com";
const KEY = "pictkit9f4c2a8e6b1d7035a2e8c4f1";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const sitemapPath = path.resolve(__dirname, "..", "public", "sitemap.xml");
const xml = fs.readFileSync(sitemapPath, "utf-8");
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

console.log(`Submitting ${urls.length} URLs to IndexNow (${HOST})...`);

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: urls,
  }),
});

console.log(`IndexNow response: HTTP ${res.status} ${res.statusText}`);
if (!res.ok) {
  const body = await res.text().catch(() => "");
  console.error(body);
  process.exitCode = 1;
}
