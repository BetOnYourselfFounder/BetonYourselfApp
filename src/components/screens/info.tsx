"use client";

import { Link, useRouter } from "@/components/nav";
import { useState } from "react";
import { COHORT, IMPACT_ROWS, impactCsv } from "@/lib/impact";
import { money } from "@/lib/format";
import { linkedLosses, savedVersusGambling } from "@/lib/selectors";
import { DEMO_SITES } from "@/lib/demo-sites";
import { useApp } from "@/components/store";
import { Button, Field, PageTitle, Receipt, inputClass } from "@/components/ui";
import { Scene } from "@/components/art";

export function SavingsScreen() {
  const { state } = useApp();
  const saved = savedVersusGambling(state);
  const losses = linkedLosses(state);
  return (
    <div>
      <Scene name="home" className="mb-4" />
      <PageTitle title="Then vs now" body="The deposit is money you set aside to earn back. The larger number is what you did not gamble." />
      <Receipt
        title="Kept"
        rows={[
          { label: "Not spent on gambling", value: money(saved) },
          { label: "Statements you added", value: losses ? money(losses) : "None yet" },
          { label: "Old weekly spend", value: money(state.user?.pastWeeklySpendCents ?? 0) },
        ]}
        foot="Then is what gambling took. Now is what stayed, plus anything this app has returned."
      />
      <p className="mt-4 text-sm"><Link className="font-semibold text-teal underline" href="/history">Add a statement</Link></p>
    </div>
  );
}

export function HistoryScreen() {
  const { state, addSite } = useApp();
  return (
    <div>
      <PageTitle title="Gambling history" body="Adding a site is for your baseline, not for the blocker. The blanket filter already blocks gambling sites on its own. A one-time bonus can pay for the first four sites, from the pool, once a deposit is active." />
      <p className="mb-3 text-sm text-muted">Privacy: in this demo the names stay in local storage on this device. A real version would encrypt them and let you delete them. They are not used to shame you.</p>
      <ul className="grid gap-2">
        {DEMO_SITES.map((site) => (
          <li key={site.name}>
            <button type="button" className="w-full rounded-2xl border border-line bg-card px-4 py-3 text-left text-sm" onClick={() => addSite(site.name, site.lossCents)}>
              Add {site.name} · demo loss {money(site.lossCents)}
            </button>
          </li>
        ))}
      </ul>
      <Field label="Or choose a file" hint="The demo does not read it. Any file stands in for a statement.">
        <input
          className="text-sm"
          type="file"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) addSite(file.name, 25_000);
          }}
        />
      </Field>
      <ul className="mt-4 text-sm">
        {state.sites.map((site) => (
          <li key={site.id} className="border-t border-line py-2">{site.name} · {money(site.lossCents)} · bonus {money(site.bonusCents)}</li>
        ))}
      </ul>
    </div>
  );
}

export function SupportScreen() {
  return (
    <div>
      <PageTitle title="Help" body="You do not have to earn the right to support." />
      <div className="grid gap-3">
        <a className="rounded-2xl bg-sage px-4 py-4" href="tel:18004262537"><span className="block font-serif text-2xl">1-800-GAMBLER</span><span className="text-sm">Gambling help, any hour.</span></a>
        <a className="rounded-2xl bg-sage px-4 py-4" href="tel:988"><span className="block font-serif text-2xl">988</span><span className="text-sm">Suicide & Crisis Lifeline.</span></a>
        <a className="rounded-2xl border border-line bg-card px-4 py-4" href="https://betblocker.org/" target="_blank" rel="noreferrer">BetBlocker, if you want another tool on the device.</a>
        <Link className="rounded-2xl border border-line bg-card px-4 py-4" href="/pause">Take a pause here</Link>
        <Link className="rounded-2xl border border-line bg-card px-4 py-4" href="/counselor">Talk to a pro, free</Link>
      </div>
    </div>
  );
}

