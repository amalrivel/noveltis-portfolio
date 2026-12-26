import { execFileSync } from "node:child_process";
import { join } from "node:path";
import {
  expect,
  test,
  type APIRequestContext,
  type Browser,
  type BrowserContext,
  type Locator,
  type Page,
  type TestInfo,
} from "@playwright/test";
import {
  e2eAlternatePhotoAlt,
  e2eAward,
  e2eBaselinePhotoAlt,
  e2eCareerOrder,
  e2eContact,
  e2eCopyright,
  e2eEducationOrder,
  e2eProfile,
  e2ePublication,
  e2eRunIdEnv,
  e2eSessionWork,
  e2eSiteName,
  e2eTrainingOrder,
  e2eUpdatedEmail,
  e2eUpdatedLink,
  e2eUpdatedProfile,
} from "../scripts/e2e-fixtures";

const baseUrlOf = (testInfo: TestInfo): string => {
  const value = testInfo.project.use.baseURL;
  if (typeof value !== "string") throw new Error("Playwright baseURL is not configured.");
  return value.replace(/\/+$/, "");
};

const e2eRunId = (): string => {
  const value = process.env[e2eRunIdEnv];
  if (!value) throw new Error("Missing e2e run identifier.");
  return value;
};

const mutate = (operation: string, argument?: unknown) => {
  const args = [
    join(process.cwd(), "scripts", "e2e-mutate.ts"),
    e2eRunId(),
    operation,
  ];
  if (argument !== undefined) {
    args.push(typeof argument === "string" ? argument : JSON.stringify(argument));
  }
  execFileSync("bun", args, {
    cwd: process.cwd(),
    stdio: "pipe",
    timeout: 120_000,
  });
};

const resetData = () => mutate("reset");

const newVisitorPage = async (browser: Browser, testInfo: TestInfo) => {
  const projectUse = testInfo.project.use;
  const context = await browser.newContext({
    baseURL: baseUrlOf(testInfo),
    javaScriptEnabled: testInfo.project.name !== "mobile-no-js",
    viewport: projectUse.viewport,
    userAgent: projectUse.userAgent,
    isMobile: projectUse.isMobile,
    hasTouch: projectUse.hasTouch,
    deviceScaleFactor: projectUse.deviceScaleFactor,
  });
  return { context, page: await context.newPage() };
};

const parseJsonLd = async (page: Page) => {
  const raw = await page.locator('script[type="application/ld+json"]').first().textContent();
  return JSON.parse(raw ?? "null") as Record<string, unknown>;
};

const canonicalPath = async (page: Page): Promise<string> => {
  const href = await page.locator('link[rel="canonical"]').getAttribute("href");
  if (!href) throw new Error("Missing canonical link");
  return new URL(href).pathname;
};

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const expectLoadedImage = async (photo: Locator) => {
  await expect(photo).toBeVisible();
  await expect.poll(async () =>
    photo.evaluate((element) => (element as HTMLImageElement).naturalWidth),
  ).toBeGreaterThan(0);
};

const expectEntryOrder = async (page: Page, heading: string, expected: string[]) => {
  const section = page.locator("section").filter({
    has: page.getByRole("heading", { name: heading, exact: true }),
  });
  await expect(section.locator("li")).toHaveCount(expected.length);
  for (const [index, text] of expected.entries()) {
    await expect(section.locator("li").nth(index)).toContainText(text);
  }
};

