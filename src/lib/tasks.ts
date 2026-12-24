import type { Focus } from "./types";

export type Category = Exclude<Focus, "balance">;

export type TaskDef = {
  id: string;
  label: string;
  hint: string;
  baseCents: number;
  category: Category;
  route?: string;
};

export const LIFE_TASKS: TaskDef[] = [
  {
    id: "move",
    label: "Gym or a walk",
    hint: "Move your body, even for ten minutes.",
    baseCents: 50,
    category: "life",
  },
  {
    id: "social",
    label: "Sober social time",
    hint: "Be with people, without gambling.",
    baseCents: 60,
    category: "people",
  },
  {
    id: "bill",
    label: "Paid a bill",
    hint: "Money toward your actual life.",
    baseCents: 100,
    category: "life",
  },
  {
    id: "journal",
    label: "Journaling",
    hint: "A few honest lines, apart from check-in.",
    baseCents: 35,
    category: "urges",
  },
  {
    id: "meal",
    label: "Ate a real meal",
    hint: "Care you can feel.",
    baseCents: 30,
    category: "life",
  },
  {
    id: "sleep",
    label: "Protected your sleep",
    hint: "In bed on purpose.",
    baseCents: 30,
    category: "life",
  },
  {
    id: "help",
    label: "Asked for help",
    hint: "Texted or called someone safe.",
    baseCents: 40,
    category: "people",
  },
];

export const ROUTED_TASKS: TaskDef[] = [
  {
    id: "check-in",
    label: "Daily check-in",
    hint: "Mood, urge, and whatever else is true.",
    baseCents: 40,
    category: "urges",
    route: "/check-in",
  },
  {
    id: "pause",
    label: "Pause moment",
    hint: "A short breathing break when an urge hits.",
    baseCents: 55,
    category: "urges",
    route: "/pause",
  },
  {
    id: "post",
    label: "Community post",
    hint: "Say something honest or kind.",
    baseCents: 45,
    category: "people",
    route: "/community",
  },
  {
    id: "reply",
    label: "Reply to someone",
    hint: "The first reply each day is paid.",
    baseCents: 25,
    category: "people",
    route: "/community",
  },
  {
    id: "support-tap",
    label: "With you",
    hint: "A quiet show of support. Once a day.",
    baseCents: 10,
    category: "people",
    route: "/community",
  },
  {
    id: "counselor",
    label: "Counselor session",
    hint: "Free to use. The bonus is separate.",
    baseCents: 80,
    category: "people",
    route: "/counselor",
  },
];

export const CHECKIN_PARTS = {
  show: { label: "Daily check-in", baseCents: 40, category: "urges" as Category },
  urge: { label: "Urge named", baseCents: 20, category: "urges" as Category },
  hard: { label: "Hard urge named", baseCents: 15, category: "urges" as Category },
  trigger: { label: "Trigger named", baseCents: 10, category: "urges" as Category },
  note: { label: "Journal note", baseCents: 35, category: "urges" as Category },
};

export const PAUSE_PARTS = {
  guide: { label: "Pause moment", baseCents: 55, category: "urges" as Category },
  note: { label: "Pause reflection", baseCents: 25, category: "urges" as Category },
};

export const SITE_SCHEDULE = [75, 100, 125, 150];

export const MOODS = ["Hopeful", "Steady", "Okay", "Restless", "Anxious", "Low", "Angry", "Lonely", "Proud"];

export const TRIGGERS = [
  "Stress",
  "Boredom",
  "Payday",
  "Sports",
  "Ads",
  "Late night",
  "Loneliness",
  "Alcohol",
  "Conflict",
  "A win I remember",
  "Celebration",
  "None today",
];

export const HELPED = [
  "Breathing",
  "Naming it",
  "Waiting it out",
  "Texting someone",
  "Leaving the room",
  "A walk",
  "It eased",
  "Still hard",
];

export const FOCUS_OPTIONS: { id: Focus; label: string; detail: string }[] = [
  {
    id: "balance",
    label: "Keep it even",
    detail: "Every published amount stays as listed. Nothing is weighted.",
  },
  {
    id: "urges",
    label: "Urge-first",
    detail: "Check-ins and pause moments pay 1.15×. Still inside the cap.",
  },
  {
    id: "life",
    label: "Life rebuilt",
    detail: "Bills, meals, sleep, and walks pay 1.15×. Still inside the cap.",
  },
  {
    id: "people",
    label: "People-first",
    detail: "Community and counselor bonuses pay 1.15×. Still inside the cap.",
  },
];
