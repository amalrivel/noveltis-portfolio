import assert from "node:assert/strict";
import { test } from "node:test";
import type { Payload } from "payload";
import {
  getArchiveWorkAnchors,
  getFeaturedWorkHref,
  getFeaturedWorks,
  getSiteDisplayName,
  getSiteTitle,
  getSortedAwards,
  getValidatedPortfolio,
  getVisibleContact,
  SITE_NAME,
} from "./academic-works";
import { readPortfolio } from "./portfolio";

test("uses the site name and omits an empty role for display metadata", () => {
  assert.equal(getSiteDisplayName({ fullName: "   " }), SITE_NAME);
  assert.equal(getSiteDisplayName({ fullName: "  Dr. Uji  " }), "Dr. Uji");
  assert.equal(getSiteTitle({ fullName: "", role: "  " }), SITE_NAME);
  assert.equal(
    getSiteTitle({ fullName: "Dr. Uji", role: "Dosen" }),
    "Dr. Uji · Dosen",
  );
});

test("filters unsafe or empty contact channels while keeping safe order", () => {
  const visible = getVisibleContact({
    email: "  kontak@example.test  ",
    academicLinks: [
      { label: "  Scholar  ", url: "https://scholar.example.test/uji" },
      { label: "Tidak Aman", url: "javascript:alert(1)" },
      { label: "   ", url: "https://empty-label.example.test" },
    ],
  });

  assert.deepEqual(visible, {
    email: "kontak@example.test",
    academicLinks: [
      { label: "Scholar", url: "https://scholar.example.test/uji" },
    ],
  });
  assert.deepEqual(getVisibleContact({ email: " ", academicLinks: [] }), {
    email: null,
    academicLinks: [],
  });
});

test("routes featured awards to the profile page and other works to the archive", () => {
  assert.equal(
    getFeaturedWorkHref({ id: "award-1", category: "penghargaan" }),
    "/profil/#award-1",
  );
  assert.equal(
    getFeaturedWorkHref({ id: "research-1", category: "penelitian" }),
    "/karya/#research-1",
  );
  assert.equal(
    getFeaturedWorkHref({ id: "book-1", category: "buku" }),
    "/karya/#book-1",
  );
  assert.equal(
    getFeaturedWorkHref({ id: "copyright-1", category: "hak-cipta" }),
    "/karya/#copyright-1",
  );
});

test("keeps original safe fragments from portfolio.json", () => {
  const data = getValidatedPortfolio();
  const ids = [
    ...data.research,
    ...data.books,
    ...data.copyrights,
    ...(data.awards ?? []),
  ].map((item) => item.id);
  const anchors = getArchiveWorkAnchors(ids);

  for (const id of ids) {
    assert.equal(anchors.get(id), id);
  }
});

test("keeps a work URL stable when a colliding work is added and removed", () => {
  const firstUrl = getFeaturedWorkHref({ id: "buku", category: "buku" });
  assert.equal(firstUrl, "/karya/#karya-buku");

  const withSecond = getArchiveWorkAnchors(["buku", "karya-buku"]);
  assert.equal(withSecond.get("buku"), "karya-buku");
  assert.equal(withSecond.get("karya-buku"), "karya-karya-buku");
  assert.equal(
    getFeaturedWorkHref({ id: "buku", anchorId: withSecond.get("buku"), category: "buku" }),
    firstUrl,
  );

  const afterDelete = getArchiveWorkAnchors(["buku"]);
  assert.equal(afterDelete.get("buku"), "karya-buku");
  assert.equal(
    getFeaturedWorkHref({ id: "buku", anchorId: afterDelete.get("buku"), category: "buku" }),
    firstUrl,
  );
});

