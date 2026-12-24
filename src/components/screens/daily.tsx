"use client";

import { useState } from "react";
import { publishedAmount, quoteLines } from "@/lib/economy";
import { money } from "@/lib/format";
import { CHECKIN_PARTS, HELPED, LIFE_TASKS, MOODS, PAUSE_PARTS, ROUTED_TASKS, TRIGGERS } from "@/lib/tasks";
import { bonusRoom } from "@/lib/selectors";
import { useApp } from "@/components/store";
import { Link } from "@/components/nav";
import { Button, Field, PageTitle, inputClass } from "@/components/ui";

export function CheckInScreen() {
  const { state, checkIn } = useApp();
  const [mood, setMood] = useState("Steady");
  const [urge, setUrge] = useState(4);
  const [triggers, setTriggers] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const lines = [
    CHECKIN_PARTS.show,
    CHECKIN_PARTS.urge,
    ...(urge >= 7 ? [CHECKIN_PARTS.hard] : []),
    ...triggers.map((trigger) => ({ label: `Trigger · ${trigger}`, baseCents: CHECKIN_PARTS.trigger.baseCents, category: "urges" as const })),
    ...(note.trim().length >= 20 ? [CHECKIN_PARTS.note] : []),
  ];
  const quoted = quoteLines(state, lines);
  const total = quoted.reduce((sum, line) => sum + line.cents, 0);
  const active = quoted[0]?.active;

  return (
    <div>
      <PageTitle title="Today’s check-in" body="Any number is welcome. A strong urge is not a penalty. Naming one adds a published amount." />
      <fieldset>
        <legend className="text-sm font-semibold">Mood</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {MOODS.map((item) => (
            <button key={item} type="button" className={`rounded-full px-3 py-2 text-sm ${mood === item ? "bg-teal text-card" : "bg-sage"}`} onClick={() => setMood(item)}>{item}</button>
          ))}
        </div>
      </fieldset>
      <Field label={`Urge strength ${urge}`} hint="1 is quiet. 10 is very strong. Both are honest.">
        <input className="w-full" type="range" min={1} max={10} value={urge} aria-valuemin={1} aria-valuemax={10} aria-valuenow={urge} aria-valuetext={`${urge} of 10`} onChange={(event) => setUrge(Number(event.target.value))} />
      </Field>
      <fieldset className="mt-4">
        <legend className="text-sm font-semibold">Triggers</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {TRIGGERS.map((item) => {
            const on = triggers.includes(item);
            return (
              <button
                key={item}
                type="button"
                className={`rounded-full px-3 py-2 text-sm ${on ? "bg-teal text-card" : "bg-card border border-line"}`}
                onClick={() => setTriggers((current) => item === "None today" ? ["None today"] : [...current.filter((entry) => entry !== "None today" && entry !== item), ...(on ? [] : [item])].slice(0, 4))}
              >
                {item}
              </button>
            );
          })}
        </div>
      </fieldset>
      <Field label="Note, if you want one" hint="20 characters adds the journal amount.">
        <textarea className={`${inputClass} min-h-28 py-3`} value={note} onChange={(event) => setNote(event.target.value)} />
      </Field>
      <section className="mt-4 rounded-2xl border border-line bg-card p-4 text-sm">
        {quoted.map((line) => (
          <p key={line.label} className="flex justify-between py-1"><span>{line.label}</span><span className="tabular-nums">{money(line.cents)}</span></p>
        ))}
        <p className="mt-2 font-semibold">{active ? `This check-in pays ${money(total)}. It unlocks at midnight.` : `With a deposit this pays ${money(total)}. Today it stays on your record.`}</p>
        {state.surprise.enabled ? <p className="text-muted">Surprise Bonus may add a small extra on top. Never less than this.</p> : null}
      </section>
      <div className="mt-4">
        <Button testId="check-in-submit" onClick={() => checkIn({ mood, urge, triggers, note })}>Save check-in</Button>
      </div>
      {urge >= 7 ? <p className="mt-3 text-sm">If you want a minute on the ground, a <Link className="font-semibold text-teal underline" href="/pause">pause</Link> is ready.</p> : null}
    </div>
  );
}