for (const [path, heading] of [
  ["/", e2eProfile.fullName],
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

test("home renders CMS identity, contact, featured links, metadata and JSON-LD", async ({ page }, testInfo) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);

  await expect(page.getByRole("heading", { level: 1, name: e2eProfile.fullName, exact: true })).toBeVisible();
  await expect(page.locator("header")).toContainText(e2eProfile.fullName);
  await expect(page.locator("footer")).toContainText(e2eProfile.fullName);
  await expect(page.locator("main")).toContainText(e2eProfile.role);
  await expect(page.locator("main")).toContainText(e2eProfile.affiliation);
  await expect(page.locator("main")).toContainText(e2eProfile.shortBio);
  await expectLoadedImage(page.getByAltText(e2eBaselinePhotoAlt));

  const contact = page.locator("#kontak");
  await expect(contact).toBeVisible();
  await expect(contact.getByRole("heading", { name: "Kontak", exact: true })).toBeVisible();
  await expect(contact.locator(`a[href="mailto:${e2eContact.email}"]`)).toBeVisible();
  const academicLink = e2eContact.academicLinks[0];
  if (!academicLink) throw new Error("Missing e2e academic link");
  await expect(contact.locator(`a[href="${academicLink.url}"]`)).toHaveText(academicLink.label);

  if (testInfo.project.name === "mobile-no-js") {
    await page.locator("details > summary").filter({ hasText: "Menu" }).click();
    const openDetails = page.locator("details[open]");
    await expect(openDetails).toHaveCount(1);
    const mobileContact = openDetails.locator('a[href="#kontak"]');
    await expect(mobileContact).toBeVisible();
    await mobileContact.click();
  } else {
    const desktopContact = page.locator('header nav:visible a[href="#kontak"]');
    await expect(desktopContact).toBeVisible();
    await desktopContact.click();
  }
  await expect(page).toHaveURL(/\/#kontak$/);
  await expect(page.locator(":target")).toHaveId("kontak");
  await expect(contact).toBeVisible();
  await expect(contact.getByRole("heading", { name: "Kontak", exact: true })).toBeVisible();

  const card = page.getByRole("region", { name: "Karya pilihan" });
  await expect(card).toBeVisible();
  const featured = card.locator('a[href^="/karya/#"], a[href^="/profil/#"]');
  await expect(featured).toHaveCount(2);
  await expect(featured.nth(0)).toHaveAttribute("href", `/karya/#${e2ePublication.publicId}`);
  await expect(featured.nth(0)).toHaveText(e2ePublication.title);
  await expect(featured.nth(1)).toHaveAttribute("href", `/profil/#${e2eAward.publicId}`);
  await expect(featured.nth(1)).toHaveText(e2eAward.title);
  await expect(card).toContainText("Publikasi mandiri");
  await expect(card).toContainText("Penghargaan");

  await expect(page).toHaveTitle(`${e2eProfile.fullName} · ${e2eProfile.role}`);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", e2eProfile.shortBio);
  expect(await canonicalPath(page)).toBe("/");

  const jsonLd = await parseJsonLd(page);
  expect(jsonLd).toMatchObject({
    "@context": "https://schema.org",
    "@type": "Person",
    name: e2eProfile.fullName,
    jobTitle: e2eProfile.role,
    affiliation: { "@type": "Organization", name: e2eProfile.affiliation },
    email: `mailto:${e2eContact.email}`,
  });
});

for (const path of ["/profil/", "/karya/"]) {
  test(`contact link from other pages (${path}) returns home to the contact section`, async ({ page }, testInfo) => {
    await page.goto(path);
    let contactLink: Locator;
    if (testInfo.project.name === "mobile-no-js") {
      await page.locator("details > summary").filter({ hasText: "Menu" }).click();
      const openDetails = page.locator("details[open]");
      await expect(openDetails).toHaveCount(1);
      contactLink = openDetails.locator('a[href="/#kontak"]');
    } else {
      contactLink = page.locator('header nav:visible a[href="/#kontak"]');
    }
    await expect(contactLink).toBeVisible();
    await contactLink.click();

    await expect(page).toHaveURL(`${baseUrlOf(testInfo)}/#kontak`);
    const contact = page.locator("#kontak");
    await expect(contact).toBeVisible();
    await expect(contact).toBeInViewport();
    const heading = contact.getByRole("heading", { name: "Kontak", exact: true });
    await expect(heading).toBeVisible();
    await expect(heading).toBeInViewport();
    // Client-side Link navigation can scroll to the fragment without activating :target.
    if (testInfo.project.name === "mobile-no-js") {
      await expect(page.locator(":target")).toHaveId("kontak");
    }
  });
}

test("works archive renders CMS works, publication labels and archive metadata", async ({ page }) => {
  const response = await page.goto("/karya/");
  expect(response?.status()).toBe(200);

  await expect(page).toHaveTitle(`Penelitian & Karya · ${e2eProfile.fullName}`);
  expect(await canonicalPath(page)).toBe("/karya/");

  const toc = page.locator('nav[aria-labelledby="daftar-isi-karya"]');
  await expect(toc).toBeVisible();
  await expect(toc.getByRole("link", { name: "Penelitian" })).toBeVisible();
  await expect(toc.getByRole("link", { name: "Buku" })).toBeVisible();
  await expect(toc.getByRole("link", { name: "Hak cipta" })).toBeVisible();

  const entry = page.locator(`li#${e2ePublication.publicId}`);
  await expect(entry).toBeVisible();
  await expect(entry).toContainText(e2ePublication.title);
  await expect(entry).toContainText("Publikasi mandiri");
  await expect(entry).toContainText("2024");
  await expect(entry).toContainText("Terbit 2025");
  await expect(entry).toContainText(e2ePublication.venue);
  await expect(entry).toContainText(`Vol. ${e2ePublication.volume}`);
  await expect(entry).toContainText(`No. ${e2ePublication.issue}`);
  await expect(entry).toContainText(`hlm. ${e2ePublication.pages}`);
  await expect(entry).toContainText(`ISSN ${e2ePublication.issn}`);
  await expect(entry).toContainText(`DOI: ${e2ePublication.doi}`);
  await expect(entry).toContainText(e2ePublication.note);

  const link = entry.locator(`a[href="${e2ePublication.url}"]`);
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", "noopener noreferrer");
});

test("profile renders CMS details, awards and metadata", async ({ page }) => {
  const response = await page.goto("/profil/");
  expect(response?.status()).toBe(200);

  await expect(page).toHaveTitle(`Profil · ${e2eProfile.fullName}`);
  expect(await canonicalPath(page)).toBe("/profil/");

  await expect(page.locator("main")).toContainText(e2eProfile.fullBio);
  await expect(page.locator("main")).toContainText(e2eProfile.academicRank);
  await expect(page.locator("main")).toContainText("berlaku sejak");
  await expect(page.locator("main")).toContainText("2020");
  await expect(page.locator("main")).toContainText(e2eProfile.occupation);
  await expect(page.locator("main")).toContainText(e2eProfile.studyProgram);
  await expect(page.locator("main")).toContainText(e2eProfile.concentration);

  await expect(page.getByRole("heading", { name: "Pendidikan", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Perjalanan karier", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Pelatihan profesional", exact: true })).toBeVisible();
  await expect(page.locator("main")).toContainText("SDN 1 Padang Sibusuk");

  await expect(page.getByRole("heading", { name: "Penghargaan", exact: true })).toBeVisible();
  const award = page.locator(`li#${e2eAward.publicId}`);
  await expect(award).toBeVisible();
  await expect(award).toHaveAttribute("tabindex", "-1");
  await expect(award).toContainText(e2eAward.title);
  await expect(award).toContainText(e2eAward.giver);
  await expect(award).toContainText(e2eAward.description);
  await expect(award).toContainText(String(e2eAward.year));
  const awardLink = award.locator(`a[href="${e2eAward.url}"]`);
  await expect(awardLink).toBeVisible();
  await expect(awardLink).toHaveAttribute("rel", "noopener noreferrer");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    new RegExp(e2eProfile.fullName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
  );
});

test("featured links focus and highlight both archive and award targets", async ({ page }) => {
  await page.goto("/");
  const archiveLink = page.locator(`a[href="/karya/#${e2ePublication.publicId}"]`).first();
  await expect(archiveLink).toBeVisible();
  const archiveHref = await archiveLink.getAttribute("href");
  if (!archiveHref) throw new Error("Missing featured archive link");

  await archiveLink.click();
  await expect(page).toHaveURL(new RegExp(`${archiveHref.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`));
  const archiveTarget = page.locator(":target");
  await expect(archiveTarget).toHaveId(e2ePublication.publicId);
  await expect(archiveTarget).toBeFocused();
  expect(await archiveTarget.evaluate((element) => getComputedStyle(element).backgroundColor))
    .not.toBe("rgba(0, 0, 0, 0)");

  await page.goto("/");
  const awardLink = page.locator(`a[href="/profil/#${e2eAward.publicId}"]`).first();
  await expect(awardLink).toBeVisible();
  const awardHref = await awardLink.getAttribute("href");
  if (!awardHref) throw new Error("Missing featured award link");

  await awardLink.click();
  await expect(page).toHaveURL(new RegExp(`${awardHref.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`));
  const awardTarget = page.locator(":target");
  await expect(awardTarget).toHaveId(e2eAward.publicId);
  await expect(awardTarget).toBeFocused();
  expect(await awardTarget.evaluate((element) => getComputedStyle(element).backgroundColor))
    .not.toBe("rgba(0, 0, 0, 0)");
});

test("featured copyright link focuses and highlights the archive entry without duplicate ids", async ({ browser }, testInfo) => {
  resetData();
  let secondContext: BrowserContext | undefined;
  try {
    mutate("update-profile", {
      featuredWorkIds: [e2eCopyright.publicId, e2ePublication.publicId],
    });
    const visitor = await newVisitorPage(browser, testInfo);
    secondContext = visitor.context;
    const page = visitor.page;

    await page.goto("/");
    const card = page.getByRole("region", { name: "Karya pilihan" });
    const links = card.locator('a[href^="/karya/#"]');
    await expect(links).toHaveCount(2);
    await expect(links.nth(0)).toHaveText(e2eCopyright.title);
    const href = await links.nth(0).getAttribute("href");
    if (!href) throw new Error("Missing featured copyright link");
    const anchorId = href.slice(href.indexOf("#") + 1);
    expect(anchorId).not.toBe(e2eCopyright.publicId);

    await links.nth(0).click();
    await expect(page).toHaveURL(new RegExp(`${escapeRegExp(href)}$`));
    await expect(page.locator(`[id="${anchorId}"]`)).toHaveCount(1);
    await expect(page.locator(`[id="${e2eCopyright.publicId}"]`)).toHaveCount(1);
    expect(await page.locator(`[id="${e2eCopyright.publicId}"]`)
      .evaluate((element) => element.tagName.toLowerCase())).toBe("section");
    const target = page.locator(":target");
    await expect(target).toHaveId(anchorId);
    await expect(target).toBeFocused();
    expect(await target.evaluate((element) => getComputedStyle(element).backgroundColor))
      .not.toBe("rgba(0, 0, 0, 0)");
  } finally {
    await secondContext?.close();
    resetData();
  }
});

test("featured award colliding with a profile page target stays unique, focused and highlighted", async ({ browser }, testInfo) => {
  resetData();
  let secondContext: BrowserContext | undefined;
  const collidingAward = {
    publicId: "konten-utama",
    kind: "award",
    title: "Penghargaan Bentrok Uji CMS",
    year: 2024,
  };
  try {
    mutate("create-work", collidingAward);
    mutate("update-profile", { featuredWorkIds: [collidingAward.publicId] });
    const visitor = await newVisitorPage(browser, testInfo);
    secondContext = visitor.context;
    const page = visitor.page;

    await page.goto("/");
    const link = page.locator('a[href^="/profil/#"]').first();
    await expect(link).toHaveText(collidingAward.title);
    const href = await link.getAttribute("href");
    if (!href) throw new Error("Missing featured award link");
    const anchorId = href.slice(href.indexOf("#") + 1);
    expect(anchorId).not.toBe(collidingAward.publicId);

    await link.click();
    await expect(page).toHaveURL(new RegExp(`${escapeRegExp(href)}$`));
    await expect(page.locator(`[id="${anchorId}"]`)).toHaveCount(1);
    await expect(page.locator(`[id="${collidingAward.publicId}"]`)).toHaveCount(1);
    expect(await page.locator(`[id="${collidingAward.publicId}"]`)
      .evaluate((element) => element.tagName.toLowerCase())).toBe("main");
    const target = page.locator(":target");
    await expect(target).toHaveId(anchorId);
    await expect(target).toContainText(collidingAward.title);
    await expect(target).toBeFocused();
    expect(await target.evaluate((element) => getComputedStyle(element).backgroundColor))
      .not.toBe("rgba(0, 0, 0, 0)");
  } finally {
    await secondContext?.close();
    resetData();
  }
});

test("deleting a featured work removes its home entry while keeping the remaining order", async ({ browser }, testInfo) => {
  resetData();
  let secondContext: BrowserContext | undefined;
  try {
    mutate("update-profile", {
      featuredWorkIds: [e2ePublication.publicId, e2eAward.publicId, e2eCopyright.publicId],
    });
    const visitor = await newVisitorPage(browser, testInfo);
    secondContext = visitor.context;
    const page = visitor.page;

    await page.goto("/");
    const card = page.getByRole("region", { name: "Karya pilihan" });
    const featured = card.locator('a[href^="/karya/#"], a[href^="/profil/#"]');
    await expect(featured).toHaveCount(3);
    await expect(featured.nth(0)).toHaveText(e2ePublication.title);
    await expect(featured.nth(1)).toHaveText(e2eAward.title);
    await expect(featured.nth(2)).toHaveText(e2eCopyright.title);

    mutate("delete-work", e2ePublication.publicId);

    await page.reload();
    await expect(featured).toHaveCount(2);
    await expect(featured.nth(0)).toHaveText(e2eAward.title);
    await expect(featured.nth(1)).toHaveText(e2eCopyright.title);
    await expect(page.locator(`a[href="/karya/#${e2ePublication.publicId}"]`)).toHaveCount(0);
    await expect(card).not.toContainText(e2ePublication.title);

    await page.goto("/karya/");
    await expect(page.locator(`li#${e2ePublication.publicId}`)).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText(e2ePublication.title);
    await expect(page.locator("body")).toContainText(e2eCopyright.title);
  } finally {
    await secondContext?.close();
    resetData();
  }
});

test("profile follows saved CMS order for education, career and training", async ({ browser }, testInfo) => {
  resetData();
  let secondContext: BrowserContext | undefined;
  try {
    mutate("update-profile", {
      education: e2eEducationOrder,
      career: e2eCareerOrder,
      training: e2eTrainingOrder,
    });
    const visitor = await newVisitorPage(browser, testInfo);
    secondContext = visitor.context;
    const page = visitor.page;

    await page.goto("/profil/");
    await expectEntryOrder(page, "Pendidikan", ["Kampus Lama Uji CMS", "Kampus Baru Uji CMS"]);
    await expectEntryOrder(page, "Perjalanan karier", ["Posisi Lama Uji CMS", "Posisi Baru Uji CMS"]);
    await expectEntryOrder(page, "Pelatihan profesional", ["Pelatihan Lama Uji CMS", "Pelatihan Baru Uji CMS"]);

    mutate("update-profile", {
      education: [...e2eEducationOrder].reverse(),
      career: [...e2eCareerOrder].reverse(),
      training: [...e2eTrainingOrder].reverse(),
    });

    await page.reload();
    await expectEntryOrder(page, "Pendidikan", ["Kampus Baru Uji CMS", "Kampus Lama Uji CMS"]);
    await expectEntryOrder(page, "Perjalanan karier", ["Posisi Baru Uji CMS", "Posisi Lama Uji CMS"]);
    await expectEntryOrder(page, "Pelatihan profesional", ["Pelatihan Baru Uji CMS", "Pelatihan Lama Uji CMS"]);
  } finally {
    await secondContext?.close();
    resetData();
  }
});

test("print styles hide navigation and controls while keeping entries", async ({ page }) => {
  await page.goto("/");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("header")).toBeHidden();
  await expect(page.locator('footer a[href="#awal-halaman"]')).toBeHidden();
  await expect(page.locator("#kontak").getByRole("button")).toBeHidden();
  await expect(page.locator("main")).toContainText(e2eProfile.shortBio);
  await expect(page.locator("#kontak")).toBeVisible();

  await page.goto("/karya/");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator('nav[aria-labelledby="daftar-isi-karya"]')).toBeHidden();
  await expect(page.locator(`li#${e2ePublication.publicId}`)).toBeVisible();
  await expect(page.locator(`li#${e2ePublication.publicId}`)).toContainText(e2ePublication.title);
});

