/**
 * PROTOTYPE POLICY. Nothing here installs a filter or inspects a phone.
 *
 * Real enforcement is ours, with no Gamban/BetBlocker dependency:
 * - DNS (domain list + keywords in the hostname only; DNS cannot read a page)
 * - Native VPN / Screen Time later (same rules, plus page-content keywords)
 * See docs/BLOCKER_PLAN.md.
 *
 * There is no per-site block picker. A visit is blocked when a known
 * gambling category matches, or when a gambling keyword appears in the
 * domain or (on the native blocker) in the page text.
 */

export type FilterSource = "category-list" | "domain-keyword" | "page-content" | "allowlist" | "exempt" | "clear";

export type Judgment = {
  domain: string;
  decision: "block" | "allow" | "exempt";
  source: FilterSource;
  trigger: string;
};

export type DemoVisit = { domain: string; page: string; time: string };

const KEYWORDS: { label: string; pattern: string; short?: boolean }[] = [
  { label: "sportsbook", pattern: "sportsbook" },
  { label: "sweepstakes casino", pattern: "sweepstakes" },
  { label: "crypto casino", pattern: "crypto casino" },
  { label: "scratch-offs", pattern: "scratch-off" },
  { label: "scratch-offs", pattern: "scratchoff" },
  { label: "scratch-offs", pattern: "scratch off" },
  { label: "blackjack", pattern: "blackjack" },
  { label: "roulette", pattern: "roulette" },
  { label: "lottery", pattern: "lottery" },
  { label: "parlay", pattern: "parlay" },
  { label: "betting", pattern: "betting" },
  { label: "casino", pattern: "casino" },
  { label: "poker", pattern: "poker" },
  { label: "wager", pattern: "wager" },
  { label: "slots", pattern: "slots" },
  { label: "slots", pattern: "slot" },
  { label: "odds", pattern: "odds", short: true },
  { label: "bet", pattern: "bet", short: true },
];

/** Built-in category list. People do not add or remove these. */
export const KNOWN_GAMBLING_DOMAINS: { domain: string; category: string }[] = [
  { domain: "draftkings.com", category: "Sportsbook" },
  { domain: "fanduel.com", category: "Sportsbook" },
  { domain: "betmgm.com", category: "Sportsbook" },
  { domain: "caesars.com", category: "Online casino" },
  { domain: "pokerstars.com", category: "Poker" },
  { domain: "ignitioncasino.eu", category: "Online casino" },
  { domain: "stake.com", category: "Crypto casino" },
  { domain: "roobet.com", category: "Crypto casino" },
  { domain: "pulsz.com", category: "Sweepstakes casino" },
  { domain: "globalpoker.com", category: "Sweepstakes casino" },
  { domain: "lottery.com", category: "Lottery" },
  { domain: "hardrocksportsbook.com", category: "Sportsbook" },
];

export const EXEMPT_RESOURCES: { domain: string; name: string }[] = [
  { domain: "988lifeline.org", name: "988 Suicide & Crisis Lifeline" },
  { domain: "1800gambler.net", name: "1-800-GAMBLER" },
  { domain: "betblocker.org", name: "BetBlocker" },
  { domain: "ncpgambling.org", name: "National Council on Problem Gambling" },
  { domain: "gamblersanonymous.org", name: "Gamblers Anonymous" },
];

export const DEMO_VISITS: DemoVisit[] = [
  { domain: "draftkings.com", page: "Tonight's parlay board", time: "7:40 a.m." },
  { domain: "caesars.com", page: "Rewards login", time: "7:41 a.m." },
  { domain: "pokerstars.com", page: "Tournament lobby", time: "7:42 a.m." },
  { domain: "stake.com", page: "Crypto casino lobby", time: "7:44 a.m." },
  { domain: "pulsz.com", page: "Sweepstakes coins", time: "7:46 a.m." },
  { domain: "betterhelp.com", page: "Talk with a therapist", time: "8:05 a.m." },
  { domain: "beta.weather.example", page: "Weekend forecast", time: "8:10 a.m." },
  { domain: "citydesk.example", page: "What are tonight's roulette odds?", time: "8:16 a.m." },
  { domain: "lines.example", page: "The odds are long on this one.", time: "8:18 a.m." },
  { domain: "betblocker.org", page: "Block gambling on this device", time: "8:20 a.m." },
  { domain: "988lifeline.org", page: "If you need someone now", time: "8:21 a.m." },
  { domain: "1800gambler.net", page: "Call or chat 1-800-GAMBLER", time: "8:21 a.m." },
  { domain: "ncpgambling.org", page: "National Council on Problem Gambling", time: "8:22 a.m." },
  { domain: "gamblersanonymous.org", page: "Find a meeting", time: "8:22 a.m." },
];

export function normalizeHost(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/:\d+$/, "")
    .replace(/^www\./, "");
}

export function isExempt(domain: string): boolean {
  const host = normalizeHost(domain);
  return EXEMPT_RESOURCES.some((item) => host === item.domain || host.endsWith(`.${item.domain}`));
}

function knownCategory(host: string): string | null {
  const hit = KNOWN_GAMBLING_DOMAINS.find((item) => host === item.domain || host.endsWith(`.${item.domain}`));
  return hit?.category ?? null;
}

function keywordHit(text: string, includeShort: boolean): string | null {
  const hay = text.toLowerCase();
  for (const keyword of KEYWORDS) {
    if (keyword.short && !includeShort) continue;
    if (hay.includes(keyword.pattern)) return keyword.label;
  }
  return null;
}

export function judge(input: {
  domain: string;
  pageText?: string;
  allowlist: string[];
  /** Strict also blocks short words (bet, odds) inside page text. Domain keywords always apply. */
  strict: boolean;
}): Judgment {
  const domain = normalizeHost(input.domain);
  if (isExempt(domain)) {
    return { domain, decision: "exempt", source: "exempt", trigger: "Recovery resource" };
  }
  if (input.allowlist.map(normalizeHost).includes(domain)) {
    return { domain, decision: "allow", source: "allowlist", trigger: "Allowed by you" };
  }
  const category = knownCategory(domain);
  if (category) {
    return { domain, decision: "block", source: "category-list", trigger: category };
  }
  const inDomain = keywordHit(domain.replaceAll(".", " "), true);
  if (inDomain) {
    return { domain, decision: "block", source: "domain-keyword", trigger: inDomain };
  }
  const page = input.pageText ?? "";
  const inPage = keywordHit(page, input.strict);
  if (inPage) {
    return { domain, decision: "block", source: "page-content", trigger: inPage };
  }
  return { domain, decision: "allow", source: "clear", trigger: "" };
}

export function sourceLabel(source: FilterSource): string {
  if (source === "category-list") return "Known gambling list";
  if (source === "domain-keyword") return "Keyword in the domain";
  if (source === "page-content") return "Keyword in the page";
  if (source === "exempt") return "Always open";
  if (source === "allowlist") return "Allowed by you";
  return "Not gambling";
}
