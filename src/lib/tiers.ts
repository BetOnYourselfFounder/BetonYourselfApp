import { money } from "./format";

export type ChapterGroup = {
  id: string;
  name: string;
  blurb: string;
};

export type Chapter = {
  id: string;
  number: number;
  group: ChapterGroup;
  monthlyCents: number;
  weeklyCents: number;
  multiplier: number;
};

const GROUPS: { id: string; name: string; blurb: string; amounts: number[] }[] = [
  {
    id: "kindling",
    name: "Kindling",
    blurb: "A small hold. Enough to feel, not enough to scare you off.",
    amounts: [10, 15, 20, 30, 40],
  },
  {
    id: "steady",
    name: "Steady",
    blurb: "The amount many people choose once the starter week has worked.",
    amounts: [50, 60, 75, 100, 125],
  },
  {
    id: "momentum",
    name: "Momentum",
    blurb: "A serious piece of what gambling used to take in a month.",
    amounts: [150, 200, 250, 300, 350],
  },
  {
    id: "rebuild",
    name: "Rebuild",
    blurb: "For when the old spend was the size of a bill you still think about.",
    amounts: [400, 450, 500, 600, 750],
  },
  {
    id: "horizon",
    name: "Horizon",
    blurb: "You are setting aside money that used to disappear. It can come back.",
    amounts: [800, 1000, 1200, 1500, 2000],
  },
  {
    id: "beacon",
    name: "Beacon",
    blurb: "The widest chapters. Only money you can truly live without for the month.",
    amounts: [2500, 3000, 4000, 5000, 7500],
  },
];

function build(): Chapter[] {
  const chapters: Chapter[] = [];
  let number = 1;
  for (const group of GROUPS) {
    for (const dollars of group.amounts) {
      const monthlyCents = dollars * 100;
      chapters.push({
        id: `ch-${number}`,
        number,
        group: { id: group.id, name: group.name, blurb: group.blurb },
        monthlyCents,
        weeklyCents: monthlyCents / 4,
        multiplier: Math.round((1 + (number - 1) * 0.012) * 1000) / 1000,
      });
      number += 1;
    }
  }
  return chapters;
}

export const CHAPTERS: Chapter[] = build();

export const GROUPS_META = GROUPS.map((group) => ({
  id: group.id,
  name: group.name,
  blurb: group.blurb,
  chapters: CHAPTERS.filter((chapter) => chapter.group.id === group.id),
}));

export function chapterById(id: string | null): Chapter | null {
  if (!id) return null;
  return CHAPTERS.find((chapter) => chapter.id === id) ?? null;
}

export function weeklyCapCents(weeklyCents: number): number {
  return Math.round(weeklyCents * 0.12);
}

export function dailyCapCents(weeklyCents: number): number {
  return Math.round(weeklyCents * 0.05);
}

export function chapterReason(chapter: Chapter): string {
  const week = money(chapter.weeklyCents);
  const month = money(chapter.monthlyCents);
  if (chapter.number <= 5) {
    return `${week} comes back each clear week. ${month} for the month is a promise you can keep while you learn that the money really returns.`;
  }
  if (chapter.number <= 10) {
    return `Four clear weeks put the full ${month} back in your pocket, ${week} at a time. This is a common place to continue after the $25 starter.`;
  }
  if (chapter.number <= 15) {
    return `${week} a week is large enough to feel like a bill you paid yourself. A clear month returns ${month}.`;
  }
  if (chapter.number <= 20) {
    return `People who lost rent-sized sums often recognize ${month}. It is still your money, returned ${week} at a time, not a purchase.`;
  }
  if (chapter.number <= 25) {
    return `${month} is a lot to set aside, and that is the point if gambling moved this kind of money. Each clear week returns ${week}.`;
  }
  return `${month} over four weeks, ${week} if the week stays clear. Choose this only when rent, food, and bills are already covered.`;
}

export function chapterPerks(chapter: Chapter): string[] {
  const perks = [
    "Your deposit comes back in full for every clear week.",
    `Published bonuses, with ${money(weeklyCapCents(chapter.weeklyCents))} of room each week.`,
    "A counselor, day or night, included. Higher chapters do not lock anyone out.",
    "Community, profiles, and pause moments.",
    `Chapter rate ${chapter.multiplier.toFixed(2)}× on published bonuses, still inside the cap.`,
    "A chapter badge you keep even if a week slips.",
  ];
  if (chapter.number >= 6) {
    perks.push("Your profile can show the money you have kept, next to your chapter.");
  }
  if (chapter.number >= 11) {
    perks.push("A priority label on your posts, so support is easier to find. Not a rank.");
  }
  if (chapter.number >= 16) {
    perks.push("Eligible for a sponsor milestone note, only if you opt in to anonymized outcomes.");
  }
  if (chapter.number >= 21) {
    perks.push("A featured-story slot in the monthly briefing, only with that same opt-in.");
  }
  if (chapter.number >= 26) {
    perks.push("Beacon circle: a smaller community thread, still moderated the same way.");
  }
  return perks;
}
