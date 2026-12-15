import { expect, test } from "@playwright/test";

const canonicalUrl = "https://diet.bid/";
const imagePath = "/img/hero-bp-1600.webp";

test("SEO: canonical ve Open Graph tek HTTPS adresini kullanır", async ({ page, request }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  const canonical = page.locator('head link[rel="canonical"]');
  const ogUrl = page.locator('head meta[property="og:url"]');
  const ogImage = page.locator('head meta[property="og:image"]');
  await expect(canonical).toHaveCount(1);
  await expect(canonical).toHaveAttribute("href", canonicalUrl);
  await expect(ogUrl).toHaveCount(1);
  await expect(ogUrl).toHaveAttribute("content", canonicalUrl);
  await expect(ogImage).toHaveCount(1);
  await expect(ogImage).toHaveAttribute("content", canonicalUrl.slice(0, -1) + imagePath);
  const image = await request.get(imagePath);
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"]).toMatch(/^image\/webp\b/i);
  expect((await image.body()).length).toBeGreaterThan(0);
});

test("SEO: robots ve sitemap yeni alan adını kullanır", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(robots.headers()["content-type"]).toMatch(/^text\/plain\b/i);
  const robotsText = await robots.text();
  expect(robotsText).toContain("Sitemap: " + canonicalUrl + "sitemap.xml");
  expect(robotsText).not.toMatch(/^[ \t]*disallow[ \t]*:[ \t]*\/[ \t]*(?:#.*)?\r?$/im);
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  expect(sitemap.headers()["content-type"]).toMatch(/^(?:application|text)\/xml\b/i);
  const sitemapText = await sitemap.text();
  expect([...sitemapText.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m => m[1])).toEqual([canonicalUrl]);
  expect(robotsText + sitemapText).not.toMatch(/\bdiet\.bskn\.tr\b/i);
});
