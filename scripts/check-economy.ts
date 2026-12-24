import { economyProblems, freshState, buildSampleState, markSlip, cashOut, quitPlan, previewQuit, previewCashOut, checkIn, setSurprise, logTask, donate, startPlan, advanceDay, onboard } from "../src/lib/economy";
import { money } from "../src/lib/format";
import { chapterById } from "../src/lib/tiers";

function assert(cond: boolean, message: string) {
  if (!cond) throw new Error(message);
}

const freshProblems = economyProblems(freshState());
assert(freshProblems.length === 0, `fresh ledger: ${freshProblems.join("; ")}`);

const sample = buildSampleState();
const sampleProblems = economyProblems(sample);
assert(sampleProblems.length === 0, `sample ledger: ${sampleProblems.join("; ")}`);
assert(sample.user?.name === "Alex Rivera", "sample user");
assert(sample.commitment?.label.includes("Chapter 9") === true, "monthly chapter");
assert(sample.checkIns.length > 0, "check-ins exist");
assert(sample.wins.some((win) => win.status === "unlocked"), "unlocked earnings");
assert(!sample.wins.some((win) => win.day === sample.simDay && win.type === "check-in"), "today is open for check-in");
assert(sample.surprise.enabled === false, "surprise defaults off");

let flow = startPlan(onboardedFree(), { kind: "starter" });
const checked = checkIn(flow, {
  mood: "Anxious",
  urge: 8,
  triggers: ["Stress", "Late night"],
  note: "Naming a hard urge should never reduce what this check-in pays.",
});
assert(checked.result.paidCents > 0, `check-in should pay: ${checked.result.note}`);
assert(checked.result.surpriseCents === 0, "no surprise when off");
assert(checked.result.paidCents >= checked.result.publishedCents || checked.result.reason === "partial", "not below published unless capped");
const hardLine = checked.result.publishedCents;
const quiet = checkIn(advanceDay(checked.state), { mood: "Steady", urge: 2, triggers: [], note: "" });
assert(quiet.result.paidCents > 0, quiet.result.note);
assert(quiet.result.publishedCents < hardLine, "a hard urge pays more than a quiet one, never less for honesty");

const surprised = setSurprise(quiet.state, true);
const win = logTask(surprised, "move");
assert(win.result.paidCents >= win.result.publishedCents, win.result.note);
assert(win.result.surpriseCents > 0, "surprise adds an extra");

const before = previewCashOut(win.state);
assert(before.giveUpCents > 0, "today has pending earnings");
const afterCash = cashOut(win.state);
const pendingLeft = afterCash.wins.filter((item) => item.day === afterCash.simDay && item.status === "pending");
assert(pendingLeft.length === 0, "pending returned on mid-day cash out");
assert(economyProblems(afterCash).length === 0, economyProblems(afterCash).join("; "));

let quitting = buildSampleState();
quitting = markSlip(quitting);
const preview = previewQuit(quitting);
assert(preview.depositForfeitCents > 0, "unearned deposit remains");
assert(preview.receiveCents > 0, "unlocked earnings remain");
const left = quitPlan(quitting);
assert(left.commitment === null, "quit ends the commitment");
assert(economyProblems(left).length === 0, `quit ledger: ${economyProblems(left).join("; ")}`);
assert(left.history.at(-1)?.status === "quit", "history keeps the quit");

const gifted = donate(freshState(), { cents: 5000, kind: "pool", name: "Sam" });
assert(gifted.economy.poolBalanceCents - freshState().economy.poolBalanceCents === 4500, "90% of a pool gift funds bonuses");
assert(gifted.economy.operatingCents - freshState().economy.operatingCents === 500, "10% operating share");

const sponsored = startPlan(onboardedFree(), { kind: "starter", sponsored: true });
assert(sponsored.commitment?.sponsored === true, "sponsored starter");
assert(economyProblems(sponsored).length === 0, economyProblems(sponsored).join("; "));

console.log("ledger ok");
console.log("sample earned bonuses", money(sample.wins.filter((win) => win.status === "unlocked").reduce((sum, win) => sum + win.paidCents, 0)));
console.log("sample deposit unlocked", money(sample.history.reduce((sum, item) => sum + item.depositUnlockedCents, 0)));
console.log("chapter 8", chapterById("ch-8")?.monthlyCents);

function onboardedFree() {
  return onboard(freshState(), {
    privacy: "anonymous",
    alias: "Quiet Harbor",
    name: "Should Not Show",
    avatar: "river",
    outcomesOptIn: false,
    pastWeeklySpendCents: 10000,
  });
}
