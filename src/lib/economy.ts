import { money, nid } from "./format";
import { DEMO_VISITS, isExempt, judge, normalizeHost } from "./blocker-policy";
import { SEED_POSTS, SEED_THREADS } from "./members";
import { CHECKIN_PARTS, LIFE_TASKS, PAUSE_PARTS, SITE_SCHEDULE } from "./tasks";
import { chapterById, dailyCapCents, weeklyCapCents, type Chapter } from "./tiers";
import type {
  Blocker,
  CheckIn,
  Commitment,
  DaySummary,
  Donation,
  Economy,
  Focus,
  PayResult,
  State,
  Surprise,
  User,
  Win,
  WinLine,
} from "./types";

type CategoryName = "urges" | "life" | "people";

const SLIP_PAID =
  "This week's return went to the community bonus pool. That is not a verdict. Your check-ins, pauses, and effort stay. A new week opens with a full amount. If the urge is loud, a pause is here, and so is 1-800-GAMBLER.";

export function freshEconomy(): Economy {
  const forfeits = 4_860_000;
  const margin = Math.floor(forfeits * 0.2);
  const poolFromForfeits = forfeits - margin;
  const donorPoolGross = 620_000;
  const operatingFromPool = Math.floor(donorPoolGross * 0.1);
  const donorPoolToPool = donorPoolGross - operatingFromPool;
  const bonusesPaid = 2_140_000;
  const depositsHeld = 8_640_000;
  const principalUnlocked = 3_200_000;
  const starterFund = 12 * 2_500;
  const donorStarterGross = 48 * 2_500;
  const appliedSponsors = donorStarterGross - starterFund;
  return {
    memberDepositsInCents: depositsHeld + principalUnlocked + forfeits - appliedSponsors,
    depositsHeldCents: depositsHeld,
    principalUnlockedCents: principalUnlocked,
    principalCashedCents: 1_500_000,
    forfeitsCents: forfeits,
    marginCents: margin,
    poolFromForfeitsCents: poolFromForfeits,
    donorPoolGrossCents: donorPoolGross,
    donorPoolToPoolCents: donorPoolToPool,
    operatingCents: operatingFromPool,
    donorStarterGrossCents: donorStarterGross,
    starterFundCents: starterFund,
    startersWaiting: 12,
    startersClaimed: 36,
    bonusesPaidCents: bonusesPaid,
    bonusesReturnedCents: 0,
    poolBalanceCents: poolFromForfeits + donorPoolToPool - bonusesPaid,
  };
}

function freshBlocker(): Blocker {
  return {
    policy: "blanket",
    enabled: false,
    strength: "standard",
    paused: false,
    dnsPlatform: "none",
    lock: null,
    unlockRequest: null,
    unlockGrant: false,
    notices: [],
    caught: [],
    allowlist: [],
  };
}

function freshSurprise(): Surprise {
  return { enabled: false, lockedOff: false, lockedBy: null };
}

export function freshState(): State {
  return {
    version: 1,
    simDay: 0,
    todaySlip: false,
    slipNotice: null,
    user: null,
    commitment: null,
    history: [],
    introUsed: false,
    showUpgrade: false,
    checkIns: [],
    pauses: [],
    wins: [],
    sites: [],
    posts: structuredClone(SEED_POSTS),
    threads: structuredClone(SEED_THREADS),
    sessions: [],
    dayLogs: [],
    economy: freshEconomy(),
    donations: [],
    blocker: freshBlocker(),
    surprise: freshSurprise(),
    bonusClosedDay: null,
    bonusCashedCents: 0,
    lastSummary: null,
    badges: [],
    toast: null,
  };
}

function draft(state: State): State {
  return structuredClone(state);
}

export function economyProblems(state: State): string[] {
  const economy = state.economy;
  const problems: string[] = [];
  const poolExpected =
    economy.poolFromForfeitsCents +
    economy.donorPoolToPoolCents -
    economy.bonusesPaidCents +
    economy.bonusesReturnedCents;
  if (economy.poolBalanceCents !== poolExpected) {
    problems.push(`pool balance ${economy.poolBalanceCents} != ${poolExpected}`);
  }
  if (economy.poolBalanceCents < 0) problems.push("pool is negative");
  if (economy.forfeitsCents !== economy.marginCents + economy.poolFromForfeitsCents) {
    problems.push("forfeit split does not add up");
  }
  if (economy.donorStarterGrossCents !== economy.starterFundCents + economy.startersClaimed * 2_500) {
    problems.push("starter fund identity");
  }
  const applied = economy.donorStarterGrossCents - economy.starterFundCents;
  const left = economy.memberDepositsInCents + applied;
  const right = economy.depositsHeldCents + economy.principalUnlockedCents + economy.forfeitsCents;
  if (left !== right) problems.push(`deposit identity ${left} != ${right}`);
  const netBonuses = economy.bonusesPaidCents - economy.bonusesReturnedCents;
  const poolIn = economy.poolFromForfeitsCents + economy.donorPoolToPoolCents;
  if (netBonuses > poolIn) problems.push("bonuses exceed money that funded the pool");
  if (economy.marginCents < 0 || economy.operatingCents < 0) problems.push("margin is negative");
  if (economy.depositsHeldCents < 0 || economy.starterFundCents < 0) problems.push("held funds are negative");

  const commitments = allCommitments(state);
  for (const commitment of commitments) {
    const cap = weeklyCapCents(commitment.weeklyChunkCents);
    for (const week of commitment.weeks) {
      if (week.bonusPaidCents > cap) problems.push(`week cap exceeded on ${commitment.id}`);
    }
    const heldWeeks = commitment.weeks
      .filter((week) => week.status === "active" || week.status === "locked")
      .reduce((sum, week) => sum + week.chunkCents, 0);
    if (commitment.depositHeldCents !== heldWeeks && commitment.status !== "quit") {
      problems.push(`held ${commitment.depositHeldCents} != open weeks ${heldWeeks}`);
    }
  }

  const byDay = new Map<number, { paid: number; chunk: number }>();
  for (const win of state.wins) {
    if (win.type.startsWith("site:")) continue;
    const commitment = commitmentForDay(state, win.day);
    const chunk = commitment?.weeklyChunkCents ?? 0;
    const row = byDay.get(win.day) ?? { paid: 0, chunk };
    row.paid += win.paidCents;
    byDay.set(win.day, row);
  }
  for (const [day, row] of byDay) {
    if (row.chunk > 0 && row.paid > dailyCapCents(row.chunk)) {
      problems.push(`daily cap exceeded on day ${day}`);
    }
  }
  return problems;
}

