import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { dirname, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const origin = "https://dr1abooda-svg.github.io/douma-history/";
const sitemap = await readFile(resolve(root, "sitemap.xml"), "utf8");
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
const textSitemap = await readFile(resolve(root, "sitemap.txt"), "utf8");
assert.deepEqual(textSitemap.trimEnd().split(/\r?\n/), sitemapUrls);
const pages = sitemapUrls.map(url => {
  assert(url.startsWith(origin), url);
  return url.slice(origin.length) || "index.html";
});
const required = ["index.html", "archive.html", "search.html", "records.html", "sources.html",
  "research.html", "map.html", "timeline.html", "documents.html", "compare.html", "memory.html", "memory-compare.html"];
for (const page of required) assert(pages.includes(page), page);

const contents = new Map();
for (const page of pages) {
  const body = await readFile(resolve(root, page), "utf8");
  assert.match(body, /<html lang="ar" dir="rtl">/, page);
  assert.doesNotMatch(body, /content="noindex"/, page);
  assert.equal([...body.matchAll(/<h1[ >]/g)].length, 1, page);
  assert.equal([...body.matchAll(/google-site-verification/g)].length, 1, page);
  assert.match(body, /G-LLCG2NZ8CH/, page);
  const anchors = [...body.matchAll(/ id="([^"]+)"/g)].map(match => match[1]);
  assert.equal(anchors.length, new Set(anchors).size, page);
  contents.set(resolve(root, page), { body, anchors: new Set(anchors) });
}

let links = 0;
for (const [path, { body }] of contents) {
  for (const [, raw] of body.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const href = raw.replaceAll("&amp;", "&");
    if (/^(https:|data:)/.test(href)) continue;
    const local = new URL(href, origin + path.slice(root.length).replaceAll("\\", "/"));
    assert(local.href.startsWith(origin), href);
    const relative = local.pathname.slice(new URL(origin).pathname.length);
    const target = resolve(root, relative.endsWith("/") ? relative + "index.html" : relative || "index.html");
    const info = await stat(target);
    assert(info.isFile(), href);
    if (local.hash && extname(target) === ".html") {
      assert(contents.get(target)?.anchors.has(decodeURIComponent(local.hash.slice(1))), `${path} → ${href}`);
    }
    links += 1;
  }
}
console.log(`Verified ${pages.length} public pages and ${links} local links/assets.`);