test("saved CMS changes appear in a separate visitor session after reload without restart", async ({ page, browser }, testInfo) => {
  resetData();
  let secondContext: BrowserContext | undefined;
  try {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: e2eProfile.fullName, exact: true })).toBeVisible();

    mutate("update-profile", {
      profile: e2eUpdatedProfile,
      contact: { email: e2eUpdatedEmail, academicLinks: [e2eUpdatedLink] },
    });
    mutate("set-photo", "alternate");
    mutate("create-work", e2eSessionWork);
    mutate("update-profile", {
      featuredWorkIds: [e2eSessionWork.publicId, e2ePublication.publicId],
    });

    const visitor = await newVisitorPage(browser, testInfo);
    secondContext = visitor.context;
    const visitorPage = visitor.page;

    const response = await visitorPage.goto("/");
    expect(response?.status()).toBe(200);
    await expect(visitorPage.getByRole("heading", { level: 1, name: e2eUpdatedProfile.fullName, exact: true })).toBeVisible();
    await expect(visitorPage.locator("main")).toContainText(e2eUpdatedProfile.shortBio);
    await expectLoadedImage(visitorPage.getByAltText(e2eAlternatePhotoAlt));
    await expect(visitorPage.locator(`#kontak a[href="mailto:${e2eUpdatedEmail}"]`)).toBeVisible();
    await expect(visitorPage.locator(`#kontak a[href="${e2eUpdatedLink.url}"]`)).toHaveText(e2eUpdatedLink.label);
    await expect(visitorPage).toHaveTitle(`${e2eUpdatedProfile.fullName} · ${e2eUpdatedProfile.role}`);

    const jsonLd = await parseJsonLd(visitorPage);
    expect(jsonLd.name).toBe(e2eUpdatedProfile.fullName);
    expect(jsonLd.email).toBe(`mailto:${e2eUpdatedEmail}`);

    const card = visitorPage.getByRole("region", { name: "Karya pilihan" });
    const featured = card.locator('a[href^="/karya/#"], a[href^="/profil/#"]');
    await expect(featured).toHaveCount(2);
    await expect(featured.nth(0)).toHaveAttribute("href", `/karya/#${e2eSessionWork.publicId}`);
    await expect(featured.nth(0)).toHaveText(e2eSessionWork.title);
    await expect(featured.nth(1)).toHaveAttribute("href", `/karya/#${e2ePublication.publicId}`);
    await expect(visitorPage.locator(`a[href="/profil/#${e2eAward.publicId}"]`)).toHaveCount(0);

    const karyaResponse = await visitorPage.goto("/karya/");
    expect(karyaResponse?.status()).toBe(200);
    await expect(visitorPage.locator(`li#${e2eSessionWork.publicId}`)).toContainText(e2eSessionWork.title);

    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: e2eUpdatedProfile.fullName, exact: true })).toBeVisible();
  } finally {
    await secondContext?.close();
    resetData();
  }
});

