import { SITE_NAME } from "@/lib/academic-works";

export function AdminLogo() {
  return (
    <div className="admin-login-brand">
      <p className="admin-login-brand__eyebrow">Ruang pengelolaan</p>
      <p className="admin-login-brand__name">{SITE_NAME}</p>
    </div>
  );
}

export function AdminLoginIntro() {
  return (
    <p className="admin-login-intro">
      Masuk dengan akun Google yang sudah terdaftar untuk mengelola profil dan karya.
    </p>
  );
}