function allCommitments(state: State): Commitment[] {
  return state.commitment ? [...state.history, state.commitment] : [...state.history];
}

function commitmentForDay(state: State, day: number): Commitment | null {
  for (const commitment of allCommitments(state)) {
    const offset = day - commitment.startedDay;
    if (offset >= 0 && offset < commitment.weekCount * 7) return commitment;
  }
  return null;
}

export function activeWeekIndex(commitment: Commitment, day: number): number | null {
  const offset = day - commitment.startedDay;
  if (offset < 0 || offset >= commitment.weekCount * 7) return null;
  return Math.floor(offset / 7);
}

function currentWeek(commitment: Commitment, day: number) {
  const index = activeWeekIndex(commitment, day);
  if (index === null) return null;
  return commitment.weeks[index];
}

function chapterRate(commitment: Commitment | null): number {
  if (!commitment || commitment.kind !== "monthly") return 1;
  return chapterById(commitment.chapterId)?.multiplier ?? 1;
}

function focusRate(commitment: Commitment | null, category: CategoryName): number {
  if (!commitment || commitment.focus === "balance") return 1;
  return commitment.focus === category ? 1.15 : 1;
}

export function publishedAmount(state: State, baseCents: number, category: CategoryName): number {
  const commitment = state.commitment?.status === "active" ? state.commitment : null;
  if (!commitment) return baseCents;
  return Math.round(baseCents * chapterRate(commitment) * focusRate(commitment, category));
}

export function hasActiveDeposit(state: State): boolean {
  return state.commitment?.status === "active";
}

function hashExtra(published: number, seed: string): number {
  if (published <= 0) return 0;
  let hash = 2_166_136_261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16_777_619);
  }
  const min = Math.max(5, Math.round(published * 0.1));
  const max = Math.max(min, Math.min(40, Math.round(published * 0.3)));
  return min + ((hash >>> 0) % (max - min + 1));
}

function award(state: State, badge: string) {
  if (!state.badges.includes(badge)) state.badges.push(badge);
}

function payLines(
  state: State,
  type: string,
  label: string,
  lines: { label: string; baseCents: number; category: CategoryName }[],
  countsTowardCap = true,
): PayResult {
  if (state.wins.some((win) => win.day === state.simDay && win.type === type && win.status !== "returned")) {
    const existing = state.wins.find((win) => win.day === state.simDay && win.type === type);
    return {
      ok: false,
      reason: "already",
      publishedCents: existing?.lines.reduce((sum, line) => sum + line.publishedCents, 0) ?? 0,
      surpriseCents: existing?.surpriseCents ?? 0,
      paidCents: existing?.paidCents ?? 0,
      note: "Already logged today. It still counts.",
    };
  }
  const commitment = state.commitment?.status === "active" ? state.commitment : null;
  const quoted = lines.map((line) => ({
    label: line.label,
    publishedCents: commitment ? publishedAmount(state, line.baseCents, line.category) : line.baseCents,
  }));
  const published = quoted.reduce((sum, line) => sum + line.publishedCents, 0);
  if (!commitment) {
    return {
      ok: false,
      reason: "free",
      publishedCents: published,
      surpriseCents: 0,
      paidCents: 0,
      note: "Logged. Bonuses start when a deposit is active. The free membership still keeps this.",
    };
  }
  if (state.bonusClosedDay === state.simDay) {
    return {
      ok: false,
      reason: "closed",
      publishedCents: published,
      surpriseCents: 0,
      paidCents: 0,
      note: "Today's bonus room closed when money was cashed out. It opens again at midnight.",
    };
  }
  const week = currentWeek(commitment, state.simDay);
  if (!week) {
    return {
      ok: false,
      reason: "empty",
      publishedCents: published,
      surpriseCents: 0,
      paidCents: 0,
      note: "This commitment has no open week.",
    };
  }
  const dailyCap = dailyCapCents(commitment.weeklyChunkCents);
  const weeklyCap = weeklyCapCents(commitment.weeklyChunkCents);
  const usedToday = state.wins
    .filter((win) => win.day === state.simDay && !win.type.startsWith("site:"))
    .reduce((sum, win) => sum + win.paidCents, 0);
  const poolRoom = state.economy.poolBalanceCents;
  const room = countsTowardCap
    ? Math.max(0, Math.min(dailyCap - usedToday, weeklyCap - week.bonusPaidCents, poolRoom))
    : Math.max(0, poolRoom);
  const wantExtra = state.surprise.enabled && !state.surprise.lockedOff;
  const extra = wantExtra ? hashExtra(published, `${type}:${state.simDay}:${state.wins.length}`) : 0;
  const paidPublished = Math.min(published, room);
  const paidExtra = Math.min(extra, room - paidPublished);
  const paid = paidPublished + paidExtra;
  let cursor = paidPublished;
  const paidLines: WinLine[] = quoted.map((line) => {
    const linePaid = Math.min(line.publishedCents, cursor);
    cursor -= linePaid;
    return { label: line.label, publishedCents: line.publishedCents, paidCents: linePaid };
  });
  if (paid <= 0) {
    const reason = state.economy.poolBalanceCents <= 0 ? "pool" : "cap";
    return {
      ok: false,
      reason,
      publishedCents: published,
      surpriseCents: 0,
      paidCents: 0,
      note:
        reason === "pool"
          ? "The bonus pool cannot cover this yet. Your deposit rules are unchanged."
          : `Today's room is ${money(dailyCap)} and this week's room is ${money(weeklyCap)}. This one did not fit.`,
    };
  }
  const win: Win = {
    id: nid("win"),
    day: state.simDay,
    type,
    label,
    lines: paidLines,
    surpriseCents: paidExtra,
    paidCents: paid,
    status: "pending",
  };
  state.wins.push(win);
  if (countsTowardCap) week.bonusPaidCents += paid;
  state.economy.bonusesPaidCents += paid;
  state.economy.poolBalanceCents -= paid;
  const partial = paidPublished < published || (wantExtra && paidExtra < extra);
  let note = `${label} logged. ${money(paid)} unlocks at midnight.`;
  if (paidPublished < published) {
    note = `The published ${money(published)} was partly covered. ${money(paid)} unlocks at midnight. Your deposit is separate.`;
  } else if (paidExtra > 0) {
    note = `${money(published)} is the published amount. ${money(paidExtra)} was added on top.`;
  }
  return {
    ok: true,
    reason: partial ? "partial" : "paid",
    publishedCents: published,
    surpriseCents: paidExtra,
    paidCents: paid,
    note,
  };
}

