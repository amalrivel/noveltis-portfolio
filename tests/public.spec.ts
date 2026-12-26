import { expect, test, type APIRequestContext } from "@playwright/test";

for (const [path, heading] of [
  ["/", "Dr. Novelti, M.Hum."],
  ["/profil/", "Profil akademik"],
  ["/karya/", "Penelitian & Karya"],
]) {
  test(`${path} returns the public page`, async ({ page }) => {
    // A document navigation can resolve successfully even for HTTP 500.
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: heading, exact: true })).toBeVisible();
  });
}

for (const path of ["/tulisan/", "/tulisan/arsip-uji/"]) {
  test(`${path} returns 404 and does not expose the archived article`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page).not.toHaveTitle(/Tulisan|Judul arsip uji/);
    await expect(page.locator("body")).not.toContainText("Judul arsip uji");
    await expect(page.locator('a[href^="/tulisan/"]')).toHaveCount(0);
  });
}

test("navigation and home do not link to Tulisan", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('a[href^="/tulisan/"]')).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Navigasi utama" }).first().getByRole("link", { name: "Tulisan" })).toHaveCount(0);
});

test("sitemap excludes Tulisan", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  expect(await response.text()).not.toContain("/tulisan/");
});

test("public REST endpoints deny posts and versions with 403 JSON", async ({ request }) => {
  for (const path of ["/api/posts", "/api/posts?draft=true", "/api/posts/versions"]) {
    const response = await request.get(path);
    expect(response.status()).toBe(403);
    expect(response.headers()["content-type"] ?? "").toMatch(/json/);
    const body = await response.json() as { errors?: unknown[] };
    expect(Array.isArray(body.errors)).toBe(true);
    expect(JSON.stringify(body)).not.toContain("Judul arsip uji");
  }
});

async function expectGraphqlForbidden(request: APIRequestContext, query: string, field: string) {
  const response = await request.post("/api/graphql", { data: { query } });
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"] ?? "").toMatch(/json/);
  const raw = await response.text();
  expect(raw).not.toContain("Judul arsip uji");
  const body = JSON.parse(raw) as {
    data?: Record<string, unknown> | null;
    errors?: Array<{ message?: string; path?: Array<string | number>; extensions?: { statusCode?: number; name?: string } }>;
  };
  const data = body.data as Record<string, unknown> | null | undefined;
  expect(data).toBeTruthy();
  expect(Object.prototype.hasOwnProperty.call(data ?? {}, field)).toBe(true);
  expect(data?.[field]).toBeNull();
  expect(Array.isArray(body.errors)).toBe(true);
  const error = body.errors?.find((item) => item.path?.[0] === field);
  expect(error).toBeTruthy();
  expect(error?.extensions?.statusCode).toBe(403);
  expect(error?.extensions?.name).toBe("Forbidden");
  expect(error?.message ?? "").toMatch(/not allowed|forbidden/i);
  expect(error?.message ?? "").not.toMatch(/Cannot query field|Unknown field|Syntax Error|Unexpected token/i);
}

test("GraphQL Posts query is denied for visitors with 403", async ({ request }) => {
  await expectGraphqlForbidden(request, "{ Posts { docs { title slug } } }", "Posts");
});

test("GraphQL versionsPosts query is denied for visitors with 403", async ({ request }) => {
  await expectGraphqlForbidden(request, "{ versionsPosts { docs { version { title } } } }", "versionsPosts");
});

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
