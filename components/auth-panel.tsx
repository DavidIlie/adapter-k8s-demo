"use client";

import { useShooAuth } from "@shoojs/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function AuthPanel() {
  const router = useRouter();
  const { identity, loading, error, signIn, clearIdentity } = useShooAuth();
  const [bridging, setBridging] = useState(false);

  useEffect(() => {
    if (!identity.token || bridging) return;
    setBridging(true);
    void fetch("/api/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ idToken: identity.token }),
    }).then((response) => {
      if (!response.ok) throw new Error("Could not start the app session");
      router.refresh();
    }).catch(() => setBridging(false));
  }, [bridging, identity.token, router]);

  if (loading || bridging) return <p className="muted">Finishing sign in…</p>;

  return (
    <div className="auth-card">
      <p className="eyebrow">Private by default</p>
      <h2>Your tasks, backed by PostgreSQL.</h2>
      <p className="muted">Shoo handles Google sign-in. The server verifies every token before data access.</p>
      {error ? <p className="error">{error}</p> : null}
      <button className="button primary" onClick={() => void signIn({ requestPii: true })}>
        Continue with Google
      </button>
      {identity.userId ? (
        <button className="button" onClick={() => clearIdentity()}>Reset browser identity</button>
      ) : null}
    </div>
  );
}
