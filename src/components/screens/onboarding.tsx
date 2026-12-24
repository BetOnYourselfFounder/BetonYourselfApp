"use client";

import { Link, useRouter } from "@/components/nav";
import { useEffect, useState } from "react";
import { addSite, onboard, startPlan } from "@/lib/economy";
import { DEMO_SITES } from "@/lib/demo-sites";
import { useApp } from "@/components/store";
import { Button, Field, PageTitle, inputClass } from "@/components/ui";

const AVATARS = ["horizon", "cedar", "river", "window", "hill", "lamp", "bird", "star"];

export function OnboardingScreen() {
  const router = useRouter();
  const { apply, loadSample, state } = useApp();
  const [step, setStep] = useState(0);
  const [privacy, setPrivacy] = useState<"anonymous" | "named">("anonymous");
  const [alias, setAlias] = useState("Open Window");
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("horizon");
  const [optIn, setOptIn] = useState(false);
  const [spend, setSpend] = useState("");
  const [monthly, setMonthly] = useState(false);
  const [sites, setSites] = useState<string[]>([]);
  const [path, setPath] = useState<"free" | "starter" | "sponsored" | "monthly">("free");

  useEffect(() => {
    document.body.classList.toggle("casino-door", step === 0);
    return () => document.body.classList.remove("casino-door");
  }, [step]);

  function finish() {
    const dollars = Number(spend);
    const weekly = Number.isFinite(dollars) ? Math.round((monthly ? dollars / 4 : dollars) * 100) : 0;
    apply((state) => {
      let next = onboard(state, {
        privacy,
        alias,
        name,
        avatar,
        outcomesOptIn: optIn,
        pastWeeklySpendCents: weekly,
      });
      for (const site of DEMO_SITES.filter((item) => sites.includes(item.name))) {
        next = addSite(next, site.name, site.lossCents).state;
      }
      if (path === "starter") next = startPlan(next, { kind: "starter" });
      if (path === "sponsored") next = startPlan(next, { kind: "starter", sponsored: true });
      return next;
    });
    router.push(path === "monthly" ? "/deposit" : "/home");
  }

  return (
    <div>
      {step === 0 ? (
        <CasinoDoor
          onEnter={() => (state.user ? router.push("/home") : setStep(1))}
          onSample={() => { loadSample(); router.push("/home"); }}
        />
      ) : null}
      {step === 1 ? <FirstStep onContinue={() => setStep(2)} onBack={() => setStep(0)} /> : null}
      {step === 2 ? (
        <>
          <PageTitle title="Anonymous or named. Your choice." body="Fully anonymous uses only an alias. Named shows the name you choose. You can switch anytime. Opting into anonymized outcomes is separate, and neither choice changes your pay." />
          <div className="grid grid-cols-2 gap-2">
            <Button variant={privacy === "anonymous" ? "primary" : "secondary"} onClick={() => setPrivacy("anonymous")}>Fully anonymous</Button>
            <Button variant={privacy === "named" ? "primary" : "secondary"} onClick={() => setPrivacy("named")}>Named</Button>
          </div>
          <div className="mt-4 grid gap-3">
            <Field label="Alias"><input className={inputClass} value={alias} onChange={(event) => setAlias(event.target.value)} /></Field>
            {privacy === "named" ? (
              <Field label="Name you want shown"><input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} /></Field>
            ) : null}
            <div className="flex flex-wrap gap-2">
              {AVATARS.map((id) => (
                <button key={id} type="button" className={`rounded-full px-3 py-2 text-sm ${avatar === id ? "bg-teal text-card" : "bg-sage"}`} onClick={() => setAvatar(id)}>{id}</button>
              ))}
            </div>
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-1" checked={optIn} onChange={(event) => setOptIn(event.target.checked)} />
              Include me in anonymized outcomes. No penalty either way.
            </label>
          </div>
          <div className="mt-6 grid gap-2">
            <Button onClick={() => setStep(3)}>Continue</Button>
            <Button variant="quiet" onClick={() => setStep(1)}>Back</Button>
          </div>
        </>
      ) : null}
      {step === 3 ? (
        <>
          <PageTitle title="What gambling used to take" body="A rough number is enough. It shows money that stays with you, beside any deposit. You can skip." />
          <Field label={monthly ? "About per month" : "About per week"} hint="Dollars. A month here is four weeks.">
            <input className={inputClass} inputMode="decimal" value={spend} onChange={(event) => setSpend(event.target.value)} />
          </Field>
          <button type="button" className="mt-3 text-sm font-semibold text-teal underline" onClick={() => setMonthly((value) => !value)}>
            {monthly ? "I think in weeks" : "I think in months"}
          </button>
          <div className="mt-6 grid gap-2">
            <Button onClick={() => setStep(4)}>Continue</Button>
            <Button variant="quiet" onClick={() => setStep(2)}>Back</Button>
          </div>
        </>
      ) : null}
      {step === 4 ? (
        <>
          <PageTitle title="Past statements, if you want them" body="Each site you add makes the baseline clearer. A one-time bonus can pay once a deposit is active. This demo does not read files. Nothing here is uploaded." />
          <ul className="grid gap-2">
            {DEMO_SITES.map((site) => (
              <li key={site.name}>
                <button
                  type="button"
                  className={`min-h-12 w-full rounded-xl border px-3 text-left text-sm ${sites.includes(site.name) ? "border-teal bg-sage" : "border-line bg-card"}`}
                  onClick={() => setSites((current) => current.includes(site.name) ? current.filter((item) => item !== site.name) : [...current, site.name])}
                >
                  {site.name}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-6 grid gap-2">
            <Button onClick={() => setStep(5)}>Continue</Button>
            <Button variant="quiet" onClick={() => setStep(3)}>Back</Button>
          </div>
        </>
      ) : null}
      {step === 5 ? (
        <>
          <PageTitle title="How do you want to begin?" body="Free includes community, a counselor, and profiles. A deposit is what brings your own money back. Only set aside money you can live without." />
          <div className="grid gap-2">
            {([
              ["free", "Continue free"],
              ["starter", "Try the $25 starter week"],
              ["sponsored", "Use a donated $25 starter"],
              ["monthly", "Choose a monthly chapter"],
            ] as const).map(([id, label]) => (
              <Button key={id} variant={path === id ? "primary" : "secondary"} onClick={() => setPath(id)}>{label}</Button>
            ))}
          </div>
          <div className="mt-4 grid gap-2">
            <Button onClick={finish} testId="finish-onboarding">Begin</Button>
            <Button variant="quiet" onClick={() => setStep(4)}>Back</Button>
          </div>
        </>
      ) : null}
    </div>
  );
}

const BULBS = [
  ...[36, 68, 100, 132, 164, 196, 228, 260, 292].flatMap((x) => [[x, 18], [x, 86]]),
  [18, 42], [18, 64], [302, 42], [302, 64],
] as const;

const GOLD = ["#f6e27a", "#e7c56a", "#ffe9a8", "#f4d36a"];

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function bandSigns(seed: number, count: number) {
  const rand = mulberry32(seed);
  return Array.from({ length: count }, () => {
    const large = rand() > 0.8;
    const size = large ? 34 + Math.round(rand() * 18) : 12 + Math.round(rand() * 16);
    return {
      x: 2 + rand() * 70,
      y: 4 + rand() * Math.max(6, 58 - size),
      size,
      rot: Math.round((rand() - 0.5) * 28),
      color: GOLD[Math.floor(rand() * GOLD.length)],
    };
  });
}

function sideSigns(seed: number, count: number) {
  const rand = mulberry32(seed);
  return Array.from({ length: count }, () => {
    const along = 0.04 + rand() * 0.7;
    const large = rand() > 0.72 && along < 0.4;
    const size = large ? 40 + Math.round(rand() * 36) : 13 + Math.round(rand() * 20);
    return {
      x: along,
      y: 4 + rand() * 88,
      size,
      rot: Math.round((rand() - 0.5) * 26),
      color: GOLD[Math.floor(rand() * GOLD.length)],
    };
  });
}

const TOP_DOLLARS = bandSigns(20261204, 8);
const BOTTOM_DOLLARS = bandSigns(48151623, 8);
const LEFT_DOLLARS = sideSigns(8675309, 11);
const RIGHT_DOLLARS = sideSigns(24601358, 11);

function DollarScatter() {
  return (
    <div className="dollar-field" aria-hidden>
      <div className="dollar-bands">
        {TOP_DOLLARS.map((sign, index) => (
          <span
            key={`top-${index}`}
            className="dollar-sign"
            style={{ left: `${sign.x}%`, top: sign.y, fontSize: sign.size, color: sign.color, transform: `rotate(${sign.rot}deg)` }}
          >
            $
          </span>
        ))}
        {BOTTOM_DOLLARS.map((sign, index) => (
          <span
            key={`bottom-${index}`}
            className="dollar-sign"
            style={{ left: `${sign.x}%`, bottom: sign.y, fontSize: sign.size, color: sign.color, transform: `rotate(${sign.rot}deg)` }}
          >
            $
          </span>
        ))}
      </div>
      <div className="dollar-sides">
        {LEFT_DOLLARS.map((sign, index) => (
          <span
            key={`left-${index}`}
            className="dollar-sign"
            style={{ left: `calc(${sign.x} * (50vw - 22rem))`, top: `${sign.y}%`, fontSize: sign.size, color: sign.color, transform: `rotate(${sign.rot}deg)` }}
          >
            $
          </span>
        ))}
        {RIGHT_DOLLARS.map((sign, index) => (
          <span
            key={`right-${index}`}
            className="dollar-sign"
            style={{ right: `calc(${sign.x} * (50vw - 22rem))`, top: `${sign.y}%`, fontSize: sign.size, color: sign.color, transform: `rotate(${sign.rot}deg)` }}
          >
            $
          </span>
        ))}
      </div>
    </div>
  );
}

function CasinoDoor({ onEnter, onSample }: { onEnter: () => void; onSample: () => void }) {
  return (
    <div className="casino-felt relative min-h-dvh px-3 pb-24 pt-24 sm:px-6">
      <DollarScatter />
      <div className="door-frame mx-auto flex w-full flex-col px-4 py-4 sm:px-8 sm:py-6">
        <div className="door-watermark" aria-hidden />
        <p className="door-help mx-auto flex w-full max-w-md flex-col items-center gap-0.5 rounded-2xl border border-[#e7c56a] bg-[#10261c] px-3 py-2 text-center font-sans text-[13px] leading-snug text-[#fff6e4]">
          <span className="whitespace-nowrap">Need help now?</span>
          <a className="whitespace-nowrap" href="tel:+18004262537">1-800-GAMBLER</a>
        </p>
        <div className="marquee mt-4 px-6 pb-6 pt-7">
          {BULBS.map(([x, y], index) => (
            <span key={index} className="bulb" style={{ left: `${(x / 320) * 100}%`, top: `${(y / 104) * 100}%` }} />
          ))}
          <h1 className="relative text-center font-serif text-[2rem] font-extrabold leading-none tracking-tight">Bet On Yourself</h1>
        </div>
        <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center">
          <span aria-hidden />
          <div className="flex items-center justify-center gap-3">
            <Chip className="h-11 w-11 shrink-0 -rotate-12" />
            <Chip className="h-11 w-11 shrink-0 rotate-12" />
          </div>
          <div className="flex justify-end">
            <Link href="/login" className="door-login">Log in</Link>
          </div>
        </div>
        <p className="mt-2 text-center text-base tracking-[0.4em] text-[#f0d48a]" aria-hidden>♠ ♥ ♦ ♣</p>
        <blockquote className="mt-3 rounded-2xl border border-[#e7c56a] bg-[rgba(16,38,28,0.74)] p-4">
          <p className="font-serif text-[1.28rem] leading-snug text-[#fff6e4]">
            Gambling doesn't just take your money, it takes everything, your possessions go first, then your self worth. I've been there and know how hopeless it felt, let's take this first step together and get yourself back.
          </p>
          <footer className="mt-3 text-sm text-[#f3d78a]">— Rhiley, founder</footer>
        </blockquote>
        <button type="button" className="deal-in app-press mt-5 w-full rounded-full px-4 py-3 text-center font-serif text-2xl font-extrabold leading-none" onClick={onEnter}>
          Deal me out
        </button>
        <p className="mt-2 text-center font-serif text-sm italic leading-snug text-[#fff6e4]">Start the winning hand of all bets off living</p>
        <div className="mt-6 flex items-stretch justify-center gap-6">
          <button type="button" data-testid="sample-week" className="door-bubble" onClick={onSample}>
            <span className="door-bubble-icon" aria-hidden>
              <WeekIcon />
            </span>
            Look Around A Sample Week
          </button>
          <Link href="/give" className="door-bubble">
            <span className="door-bubble-icon" aria-hidden>
              <GiftIcon />
            </span>
            Fund Someone&apos;s Comeback
          </Link>
        </div>
      </div>
    </div>
  );
}

function WeekIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M4 10h16M8 3v4M16 3v4" />
    </svg>
  );
}

function GiftIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="4" y="10" width="16" height="10" rx="1.5" />
      <path d="M12 10v10M4 14h16M12 10c-2-4-6-4-6-1s4 1 6 1zm0 0c2-4 6-4 6-1s-4 1-6 1z" />
    </svg>
  );
}

function Chip({ className }: { className?: string }) {
  return (
    <svg className={className ?? "h-16 w-16"} viewBox="0 0 64 64" aria-hidden>
      <circle cx="32" cy="32" r="30" fill="#f4d36a" />
      <circle cx="32" cy="32" r="22" fill="#143226" />
      <circle cx="32" cy="32" r="14" fill="#f4d36a" />
      <path d="M32 2v8M32 54v8M2 32h8M54 32h8M8 8l6 6M50 50l6 6M56 8l-6 6M14 50l-6 6" stroke="#fff6e4" strokeWidth="3" />
    </svg>
  );
}

function FirstStep({ onContinue, onBack }: { onContinue: () => void; onBack: () => void }) {
  return (
    <div className="warm-frame">
      <div className="gamble-badge" role="img" aria-label="gambling, crossed out">
        <span>gambling</span>
      </div>
      <p className="text-center text-sm font-semibold tracking-wide text-[#f3d48a]">Right after you say yes</p>
      <h1 className="mt-2 text-center text-[#fff6ee]">Seven days. Your money.</h1>
      <section className="warm-card mt-4">
        <h2>You hold it</h2>
        <p>Set aside some of your own. Stay clear for seven days, and that week’s piece comes back to you.</p>
      </section>
      <section className="warm-card mt-3">
        <h2>A slip is one week</h2>
        <p>If the week breaks, only that week goes to the pool. The days you already kept stay kept.</p>
      </section>
      <section className="warm-card mt-3">
        <h2>Ordinary days count</h2>
        <p>Check in. Pause. Log a real win. A loud urge is not a penalty. Today’s extras unlock at midnight.</p>
      </section>
      <section className="warm-card mt-3">
        <h2>You can start with people</h2>
        <p>Community and a counselor are free. You don’t have to put money in to belong here.</p>
      </section>
      <div className="mt-6 grid gap-2">
        <button type="button" className="warm-next app-press" onClick={onContinue}>Keep going</button>
        <button type="button" className="min-h-12 text-center text-sm font-semibold text-[#f3d48a] underline" onClick={onBack}>Back</button>
      </div>
    </div>
  );
}
