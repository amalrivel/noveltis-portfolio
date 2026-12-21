import { expect, test } from "@playwright/test";

for (const [path, heading] of [
  ["/", "Dr. Novelti, M.Hum."],
  ["/profil/", "Profil akademik"],
  ["/karya/", "Penelitian & Karya"],
  ["/tulisan/", "Tulisan"],
]) {
  test(`${path} returns the public page`, async ({ page }) => {
    // A document navigation can resolve successfully even for HTTP 500.
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: heading, exact: true })).toBeVisible();
  });
}

test("a featured work receives focus and matches :target", async ({ page }) => {
  await page.goto("/");
  const link = page.locator('a[href^="/karya/#"]').first();
  await expect(link).toBeVisible();
  const href = await link.getAttribute("href");
  if (!href) throw new Error("Missing featured work link");

  await link.click();
  await expect(page).toHaveURL(href);
  const target = page.locator(":target");
  await expect(target).toHaveId(href.split("#")[1]);
  await expect(target).toBeFocused();
});
