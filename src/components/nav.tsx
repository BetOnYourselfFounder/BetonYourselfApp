"use client";

import { useEffect, useState, type AnchorHTMLAttributes, type ReactNode } from "react";

const KNOWN = [
  "/about",
  "/blocker",
  "/care",
  "/check-in",
  "/community",
  "/counselor",
  "/deposit",
  "/economics",
  "/funded",
  "/give",
  "/history",
  "/home",
  "/impact",
  "/login",
  "/members",
  "/messages",
  "/pause",
  "/pool",
  "/profile",
  "/quit",
  "/rewards",
  "/savings",
  "/settings",
  "/summary",
  "/support",
  "/wins",
].sort((a, b) => b.length - a.length);

export function readRoute(): string {
  if (typeof window === "undefined") return "/";
  const rawHash = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : "";
  let hash = rawHash;
  try {
    hash = decodeURIComponent(rawHash);
  } catch {
    hash = rawHash;
  }
  if (hash.startsWith("/")) return clean(hash);
  return routeFromPath(window.location.pathname);
}

function clean(path: string): string {
  const bare = path.split("?")[0].split("#")[0];
  if (bare.length > 1 && bare.endsWith("/")) return bare.slice(0, -1);
  return bare || "/";
}

function routeFromPath(pathname: string): string {
  let path = pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
  path = clean(path);
  const member = path.match(/\/members\/[^/]+$/);
  if (member) return member[0];
  const thread = path.match(/\/messages\/[^/]+$/);
  if (thread) return thread[0];
  for (const route of KNOWN) {
    if (path.endsWith(route)) return route;
  }
  return "/";
}

function go(path: string, replace: boolean) {
  const normalized = path.startsWith("/") ? clean(path) : `/${path}`;
  const hash = `#${normalized}`;
  if (replace) {
    const next = `${window.location.pathname}${window.location.search}${hash}`;
    window.history.replaceState(null, "", next);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    return;
  }
  if (window.location.hash === hash) {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    return;
  }
  window.location.hash = normalized;
}

export function usePathname(): string {
  const [path, setPath] = useState(readRoute);
  useEffect(() => {
    const sync = () => setPath(readRoute());
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);
  return path;
}

export function useRouter() {
  return {
    push: (path: string) => go(path, false),
    replace: (path: string) => go(path, true),
  };
}

export function useParams<T extends { id?: string }>(): T {
  const path = usePathname();
  const parts = path.split("/").filter(Boolean);
  return { id: parts[1] ?? "" } as T;
}

export function Link({
  href,
  className,
  children,
  ...rest
}: {
  href: string;
  className?: string;
  children: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  if (/^(https?:|tel:|mailto:)/.test(href)) {
    return (
      <a href={href} className={className} {...rest}>
        {children}
      </a>
    );
  }
  const path = href.startsWith("/") ? clean(href) : `/${href}`;
  return (
    <a href={`#${path}`} className={className} {...rest}>
      {children}
    </a>
  );
}
