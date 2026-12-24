"use client";

import { Link } from "@/components/nav";
import { useApp } from "@/components/store";
import { Button, CountUp, MoneyCount, PageTitle, ProgressRing } from "@/components/ui";
import { Scene, StreakPlant } from "@/components/art";
import { longDate, money, shortDate } from "@/lib/format";
import {
  availableToCash,
  bonusRoom,
  chapterLabel,
  cleanDays,
  currentRun,
  earnedTotal,
  pendingBonuses,
  savedVersusGambling,
  unlockedBonuses,
  unlockedDeposit,
  weekDots,
  weekEndDay,
  youAre,
} from "@/lib/selectors";

export function HomeScreen() {
  const { state, dismissSlip, dismissUpgrade } = useApp();
  const checkedIn = state.checkIns.some((item) => item.day === state.simDay);
  const end = weekEndDay(state);
  const room = bonusRoom(state);
  const dots = weekDots(state);
  const week = state.commitment?.status === "active"
    ? state.commitment.weeks.find((item) => item.status === "active" || item.status === "forfeited")
    : null;

  return (
    <div>
      <Scene name="path" className="mb-4" />
      <PageTitle kicker={chapterLabel(state)} title={`Hello, ${youAre(state)}`} body="You are building a life that keeps its money." />
      <section className="app-card flex items-center justify-between gap-3 bg-gradient-to-br from-[#ffe7d4] to-[#fff6ee] p-4">
        <div>
          <p className="text-sm font-semibold text-muted">Days free</p>
          <p className="font-serif text-6xl tabular-nums leading-none"><CountUp value={cleanDays(state)} /></p>
          <p className="mt-2 text-sm text-muted">
            {cleanDays(state)} clear days are on the record. {currentRun(state)} finished in a row.
          </p>
          <p className="mt-2 text-sm text-muted">
            {state.todaySlip ? "Today is marked as a slip. The earlier days stay." : "Today is still open, and it counts at midnight."}
          </p>
        </div>
        <StreakPlant days={currentRun(state)} />
      </section>

      <section className="app-card mt-4 bg-gradient-to-br from-[#d8f6e4] via-[#e7f6fb] to-[#ffe7c2] p-4">
        <div className="flex items-center gap-4">
          <ProgressRing
            value={week ? Math.min(1, week.cleanDays / 7) : 0}
            label={week ? `${week.cleanDays} of 7 days in this week` : "No open week"}
          />
          <div>
            <p className="text-sm text-muted">Earned</p>
            <p className="font-serif text-4xl tabular-nums"><MoneyCount cents={earnedTotal(state)} /></p>
            <p className="mt-1 text-sm">{money(unlockedDeposit(state))} of your deposit · {money(unlockedBonuses(state))} in bonuses</p>
          </div>
        </div>
      </section>
      <section className="app-card mt-4 bg-gradient-to-br from-[#d8f6e4] via-[#e7f6fb] to-[#ffe7c2] p-4">
        <p className="text-sm">Unlocks at midnight · {money(pendingBonuses(state))}</p>
        <p className="text-sm text-muted">Ready to cash out · {money(availableToCash(state))}</p>
        {state.commitment?.status === "active" && week?.status === "active" && end !== null ? (
          <p className="mt-2 text-sm">If this week stays clear, {money(state.commitment.weeklyChunkCents)} comes back on {longDate(end)}.</p>
        ) : null}
        {week?.status === "forfeited" ? (
          <p className="mt-2 text-sm">This week’s return is already in the community pool. The next week opens with a full amount.</p>
        ) : null}
        {room ? (
          <p className="mt-2 text-sm text-muted">Bonus room {money(room.usedWeek)} of {money(room.weeklyCap)} this week.</p>
        ) : (
          <p className="mt-2 text-sm text-muted">Free membership. Bonuses start with a deposit. You still belong here.</p>
        )}
      </section>

      {dots.length > 0 ? (
        <ol className="mt-4 grid grid-cols-7 gap-1" aria-label="This week">
          {dots.map((dot) => (
            <li key={dot.date} className="text-center text-xs">
              <span className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full ${dot.state === "clear" ? "bg-teal text-card" : dot.state === "slip" || dot.state === "today-slip" ? "bg-clay text-card" : dot.state === "today" ? "border border-teal" : "bg-sage text-muted"}`}>
                {dot.label}
              </span>
              <span className="sr-only">{dot.date} {dot.state}</span>
            </li>
          ))}
        </ol>
      ) : null}

      <Link href="/blocker" className="mt-4 block rounded-2xl bg-sage px-4 py-3">
        <p className="text-sm text-muted">Blocker</p>
        <p className="font-semibold">
          {state.blocker.enabled ? (state.blocker.paused ? "Paused" : "Blanket filter on") : "Blanket filter off"}
          {" · "}
          {state.blocker.caught.filter((row) => !row.allowed).length} caught
        </p>
        <p className="text-sm text-muted">Not a list of sites you pick. Any gambling site is blocked.</p>
      </Link>

      <div className="mt-5">
        {checkedIn ? (
          <p className="rounded-xl bg-sage px-4 py-4 text-center font-semibold">Today’s check-in is logged</p>
        ) : (
          <Button href="/check-in" testId="log-check-in">Log today’s check-in</Button>
        )}
      </div>

      {state.slipNotice ? (
        <section className="mt-4 rounded-2xl border-l-4 border-clay bg-card p-4">
          <p>{state.slipNotice}</p>
          <div className="mt-3 grid gap-2">
            <Button href="/pause" variant="secondary">Take a pause</Button>
            <Button variant="quiet" onClick={dismissSlip}>Keep going</Button>
          </div>
        </section>
      ) : null}

      {state.showUpgrade ? (
        <section className="mt-4 rounded-2xl bg-sage p-4">
          <h2 className="font-serif text-2xl">The starter week worked.</h2>
          <p className="mt-1 text-sm">Your $25 came back. Money you did not gamble is the larger number. A monthly chapter keeps the same promise, with more bonus room.</p>
          <div className="mt-3 grid gap-2">
            <Button href="/deposit">See chapters</Button>
            <Button variant="quiet" onClick={dismissUpgrade}>Stay free for now</Button>
          </div>
        </section>
      ) : null}

      <section className="mt-4 text-sm text-muted">
        <p>Demo check: {state.todaySlip ? "gambling activity was logged today." : "no gambling activity detected today."}</p>
        <p>{state.todaySlip ? "Location check paused for this demo day." : "Demo check: not at any casino locations."}</p>
        <p className="mt-2">Kept vs gambling, so far: {money(savedVersusGambling(state))}.</p>
      </section>

      <ul className="mt-6 space-y-2 text-sm font-semibold text-teal">
        <li><Link href="/wins">Log a win</Link></li>
        <li><Link href="/pause">I need a pause</Link></li>
        <li><Link href="/rewards">Receipt and cash out</Link></li>
        <li><Link href="/savings">Then vs now</Link></li>
        <li><Link href="/deposit">Chapters</Link></li>
        <li><Link href="/settings">Demo: end the day</Link></li>
      </ul>
      <p className="mt-4 text-xs text-muted">Today in this demo is {shortDate(state.simDay)}.</p>
    </div>
  );
}