test("keeps every mapped target unique against fixed page IDs", () => {
  const fixedIds = [
    "awal-halaman",
    "konten-utama",
    "daftar-isi-karya",
    "judul-penelitian",
    "judul-buku",
    "judul-hak-cipta",
    "penelitian",
    "buku",
    "hak-cipta",
  ];
  const publicIds = [...fixedIds, "karya-buku", "karya-konten-utama", "research-01"];
  const anchors = getArchiveWorkAnchors(publicIds);
  const mappedIds = publicIds.map((id) => anchors.get(id));

  assert.equal(new Set(mappedIds).size, mappedIds.length);
  for (const fixedId of fixedIds) {
    assert.notEqual(anchors.get(fixedId), fixedId);
  }
  for (const mappedId of mappedIds) {
    assert.ok(mappedId && !fixedIds.includes(mappedId));
  }
  assert.equal(anchors.get("karya-buku"), "karya-karya-buku");
  assert.equal(anchors.get("karya-konten-utama"), "karya-karya-konten-utama");
  assert.equal(anchors.get("research-01"), "research-01");
  assert.equal(
    getFeaturedWorkHref({ id: "konten-utama", category: "penghargaan" }),
    "/profil/#karya-konten-utama",
  );
});

test("uses mapped anchors for featured awards on the profile page", () => {
  const data = structuredClone(getValidatedPortfolio());
  data.awards = [
    { id: "konten-utama", title: "Penghargaan bentrok", year: 2024 },
    { id: "uji-penghargaan", title: "Penghargaan aman", year: 2023 },
  ];
  data.featuredWorkIds = ["konten-utama", "uji-penghargaan"];

  const featured = getFeaturedWorks(data);
  assert.deepEqual(
    featured.map((item) => ({ id: item.id, anchorId: item.anchorId, href: getFeaturedWorkHref(item) })),
    [
      { id: "konten-utama", anchorId: "karya-konten-utama", href: "/profil/#karya-konten-utama" },
      { id: "uji-penghargaan", anchorId: "uji-penghargaan", href: "/profil/#uji-penghargaan" },
    ],
  );
});

test("keeps featured work order and labels self publications and awards", () => {
  const data = structuredClone(getValidatedPortfolio());
  data.research.push({
    id: "publication-uji",
    title: "Publikasi mandiri uji",
    isSelfPublication: true,
    publicationYear: 2024,
  });
  data.awards = [
    { id: "award-uji", title: "Penghargaan uji", giver: "Lembaga uji", year: 2024 },
  ];
  const firstResearchId = data.research[0].id;
  data.featuredWorkIds = ["award-uji", "publication-uji", firstResearchId];

  const featured = getFeaturedWorks(data);
  assert.deepEqual(featured.map((item) => item.id), ["award-uji", "publication-uji", firstResearchId]);
  assert.equal(featured[0]?.categoryLabel, "Penghargaan");
  assert.equal(featured[1]?.categoryLabel, "Publikasi mandiri");
  assert.equal(featured[2]?.categoryLabel, "Penelitian");
});

test("sorts awards by newest year with unknown years last", () => {
  const sorted = getSortedAwards([
    { id: "unknown", title: "Tanpa tahun" },
    { id: "older", title: "Lama", year: 2020 },
    { id: "newer", title: "Baru", year: 2024 },
  ]);
  assert.deepEqual(sorted.map((entry) => entry.id), ["newer", "older", "unknown"]);
});

test("readPortfolio returns empty CMS data but propagates read failures", async () => {
  const emptyPayload = {
    findGlobal: async () => ({}),
    find: async () => ({ docs: [] }),
  } as unknown as Payload;

  const empty = await readPortfolio(emptyPayload);
  assert.equal(empty.profile.fullName, "");
  assert.equal(empty.profile.role, "");
  assert.equal(empty.profile.photo, null);
  assert.deepEqual(empty.contact, { email: null, academicLinks: [] });
  assert.deepEqual(empty.featuredWorkIds, []);
  assert.deepEqual(empty.education, []);
  assert.deepEqual(empty.career, []);
  assert.deepEqual(empty.training, []);
  assert.deepEqual(empty.research, []);
  assert.deepEqual(empty.books, []);
  assert.deepEqual(empty.copyrights, []);
  assert.deepEqual(empty.awards, []);

  const failingPayload = {
    findGlobal: async () => {
      throw new Error("Simulated CMS read failure");
    },
    find: async () => ({ docs: [] }),
  } as unknown as Payload;
  await assert.rejects(() => readPortfolio(failingPayload), /Simulated CMS read failure/);
});