export function quoteLines(
  state: State,
  lines: { label: string; baseCents: number; category: CategoryName }[],
): { label: string; cents: number; active: boolean }[] {
  const active = hasActiveDeposit(state);
  return lines.map((line) => ({
    label: line.label,
    cents: active ? publishedAmount(state, line.baseCents, line.category) : line.baseCents,
    active,
  }));
}

function forfeitAmount(state: State, amount: number) {
  if (amount <= 0) return;
  const margin = Math.floor(amount * 0.2);
  const pool = amount - margin;
  state.economy.forfeitsCents += amount;
  state.economy.marginCents += margin;
  state.economy.poolFromForfeitsCents += pool;
  state.economy.poolBalanceCents += pool;
  state.economy.depositsHeldCents -= amount;
}

function forfeitWeek(state: State, commitment: Commitment, index: number) {
  const week = commitment.weeks[index];
  if (week.status !== "active") return;
  week.status = "forfeited";
  commitment.depositHeldCents -= week.chunkCents;
  forfeitAmount(state, week.chunkCents);
  state.slipNotice = SLIP_PAID;
}

export function markSlip(state: State): State {
  const next = draft(state);
  next.toast = null;
  if (next.todaySlip) {
    next.toast = "Today is already marked as a slip.";
    return next;
  }
  next.todaySlip = true;
  const commitment = next.commitment?.status === "active" ? next.commitment : null;
  if (commitment) {
    const index = activeWeekIndex(commitment, next.simDay);
    if (index !== null && commitment.weeks[index].status === "active") {
      forfeitWeek(next, commitment, index);
    } else {
      next.slipNotice =
        "Today is marked as a slip. This week's amount is already in the pool. Your earlier clear days stay on the record.";
    }
  } else {
    next.slipNotice =
      "Today is marked as a slip. On the free membership there is no deposit to lose. Your clear days stay. Tomorrow can start a new row.";
  }
  next.toast = "Slip logged for today. Nothing you already did was erased.";
  return next;
}

export function advanceDay(state: State): State {
  const next = draft(state);
  const finishing = next.simDay;
  const slipped = next.todaySlip;
  next.dayLogs.push({ day: finishing, clean: !slipped });
  const lines: { label: string; cents: number }[] = [];
  let unlocked = 0;
  for (const win of next.wins) {
    if (win.day === finishing && win.status === "pending") {
      win.status = "unlocked";
      unlocked += win.paidCents;
      lines.push({ label: win.label, cents: win.paidCents });
    }
  }
  let note = "Today's logged bonuses are unlocked.";
  const commitment = next.commitment?.status === "active" ? next.commitment : null;
  if (commitment) {
    const offset = finishing - commitment.startedDay;
    if (offset >= 0 && offset < commitment.weekCount * 7) {
      const index = Math.floor(offset / 7);
      const week = commitment.weeks[index];
      if (!slipped && week.status === "active") {
        week.cleanDays += 1;
        if (week.cleanDays >= 7) {
          week.status = "earned";
          commitment.depositHeldCents -= week.chunkCents;
          commitment.depositUnlockedCents += week.chunkCents;
          next.economy.depositsHeldCents -= week.chunkCents;
          next.economy.principalUnlockedCents += week.chunkCents;
          lines.push({ label: "Week returned", cents: week.chunkCents });
          unlocked += week.chunkCents;
          award(next, "Week held");
          note = "A clear week. That amount is back with you.";
        }
      }
      if (slipped && week.status === "active") {
        forfeitWeek(next, commitment, index);
        note = SLIP_PAID;
      }
      if (offset % 7 === 6) {
        const upcoming = commitment.weeks[index + 1];
        if (upcoming) {
          upcoming.status = "active";
          next.slipNotice = null;
        } else {
          const earned = commitment.weeks.filter((item) => item.status === "earned").length;
          commitment.status = "completed";
          if (commitment.kind === "starter" && commitment.weeks[0]?.status === "earned") {
            next.showUpgrade = true;
            award(next, "Starter complete");
          }
          next.history.push(commitment);
          next.commitment = null;
          note =
            earned === commitment.weekCount
              ? "The commitment is complete. Everything you earned is on the receipt."
              : "The commitment is complete. Clear weeks came back. The rest went to the pool. Your check-ins stayed.";
        }
      }
    }
  } else if (slipped) {
    note = "The day closed as a slip. Clear days already on the record stay there.";
  }
  if (slipped) note = next.slipNotice ?? note;
  next.lastSummary = {
    day: finishing,
    slip: slipped,
    lines,
    unlockedCents: unlocked,
    note,
  };
  next.simDay += 1;
  next.todaySlip = false;
  next.toast = "The day closed. Unlocked earnings are on the summary.";
  return next;
}

function makeWeeks(chunk: number, count: number): Commitment["weeks"] {
  return Array.from({ length: count }, (_, index) => ({
    index,
    chunkCents: chunk,
    cleanDays: 0,
    status: index === 0 ? "active" : "locked",
    bonusPaidCents: 0,
  }));
}

