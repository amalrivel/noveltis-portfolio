import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { initI18n } from "@payloadcms/translations";
import { getRequestLanguage } from "payload";
import configPromise from "../payload.config";

const scssUrl = new URL("../app/(payload)/custom.scss", import.meta.url);

const readToken = (scss: string, token: string) => {
  const match = scss.match(new RegExp(`--${token}:\\s*(#[0-9A-Fa-f]{6})`));
  assert.ok(match, `missing CSS token --${token}`);
  return match[1];
};

const luminance = (hex: string) => {
  const channels = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255);
  const linear = channels.map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
};

const contrast = (foreground: string, background: string) => {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
};

test("uses Indonesian for owner actions", async () => {
  const config = await configPromise;

  assert.deepEqual(Object.keys(config.i18n.supportedLanguages), ["id"]);
  assert.equal(config.i18n.fallbackLanguage, "id");

  // An English browser must still receive the Indonesian admin interface.
  const language = getRequestLanguage({
    config,
    cookies: new Map<string, string>(),
    headers: new Headers({ "accept-language": "en-US,en;q=0.9" }),
  });
  assert.equal(language, "id");

  const i18n = await initI18n({ config: config.i18n, context: "client", language });
  assert.equal(i18n.t("general:save"), "Simpan");
  assert.equal(i18n.t("general:cancel"), "Batal");
  assert.equal(i18n.t("general:delete"), "Hapus");
  assert.equal(i18n.t("authentication:logOut"), "Keluar");
  assert.equal(i18n.t("general:edit"), "Ubah");
  assert.equal(i18n.t("general:editLabel", { label: "Karya" }), "Ubah Karya");
  assert.equal(i18n.t("dashboard:editingDashboard"), "Menyunting Dasbor");
  assert.equal(
    i18n.t("dashboard:discardMessage"),
    "Anda memiliki perubahan yang belum disimpan pada tata letak Dasbor. Apakah Anda yakin ingin membuangnya?",
  );
  assert.equal(i18n.t("upload:fileName"), "Nama berkas");
});

test("locks the admin to the light theme", async () => {
  const config = await configPromise;
  assert.equal(config.admin.theme, "light");
});

test("scopes the admin palette and local fonts to the light admin theme", async () => {
  const scss = await readFile(scssUrl, "utf8");

  for (const value of ["#FAF8F3", "#792E38", "#252522", "#F3EFE6"]) {
    assert.ok(scss.includes(value), `missing admin token ${value}`);
  }
  assert.match(scss, /html\[data-theme=['"]light['"]\]/);
  assert.match(scss, /url\(["']?\.\/fonts\/source-serif-4/);
  assert.match(scss, /url\(["']?\.\/fonts\/source-sans-3/);
});

test("references existing local admin font assets", async () => {
  const scss = await readFile(scssUrl, "utf8");
  const fontUrls = [
    ...scss.matchAll(/url\(["']?(\.\/fonts\/[^"')]+)["']?\)/g),
  ].map((match) => match[1]);

  assert.ok(fontUrls.some((url) => url.includes("source-serif-4")));
  assert.ok(fontUrls.some((url) => url.includes("source-sans-3")));
  for (const fontUrl of new Set(fontUrls)) {
    await access(resolve(dirname(fileURLToPath(scssUrl)), fontUrl));
  }
});

test("keeps control borders and inactive tabs readable", async () => {
  const scss = await readFile(scssUrl, "utf8");
  const background = readToken(scss, "admin-bg");
  const surface = readToken(scss, "admin-surface");
  const controlBorder = readToken(scss, "admin-control-border");
  const muted = readToken(scss, "admin-muted");

  assert.ok(
    contrast(controlBorder, background) >= 3,
    `control border contrast on page background is ${contrast(controlBorder, background)}`,
  );
  assert.ok(
    contrast(controlBorder, surface) >= 3,
    `control border contrast on input surface is ${contrast(controlBorder, surface)}`,
  );
  assert.ok(
    contrast(muted, background) >= 4.5,
    `inactive tab contrast is ${contrast(muted, background)}`,
  );
});
