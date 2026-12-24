export type ImpactRow = { metric: string; value: string; notes: string };

export const IMPACT_ROWS: ImpactRow[] = [
  { metric: "Members", value: "1,840", notes: "Demo population, not this device." },
  { metric: "Free memberships", value: "1,220", notes: "Community and counselor, no deposit." },
  { metric: "Paid chapters active", value: "620", notes: "Starter weeks and monthly chapters." },
  { metric: "Clean-week rate", value: "64%", notes: "Share of finished weeks with no gambling logged." },
  { metric: "Still active at 30 days", value: "49%", notes: "Paid members who opened the app in week four." },
  { metric: "Still active at 60 days", value: "41%", notes: "Same cohort, week eight." },
  { metric: "Median past weekly gambling", value: "$220", notes: "Self-reported at onboarding, opt-in set." },
  { metric: "Average kept in first 30 clear days", value: "$610", notes: "Money not spent, compared with their old week." },
  { metric: "Urges logged", value: "14,200", notes: "Any strength from 1 to 10." },
  { metric: "Urge days with no slip", value: "73%", notes: "A logged urge followed by a clear day." },
  { metric: "Mean urge, week 1", value: "7.2", notes: "Among members with four weeks of check-ins." },
  { metric: "Mean urge, week 4", value: "4.4", notes: "Same members. Not everyone improves." },
  { metric: "Pause moments", value: "6,480", notes: "Guided pauses that were logged." },
  { metric: "Counselor sessions", value: "2,110", notes: "Free on every membership." },
  { metric: "Community posts", value: "8,940", notes: "Includes replies in the engagement note below." },
  { metric: "Replies", value: "11,360", notes: "Supportive replies after guideline review." },
  { metric: "Reports reviewed", value: "86", notes: "Demo moderation volume." },
  { metric: "Opted in to anonymized outcomes", value: "71%", notes: "Opting out does not change pay." },
  { metric: "Starter weeks completed clear", value: "58%", notes: "Of people who began the $25 week." },
  { metric: "Starter graduates who chose a chapter", value: "46%", notes: "Of those who completed the starter clear." },
  { metric: "Sponsored starters used", value: "36", notes: "Donor-funded $25 weeks." },
];

export const COHORT = [
  { label: "Week 1", pct: 100 },
  { label: "Week 2", pct: 78 },
  { label: "Week 4", pct: 61 },
  { label: "Week 8", pct: 49 },
  { label: "Week 12", pct: 41 },
];

export function impactCsv(): string {
  const lines = [["metric", "value", "notes"], ...IMPACT_ROWS.map((row) => [row.metric, row.value, row.notes])];
  return lines
    .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","))
    .join("\n");
}