export function startPlan(
  state: State,
  input: { kind: "starter" | "monthly"; chapter?: Chapter | null; focus?: Focus; sponsored?: boolean },
): State {
  const next = draft(state);
  next.toast = null;
  if (!next.user) {
    next.toast = "Create your membership first.";
    return next;
  }
  if (next.commitment?.status === "active") {
    next.toast = "You already have an open commitment.";
    return next;
  }
  const sponsored = Boolean(input.sponsored);
  if (input.kind === "starter" && next.introUsed && !sponsored) {
    next.toast = "The $25 starter is one time. A monthly chapter is the next step.";
    return next;
  }
  if (sponsored) {
    if (next.economy.startersWaiting < 1 || next.economy.starterFundCents < 2_500) {
      next.toast = "No sponsored starter is waiting right now.";
      return next;
    }
  }
  const chapter = input.kind === "monthly" ? input.chapter ?? null : null;
  if (input.kind === "monthly" && !chapter) {
    next.toast = "Choose a chapter amount first.";
    return next;
  }
  const monthly = input.kind === "starter" ? 2_500 : chapter!.monthlyCents;
  const weekly = input.kind === "starter" ? 2_500 : chapter!.weeklyCents;
  const weeks = input.kind === "starter" ? 1 : 4;
  const commitment: Commitment = {
    id: nid("plan"),
    kind: input.kind,
    chapterId: chapter?.id ?? null,
    focus: input.focus ?? "balance",
    label: input.kind === "starter" ? "Starter week" : `Chapter ${chapter!.number} · ${chapter!.group.name}`,
    monthlyCents: monthly,
    weeklyChunkCents: weekly,
    weekCount: weeks,
    startedDay: next.simDay,
    weeks: makeWeeks(weekly, weeks),
    status: "active",
    depositHeldCents: monthly,
    depositUnlockedCents: 0,
    depositCashedCents: 0,
    sponsored,
  };
  next.commitment = commitment;
  next.economy.depositsHeldCents += monthly;
  if (sponsored) {
    next.economy.starterFundCents -= 2_500;
    next.economy.startersWaiting -= 1;
    next.economy.startersClaimed += 1;
    next.introUsed = true;
  } else if (input.kind === "starter") {
    next.economy.memberDepositsInCents += monthly;
    next.introUsed = true;
  } else {
    next.economy.memberDepositsInCents += monthly;
  }
  award(next, input.kind === "starter" ? "Starter begun" : `Chapter ${chapter!.number}`);
  const unpaid = next.sites.filter((site) => site.bonusCents === 0);
  for (const site of unpaid) {
    const result = paySite(next, site.id);
    site.bonusCents = result.paidCents;
  }
  next.showUpgrade = false;
  next.toast = sponsored
    ? "A donor's $25 is set aside for your starter week."
    : input.kind === "starter"
      ? "Starter week opened. Seven clear days bring the $25 back."
      : `${commitment.label} opened. Each clear week returns ${money(weekly)}.`;
  return next;
}

function paySite(state: State, siteId: string): PayResult {
  const paidSites = state.sites.filter((site) => site.bonusCents > 0).length;
  if (paidSites >= SITE_SCHEDULE.length) {
    return {
      ok: false,
      reason: "cap",
      publishedCents: 0,
      surpriseCents: 0,
      paidCents: 0,
      note: "The one-time site bonus has reached its cap. The baseline still counts.",
    };
  }
  const base = SITE_SCHEDULE[paidSites];
  return payLines(
    state,
    `site:${siteId}`,
    "Gambling history added",
    [{ label: "Site linked", baseCents: base, category: "life" }],
    false,
  );
}

export function addSite(state: State, name: string, lossCents: number): { state: State; result: PayResult } {
  const next = draft(state);
  const site = {
    id: nid("site"),
    name,
    lossCents,
    addedDay: next.simDay,
    bonusCents: 0,
  };
  next.sites.push(site);
  const result = paySite(next, site.id);
  site.bonusCents = result.paidCents;
  next.toast = result.note;
  return { state: next, result };
}

export function checkIn(
  state: State,
  input: { mood: string; urge: number; triggers: string[]; note: string },
): { state: State; result: PayResult } {
  const next = draft(state);
  if (next.checkIns.some((item) => item.day === next.simDay)) {
    const result: PayResult = {
      ok: false,
      reason: "already",
      publishedCents: 0,
      surpriseCents: 0,
      paidCents: 0,
      note: "Today's check-in is already saved.",
    };
    next.toast = result.note;
    return { state: next, result };
  }
  const triggers = input.triggers.includes("None today") ? ["None today"] : input.triggers.slice(0, 4);
  const lines: { label: string; baseCents: number; category: CategoryName }[] = [
    { ...CHECKIN_PARTS.show },
    { ...CHECKIN_PARTS.urge },
  ];
  if (input.urge >= 7) lines.push({ ...CHECKIN_PARTS.hard });
  for (const trigger of triggers) {
    lines.push({ label: `Trigger · ${trigger}`, baseCents: CHECKIN_PARTS.trigger.baseCents, category: "urges" });
  }
  if (input.note.trim().length >= 20) lines.push({ ...CHECKIN_PARTS.note });
  const effort =
    25 +
    15 +
    (input.urge >= 7 ? 5 : 0) +
    Math.min(20, triggers.length * 5) +
    (input.note.trim().length >= 20 ? 15 : 0);
  next.checkIns.push({
    id: nid("checkin"),
    day: next.simDay,
    mood: input.mood,
    urge: input.urge,
    triggers,
    note: input.note.trim(),
    effortPoints: effort,
  });
  award(next, "Showed up");
  if (input.urge >= 7) award(next, "Named a hard urge");
  const result = payLines(next, "check-in", "Daily check-in", lines);
  next.toast = result.note;
  return { state: next, result };
}

