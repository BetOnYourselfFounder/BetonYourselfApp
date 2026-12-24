"use client";

import { createContext, useContext, useEffect, useState } from "react";
import * as econ from "@/lib/economy";
import { hashPassword, normalizeHandle, readAccounts, readSession, writeAccounts, writeSession } from "@/lib/accounts";
import type { Focus, PayResult, State, User } from "@/lib/types";
import type { Chapter } from "@/lib/tiers";

const KEY = "bet-on-yourself-v1";

function load(): State {
  if (typeof window === "undefined") return econ.freshState();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return econ.freshState();
    const parsed = JSON.parse(raw) as State;
    if (!parsed || parsed.version !== 1 || !parsed.economy) return econ.freshState();
    const fresh = econ.freshState();
    return {
      ...fresh,
      ...parsed,
      toast: null,
      blocker: {
        ...fresh.blocker,
        ...parsed.blocker,
        policy: "blanket",
        caught: parsed.blocker?.caught ?? [],
        allowlist: parsed.blocker?.allowlist ?? [],
        notices: parsed.blocker?.notices ?? [],
      },
      surprise: { ...fresh.surprise, ...parsed.surprise },
      economy: { ...fresh.economy, ...parsed.economy },
    };
  } catch {
    return econ.freshState();
  }
}

type Api = {
  state: State;
  gift: PayResult | null;
  burst: string | null;
  clearGift: () => void;
  clearBurst: () => void;
  apply: (fn: (state: State) => State) => void;
  onboard: (input: Parameters<typeof econ.onboard>[1]) => void;
  updateUser: (patch: Partial<User>) => void;
  startPlan: (input: Parameters<typeof econ.startPlan>[1]) => void;
  checkIn: (input: Parameters<typeof econ.checkIn>[1]) => PayResult | null;
  logPause: (input: Parameters<typeof econ.logPause>[1]) => PayResult | null;
  logTask: (type: string) => PayResult | null;
  addPost: (body: string) => PayResult | null;
  addReply: (postId: string, body: string) => PayResult | null;
  supportPost: (postId: string) => PayResult | null;
  reportPost: (postId: string) => void;
  reportThread: (threadId: string) => void;
  sendMessage: (memberId: string, body: string) => void;
  openCounselor: (input: Parameters<typeof econ.openCounselor>[1]) => PayResult | null;
  sendCounselor: (sessionId: string, body: string) => void;
  finishCounselor: (sessionId: string) => void;
  addSite: (name: string, lossCents: number) => PayResult | null;
  advanceDay: () => void;
  markSlip: () => void;
  cashOut: () => void;
  quitPlan: () => void;
  donate: (input: Parameters<typeof econ.donate>[1]) => void;
  setSurprise: (enabled: boolean) => void;
  lockSurprise: (by: "counselor" | "trusted-contact", locked: boolean) => void;
  changeBlocker: (action: Parameters<typeof econ.changeBlocker>[1], pin: string | null) => void;
  setLock: (input: Parameters<typeof econ.setLock>[1]) => void;
  requestUnlock: (action: string) => void;
  resolveUnlock: (approved: boolean) => void;
  simulateBrowse: () => void;
  allowSite: (domain: string, pin: string | null) => void;
  reblockSite: (domain: string) => void;
  dismissUpgrade: () => void;
  dismissSlip: () => void;
  clearToast: () => void;
  loadSample: () => void;
  reset: () => void;
  signUp: (handle: string, password: string) => Promise<string | null>;
  signIn: (handle: string, password: string) => Promise<string | null>;
  continueGuest: () => void;
  logOut: () => void;
};

const Ctx = createContext<Api | null>(null);

