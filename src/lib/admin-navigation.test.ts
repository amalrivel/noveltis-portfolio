import assert from "node:assert/strict";
import { test } from "node:test";
import { activeAdminSection, adminShortcutPolicy } from "./admin-navigation";

test("detects the active admin section for dashboard, profile and works routes", () => {
  assert.equal(activeAdminSection("/admin"), "dashboard");
  assert.equal(activeAdminSection("/admin/"), "dashboard");
  assert.equal(activeAdminSection("/admin/globals/profile"), "profile");
  assert.equal(activeAdminSection("/admin/globals/profile/"), "profile");
  assert.equal(activeAdminSection("/admin/collections/works"), "works");
  assert.equal(activeAdminSection("/admin/collections/works/"), "works");
});

test("keeps works active on create and edit routes with or without trailing slashes", () => {
  assert.equal(activeAdminSection("/admin/collections/works/create"), "works");
  assert.equal(activeAdminSection("/admin/collections/works/create/"), "works");
  assert.equal(activeAdminSection("/admin/collections/works/42"), "works");
  assert.equal(activeAdminSection("/admin/collections/works/42/"), "works");
});

test("does not match unknown routes or similar collection names", () => {
  assert.equal(activeAdminSection("/"), null);
  assert.equal(activeAdminSection("/admin/account"), null);
  assert.equal(activeAdminSection("/admin/collections/posts"), null);
  assert.equal(activeAdminSection("/admin/collections/works-old"), null);
  assert.equal(activeAdminSection("/admin/collections/works-old/"), null);
  assert.equal(activeAdminSection("/admin/globals/profile-extra"), null);
  assert.equal(activeAdminSection(""), null);
});

test("shows owner tasks without administrator-only shortcuts", () => {
  assert.deepEqual(adminShortcutPolicy("owner"), {
    greeting: "owner",
    showProfileTask: true,
    showWorksTask: true,
    showCreateWork: true,
    showAccountsShortcut: false,
    showMediaShortcut: false,
  });

  const policy = adminShortcutPolicy("owner", {
    canReadProfile: true,
    canReadWorks: true,
    canCreateWorks: true,
    canReadUsers: true,
    canReadMedia: true,
  });
  assert.equal(policy.showAccountsShortcut, false);
  assert.equal(policy.showMediaShortcut, false);
});

test("respects server permissions for owner tasks", () => {
  const policy = adminShortcutPolicy("owner", {
    canReadProfile: false,
    canReadWorks: true,
    canCreateWorks: false,
  });

  assert.equal(policy.showProfileTask, false);
  assert.equal(policy.showWorksTask, true);
  assert.equal(policy.showCreateWork, false);
});

test("shows administrator shortcuts only when role and server permissions allow them", () => {
  const withoutPermissions = adminShortcutPolicy("admin");
  assert.equal(withoutPermissions.greeting, "admin");
  assert.equal(withoutPermissions.showProfileTask, true);
  assert.equal(withoutPermissions.showWorksTask, true);
  assert.equal(withoutPermissions.showAccountsShortcut, false);
  assert.equal(withoutPermissions.showMediaShortcut, false);

  const withPermissions = adminShortcutPolicy("admin", {
    canReadUsers: true,
    canReadMedia: true,
  });
  assert.equal(withPermissions.showAccountsShortcut, true);
  assert.equal(withPermissions.showMediaShortcut, true);

  const partialPermissions = adminShortcutPolicy("admin", {
    canReadUsers: false,
    canReadMedia: true,
  });
  assert.equal(partialPermissions.showAccountsShortcut, false);
  assert.equal(partialPermissions.showMediaShortcut, true);
});

test("hides every task and shortcut from users without admin access", () => {
  for (const role of ["author", "unknown", "", null, undefined]) {
    const policy = adminShortcutPolicy(role, {
      canReadProfile: true,
      canReadWorks: true,
      canCreateWorks: true,
      canReadUsers: true,
      canReadMedia: true,
    });

    assert.deepEqual(policy, {
      greeting: "neutral",
      showProfileTask: false,
      showWorksTask: false,
      showCreateWork: false,
      showAccountsShortcut: false,
      showMediaShortcut: false,
    });
  }
});
