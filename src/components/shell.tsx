"use client";

import { Link, usePathname, useRouter } from "./nav";
import { useEffect, useState } from "react";
import { StoreProvider, useApp } from "./store";
import { HelpBar, Mark } from "./ui";
import { RouteScreen } from "./route-screen";
import { money } from "@/lib/format";

const PUBLIC = new Set(["/", "/login", "/give", "/about", "/funded", "/impact", "/economics"]);

const TABS = [
  { href: "/home", label: "Home", color: "#B03F2A", icon: HomeIcon },
  { href: "/rewards", label: "Progress", color: "#1B7A46", icon: ProgressIcon },
  { href: "/care", label: "Care", color: "#1A6494", icon: CareIcon },
  { href: "/community", label: "Community", color: "#6A45A8", icon: PeopleIcon },
  { href: "/profile", label: "Me", color: "#8A4E12", icon: MeIcon },
] as const;

export function ClientRoot({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
  }, []);
  if (!ready) {
    return (
      <div className="min-h-dvh bg-bg px-6 py-16 text-ink">
        <p className="font-serif text-3xl">Bet On Yourself</p>
        <div className="mt-6 grid gap-3">
          <div className="skeleton h-4 w-40" />
          <div className="skeleton h-24 w-full" />
          <div className="skeleton h-4 w-56" />
        </div>
      </div>
    );
  }
  return (
    <StoreProvider>
      <Shell>{children}</Shell>
    </StoreProvider>
  );
}

function Shell({ children: _children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, clearToast, gift, clearGift, burst, clearBurst, logOut } = useApp();

  useEffect(() => {
    const signedIn = Boolean(state.user);
    if (!signedIn && !PUBLIC.has(pathname)) router.replace("/");
  }, [state.user, pathname, router]);

  useEffect(() => {
    if (!burst) return;
    const timer = window.setTimeout(clearBurst, 1600);
    return () => window.clearTimeout(timer);
  }, [burst, clearBurst]);

  return (
    <div className="app-shell min-h-dvh bg-bg text-ink">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:bg-card focus:px-3 focus:py-2">
        Skip to content
      </a>
      <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col">
        <header className="app-header no-print z-30 bg-gradient-to-r from-[#ffd7bf] via-[#e7f8ef] to-[#cfeaf8] px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <div className="door-brand flex items-center justify-between">
            <Link href={state.user ? "/home" : "/"} className="flex items-center gap-2">
              <Mark />
              <span className="font-serif text-lg leading-none">Bet On Yourself</span>
            </Link>
            {state.user ? (
              <button type="button" className="rounded-full bg-sage px-2.5 py-1 text-xs font-semibold text-muted" onClick={() => { logOut(); router.replace("/"); }}>
                Log out
              </button>
            ) : (
              <span className="rounded-full bg-sage px-2.5 py-1 text-xs font-semibold text-muted">Demo</span>
            )}
          </div>
          <HelpBar className="mt-2" />
        </header>
        {state.toast ? (
          <button className="no-print mx-4 mt-2 rounded-2xl bg-sage px-3 py-2 text-left text-sm shadow-[0_8px_20px_rgba(27,42,50,0.06)]" onClick={clearToast} role="status">
            {state.toast}
          </button>
        ) : null}
        <main id="content" key={pathname} className="screen-in flex-1 px-4 py-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
          <RouteScreen />
        </main>
        {state.user ? (
          <nav className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-[#f0d7c4] bg-gradient-to-r from-[#fff1e4] via-[#e7f8ef] to-[#eee6fb]" aria-label="Primary" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
            <ul className="mx-auto flex max-w-lg">
              {TABS.map((tab) => {
                const active = pathname === tab.href || (tab.href !== "/home" && pathname.startsWith(tab.href));
                const Icon = tab.icon;
                return (
                  <li key={tab.href} className="flex-1">
                    <Link
                      href={tab.href}
                      className="flex min-h-16 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold"
                      style={{ color: active ? tab.color : "#3E5560" }}
                      aria-current={active ? "page" : undefined}
                    >
                      <Icon active={active} color={tab.color} />
                      {tab.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : null}
        {burst ? <Celebration kind={burst} onDone={clearBurst} /> : null}
        {gift ? (
          <div className="fixed inset-x-0 bottom-24 z-40 mx-auto w-full max-w-lg px-4">
            <div className="app-card p-4" role="status">
              <h2 className="font-serif text-2xl">A small extra</h2>
              <p className="mt-1 text-sm text-muted">The published amount was already yours. Surprise Bonus only adds to it.</p>
              <p className="mt-3 text-sm">Published {money(gift.publishedCents)}</p>
              <p className="text-sm">Extra {money(gift.surpriseCents)}</p>
              <p className="mt-1 font-semibold tabular-nums">Today’s total {money(gift.paidCents)}, unlocking at midnight</p>
              <button className="mt-3 text-sm font-semibold text-teal underline" onClick={clearGift}>Close</button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Celebration({ kind, onDone }: { kind: string; onDone: () => void }) {
  const title = kind === "chapter" ? "A week held" : kind === "win" ? "That counts" : "Checked in";
  return (
    <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center" role="status">
      <button className="pointer-events-auto app-card relative px-6 py-5 text-center" onClick={onDone}>
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#c8efb8] text-3xl text-[#1f7a45]" aria-hidden>✓</span>
        <span className="spark absolute left-1/4 top-5 h-2.5 w-2.5 rounded-full bg-[#f08a5a]" />
        <span className="spark absolute right-1/4 top-7 h-2.5 w-2.5 rounded-full bg-[#3e9fd4]" style={{ animationDelay: "80ms" }} />
        <span className="spark absolute left-1/2 top-4 h-2 w-2 rounded-full bg-[#7e6bc4]" style={{ animationDelay: "140ms" }} />
        <p className="mt-2 font-serif text-2xl">{title}</p>
      </button>
    </div>
  );
}

function HomeIcon({ active, color }: { active: boolean; color: string }) {
  return <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill={active ? color : "none"} stroke={color} strokeWidth="1.8"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-5v-5H10v5H5a1 1 0 0 1-1-1z" /></svg>;
}
function ProgressIcon({ active, color }: { active: boolean; color: string }) {
  return <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke={color} strokeWidth={active ? 2.4 : 1.8}><circle cx="12" cy="12" r="8" /><path d="M12 8v5l3 2" /></svg>;
}
function CareIcon({ active, color }: { active: boolean; color: string }) {
  return <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill={active ? color : "none"} stroke={color} strokeWidth="1.8"><path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" /></svg>;
}
function PeopleIcon({ active, color }: { active: boolean; color: string }) {
  return <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke={color} strokeWidth={active ? 2.4 : 1.8}><circle cx="9" cy="9" r="3" /><circle cx="16" cy="10" r="2.4" /><path d="M4 19c1-3 3-4.5 5-4.5S13 16 14 19M14 19c.4-2 1.6-3.2 3.2-3.4 1.6.2 2.6 1.4 3 3.4" /></svg>;
}
function MeIcon({ active, color }: { active: boolean; color: string }) {
  return <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke={color} strokeWidth={active ? 2.4 : 1.8}><circle cx="12" cy="9" r="3.2" /><path d="M6 19c1.2-3 3-4.5 6-4.5s4.8 1.5 6 4.5" /></svg>;
}
