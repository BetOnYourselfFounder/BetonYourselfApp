export type Privacy = "anonymous" | "named";
export type Focus = "balance" | "urges" | "life" | "people";

export type User = {
  id: string;
  privacy: Privacy;
  alias: string;
  name: string;
  avatar: string;
  bio: string;
  outcomesOptIn: boolean;
  pastWeeklySpendCents: number;
};

export type Week = {
  index: number;
  chunkCents: number;
  cleanDays: number;
  status: "locked" | "active" | "earned" | "forfeited";
  bonusPaidCents: number;
};

export type Commitment = {
  id: string;
  kind: "starter" | "monthly";
  chapterId: string | null;
  focus: Focus;
  label: string;
  monthlyCents: number;
  weeklyChunkCents: number;
  weekCount: number;
  startedDay: number;
  weeks: Week[];
  status: "active" | "completed" | "quit";
  depositHeldCents: number;
  depositUnlockedCents: number;
  depositCashedCents: number;
  sponsored: boolean;
};

export type WinLine = { label: string; publishedCents: number; paidCents: number };

export type Win = {
  id: string;
  day: number;
  type: string;
  label: string;
  lines: WinLine[];
  surpriseCents: number;
  paidCents: number;
  status: "pending" | "unlocked" | "returned";
};

export type CheckIn = {
  id: string;
  day: number;
  mood: string;
  urge: number;
  triggers: string[];
  note: string;
  effortPoints: number;
};

export type PauseLog = {
  id: string;
  day: number;
  breathsDone: boolean;
  urgeAfter: number;
  helped: string[];
  note: string;
};

export type DayLog = { day: number; clean: boolean };

export type SiteLink = {
  id: string;
  name: string;
  lossCents: number;
  addedDay: number;
  bonusCents: number;
};

export type Reply = {
  id: string;
  authorId: string;
  body: string;
  day: number;
};

export type Post = {
  id: string;
  authorId: string;
  body: string;
  day: number;
  support: number;
  supported: boolean;
  replies: Reply[];
  reported: boolean;
};

export type ThreadMsg = {
  id: string;
  from: "me" | "them";
  body: string;
  day: number;
};

export type Thread = {
  id: string;
  memberId: string;
  reported: boolean;
  messages: ThreadMsg[];
};

export type CounselorMsg = { id: string; from: "me" | "pro"; body: string };

export type Session = {
  id: string;
  day: number;
  topic: string;
  mode: "chat" | "call";
  whenLabel: string;
  messages: CounselorMsg[];
  status: "open" | "done";
};

export type BlockerNotice = { id: string; day: number; text: string };

export type CaughtSite = {
  id: string;
  domain: string;
  day: number;
  timeLabel: string;
  trigger: string;
  source: "category-list" | "domain-keyword" | "page-content";
  allowed: boolean;
};

export type Blocker = {
  /** Always a blanket category-and-keyword filter. People do not pick sites. */
  policy: "blanket";
  enabled: boolean;
  strength: "standard" | "strict";
  paused: boolean;
  dnsPlatform: "none" | "ios" | "android";
  lock: { contactName: string; contactChannel: string; pin: string } | null;
  unlockRequest: { day: number; action: string; status: "sent" | "approved" | "declined" } | null;
  unlockGrant: boolean;
  notices: BlockerNotice[];
  caught: CaughtSite[];
  allowlist: string[];
};

export type Surprise = {
  enabled: boolean;
  lockedOff: boolean;
  lockedBy: "counselor" | "trusted-contact" | null;
};

export type Economy = {
  memberDepositsInCents: number;
  depositsHeldCents: number;
  principalUnlockedCents: number;
  principalCashedCents: number;
  forfeitsCents: number;
  marginCents: number;
  poolFromForfeitsCents: number;
  donorPoolGrossCents: number;
  donorPoolToPoolCents: number;
  operatingCents: number;
  donorStarterGrossCents: number;
  starterFundCents: number;
  startersWaiting: number;
  startersClaimed: number;
  bonusesPaidCents: number;
  bonusesReturnedCents: number;
  poolBalanceCents: number;
};

export type Donation = {
  id: string;
  day: number;
  name: string;
  kind: "pool" | "starter";
  cents: number;
};

export type DaySummary = {
  day: number;
  slip: boolean;
  lines: { label: string; cents: number }[];
  unlockedCents: number;
  note: string;
};

export type PayResult = {
  ok: boolean;
  reason: "paid" | "partial" | "already" | "free" | "closed" | "cap" | "pool" | "empty";
  publishedCents: number;
  surpriseCents: number;
  paidCents: number;
  note: string;
};

export type State = {
  version: 1;
  simDay: number;
  todaySlip: boolean;
  slipNotice: string | null;
  user: User | null;
  commitment: Commitment | null;
  history: Commitment[];
  introUsed: boolean;
  showUpgrade: boolean;
  checkIns: CheckIn[];
  pauses: PauseLog[];
  wins: Win[];
  sites: SiteLink[];
  posts: Post[];
  threads: Thread[];
  sessions: Session[];
  dayLogs: DayLog[];
  economy: Economy;
  donations: Donation[];
  blocker: Blocker;
  surprise: Surprise;
  bonusClosedDay: number | null;
  bonusCashedCents: number;
  lastSummary: DaySummary | null;
  badges: string[];
  toast: string | null;
};

export type Member = {
  id: string;
  privacy: Privacy;
  alias: string;
  name: string;
  avatar: string;
  bio: string;
  membership: string;
  daysFree: number;
  savedCents: number;
  earnedCents: number;
  checkIns: number;
  pauses: number;
  urgesNamed: number;
};