export function PauseScreen() {
  const { logPause } = useApp();
  const [phase, setPhase] = useState<"ready" | "go" | "log">("ready");
  const [count, setCount] = useState(0);
  const [urge, setUrge] = useState(4);
  const [helped, setHelped] = useState<string[]>([]);
  const [note, setNote] = useState("");

  function start() {
    setPhase("go");
    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      setCount(step);
      if (step >= 6) {
        window.clearInterval(timer);
        setPhase("log");
      }
    }, 1000);
  }

  return (
    <div>
      <PageTitle title="A pause" body="A short pattern: in for a count, out for a count, three times. You can stop if the urge is too loud. Logging how it went still matters." />
      {phase === "ready" ? <Button onClick={start}>Start the breaths</Button> : null}
      {phase === "go" ? (
        <div className="rounded-2xl bg-sage p-8 text-center">
          <p className="font-serif text-4xl">{count % 2 === 0 ? "In" : "Out"}</p>
          <p className="mt-2 text-sm text-muted">Breath {Math.min(3, Math.floor(count / 2) + 1)} of 3</p>
          <button type="button" className="mt-4 text-sm font-semibold underline" data-testid="pause-skip" onClick={() => setPhase("log")}>The urge is too loud for a timer</button>
        </div>
      ) : null}
      {phase === "log" ? (
        <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); logPause({ breathsDone: count >= 6, urgeAfter: urge, helped, note }); }}>
          <Field label={`Urge now: ${urge}`}>
            <input type="range" min={1} max={10} value={urge} onChange={(event) => setUrge(Number(event.target.value))} className="w-full" />
          </Field>
          <div className="flex flex-wrap gap-2">
            {HELPED.map((item) => (
              <button type="button" key={item} className={`rounded-full px-3 py-2 text-sm ${helped.includes(item) ? "bg-teal text-card" : "bg-sage"}`} onClick={() => setHelped((current) => current.includes(item) ? current.filter((entry) => entry !== item) : [...current, item])}>{item}</button>
            ))}
          </div>
          <textarea className={`${inputClass} min-h-24 py-3`} value={note} onChange={(event) => setNote(event.target.value)} aria-label="How it went" />
          <p className="text-sm text-muted">Finished breaths pay {money(PAUSE_PARTS.guide.baseCents)} before your chapter rate. A reflection pays {money(PAUSE_PARTS.note.baseCents)}.</p>
          <Button type="submit">Save the pause</Button>
        </form>
      ) : null}
    </div>
  );
}

export function WinsScreen() {
  const { state, logTask } = useApp();
  const room = bonusRoom(state);
  const tasks = [...ROUTED_TASKS, ...LIFE_TASKS];
  return (
    <div>
      <PageTitle title="Log a win" body="Each action has a published amount, from a few cents to a dollar. It unlocks at midnight. You can log each one once today." />
      {room ? <p className="mb-4 text-sm">Today {money(room.usedToday)} of {money(room.dailyCap)}. This week {money(room.usedWeek)} of {money(room.weeklyCap)}.</p> : <p className="mb-4 text-sm">These amounts unlock with a deposit. Logging still builds your record.</p>}
      <ul className="grid gap-2">
        {tasks.map((task) => {
          const done = state.wins.some((win) => win.day === state.simDay && win.type === task.id && win.status !== "returned");
          const amount = state.commitment?.status === "active"
            ? publishedAmount(state, task.baseCents, task.category)
            : task.baseCents;
          if (task.route) {
            return (
              <li key={task.id}>
                <Link href={task.route} className="block rounded-2xl border border-line bg-card px-4 py-3">
                  <span className="font-semibold">{task.label}</span>
                  <span className="mt-1 block text-sm text-muted">{task.hint} From {money(task.baseCents)}.</span>
                </Link>
              </li>
            );
          }
          return (
            <li key={task.id}>
              <button type="button" disabled={done} className="w-full rounded-2xl border border-line bg-card px-4 py-3 text-left disabled:opacity-60" onClick={() => logTask(task.id)}>
                <span className="flex justify-between font-semibold"><span>{task.label}</span><span className="tabular-nums">{money(amount)}</span></span>
                <span className="mt-1 block text-sm text-muted">{done ? "Logged today" : task.hint}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
