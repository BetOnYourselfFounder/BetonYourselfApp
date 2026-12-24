import type { State } from "./types";

const ACCOUNTS = "bet-on-yourself-accounts-v1";
const SESSION = "bet-on-yourself-session-v1";

export type Account = {
  id: string;
  handle: string;
  passwordHash: string;
  state: State;
};

export function readAccounts(): Account[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Account[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeAccounts(accounts: Account[]) {
  localStorage.setItem(ACCOUNTS, JSON.stringify(accounts));
}

export function readSession(): string | null {
  return localStorage.getItem(SESSION);
}

export function writeSession(id: string | null) {
  if (id) localStorage.setItem(SESSION, id);
  else localStorage.removeItem(SESSION);
}

export async function hashPassword(password: string): Promise<string> {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function normalizeHandle(handle: string): string {
  return handle.trim().toLowerCase();
}