export function logPause(
  state: State,
  input: { breathsDone: boolean; urgeAfter: number; helped: string[]; note: string },
): { state: State; result: PayResult } {
  const next = draft(state);
  if (next.pauses.some((item) => item.day === next.simDay)) {
    const result: PayResult = {
      ok: false,
      reason: "already",
      publishedCents: 0,
      surpriseCents: 0,
      paidCents: 0,
      note: "A pause is already logged today.",
    };
    next.toast = result.note;
    return { state: next, result };
  }
  const lines: { label: string; baseCents: number; category: CategoryName }[] = [];
  if (input.breathsDone) lines.push({ ...PAUSE_PARTS.guide });
  if (input.note.trim().length > 0 || input.helped.length > 0) lines.push({ ...PAUSE_PARTS.note });
  if (lines.length === 0) {
    const result: PayResult = {
      ok: false,
      reason: "empty",
      publishedCents: 0,
      surpriseCents: 0,
      paidCents: 0,
      note: "Add a note or finish the breaths so the pause can be logged.",
    };
    next.toast = result.note;
    return { state: next, result };
  }
  next.pauses.push({
    id: nid("pause"),
    day: next.simDay,
    breathsDone: input.breathsDone,
    urgeAfter: input.urgeAfter,
    helped: input.helped,
    note: input.note.trim(),
  });
  award(next, "Paused");
  const result = payLines(next, "pause", "Pause moment", lines);
  next.toast = result.note;
  return { state: next, result };
}

export function logTask(state: State, type: string): { state: State; result: PayResult } {
  const next = draft(state);
  const task = LIFE_TASKS.find((item) => item.id === type);
  if (!task) {
    const result: PayResult = {
      ok: false,
      reason: "empty",
      publishedCents: 0,
      surpriseCents: 0,
      paidCents: 0,
      note: "Unknown action.",
    };
    return { state: next, result };
  }
  const result = payLines(next, task.id, task.label, [
    { label: task.label, baseCents: task.baseCents, category: task.category },
  ]);
  if (type === "help" && result.ok) award(next, "Asked for help");
  next.toast = result.note;
  return { state: next, result };
}

export function addPost(state: State, body: string): { state: State; result: PayResult } {
  const next = draft(state);
  const text = body.trim();
  if (text.length < 2 || !next.user) {
    return {
      state: next,
      result: { ok: false, reason: "empty", publishedCents: 0, surpriseCents: 0, paidCents: 0, note: "Write a little first." },
    };
  }
  next.posts.unshift({
    id: nid("post"),
    authorId: "me",
    body: text,
    day: next.simDay,
    support: 0,
    supported: false,
    replies: [],
    reported: false,
  });
  award(next, "Community voice");
  const result = payLines(next, "post", "Community post", [
    { label: "Community post", baseCents: 45, category: "people" },
  ]);
  next.toast = result.note;
  return { state: next, result };
}

export function addReply(state: State, postId: string, body: string): { state: State; result: PayResult } {
  const next = draft(state);
  const post = next.posts.find((item) => item.id === postId);
  const text = body.trim();
  if (!post || text.length < 2) {
    return {
      state: next,
      result: { ok: false, reason: "empty", publishedCents: 0, surpriseCents: 0, paidCents: 0, note: "Write a reply first." },
    };
  }
  post.replies.push({ id: nid("reply"), authorId: "me", body: text, day: next.simDay });
  const result = payLines(next, "reply", "Community reply", [
    { label: "Community reply", baseCents: 25, category: "people" },
  ]);
  next.toast = result.note;
  return { state: next, result };
}

export function supportPost(state: State, postId: string): { state: State; result: PayResult } {
  const next = draft(state);
  const post = next.posts.find((item) => item.id === postId);
  if (!post || post.supported) {
    return {
      state: next,
      result: { ok: false, reason: "already", publishedCents: 0, surpriseCents: 0, paidCents: 0, note: "You already stood with this post." },
    };
  }
  post.supported = true;
  post.support += 1;
  const result = payLines(next, "support-tap", "With you", [
    { label: "With you", baseCents: 10, category: "people" },
  ]);
  next.toast = result.note;
  return { state: next, result };
}

export function reportPost(state: State, postId: string): State {
  const next = draft(state);
  const post = next.posts.find((item) => item.id === postId);
  if (post) post.reported = true;
  next.toast = "Report noted in this demo. Nothing was sent to a moderator.";
  return next;
}

export function reportThread(state: State, threadId: string): State {
  const next = draft(state);
  const thread = next.threads.find((item) => item.id === threadId);
  if (thread) thread.reported = true;
  next.toast = "Report noted in this demo. Nothing was sent.";
  return next;
}

export function sendMessage(state: State, memberId: string, body: string): State {
  const next = draft(state);
  const text = body.trim();
  if (text.length < 1) return next;
  let thread = next.threads.find((item) => item.memberId === memberId);
  if (!thread) {
    thread = { id: nid("thread"), memberId, reported: false, messages: [] };
    next.threads.unshift(thread);
  }
  thread.messages.push({ id: nid("msg"), from: "me", body: text, day: next.simDay });
  const reply = supportiveReply(text);
  thread.messages.push({ id: nid("msg"), from: "them", body: reply, day: next.simDay });
  next.toast = "Sent. This demo replies with a sample message, not a live person.";
  return next;
}

function supportiveReply(text: string): string {
  if (/slip|lost|fail|hate/i.test(text)) {
    return "Thank you for saying it plainly. A slip does not wipe the days you kept. I am here.";
  }
  if (/urge|want to|tonight/i.test(text)) {
    return "Urge noted, without judgment. If it is loud, the pause and 1-800-GAMBLER are both real options. I can sit with you in this thread.";
  }
  return "I read that. You do not have to perform recovery here. Glad you wrote.";
}

const COUNSELOR_REPLIES: Record<string, string> = {
  urge: "Thank you for saying the urge out loud. You do not have to act on it for it to be real. If you can, name where you are and one thing the urge wants. This is a demo reply, not a live clinician. If you are in danger, call 988 or 1-800-GAMBLER.",
  money: "Money shame is common, and it is not proof that you are worthless. We can look at one bill, not your whole history. This is a demo reply. For immediate help, 1-800-GAMBLER and 988 stay on this screen.",
  slip: "A slip is information. It is not a verdict and it does not delete the clear days. What happened in the hour before it? This demo cannot replace a licensed counselor. If you need someone now, call 1-800-GAMBLER or 988.",
  relationship: "The people around you can be hurt and you can still deserve help. You do not have to explain everything tonight. This is a sample reply. Crisis lines stay available: 988 and 1-800-GAMBLER.",
  person: "You do not need a crisis to deserve a person. I am glad you opened this. This demo uses a written sample so you can see the path. A real session would be with a licensed clinician, any hour.",
};

