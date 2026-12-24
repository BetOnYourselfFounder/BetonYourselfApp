"use client";

import { useState } from "react";
import { Link, useRouter } from "@/components/nav";
import { previewCashOut, previewQuit } from "@/lib/economy";
import { money, longDate } from "@/lib/format";
import { FOCUS_OPTIONS, LIFE_TASKS, ROUTED_TASKS } from "@/lib/tasks";
import { GROUPS_META, chapterPerks, chapterReason, dailyCapCents, weeklyCapCents } from "@/lib/tiers";
import type { Chapter } from "@/lib/tiers";
import type { Focus } from "@/lib/types";
import { availableToCash, cashedDeposit, effortPoints, weekEffort } from "@/lib/selectors";
import { useApp } from "@/components/store";
import { Button, PageTitle, Receipt } from "@/components/ui";
import { Scene } from "@/components/art";

export function RewardsScreen() {
  const { state, cashOut } = useApp();
  const preview = previewCashOut(state);
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Scene name="peace" className="mb-4" />
      <PageTitle title="Your receipt" body="Unlocked money is yours. Today’s bonuses wait until midnight. Cashing out before then returns today’s pending amount to the pool." />
      <Receipt
        title="Available"
        rows={[
          { label: "Ready now", value: money(availableToCash(state)) },
          { label: "Unlocks at midnight", value: money(preview.giveUpCents) },
          { label: "Already paid out", value: money(cashedDeposit(state) + state.bonusCashedCents) },
        ]}
        foot="Deposit returns and bonuses are listed separately. The deposit is your money. Bonuses come from the pool."
      />
      <div className="mt-4">
        <Button onClick={() => setOpen(true)} disabled={preview.receiveCents <= 0}>Cash out unlocked earnings</Button>
      </div>
      {open ? (
        <section className="mt-4 rounded-2xl border border-line bg-card p-4">
          <h2 className="font-serif text-2xl">Before midnight</h2>
          <p className="mt-2 text-sm">You’ll receive {money(preview.receiveCents)} now. Today’s {money(preview.giveUpCents)} has not unlocked and would return to the bonus pool.</p>
          <div className="mt-3 grid gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Wait until midnight</Button>
            <Button onClick={() => { cashOut(); setOpen(false); }}>Cash out and return today’s pending amount</Button>
          </div>
        </section>
      ) : null}
      <section className="mt-6">
        <h2 className="font-serif text-2xl">Weeks</h2>
        {(state.commitment ? [state.commitment, ...state.history] : state.history).map((plan) => (
          <div key={plan.id} className="mt-3">
            <p className="font-semibold">{plan.label}</p>
            {plan.weeks.map((week) => (
              <p key={week.index} className="text-sm text-muted">
                Week {week.index + 1} · {money(week.chunkCents)} · {week.status === "earned" ? "Back in your pocket" : week.status === "forfeited" ? "In the community pool" : week.status}
              </p>
            ))}
          </div>
        ))}
      </section>
      <section className="mt-6 text-sm">
        <h2 className="font-serif text-2xl">Effort</h2>
        <p className="mt-1">This week’s effort score is {weekEffort(state)}. All-time points: {effortPoints(state)}. A slip does not erase them, and the score never cuts a payment.</p>
      </section>
      <section className="mt-6">
        <h2 className="font-serif text-2xl">Published amounts</h2>
        <ul className="mt-2 text-sm">
          {[...ROUTED_TASKS, ...LIFE_TASKS].map((task) => (
            <li key={task.id} className="flex justify-between border-t border-line py-2">
              <span>{task.label}</span><span className="tabular-nums">{money(task.baseCents)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-muted">Your chapter rate multiplies these, then the daily and weekly caps apply. Surprise Bonus, if on, adds a small extra and never replaces the published amount.</p>
      </section>
      <p className="mt-4 text-sm"><Link className="font-semibold text-teal underline" href="/quit">Leave a commitment</Link></p>
    </div>
  );
}

export function DepositScreen() {
  const { state, startPlan } = useApp();
  const router = useRouter();
  const [group, setGroup] = useState(GROUPS_META[1].id);
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [focus, setFocus] = useState<Focus>("balance");
  const past = state.user?.pastWeeklySpendCents ?? 0;
  const active = GROUPS_META.find((item) => item.id === group) ?? GROUPS_META[0];

  return (
    <div>
      <PageTitle kicker="Chapters" title="Set aside your own money." body="Thirty monthly amounts, in six chapters. Each month is four weeks. A clear week returns that week in full. This is not a rank, and it is not a wager." />
      <p className="mb-4 text-sm">Only use money you can live without. Rent, food, and bills come first. Free membership is a full way to be here.</p>
      {!state.introUsed ? (
        <div className="mb-4 grid gap-2">
          <Button onClick={() => { startPlan({ kind: "starter" }); router.push("/home"); }}>Try the $25 starter week</Button>
          {state.economy.startersWaiting > 0 ? (
            <Button variant="secondary" onClick={() => { startPlan({ kind: "starter", sponsored: true }); router.push("/home"); }}>
              Use a donated $25 starter ({state.economy.startersWaiting} waiting)
            </Button>
          ) : null}
        </div>
      ) : null}
      {state.commitment?.status === "active" ? (
        <p className="mb-4 rounded-xl bg-sage p-3 text-sm">You already have {state.commitment.label} open. A new chapter waits until it ends, or until you leave it.</p>
      ) : null}
      {past > 0 ? <p className="mb-4 text-sm">You used to lose about {money(past)} a week. A chapter is smaller, and it can come back.</p> : null}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {GROUPS_META.map((item) => (
          <button key={item.id} type="button" className={`shrink-0 rounded-full px-3 py-2 text-sm ${group === item.id ? "bg-teal text-card" : "bg-sage"}`} onClick={() => { setGroup(item.id); setChapter(null); }}>
            {item.name}
          </button>
        ))}
      </div>
      <p className="mt-2 text-sm text-muted">{active.blurb}</p>
      <ul className="mt-3 grid gap-2">
        {active.chapters.map((item) => (
          <li key={item.id}>
            <button type="button" className="w-full rounded-2xl border border-line bg-card px-4 py-3 text-left" onClick={() => setChapter(item)}>
              <span className="font-semibold">Chapter {item.number}</span>
              <span className="mt-1 block text-sm">{money(item.monthlyCents)} a month · {money(item.weeklyCents)} a week</span>
            </button>
          </li>
        ))}
      </ul>
      {chapter ? (
        <section className="mt-4 rounded-2xl border border-line bg-card p-4">
          <h2 className="font-serif text-2xl">Chapter {chapter.number} · {chapter.group.name}</h2>
          <p className="mt-2 text-sm">{chapterReason(chapter)}</p>
          <p className="mt-2 text-sm">Four weeks of {money(chapter.weeklyCents)}. Bonus room {money(weeklyCapCents(chapter.weeklyCents))} a week, {money(dailyCapCents(chapter.weeklyCents))} a day. Chapter rate {chapter.multiplier.toFixed(2)}×.</p>
          {chapter.monthlyCents >= 40000 ? <p className="mt-2 text-sm text-warn">Only if rent, food, and bills are already covered.</p> : null}
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
            {chapterPerks(chapter).map((perk) => <li key={perk}>{perk}</li>)}
          </ul>
          <fieldset className="mt-4 grid gap-2">
            <legend className="text-sm font-semibold">How bonuses lean</legend>
            {FOCUS_OPTIONS.map((option) => (
              <label key={option.id} className="rounded-xl bg-sage px-3 py-2 text-sm">
                <input type="radio" name="focus" checked={focus === option.id} onChange={() => setFocus(option.id)} /> {option.label}. {option.detail}
              </label>
            ))}
          </fieldset>
          <div className="mt-4">
            <Button onClick={() => { startPlan({ kind: "monthly", chapter, focus }); router.push("/home"); }} disabled={state.commitment?.status === "active"}>
              Set aside {money(chapter.monthlyCents)}
            </Button>
          </div>
        </section>
      ) : null}
    </div>
  );
}

export function QuitScreen() {
  const { state, quitPlan } = useApp();
  const router = useRouter();
  const preview = previewQuit(state);
  return (
    <div>
      <PageTitle title="You can leave with what you’ve earned." body="Staying is the easy path. Nothing bad happens if you stay." />
      <Receipt
        title="If you leave now"
        rows={[
          { label: "You receive", value: money(preview.receiveCents) },
          { label: "Deposit to the pool", value: money(preview.depositForfeitCents) },
          { label: "Today, returned to the pool", value: money(preview.giveUpCents) },
        ]}
        foot={`Today is ${longDate(state.simDay)}. Unlocked earnings are from finished days only.`}
      />
      <p className="mt-4 text-sm">The days you already kept stay on your record. The community and a counselor stay free.</p>
      <div className="mt-4 grid gap-2">
        <Button href="/home">Stay</Button>
        <Button variant="clay" onClick={() => { quitPlan(); router.push("/home"); }}>Leave, and send the unearned deposit to the pool</Button>
      </div>
    </div>
  );
}

export function SummaryScreen() {
  const { state } = useApp();
  const summary = state.lastSummary;
  if (!summary) return <PageTitle title="No day has closed yet." body="End the day from Settings when you want midnight in this demo." />;
  return (
    <div>
      <PageTitle title={longDate(summary.day)} body={summary.note} />
      <Receipt
        title="Unlocked at midnight"
        rows={summary.lines.length ? summary.lines.map((line) => ({ label: line.label, value: money(line.cents) })) : [{ label: "Logged bonuses", value: money(0) }]}
        foot={`Total unlocked ${money(summary.unlockedCents)}.`}
      />
    </div>
  );
}
