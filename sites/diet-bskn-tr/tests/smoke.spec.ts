import { expect, test } from "@playwright/test";

test("sayfa açılır, hata yok, yatay taşma yok", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.locator("h1")).toContainText("Tabağını yeniden kurmak");
  await expect(page.locator(".card")).toHaveCount(6);
  await expect(page.locator(".program")).toHaveCount(3);
  const [sw, iw] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(sw).toBeLessThanOrEqual(iw);
  expect(errors).toEqual([]);
});

test("sona kadar kaydırınca iletişim bağlantıları görünür", async ({ page }) => {
  await page.goto("/");
  await page.locator("#iletisim").scrollIntoViewIfNeeded();
  await expect(page.getByRole("link", { name: /Instagram/ })).toBeVisible();
  await expect(page.locator("a[href*=\"docs.google.com\"]")).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Instagram/ })).toHaveAttribute("href", "https://www.instagram.com/dyt.ozgedalgic/");
  await expect(page.locator(".foot")).toContainText("Son güncelleme");
});

test("hareketi azalt tercihi: sabitleme yok, içerik okunur", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("http://localhost:4175/");
  await expect(page.locator("html")).not.toHaveClass(/motion/);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await expect(page.locator(".motion-toggle")).toHaveText("Hareketi aç");
  await ctx.close();
});

test("grafik ve saat çizilir", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".chart .c-line")).toHaveCount(6);
  await expect(page.locator(".clock .tick")).toHaveCount(96);
  await expect(page.locator(".clock .num")).toHaveCount(12);
});
