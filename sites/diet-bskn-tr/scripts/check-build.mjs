// Derleme sonrası kontrol: içerik statik HTML'de mi, zorunlu bilgiler var mı, boyutlar bütçede mi.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const fail = [];
const kb = (n) => (n / 1024).toFixed(1) + " KB";
const gz = (f) => gzipSync(readFileSync(f)).length;

const html = readFileSync(join(dist, "index.html"), "utf8");
// Sağlıkta tanıtım yönetmeliği: son güncelleme tarihi ve editör iletişimi görünür olmalı; bilgilendirme notu bulunmalı.
for (const must of ["Özge Dalgıç", "Son güncelleme", "Site editörü", "tanı ve tedavinin yerine geçmez", "Herkes için uygun mu?"]) {
  if (!html.includes(must)) fail.push(`index.html: "${must}" statik HTML'de yok`);
}
// Yayın öncesi bekçi: kilo vaadi ve önce/sonra dili siteye girmesin.
for (const banned of [/\bkg\b.*(kayb|ver)/i, /önce\s*\/\s*sonra/i, /garanti/i, /mucize/i]) {
  if (banned.test(html)) fail.push(`index.html: yasaklı ifade kalıbı bulundu: ${banned}`);
}
console.log(`index.html       ${kb(gz(join(dist, "index.html")))} gzip`);
if (gz(join(dist, "index.html")) > 20 * 1024) fail.push("index.html bütçeyi aşıyor");

const budget = { js: 85 * 1024, css: 14 * 1024 };
for (const f of readdirSync(join(dist, "assets"))) {
  const ext = f.split(".").pop();
  if (ext !== "js" && ext !== "css") continue;
  const size = gz(join(dist, "assets", f));
  console.log(`${("assets/" + f).padEnd(40)} ${kb(size)} gzip`);
  if (size > budget[ext]) fail.push(`${f} bütçeyi aşıyor (${kb(size)})`);
}
for (const f of ["404.html", "robots.txt", "sitemap.xml", "favicon.svg", "_headers", "img/hero-bw-1600.webp", "img/hero-bp-1600.webp", "img/salmon-bp-800.webp"]) {
  if (!existsSync(join(dist, f))) fail.push(`${f} yok`);
}

// Alan adı geçişi: HTML ve tarama dosyaları tek HTTPS adresini kullanmalı.
const canonicalUrl = "https://diet.bid/";
const ogImageUrl = canonicalUrl + "img/hero-bp-1600.webp";
const legacyHost = /\bdiet\.bskn\.tr\b/i;
const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head\s*>/i)?.[1] ?? "";
const tags = [...head.matchAll(/<(?:link|meta)\b[^>]*>/gi)].map(([tag]) => {
  const attrs = new Map([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+))/g)]
    .map(([, key, double, single, bare]) => [key.toLowerCase(), double ?? single ?? bare]));
  return attrs;
});
const expectOne = (label, values, expected) => {
  if (values.length !== 1 || values[0] !== expected) {
    fail.push(label + ": tek değer " + expected + " olmalı");
  }
};
expectOne("canonical", tags.filter(t => t.get("rel")?.toLowerCase().split(/\s+/).includes("canonical")).map(t => t.get("href")), canonicalUrl);
expectOne("og:url", tags.filter(t => t.get("property") === "og:url").map(t => t.get("content")), canonicalUrl);
expectOne("og:image", tags.filter(t => t.get("property") === "og:image").map(t => t.get("content")), ogImageUrl);
if (tags.some(t => /^(robots|googlebot|bingbot)$/i.test(t.get("name") ?? "") &&
    /(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(t.get("content") ?? ""))) {
  fail.push("index.html: indekslemeyi engelleyen robots meta etiketi");
}
const robotsPath = join(dist, "robots.txt");
if (existsSync(robotsPath)) {
  const robots = readFileSync(robotsPath, "utf8");
  expectOne("robots.txt Sitemap", [...robots.matchAll(/^[ \t]*sitemap[ \t]*:[ \t]*(\S+)[ \t]*\r?$/gim)].map(m => m[1]), canonicalUrl + "sitemap.xml");
  if (/^[ \t]*disallow[ \t]*:[ \t]*\/[ \t]*(?:#.*)?\r?$/im.test(robots)) {
    fail.push("robots.txt: tüm siteyi engelleyen Disallow");
  }
}
const sitemapPath = join(dist, "sitemap.xml");
if (existsSync(sitemapPath)) {
  const sitemap = readFileSync(sitemapPath, "utf8");
  expectOne("sitemap.xml loc", [...sitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m => m[1]), canonicalUrl);
}
for (const f of ["index.html", "404.html", "robots.txt", "sitemap.xml"]) {
  const path = join(dist, f);
  if (existsSync(path) && legacyHost.test(readFileSync(path, "utf8"))) {
    fail.push(f + ": eski genel alan adı kaldı");
  }
}

if (fail.length) {
  console.error("\n✗ " + fail.join("\n✗ "));
  process.exit(1);
}
console.log("\n✓ derleme kontrolleri geçti");
