# Design guide

Bet On Yourself should feel like a calm phone app, not a website and not a casino.

## Color

Clear Horizon, opened into a sunrise set. Text colors stay dark so contrast holds.

- Page wash: peach `#FFE0C8` into cream `#FFF4EA`, sky `#E5F6FB`, and mint `#E7F6EA`
- Ink `#1B2A32` on those washes
- Secondary text `#3E5560`
- Teal `#1C6B64` for primary buttons, with cream text
- Coral `#B03F2A` for Home
- Fresh green `#1B7A46` for Progress
- Sky `#1A6494` for Care
- Lavender `#6A45A8` for Community
- Amber `#8A4E12` for Me
- Card tints: peach `#FFE7D4`, mint `#D8F6E4`, sky `#D7F3FB`, lavender `#E7DFF8`, leaf `#D8F6E2`
- Urgent help stays `#8E3333`

Each tab uses its own accent for the icon and the active label. Cards are tinted, not white or gray. Illustrations use coral, amber, green, sky, and lavender together. Nothing flashes, and nothing is metallic gold, neon, or red-and-black.

## Type

Headings and big numbers use **Nunito** (600–800). Body text uses **DM Sans**. Both are loaded with `next/font` and fall back to Trebuchet MS / system sans. Body size stays at least 16px. Ink `#1B2A32` and secondary `#3E5560` sit on the light washes so contrast stays at WCAG AA. Accent colors are for icons, active tab labels, and fills, not for long paragraphs.

## Pictures

Illustrations are custom inline SVGs in one style, now in several hopeful colors at once: a coral sun, a lavender dot, a sky dot, green hills, and a teal ground. Each picture still matches its screen:

- Welcome: a new day, an open path at sunrise
- How-it-works carousel: the path, a sprout, people together
- Home and progress: the journey and a plant that grows with days in a row
- Care and the blanket filter: two people, a calm window
- Community: a small group under a tree
- Savings: a house and a garden coming back
- Milestones: still water and a settled check

No cards, chips, dice, slots, neon, or piles of money. Decorative pictures have alt text. They are inline, so they do not add image requests on a phone.

## Motion

Screens ease in. Buttons press in slightly. Progress rings and totals count up. A check-in, a logged win, or a finished clear week shows a short check and two soft sparks in teal and clay. `prefers-reduced-motion: reduce` turns animation off.

## Shell

A fixed header and a five-tab bar: Home, Progress, Care, Community, Me. Safe areas are padded. 988 and 1-800-GAMBLER stay reachable on every screen, including sheets. There is no website footer and no leaderboard.

## Hard limits

No slot machines, spins, jackpots, near-misses, or random reward visuals. Streaks do not erase history. Logging a hard urge is never punished.

The start page is the one exception the founder chose, after the relapse-trigger risk was named. That screen is a casino door: deep green felt, a gold marquee that reads Bet On Yourself, small chip and suit marks, and a Deal me out button. It does not spin, deal a prize, or take a wager. The next screen, and every screen after it, keeps the colorful design and the limits above. 988 and 1-800-GAMBLER stay on the door. `prefers-reduced-motion` still turns the marquee bulbs off.
