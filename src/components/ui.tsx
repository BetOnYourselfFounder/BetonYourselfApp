"use client";

import { Link } from "./nav";
import { useEffect, useState, type ReactNode } from "react";
import { money } from "@/lib/format";

export function Button({
  children,
  onClick,
  href,
  type = "button",
  variant = "primary",
  disabled,
  testId,
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  type?: "button" | "submit";
  variant?: "primary" | "secondary" | "quiet" | "clay";
  disabled?: boolean;
  testId?: string;
}) {
  const cls = {
    primary: "bg-teal text-card",
    secondary: "bg-sage text-ink",
    quiet: "bg-transparent text-teal underline decoration-teal/40",
    clay: "border border-clay bg-card text-ink",
  }[variant];
  const className = `app-press inline-flex min-h-12 w-full items-center justify-center rounded-2xl px-4 text-center text-base font-semibold shadow-[0_8px_20px_rgba(36,92,87,0.12)] ${cls} disabled:opacity-50`;
  if (href) {
    return (
      <Link href={href} className={className} data-testid={testId}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={className} onClick={onClick} disabled={disabled} data-testid={testId}>
      {children}
    </button>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      {hint ? <span className="mt-0.5 block text-sm text-muted">{hint}</span> : null}
      <div className="mt-2">{children}</div>
    </label>
  );
}

export const inputClass =
  "min-h-12 w-full rounded-xl border border-line bg-card px-3 text-base text-ink";

export function Sheet({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <button className="absolute inset-0 bg-[rgba(27,42,50,0.45)]" aria-label="Close" onClick={onClose} />
      <div className="relative max-h-[88dvh] w-full max-w-lg overflow-auto rounded-t-2xl bg-card p-5">
        <h2 id="sheet-title" className="font-serif text-2xl">{title}</h2>
        <div className="mt-3">{children}</div>
        <CrisisLinks />
      </div>
    </div>
  );
}

export function CrisisLinks({ className = "mt-4" }: { className?: string }) {
  return (
    <p className={`crisis-line text-sm text-help ${className}`}>
      Need help now{" "}
      <a className="font-semibold underline" href="tel:988">988</a>
      {" · "}
      <a className="font-semibold underline" href="tel:18004262537">1-800-GAMBLER</a>
    </p>
  );
}

export function HelpBar({ className = "" }: { className?: string }) {
  return (
    <p className={`help-bar ${className}`}>
      <span>Need help now?</span>
      <a href="tel:+18004262537">1-800-GAMBLER</a>
    </p>
  );
}

export function Mark() {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className="h-7 w-7">
      <path d="M3 22h26" stroke="#245C57" strokeWidth="1.6" fill="none" />
      <path d="M4 22c4-7 8-8 12-1" stroke="#245C57" strokeWidth="1.6" fill="none" />
      <circle cx="22" cy="11" r="3" fill="#E7EFEA" stroke="#245C57" strokeWidth="1.6" />
    </svg>
  );
}

const AVATAR_TINT: Record<string, string> = {
  horizon: "#245C57",
  cedar: "#2E6B52",
  river: "#3E5C66",
  window: "#8A5A12",
  hill: "#4A5C66",
  lamp: "#9E5A3F",
  bird: "#1B2A32",
  star: "#245C57",
};

export function Avatar({ id, label }: { id: string; label: string }) {
  const tint = AVATAR_TINT[id] ?? "#245C57";
  return (
    <span
      aria-hidden
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-card"
      style={{ background: tint }}
    >
      {label.slice(0, 1).toUpperCase()}
    </span>
  );
}

export function Receipt({ title, rows, foot }: { title: string; rows: { label: string; value: string }[]; foot?: string }) {
  return (
    <section className="rounded-2xl border border-line bg-card p-4">
      <h2 className="font-serif text-xl">{title}</h2>
      <dl className="mt-3 divide-y divide-line">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-4 py-2 text-sm">
            <dt className="text-muted">{row.label}</dt>
            <dd className="text-right font-semibold tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
      {foot ? <p className="mt-2 text-sm text-muted">{foot}</p> : null}
    </section>
  );
}

export function PageTitle({ kicker, title, body }: { kicker?: string; title: string; body?: string }) {
  return (
    <header className="mb-4">
      {kicker ? <p className="text-sm font-semibold text-teal">{kicker}</p> : null}
      <h1 className="font-serif text-3xl leading-tight">{title}</h1>
      {body ? <p className="mt-2 text-muted">{body}</p> : null}
    </header>
  );
}

export function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(value);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 700);
      setShown(Math.round(value * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <>{shown.toLocaleString("en-US")}</>;
}

export function MoneyCount({ cents }: { cents: number }) {
  const [shown, setShown] = useState(cents);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(cents);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 700);
      setShown(Math.round(cents * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [cents]);
  return <>{money(shown)}</>;
}

export function ProgressRing({ value, label }: { value: number; label: string }) {
  const pct = Math.max(0, Math.min(1, value));
  const c = 2 * Math.PI * 28;
  return (
    <svg viewBox="0 0 72 72" className="h-20 w-20" role="img" aria-label={label}>
      <defs>
        <linearGradient id="ring-mix" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F08A5A" />
          <stop offset="45%" stopColor="#E0B23A" />
          <stop offset="100%" stopColor="#1F8A72" />
        </linearGradient>
      </defs>
      <circle cx="36" cy="36" r="28" fill="none" stroke="#F7D7C4" strokeWidth="8" />
      <circle
        cx="36"
        cy="36"
        r="28"
        fill="none"
        stroke="url(#ring-mix)"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={`${c * pct} ${c}`}
        transform="rotate(-90 36 36)"
      />
    </svg>
  );
}