export function useApp(): Api {
  const value = useContext(Ctx);
  if (!value) throw new Error("useApp outside provider");
  return value;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(load);
  const [gift, setGift] = useState<PayResult | null>(null);
  const [burst, setBurst] = useState<string | null>(null);

  useEffect(() => {
    const rest = { ...state, toast: null };
    localStorage.setItem(KEY, JSON.stringify(rest));
    const session = readSession();
    if (!session || !state.user) return;
    const accounts = readAccounts();
    const index = accounts.findIndex((account) => account.id === session);
    if (index < 0) return;
    accounts[index] = { ...accounts[index], state: rest };
    writeAccounts(accounts);
  }, [state]);

  function apply(fn: (current: State) => State) {
    setState((current) => fn(current));
  }

  function pay(fn: (current: State) => { state: State; result: PayResult }): PayResult | null {
    const box: { result: PayResult | null } = { result: null };
    setState((current) => {
      const next = fn(current);
      box.result = next.result;
      return next.state;
    });
    if (box.result && box.result.surpriseCents > 0) setGift(box.result);
    return box.result;
  }

  const api: Api = {
    state,
    gift,
    burst,
    clearGift: () => setGift(null),
    clearBurst: () => setBurst(null),
    apply,
    onboard: (input) => apply((current) => econ.onboard(current, input)),
    updateUser: (patch) => apply((current) => econ.updateUser(current, patch)),
    startPlan: (input) => apply((current) => econ.startPlan(current, input)),
    checkIn: (input) => {
      const result = pay((current) => econ.checkIn(current, input));
      if (result && result.reason !== "already" && result.reason !== "empty" && result.reason !== "closed") setBurst("check-in");
      return result;
    },
    logPause: (input) => pay((current) => econ.logPause(current, input)),
    logTask: (type) => {
      const result = pay((current) => econ.logTask(current, type));
      if (result && (result.ok || result.paidCents > 0 || result.reason === "free")) setBurst("win");
      return result;
    },
    addPost: (body) => pay((current) => econ.addPost(current, body)),
    addReply: (id, body) => pay((current) => econ.addReply(current, id, body)),
    supportPost: (id) => pay((current) => econ.supportPost(current, id)),
    reportPost: (id) => apply((current) => econ.reportPost(current, id)),
    reportThread: (id) => apply((current) => econ.reportThread(current, id)),
    sendMessage: (id, body) => apply((current) => econ.sendMessage(current, id, body)),
    openCounselor: (input) => pay((current) => econ.openCounselor(current, input)),
    sendCounselor: (id, body) => apply((current) => econ.sendCounselor(current, id, body)),
    finishCounselor: (id) => apply((current) => econ.finishCounselor(current, id)),
    addSite: (name, loss) => pay((current) => econ.addSite(current, name, loss)),
    advanceDay: () => {
      let celebrate = false;
      setState((current) => {
        const next = econ.advanceDay(current);
        celebrate = Boolean(next.lastSummary?.lines.some((line) => line.label === "Week returned"));
        return next;
      });
      if (celebrate) setBurst("chapter");
    },
    markSlip: () => apply(econ.markSlip),
    cashOut: () => apply(econ.cashOut),
    quitPlan: () => apply(econ.quitPlan),
    donate: (input) => apply((current) => econ.donate(current, input)),
    setSurprise: (enabled) => apply((current) => econ.setSurprise(current, enabled)),
    lockSurprise: (by, locked) => apply((current) => econ.lockSurprise(current, by, locked)),
    changeBlocker: (action, pin) => apply((current) => econ.changeBlocker(current, action, pin)),
    setLock: (input) => apply((current) => econ.setLock(current, input)),
    requestUnlock: (action) => apply((current) => econ.requestUnlock(current, action)),
    resolveUnlock: (approved) => apply((current) => econ.resolveUnlock(current, approved)),
    simulateBrowse: () => apply(econ.simulateBrowse),
    allowSite: (domain, pin) => apply((current) => econ.allowSite(current, domain, pin)),
    reblockSite: (domain) => apply((current) => econ.reblockSite(current, domain)),
    dismissUpgrade: () => apply(econ.dismissUpgrade),
    dismissSlip: () => apply(econ.dismissSlip),
    clearToast: () => apply(econ.clearToast),
    loadSample: () => {
      localStorage.removeItem(KEY);
      setState(econ.buildSampleState());
    },
    reset: () => {
      localStorage.removeItem(KEY);
      writeSession(null);
      setState(econ.freshState());
    },
    signUp: async (handle, password) => {
      const clean = normalizeHandle(handle);
      if (clean.length < 3) return "Use at least 3 characters for the email or alias.";
      if (password.length < 6) return "Use at least 6 characters for the password.";
      const accounts = readAccounts();
      if (accounts.some((account) => account.handle === clean)) return "That email or alias already has an account.";
      const next = econ.onboard(econ.freshState(), {
        privacy: clean.includes("@") ? "named" : "anonymous",
        alias: clean.includes("@") ? clean.split("@")[0] : handle.trim(),
        name: clean.includes("@") ? clean : "",
        avatar: "horizon",
        outcomesOptIn: false,
        pastWeeklySpendCents: 0,
      });
      const id = `acct-${Date.now()}`;
      accounts.push({ id, handle: clean, passwordHash: await hashPassword(password), state: { ...next, toast: null } });
      writeAccounts(accounts);
      writeSession(id);
      setState(next);
      return null;
    },
    signIn: async (handle, password) => {
      const clean = normalizeHandle(handle);
      const account = readAccounts().find((item) => item.handle === clean);
      if (!account || account.passwordHash !== (await hashPassword(password))) return "That email, alias, or password doesn't match.";
      writeSession(account.id);
      setState({ ...account.state, toast: null });
      return null;
    },
    continueGuest: () => {
      const existing = readAccounts().find((account) => account.id === "guest");
      if (existing?.state.user) {
        writeSession("guest");
        setState({ ...existing.state, toast: null });
        return;
      }
      const next = econ.onboard(econ.freshState(), {
        privacy: "anonymous",
        alias: "Guest",
        name: "",
        avatar: "horizon",
        outcomesOptIn: false,
        pastWeeklySpendCents: 0,
      });
      const accounts = readAccounts().filter((account) => account.id !== "guest");
      accounts.push({ id: "guest", handle: "guest", passwordHash: "", state: { ...next, toast: null } });
      writeAccounts(accounts);
      writeSession("guest");
      setState(next);
    },
    logOut: () => {
      const session = readSession();
      if (session && state.user) {
        const accounts = readAccounts();
        const index = accounts.findIndex((account) => account.id === session);
        const saved = { ...state, toast: null };
        if (index >= 0) accounts[index] = { ...accounts[index], state: saved };
        else accounts.push({ id: session, handle: session, passwordHash: "", state: saved });
        writeAccounts(accounts);
      }
      writeSession(null);
      localStorage.removeItem(KEY);
      setState(econ.freshState());
    },
  };

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export type { Chapter, Focus };