export function SettingsScreen() {
  const { state, updateUser, setSurprise, advanceDay, markSlip, reset, logOut } = useApp();
  const router = useRouter();
  const user = state.user;
  if (!user) return null;
  return (
    <div>
      <PageTitle title="Settings" body="Privacy never changes what you earn." />
      <div className="grid grid-cols-2 gap-2">
        <Button variant={user.privacy === "anonymous" ? "primary" : "secondary"} onClick={() => updateUser({ privacy: "anonymous" })}>Fully anonymous</Button>
        <Button variant={user.privacy === "named" ? "primary" : "secondary"} onClick={() => updateUser({ privacy: "named" })}>Named</Button>
      </div>
      <label className="mt-4 flex gap-2 text-sm">
        <input type="checkbox" checked={user.outcomesOptIn} onChange={(event) => updateUser({ outcomesOptIn: event.target.checked })} />
        Include my anonymized data in outcomes.
      </label>
      <section className="mt-6">
        <h2 className="font-serif text-2xl">Surprise Bonus</h2>
        <p className="text-sm text-muted">Off by default. Every task still pays its published amount.</p>
        <p className="mt-2 text-sm text-muted">If you turn this on, a small extra may be added, capped and paid from the pool. You can turn it off anytime. A counselor or trusted contact can lock it off.</p>
        <div className="mt-3">
          <Button variant={state.surprise.enabled ? "primary" : "secondary"} onClick={() => setSurprise(!state.surprise.enabled)} testId="surprise-toggle">
            {state.surprise.lockedOff ? "Locked off" : state.surprise.enabled ? "Surprise Bonus is on" : "Surprise Bonus is off"}
          </Button>
        </div>
      </section>
      <section className="mt-6">
        <h2 className="font-serif text-2xl">Permissions</h2>
        <p className="text-sm text-muted">The real app would use the blanket DNS filter and a location check that you are not at a casino. This prototype does not monitor your phone or your location. Manage the filter on the blocker screen. If a trusted contact is set, weakening it needs their PIN.</p>
        <p className="mt-2 text-sm"><Link className="font-semibold text-teal underline" href="/blocker">Open the blanket filter</Link></p>
      </section>
      <section className="mt-6">
        <h2 className="font-serif text-2xl">Demo tools</h2>
        <div className="mt-3 grid gap-2">
          <Button testId="end-day" onClick={() => { advanceDay(); router.push("/summary"); }}>End the day (midnight)</Button>
          <Button variant="secondary" testId="log-slip" onClick={markSlip}>Log a slip for today</Button>
          <Button variant="clay" onClick={reset}>Reset this demo</Button>
          <Button variant="secondary" onClick={() => { logOut(); router.replace("/"); }}>Log out</Button>
        </div>
      </section>
    </div>
  );
}

