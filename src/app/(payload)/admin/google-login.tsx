"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function GoogleLogin() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function login() {
    setPending(true);
    setError("");

    try {
      // The popup resolver is only available in the browser.
      const [{ GoogleAuthProvider, signInWithPopup, signOut }, { auth }] = await Promise.all([
        import("firebase/auth"),
        import("@/lib/firebase"),
      ]);
      const { user } = await signInWithPopup(auth, new GoogleAuthProvider());
      const token = await user.getIdToken();
      await signOut(auth);

      const response = await fetch("/api/firebase-session/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(token),
      });

      if (response.ok) {
        // A document navigation reloads Payload’s server-rendered authentication state.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/admin/");
        return;
      }
      setError(response.status === 403
        ? "Akun Google ini belum diberi akses ke dashboard."
        : "Sesi belum dapat dibuat. Periksa konfigurasi Firebase Auth Emulator.");
    } catch {
      setError("Login belum berhasil. Pastikan Firebase Auth Emulator berjalan lalu coba lagi.");
    }
    setPending(false);
  }

  return (
    <>
      <Button type="button" onClick={login} disabled={pending}>
        {pending ? "Memproses…" : "Masuk dengan Google"}
      </Button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
