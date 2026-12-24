# Bet On Yourself

A mobile-first prototype for a gambling-recovery companion. You set your own money aside and earn it back by staying clear. The name is a promise about you. The deposit is not a wager.

This demo does not take payment, monitor your phone, or block real sites. State lives in `localStorage`.

## Run

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:4317](http://127.0.0.1:4317). Choose “Look around a sample week” to see a lived-in membership, including the blanket site filter.

```bash
npm run check
```

Checks the money ledger and the blocker rules.

## Blocker

The filter is blanket. It does not ask anyone to pick betting sites. Known gambling categories, keywords in the domain, and (on the native blocker) keywords in the page are what catch a site. Recovery resources stay open. Allowing a false positive needs the trusted-contact PIN when that optional lock is on.

See [docs/BLOCKER_PLAN.md](docs/BLOCKER_PLAN.md). Do not install the sample DNS profile.