export function openCounselor(
  state: State,
  input: { topic: string; mode: "chat" | "call"; whenLabel?: string },
): { state: State; result: PayResult } {
  const next = draft(state);
  const topicKey = input.topic;
  next.sessions.unshift({
    id: nid("session"),
    day: next.simDay,
    topic: topicKey,
    mode: input.mode,
    whenLabel: input.whenLabel ?? "Now",
    status: "open",
    messages: [
      {
        id: nid("cm"),
        from: "pro",
        body: COUNSELOR_REPLIES[topicKey] ?? COUNSELOR_REPLIES.person,
      },
    ],
  });
  const result = payLines(next, "counselor", "Counselor session", [
    { label: "Counselor session", baseCents: 80, category: "people" },
  ]);
  next.toast = result.note;
  return { state: next, result };
}

export function sendCounselor(state: State, sessionId: string, body: string): State {
  const next = draft(state);
  const session = next.sessions.find((item) => item.id === sessionId);
  const text = body.trim();
  if (!session || text.length < 1) return next;
  session.messages.push({ id: nid("cm"), from: "me", body: text });
  session.messages.push({
    id: nid("cm"),
    from: "pro",
    body: "I hear you. In the real app a licensed clinician would answer. If this feels urgent, use 988 or 1-800-GAMBLER rather than waiting on this demo.",
  });
  return next;
}

export function finishCounselor(state: State, sessionId: string): State {
  const next = draft(state);
  const session = next.sessions.find((item) => item.id === sessionId);
  if (session) session.status = "done";
  next.toast = "Session marked done in the demo.";
  return next;
}

export function previewCashOut(state: State): { receiveCents: number; giveUpCents: number } {
  const deposit = allCommitments(state).reduce(
    (sum, commitment) => sum + Math.max(0, commitment.depositUnlockedCents - commitment.depositCashedCents),
    0,
  );
  const bonuses = state.wins
    .filter((win) => win.status === "unlocked")
    .reduce((sum, win) => sum + win.paidCents, 0);
  const receive = deposit + Math.max(0, bonuses - state.bonusCashedCents);
  const giveUp = state.wins
    .filter((win) => win.day === state.simDay && win.status === "pending")
    .reduce((sum, win) => sum + win.paidCents, 0);
  return { receiveCents: receive, giveUpCents: giveUp };
}

export function previewQuit(state: State): { receiveCents: number; giveUpCents: number; depositForfeitCents: number } {
  const cash = previewCashOut(state);
  return {
    receiveCents: cash.receiveCents,
    giveUpCents: cash.giveUpCents,
    depositForfeitCents: state.commitment?.status === "active" ? state.commitment.depositHeldCents : 0,
  };
}

function settleUnlocked(state: State): number {
  let depositPaid = 0;
  for (const commitment of allCommitments(state)) {
    const available = commitment.depositUnlockedCents - commitment.depositCashedCents;
    if (available > 0) {
      commitment.depositCashedCents += available;
      depositPaid += available;
    }
  }
  state.economy.principalCashedCents += depositPaid;
  const unlockedBonuses = state.wins
    .filter((win) => win.status === "unlocked")
    .reduce((sum, win) => sum + win.paidCents, 0);
  const bonusPaid = Math.max(0, unlockedBonuses - state.bonusCashedCents);
  state.bonusCashedCents += bonusPaid;
  return depositPaid + bonusPaid;
}

function returnPending(state: State): number {
  let giveUp = 0;
  for (const win of state.wins) {
    if (win.day === state.simDay && win.status === "pending") {
      giveUp += win.paidCents;
      win.status = "returned";
    }
  }
  if (giveUp > 0) {
    state.economy.bonusesReturnedCents += giveUp;
    state.economy.poolBalanceCents += giveUp;
    state.bonusClosedDay = state.simDay;
  }
  return giveUp;
}

export function cashOut(state: State): State {
  const next = draft(state);
  const preview = previewCashOut(next);
  if (preview.receiveCents <= 0) {
    next.toast = "Nothing has unlocked yet. Today's earnings wait until midnight.";
    return next;
  }
  const received = settleUnlocked(next);
  const gaveUp = returnPending(next);
  next.toast =
    gaveUp > 0
      ? `Paid out ${money(received)}. Today's ${money(gaveUp)} returned to the bonus pool.`
      : `Paid out ${money(received)}. Nothing from today was pending.`;
  return next;
}

export function quitPlan(state: State): State {
  const next = draft(state);
  const received = settleUnlocked(next);
  const gaveUp = returnPending(next);
  const commitment = next.commitment?.status === "active" ? next.commitment : null;
  let forfeited = 0;
  if (commitment) {
    forfeited = commitment.depositHeldCents;
    for (const week of commitment.weeks) {
      if (week.status === "active" || week.status === "locked") week.status = "forfeited";
    }
    commitment.depositHeldCents = 0;
    commitment.status = "quit";
    forfeitAmount(next, forfeited);
    next.history.push(commitment);
    next.commitment = null;
  }
  next.slipNotice = null;
  next.toast = `You left with ${money(received)}. ${money(forfeited)} of your deposit went to the pool. The door stays open.`;
  return next;
}