export function CareScreen() {
  const links = [
    ["/pause", "Pause moment", "A short breath when an urge hits.", "bg-gradient-to-br from-[#d7f3fb] to-[#f4fbff]"],
    ["/counselor", "Talk to a pro", "Free, any hour. Demo replies in this build.", "bg-gradient-to-br from-[#e7dff8] to-[#f7f3ff]"],
    ["/support", "Crisis lines", "988, 1-800-GAMBLER, and BetBlocker.", "bg-gradient-to-br from-[#ffe0d4] to-[#fff4ee]"],
    ["/blocker", "Blanket filter", "Blocks gambling sites without a list you keep.", "bg-gradient-to-br from-[#d8f6e2] to-[#f3fff6]"],
  ];
  return (
    <div>
      <Scene name="care" className="mb-4" />
      <PageTitle title="Care" body="Support is here before you earn anything." />
      <ul className="grid gap-3">
        {links.map(([href, title, body, tint]) => (
          <li key={href}>
            <Link href={href} className={`app-card block px-4 py-4 ${tint}`}>
              <span className="font-serif text-xl">{title}</span>
              <span className="mt-1 block text-sm text-muted">{body}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AboutScreen() {
  return (
    <div>
      <PageTitle title="About" body="Bet On Yourself is a positive bet on the person you are becoming. The money is yours. A clear week brings it back." />
      <div className="grid gap-3 text-sm">
        <p className="rounded-2xl border border-line bg-card p-4">Rhiley Strong lived with a severe gambling addiction. It took her money, and then it took the feeling that she was worth helping. She looked for an app that would do two things at once: give her hope, and put money back in her pocket. She could not find one.</p>
        <p className="rounded-2xl border border-line bg-card p-4">So she started building it. She is not putting her own money in to fund other people’s bonuses. Those come from forfeited weeks, a small operating share, and gifts. Your deposit is still returned in full for a clear week.</p>
        <p className="rounded-2xl border border-line bg-card p-4">If you are in a hard moment, you do not have to earn support. The community and a counselor are free.</p>
      </div>
      <div className="mt-4 grid gap-2">
        <Button href="/give">Fund someone’s comeback</Button>
        <Button href="/funded" variant="secondary">How rewards are funded</Button>
      </div>
    </div>
  );
}

export function GiveScreen() {
  const { state, donate } = useApp();
  const [kind, setKind] = useState<"pool" | "starter">("pool");
  const [amount, setAmount] = useState(25);
  const [name, setName] = useState("");
  return (
    <div>
      <PageTitle title="Fund someone’s comeback" body="Give to the community bonus pool, or sponsor a $25 starter for someone who cannot afford one. This demo does not charge a card." />
      <div className="grid grid-cols-2 gap-2">
        <Button variant={kind === "pool" ? "primary" : "secondary"} onClick={() => setKind("pool")}>Bonus pool</Button>
        <Button variant={kind === "starter" ? "primary" : "secondary"} onClick={() => setKind("starter")}>Sponsor a starter</Button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {[10, 25, 50, 100].map((value) => (
          <button key={value} type="button" className={`rounded-full px-3 py-2 text-sm ${amount === value ? "bg-teal text-card" : "bg-sage"}`} onClick={() => setAmount(value)}>${value}</button>
        ))}
      </div>
      <Field label="Other amount, dollars">
        <input className={inputClass} inputMode="decimal" value={amount} onChange={(event) => setAmount(Number(event.target.value))} />
      </Field>
      <Field label="Name, optional">
        <input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} />
      </Field>
      <div className="mt-3"><Button onClick={() => donate({ cents: Math.round(amount * 100), kind, name })}>Record the demo gift</Button></div>
      <Receipt
        title="How gifts have been used"
        rows={[
          { label: "Pool gifts, gross", value: money(state.economy.donorPoolGrossCents) },
          { label: "Of that, in the bonus pool", value: money(state.economy.donorPoolToPoolCents) },
          { label: "Operating share", value: money(state.economy.operatingCents) },
          { label: "Starter gifts", value: money(state.economy.donorStarterGrossCents) },
          { label: "Starters still waiting", value: String(state.economy.startersWaiting) },
        ]}
        foot="Donations are not tax-deductible unless Bet On Yourself is a registered nonprofit or partners with one. It is not, in this demo."
      />
    </div>
  );
}

export function FundedScreen() {
  return (
    <div>
      <PageTitle title="How rewards are funded" body="Your deposit is always yours to earn back. It is not used to pay someone else’s bonus." />
      <div className="space-y-3 text-sm">
        <p>A clear week returns that week’s chunk in full. A week that doesn’t hold, or a deposit you leave behind if you quit, goes to the pool: 80% can pay bonuses, 20% keeps the lights on.</p>
        <p>Gifts to the pool work the same way, with 10% kept as operating cost. Sponsored starters become someone’s $25 deposit, returned to them if their week stays clear.</p>
        <p>Bonuses are capped at about 5% of a week’s chunk per day and 12% per week. If the pool is thin, a bonus shrinks. It never grows past the pool, and it never comes out of your deposit.</p>
        <p>Today’s bonuses stay pending until midnight. Cashing out or quitting before then returns that pending amount to the pool.</p>
      </div>
    </div>
  );
}

export function PoolScreen() {
  const { state } = useApp();
  const economy = state.economy;
  return (
    <div>
      <PageTitle title="Community pool" body="Forfeited weeks and gifts fund the small bonuses. Your successful weeks do not." />
      <Receipt
        title="Pool"
        rows={[
          { label: "Balance", value: money(economy.poolBalanceCents) },
          { label: "From forfeits", value: money(economy.poolFromForfeitsCents) },
          { label: "From gifts", value: money(economy.donorPoolToPoolCents) },
          { label: "Bonuses paid", value: money(economy.bonusesPaidCents - economy.bonusesReturnedCents) },
        ]}
      />
      <p className="mt-4 text-sm"><Link className="font-semibold text-teal underline" href="/give">Add a gift</Link></p>
    </div>
  );
}

export function EconomicsScreen() {
  const { state } = useApp();
  const economy = state.economy;
  const netBonuses = economy.bonusesPaidCents - economy.bonusesReturnedCents;
  const poolIn = economy.poolFromForfeitsCents + economy.donorPoolToPoolCents;
  const solvent = economy.poolBalanceCents >= 0 && netBonuses <= poolIn && economy.marginCents >= 0;
  return (
    <div>
      <PageTitle kicker="For the founder and investors" title="The book" body="Demo population plus anything you do in this session. Principal returned to members is their own money, or a donor’s starter. Bonuses never spend the margin." />
      <p className={`text-sm font-semibold ${solvent ? "text-ok" : "text-help"}`}>{solvent ? "Bonuses paid do not exceed the pool, and margin is intact." : "The book is out of balance."}</p>
      <Receipt
        title="Ledger"
        rows={[
          { label: "Member deposits in", value: money(economy.memberDepositsInCents) },
          { label: "Deposits still held", value: money(economy.depositsHeldCents) },
          { label: "Principal unlocked", value: money(economy.principalUnlockedCents) },
          { label: "Principal cashed out", value: money(economy.principalCashedCents) },
          { label: "Forfeits", value: money(economy.forfeitsCents) },
        ]}
      />
      <div className="mt-4">
      <Receipt
        title="Pool and margin"
        rows={[
          { label: "Platform margin", value: money(economy.marginCents) },
          { label: "Operating from gifts", value: money(economy.operatingCents) },
          { label: "Pool balance", value: money(economy.poolBalanceCents) },
          { label: "Net bonuses", value: money(netBonuses) },
        ]}
      />
      </div>
    </div>
  );
}

export function ImpactScreen() {
  const { state } = useApp();
  return (
    <div>
      <PageTitle title="Outcomes" body="Anonymized, aggregated, and opt-in. These population figures are a demo dataset for a briefing. The live ledger is on the economics screen. Opting out does not change anyone’s pay." />
      <p className="mb-3 text-sm">{state.user?.outcomesOptIn ? "You are included in the next anonymous rollup." : "You are opted out. The numbers below are the demo population."}</p>
      <table className="w-full text-left text-sm">
        <tbody>
          {IMPACT_ROWS.map((row) => (
            <tr key={row.metric} className="border-t border-line">
              <th className="py-2 pr-2 font-medium">{row.metric}</th>
              <td className="py-2 font-semibold tabular-nums">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2 className="mt-6 font-serif text-2xl">Still active</h2>
      <ul className="mt-2 space-y-2">
        {COHORT.map((row) => (
          <li key={row.label}>
            <div className="flex justify-between text-sm"><span>{row.label}</span><span>{row.pct}%</span></div>
            <div className="h-2 rounded-full bg-sage"><div className="h-2 rounded-full bg-teal" style={{ width: `${row.pct}%` }} /></div>
          </li>
        ))}
      </ul>
      <div className="mt-4 grid gap-2 no-print">
        <Button onClick={() => {
          const blob = new Blob([impactCsv()], { type: "text/csv" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = "bet-on-yourself-outcomes.csv";
          link.click();
          URL.revokeObjectURL(url);
        }}>Download CSV</Button>
        <Button variant="secondary" onClick={() => window.print()}>Printable report</Button>
      </div>
    </div>
  );
}
