"use client";

import { useState } from "react";
import { Link, useRouter } from "@/components/nav";
import { useApp } from "@/components/store";
import { Field, inputClass } from "@/components/ui";

export function AuthScreen() {
  const router = useRouter();
  const { state, signIn, signUp, continueGuest, loadSample, logOut } = useApp();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [handle, setHandle] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError("");
    const message = mode === "in" ? await signIn(handle, password) : await signUp(handle, password);
    setBusy(false);
    if (message) {
      setError(message);
      return;
    }
    router.push("/home");
  }

  return (
    <div className="warm-frame auth-frame">
      <p className="text-center text-sm font-semibold tracking-wide text-[#f3d48a]">Welcome back, or start here</p>
      <h1 className="mt-2 text-center text-[#fff6ee]">{mode === "in" ? "Log in" : "Create a free account"}</h1>
      <p className="mx-auto mt-2 max-w-sm text-center text-sm text-[#f6e6d4]">
        Use an email or an alias. A free account keeps your place on this device.
      </p>

      {state.user ? (
        <div className="warm-card mt-4 text-center">
          <p className="font-semibold">You are already signed in.</p>
          <button type="button" className="warm-next app-press mt-4" onClick={() => router.push("/home")}>Continue</button>
          <button type="button" className="mt-3 text-sm font-semibold text-[#6b2e22] underline" onClick={() => { logOut(); router.replace("/"); }}>Log out</button>
        </div>
      ) : (
        <div className="warm-card mt-4">
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className={`min-h-12 rounded-full text-sm font-semibold ${mode === "in" ? "bg-[#6b2e22] text-[#fff6ee]" : "bg-[#f3e2d2] text-[#2a1814]"}`} onClick={() => { setMode("in"); setError(""); }}>Sign in</button>
            <button type="button" className={`min-h-12 rounded-full text-sm font-semibold ${mode === "up" ? "bg-[#6b2e22] text-[#fff6ee]" : "bg-[#f3e2d2] text-[#2a1814]"}`} onClick={() => { setMode("up"); setError(""); }}>Create account</button>
          </div>
          <form className="mt-4 grid gap-3" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
            <Field label="Email or alias">
              <input className={inputClass} value={handle} autoComplete="username" onChange={(event) => setHandle(event.target.value)} />
            </Field>
            <Field label="Password">
              <input className={inputClass} type="password" value={password} autoComplete={mode === "in" ? "current-password" : "new-password"} onChange={(event) => setPassword(event.target.value)} />
            </Field>
            {error ? <p className="text-sm font-semibold text-[#8e3333]" role="alert">{error}</p> : null}
            <button type="submit" className="warm-next app-press" disabled={busy}>{mode === "in" ? "Sign in" : "Create account"}</button>
          </form>
        </div>
      )}

      <div className="mt-4 grid gap-2">
        <button type="button" className="min-h-12 rounded-full border border-[#c9a15b] text-sm font-semibold text-[#fff6ee]" onClick={() => { continueGuest(); router.push("/home"); }}>
          Continue as guest
        </button>
        <button type="button" className="min-h-12 rounded-full border border-[#c9a15b] text-sm font-semibold text-[#fff6ee]" onClick={() => { loadSample(); router.push("/home"); }}>
          Try demo
        </button>
        <Link href="/" className="py-2 text-center text-sm font-semibold text-[#f3d48a]">Back to the start</Link>
      </div>
    </div>
  );
}