export function donate(state: State, input: { cents: number; kind: "pool" | "starter"; name: string }): State {
  const next = draft(state);
  const cents = Math.round(input.cents);
  if (cents < 100) {
    next.toast = "The smallest gift in this demo is $1.";
    return next;
  }
  const name = input.name.trim() || "Anonymous donor";
  if (input.kind === "pool") {
    const operating = Math.floor(cents * 0.1);
    const pool = cents - operating;
    next.economy.donorPoolGrossCents += cents;
    next.economy.donorPoolToPoolCents += pool;
    next.economy.operatingCents += operating;
    next.economy.poolBalanceCents += pool;
  } else {
    const wholes = Math.floor(cents / 2_500);
    const remainder = cents - wholes * 2_500;
    if (wholes > 0) {
      next.economy.donorStarterGrossCents += wholes * 2_500;
      next.economy.starterFundCents += wholes * 2_500;
      next.economy.startersWaiting += wholes;
    }
    if (remainder > 0) {
      const operating = Math.floor(remainder * 0.1);
      const pool = remainder - operating;
      next.economy.donorPoolGrossCents += remainder;
      next.economy.donorPoolToPoolCents += pool;
      next.economy.operatingCents += operating;
      next.economy.poolBalanceCents += pool;
    }
    if (wholes === 0) {
      next.toast = "Under $25 sponsors go to the bonus pool, with 10% kept for operating costs.";
    }
  }
  next.donations.unshift({ id: nid("gift"), day: next.simDay, name, kind: input.kind, cents });
  if (!next.toast) next.toast = "Gift recorded. This demo did not charge a card.";
  return next;
}

export function onboard(
  state: State,
  input: {
    privacy: User["privacy"];
    alias: string;
    name: string;
    avatar: string;
    outcomesOptIn: boolean;
    pastWeeklySpendCents: number;
    bio?: string;
  },
): State {
  const next = draft(state);
  next.user = {
    id: "me",
    privacy: input.privacy,
    alias: input.alias.trim() || "Open Window",
    name: input.name.trim(),
    avatar: input.avatar,
    bio: input.bio?.trim() || "Here, one day at a time.",
    outcomesOptIn: input.outcomesOptIn,
    pastWeeklySpendCents: Math.max(0, Math.round(input.pastWeeklySpendCents)),
  };
  next.toast = "You're in. The community and a counselor are already yours.";
  return next;
}

export function updateUser(state: State, patch: Partial<User>): State {
  const next = draft(state);
  if (!next.user) return next;
  next.user = { ...next.user, ...patch };
  if (patch.privacy === "anonymous") next.toast = "You're fully anonymous. Community and counselor see only your alias.";
  if (patch.privacy === "named") next.toast = "Your chosen name shows on your profile, posts, and counselor chat.";
  return next;
}

export function setSurprise(state: State, enabled: boolean): State {
  const next = draft(state);
  if (enabled && next.surprise.lockedOff) {
    next.toast = "Surprise Bonus is locked off. A counselor or your trusted contact can unlock it. Set amounts are unchanged.";
    return next;
  }
  next.surprise.enabled = enabled;
  next.toast = enabled
    ? "Surprise Bonus is on. Every task still pays its published amount. A small extra may be added."
    : "Surprise Bonus is off. You still earn every published amount.";
  return next;
}

export function lockSurprise(state: State, by: "counselor" | "trusted-contact", locked: boolean): State {
  const next = draft(state);
  if (locked) {
    next.surprise.enabled = false;
    next.surprise.lockedOff = true;
    next.surprise.lockedBy = by;
    next.toast = "Surprise Bonus is off and locked. Published amounts stay the same.";
  } else {
    next.surprise.lockedOff = false;
    next.surprise.lockedBy = null;
    next.toast = "The lock is off. Surprise Bonus stays off until you turn it on.";
  }
  return next;
}

type WeakenAction = "off" | "pause" | "standard" | "remove-dns" | "remove-lock";

function weakens(blocker: Blocker, action: WeakenAction): boolean {
  if (action === "off") return blocker.enabled;
  if (action === "pause") return blocker.enabled && !blocker.paused;
  if (action === "standard") return blocker.strength === "strict";
  if (action === "remove-dns") return blocker.dnsPlatform !== "none";
  if (action === "remove-lock") return Boolean(blocker.lock);
  return false;
}

function pinOk(state: State, pin: string | null): boolean {
  if (!state.blocker.lock) return true;
  if (state.blocker.unlockGrant) {
    state.blocker.unlockGrant = false;
    state.blocker.unlockRequest = state.blocker.unlockRequest
      ? { ...state.blocker.unlockRequest, status: "approved" }
      : null;
    return true;
  }
  return Boolean(pin && pin === state.blocker.lock.pin);
}

export function changeBlocker(
  state: State,
  action: WeakenAction | "on" | "strict" | "resume" | "dns-ios" | "dns-android",
  pin: string | null,
): State {
  const next = draft(state);
  const weakenActions: WeakenAction[] = ["off", "pause", "standard", "remove-dns", "remove-lock"];
  if (weakenActions.includes(action as WeakenAction) && weakens(next.blocker, action as WeakenAction)) {
    if (!pinOk(next, pin)) {
      next.toast = "That needs your trusted contact's PIN, or an approved unlock request.";
      return next;
    }
  }
  if (action === "on") {
    next.blocker.enabled = true;
    next.blocker.paused = false;
  } else if (action === "off") {
    next.blocker.enabled = false;
    next.blocker.paused = false;
  } else if (action === "pause") {
    next.blocker.paused = true;
  } else if (action === "resume") {
    next.blocker.paused = false;
    next.blocker.enabled = true;
  } else if (action === "strict") {
    next.blocker.strength = "strict";
    next.blocker.enabled = true;
  } else if (action === "standard") {
    next.blocker.strength = "standard";
  } else if (action === "dns-ios") {
    next.blocker.dnsPlatform = "ios";
    next.blocker.enabled = true;
  } else if (action === "dns-android") {
    next.blocker.dnsPlatform = "android";
    next.blocker.enabled = true;
  } else if (action === "remove-dns") {
    next.blocker.dnsPlatform = "none";
  } else if (action === "remove-lock") {
    next.blocker.lock = null;
  }
  next.toast = "Blocker settings updated in this demo. Nothing on your phone changed.";
  return next;
}

