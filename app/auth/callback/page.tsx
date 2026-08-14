"use client";

import { useShooAuth } from "@shoojs/react";

export default function ShooCallback() {
  const { error } = useShooAuth();
  return (
    <main className="centered">
      <div className="auth-card">
        <p className="eyebrow">Shoo</p>
        <h1>{error ? "Sign in failed" : "Signing you in…"}</h1>
        <p className={error ? "error" : "muted"}>{error ?? "Verifying the callback and returning to your list."}</p>
      </div>
    </main>
  );
}
