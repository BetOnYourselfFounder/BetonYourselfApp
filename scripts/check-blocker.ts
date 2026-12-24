import { judge } from "../src/lib/blocker-policy";
import { allowSite, buildSampleState, economyProblems, reblockSite, setLock, simulateBrowse } from "../src/lib/economy";
import type { State } from "../src/lib/types";

function assert(cond: boolean, message: string) {
  if (!cond) throw new Error(message);
}

const sample = buildSampleState();
assert(economyProblems(sample).length === 0, economyProblems(sample).join("; "));
assert(sample.blocker.policy === "blanket", "policy is blanket");
const domains = sample.blocker.caught.map((row) => row.domain);
assert(domains.includes("draftkings.com"), "known sportsbook caught");
assert(domains.includes("caesars.com"), "category list catches a name with no keyword");
assert(domains.includes("betterhelp.com"), "bet keyword catches a false positive");
assert(domains.includes("beta.weather.example"), "bet keyword catches beta");
assert(domains.includes("citydesk.example"), "page keyword roulette caught");
assert(!domains.includes("betblocker.org"), "BetBlocker is never caught");
assert(!domains.includes("988lifeline.org"), "988 is never caught");
assert(!domains.includes("ncpgambling.org"), "NCPG is never caught");
assert(!domains.includes("gamblersanonymous.org"), "GA is never caught");
assert(!domains.includes("1800gambler.net"), "1-800-GAMBLER is never caught");
assert(!domains.includes("lines.example"), "short page words wait for strict mode");

const draft = sample.blocker.caught.find((row) => row.domain === "draftkings.com");
assert(draft?.source === "category-list" && draft.trigger === "Sportsbook", "draftkings trigger");
const help = sample.blocker.caught.find((row) => row.domain === "betterhelp.com");
assert(help?.source === "domain-keyword" && help.trigger === "bet", "betterhelp trigger");

const exempt = judge({
  domain: "www.betblocker.org",
  pageText: "bet casino poker slots",
  allowlist: [],
  strict: true,
});
assert(exempt.decision === "exempt", "subdomain of an exempt host stays open");

let locked = setLock(sample, { contactName: "Jordan Lee", contactChannel: "jordan@example.com", pin: "2468" });
const denied = allowSite(locked, "betterhelp.com", "0000");
assert(!denied.blocker.allowlist.includes("betterhelp.com"), "wrong PIN cannot allowlist");
const opened = allowSite(locked, "betterhelp.com", "2468");
assert(opened.blocker.allowlist.includes("betterhelp.com"), "right PIN allowlists");
assert(opened.blocker.caught.find((row) => row.domain === "betterhelp.com")?.allowed === true, "row marked allowed");
const again = judge({
  domain: "betterhelp.com",
  pageText: "",
  allowlist: opened.blocker.allowlist,
  strict: true,
});
assert(again.decision === "allow", "allowlist wins over the bet keyword");
const back = reblockSite(opened, "betterhelp.com");
assert(!back.blocker.allowlist.includes("betterhelp.com"), "tightening does not need a PIN");

const strictState: State = {
  ...sample,
  blocker: { ...sample.blocker, strength: "strict", caught: [], allowlist: [] },
};
const strict = simulateBrowse(strictState);
assert(strict.blocker.caught.some((row) => row.domain === "lines.example" && row.trigger === "odds"), "strict catches odds in page text");

console.log("blocker ok", sample.blocker.caught.length, "caught in the sample");
