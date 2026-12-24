import { activeWeekIndex } from "./economy";
import { dailyCapCents, weeklyCapCents } from "./tiers";
import { shortDate, weekdayInitial } from "./format";
import { memberById, displayName, MEMBERS } from "./members";
import { chapterById } from "./tiers";
import type { Commitment, State } from "./types";

export function commitments(state: State): Commitment[] {
  return state.commitment ? [...state.history, state.commitment] : [...state.history];
}

export function cleanDays(state: State): number {
  return state.dayLogs.filter((day) => day.clean).length;
}

export function currentRun(state: State): number {
  if (state.todaySlip) return 0;
  const clean = new Map(state.dayLogs.map((day) => [day.day, day.clean]));
  let run = 0;
  for (let day = state.simDay - 1; day >= 0; day -= 1) {
    if (clean.get(day)) run += 1;
    else break;
  }
  return run;
}

export function effortPoints(state: State): number {
  return state.checkIns.reduce((sum, item) => sum + item.effortPoints, 0) + state.pauses.length * 15;
}

export function weekEffort(state: State): number {
  const commitment = state.commitment;
  if (!commitment) return Math.min(100, effortPoints(state));
  const index = activeWeekIndex(commitment, state.simDay);
  if (index === null) return 0;
  const start = commitment.startedDay + index * 7;
  const end = start + 7;
  const checks = state.checkIns.filter((item) => item.day >= start && item.day < end);
  const pauses = state.pauses.filter((item) => item.day >= start && item.day < end);
  const days = new Set(checks.map((item) => item.day)).size;
  const detail = checks.length
    ? checks.reduce((sum, item) => sum + Math.min(20, item.triggers.length * 5) + (item.note.length >= 20 ? 15 : 0), 0) /
      checks.length
    : 0;
  const score = Math.round((days / 7) * 40 + Math.min(25, detail) + (checks.length ? 15 : 0) + Math.min(20, pauses.length * 10));
  return Math.min(100, score);
}

export function unlockedDeposit(state: State): number {
  return commitments(state).reduce((sum, item) => sum + item.depositUnlockedCents, 0);
}

export function cashedDeposit(state: State): number {
  return commitments(state).reduce((sum, item) => sum + item.depositCashedCents, 0);
}

export function unlockedBonuses(state: State): number {
  return state.wins.filter((win) => win.status === "unlocked").reduce((sum, win) => sum + win.paidCents, 0);
}

export function pendingBonuses(state: State): number {
  return state.wins
    .filter((win) => win.day === state.simDay && win.status === "pending")
    .reduce((sum, win) => sum + win.paidCents, 0);
}

export function earnedTotal(state: State): number {
  return unlockedDeposit(state) + unlockedBonuses(state);
}

export function availableToCash(state: State): number {
  return Math.max(0, unlockedDeposit(state) - cashedDeposit(state)) + Math.max(0, unlockedBonuses(state) - state.bonusCashedCents);
}

export function savedVersusGambling(state: State): number {
  if (!state.user) return 0;
  return Math.round((cleanDays(state) * state.user.pastWeeklySpendCents) / 7);
}

export function linkedLosses(state: State): number {
  return state.sites.reduce((sum, site) => sum + site.lossCents, 0);
}

export function weekDots(state: State): { label: string; date: string; state: "clear" | "slip" | "today" | "today-slip" | "ahead" }[] {
  const commitment = state.commitment;
  if (!commitment || commitment.status !== "active") return [];
  const index = activeWeekIndex(commitment, state.simDay);
  if (index === null) return [];
  const start = commitment.startedDay + index * 7;
  const logs = new Map(state.dayLogs.map((day) => [day.day, day.clean]));
  return Array.from({ length: 7 }, (_, offset) => {
    const day = start + offset;
    const date = shortDate(day);
    const label = weekdayInitial(day);
    if (day === state.simDay) return { label, date, state: state.todaySlip ? "today-slip" : "today" };
    if (day > state.simDay) return { label, date, state: "ahead" };
    return { label, date, state: logs.get(day) ? "clear" : "slip" };
  });
}

export function weekEndDay(state: State): number | null {
  const commitment = state.commitment;
  if (!commitment || commitment.status !== "active") return null;
  const index = activeWeekIndex(commitment, state.simDay);
  if (index === null) return null;
  return commitment.startedDay + index * 7 + 6;
}

export function youAre(state: State): string {
  if (!state.user) return "there";
  return displayName(state.user);
}

export function people(state: State) {
  const you = state.user
    ? {
        id: "me",
        privacy: state.user.privacy,
        alias: state.user.alias,
        name: state.user.name,
        avatar: state.user.avatar,
        bio: state.user.bio,
        membership: state.commitment?.label ?? (state.history.length ? "Free, after a chapter" : "Free"),
        daysFree: cleanDays(state),
        savedCents: savedVersusGambling(state),
        earnedCents: earnedTotal(state),
        checkIns: state.checkIns.length,
        pauses: state.pauses.length,
        urgesNamed: state.checkIns.length,
      }
    : null;
  return { you, members: MEMBERS };
}

export function authorName(state: State, authorId: string): { name: string; avatar: string; privacy: "anonymous" | "named" } {
  if (authorId === "me" && state.user) {
    return { name: displayName(state.user), avatar: state.user.avatar, privacy: state.user.privacy };
  }
  const member = memberById(authorId);
  if (!member) return { name: "Member", avatar: "horizon", privacy: "anonymous" };
  return { name: displayName(member), avatar: member.avatar, privacy: member.privacy };
}

export function bonusRoom(state: State): { dailyCap: number; weeklyCap: number; usedToday: number; usedWeek: number } | null {
  const commitment = state.commitment;
  if (!commitment || commitment.status !== "active") return null;
  const index = activeWeekIndex(commitment, state.simDay);
  if (index === null) return null;
  const usedToday = state.wins
    .filter((win) => win.day === state.simDay && !win.type.startsWith("site:"))
    .reduce((sum, win) => sum + win.paidCents, 0);
  return {
    dailyCap: dailyCapCents(commitment.weeklyChunkCents),
    weeklyCap: weeklyCapCents(commitment.weeklyChunkCents),
    usedToday,
    usedWeek: commitment.weeks[index].bonusPaidCents,
  };
}

export function chapterLabel(state: State): string {
  if (state.commitment?.status === "active") return state.commitment.label;
  return "Free";
}

export function activeChapter(state: State) {
  return chapterById(state.commitment?.chapterId ?? null);
}