test("clearing CMS content removes public sections and never falls back to JSON", async ({ browser }, testInfo) => {
  resetData();
  let secondContext: BrowserContext | undefined;
  try {
    const before = await newVisitorPage(browser, testInfo);
    secondContext = before.context;
    const beforeResponse = await before.page.goto("/");
    expect(beforeResponse?.status()).toBe(200);
    await expect(before.page.getByRole("heading", { level: 1, name: e2eProfile.fullName, exact: true })).toBeVisible();
    await before.context.close();
    secondContext = undefined;

    mutate("clear");

    const visitor = await newVisitorPage(browser, testInfo);
    secondContext = visitor.context;
    const visitorPage = visitor.page;

    const response = await visitorPage.goto("/");
    expect(response?.status()).toBe(200);
    await expect(visitorPage.getByRole("heading", { level: 1, name: e2eSiteName, exact: true })).toBeVisible();
    await expect(visitorPage.locator("header")).toContainText(e2eSiteName);
    await expect(visitorPage.locator("footer")).toContainText(e2eSiteName);
    await expect(visitorPage.locator("main img")).toHaveCount(0);
    await expect(visitorPage.locator('main > section > div[aria-hidden="true"]')).toHaveText("N");
    await expect(visitorPage.locator("#kontak")).toHaveCount(0);
    await expect(visitorPage.locator('a[href^="mailto:"]')).toHaveCount(0);
    await expect(visitorPage.locator('a[href="#kontak"], a[href="/#kontak"]')).toHaveCount(0);
    await expect(visitorPage.getByRole("heading", { name: "Karya pilihan", exact: true })).toHaveCount(0);
    await expect(visitorPage.getByRole("heading", { name: "Bidang kepakaran", exact: true })).toHaveCount(0);

    const homeText = await visitorPage.locator("body").innerText();
    expect(homeText).not.toContain(e2eProfile.fullName);
    expect(homeText).not.toContain(e2eProfile.shortBio);
    expect(homeText).not.toContain(e2eContact.email);
    expect(homeText).not.toContain(e2ePublication.title);
    expect(homeText).not.toContain(e2eAward.title);
    expect(homeText).not.toContain("Universitas Muhammadiyah Sumatera Barat");
    expect(homeText).not.toContain("Menekuni pembelajaran bahasa dan sastra");
    await expect(visitorPage).toHaveTitle(e2eSiteName);

    const jsonLd = await parseJsonLd(visitorPage);
    expect(jsonLd.name).toBe(e2eSiteName);
    expect(jsonLd.jobTitle).toBeUndefined();
    expect(jsonLd.affiliation).toBeUndefined();
    expect(jsonLd.email).toBeUndefined();

    const karyaResponse = await visitorPage.goto("/karya/");
    expect(karyaResponse?.status()).toBe(200);
    await expect(visitorPage.locator("a[href=\"#kontak\"], a[href=\"/#kontak\"]")).toHaveCount(0);
    await expect(visitorPage.locator("#penelitian, #buku, #hak-cipta")).toHaveCount(0);
    await expect(visitorPage.locator('nav[aria-labelledby="daftar-isi-karya"]')).toHaveCount(0);
    await expect(visitorPage.getByRole("heading", { name: "Pengalaman penelitian", exact: true })).toHaveCount(0);
    await expect(visitorPage.getByRole("heading", { name: "Buku", exact: true })).toHaveCount(0);
    await expect(visitorPage.getByRole("heading", { name: "Pencatatan hak cipta", exact: true })).toHaveCount(0);
    const karyaText = await visitorPage.locator("body").innerText();
    expect(karyaText).not.toContain(e2ePublication.title);
    expect(karyaText).not.toContain("SDN 1 Padang Sibusuk");

    const profilResponse = await visitorPage.goto("/profil/");
    expect(profilResponse?.status()).toBe(200);
    await expect(visitorPage.locator("a[href=\"#kontak\"], a[href=\"/#kontak\"]")).toHaveCount(0);
    for (const heading of ["Pendidikan", "Perjalanan karier", "Pelatihan profesional", "Penghargaan"]) {
      await expect(visitorPage.getByRole("heading", { name: heading, exact: true })).toHaveCount(0);
    }
    const profilText = await visitorPage.locator("body").innerText();
    expect(profilText).not.toContain(e2eProfile.fullBio);
    expect(profilText).not.toContain("SDN 1 Padang Sibusuk");
    expect(profilText).not.toContain("akademisi bidang ilmu pendidikan bahasa");
  } finally {
    await secondContext?.close();
    resetData();
  }
});
