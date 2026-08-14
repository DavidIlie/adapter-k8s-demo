"use client";

import { useShooAuth } from "@shoojs/react";
import { useRouter } from "next/navigation";

export function SignOut() {
  const router = useRouter();
  const { clearIdentity } = useShooAuth();

  async function signOut() {
    await fetch("/api/session", { method: "DELETE" });
    clearIdentity();
    router.push("/");
    router.refresh();
  }

  return <button className="button small" onClick={() => void signOut()}>Sign out</button>;
}