export function simulateBrowse(state: State): State {
  const next = draft(state);
  let added = 0;
  let exempt = 0;
  for (const visit of DEMO_VISITS) {
    const judgment = judge({
      domain: visit.domain,
      pageText: visit.page,
      allowlist: next.blocker.allowlist,
      strict: next.blocker.strength === "strict",
    });
    if (judgment.decision === "exempt") {
      exempt += 1;
      continue;
    }
    if (judgment.decision !== "block") continue;
    if (judgment.source === "clear" || judgment.source === "allowlist" || judgment.source === "exempt") continue;
    if (next.blocker.caught.some((row) => row.domain === judgment.domain)) continue;
    next.blocker.caught.unshift({
      id: nid("caught"),
      domain: judgment.domain,
      day: next.simDay,
      timeLabel: visit.time,
      trigger: judgment.trigger,
      source: judgment.source as "category-list" | "domain-keyword" | "page-content",
      allowed: false,
    });
    added += 1;
  }
  next.toast = added
    ? `Caught ${added} sites. ${exempt} recovery resources were left open.`
    : "No new sites. Recovery resources stay open, and allowed sites stay allowed.";
  return next;
}

export function allowSite(state: State, domain: string, pin: string | null): State {
  const next = draft(state);
  const host = normalizeHost(domain);
  if (isExempt(host)) {
    next.toast = "That resource is always open. It cannot be blocked or allowlisted.";
    return next;
  }
  if (next.blocker.lock && !pinOk(next, pin)) {
    next.toast = "Allowing a site needs your trusted contact's PIN, or an approved unlock.";
    return next;
  }
  if (!next.blocker.allowlist.includes(host)) next.blocker.allowlist.push(host);
  for (const row of next.blocker.caught) {
    if (row.domain === host) row.allowed = true;
  }
  next.toast = `${host} is allowed. Every other gambling site stays blocked.`;
  return next;
}

export function reblockSite(state: State, domain: string): State {
  const next = draft(state);
  const host = normalizeHost(domain);
  next.blocker.allowlist = next.blocker.allowlist.filter((item) => item !== host);
  for (const row of next.blocker.caught) {
    if (row.domain === host) row.allowed = false;
  }
  next.toast = `${host} is blocked again. No PIN is needed to tighten the filter.`;
  return next;
}

export function setLock(state: State, input: { contactName: string; contactChannel: string; pin: string }): State {
  const next = draft(state);
  if (!/^\d{4}$/.test(input.pin)) {
    next.toast = "Use a 4-digit PIN for this demo.";
    return next;
  }
  if (input.contactName.trim().length < 2 || input.contactChannel.trim().length < 3) {
    next.toast = "Add your contact's name and an email or phone.";
    return next;
  }
  next.blocker.lock = {
    contactName: input.contactName.trim(),
    contactChannel: input.contactChannel.trim(),
    pin: input.pin,
  };
  next.blocker.notices.unshift({
    id: nid("note"),
    day: next.simDay,
    text: `${input.contactName.trim()} set a PIN. The lock is optional and now on.`,
  });
  next.toast = "Trusted contact lock is on. You can still use the blocker without ever adding one, on a reset demo.";
  return next;
}

export function requestUnlock(state: State, action: string): State {
  const next = draft(state);
  if (!next.blocker.lock) {
    next.toast = "There is no trusted contact to notify.";
    return next;
  }
  next.blocker.unlockRequest = { day: next.simDay, action, status: "sent" };
  next.blocker.notices.unshift({
    id: nid("note"),
    day: next.simDay,
    text: `${next.blocker.lock.contactName} was notified that you asked to ${action}.`,
  });
  next.toast = `Request sent in this demo. ${next.blocker.lock.contactName} would get a real message.`;
  return next;
}

export function resolveUnlock(state: State, approved: boolean): State {
  const next = draft(state);
  if (!next.blocker.unlockRequest || !next.blocker.lock) return next;
  next.blocker.unlockRequest.status = approved ? "approved" : "declined";
  next.blocker.unlockGrant = approved;
  next.blocker.notices.unshift({
    id: nid("note"),
    day: next.simDay,
    text: approved
      ? `${next.blocker.lock.contactName} approved one change. The lock stays on after you use it.`
      : `${next.blocker.lock.contactName} declined the request. The blocker stays as it is.`,
  });
  next.toast = approved ? "One unlock is approved." : "The request was declined.";
  return next;
}

export function dismissUpgrade(state: State): State {
  const next = draft(state);
  next.showUpgrade = false;
  return next;
}

export function dismissSlip(state: State): State {
  const next = draft(state);
  next.slipNotice = null;
  return next;
}

export function clearToast(state: State): State {
  const next = draft(state);
  next.toast = null;
  return next;
}

export function buildSampleState(): State {
  let state = onboard(freshState(), {
    privacy: "named",
    alias: "Open Window",
    name: "Alex Rivera",
    avatar: "horizon",
    outcomesOptIn: true,
    pastWeeklySpendCents: 28_000,
    bio: "Trying a life where Friday does not disappear.",
  });
  state = startPlan(state, { kind: "starter" });
  const moods = ["Steady", "Hopeful", "Anxious", "Okay", "Low", "Steady", "Proud"];
  for (let day = 0; day < 7; day += 1) {
    if (day < 5) {
      state = checkIn(state, { mood: moods[day], urge: 4, triggers: [], note: "" }).state;
    }
    state = advanceDay(state);
  }
  const hundred = chapterById("ch-9");
  state = startPlan(state, { kind: "monthly", chapter: hundred, focus: "balance" });
  state = addSite(state, "DraftKings", 420_000).state;
  state = addSite(state, "FanDuel", 190_000).state;
  state = checkIn(state, { mood: "Hopeful", urge: 5, triggers: [], note: "" }).state;
  state = advanceDay(state);
  state = logPause(state, {
    breathsDone: true,
    urgeAfter: 4,
    helped: ["Breathing"],
    note: "The urge dropped a little. Not gone.",
  }).state;
  state = advanceDay(state);
  state = addPost(state, "I checked the receipt instead of a betting app. Small, but mine.").state;
  state = advanceDay(state);
  state.blocker = {
    ...state.blocker,
    enabled: true,
    strength: "standard",
    dnsPlatform: "ios",
  };
  state = simulateBrowse(state);
  state.showUpgrade = false;
  state.toast = null;
  state.slipNotice = null;
  return state;
}
