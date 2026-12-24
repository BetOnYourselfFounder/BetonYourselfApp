# Gambling blocker

Bet On Yourself does not ask someone to pick betting sites. The filter is a blanket. If a site is a known gambling service, or its domain or page contains gambling words, it is blocked. The same rules apply to the DNS filter and to the native blocker. Neither one depends on Gamban, BetBlocker, or any other third-party blocker. BetBlocker remains a support link, and it is exempt from the filter.

This repository only demonstrates the rules. It does not install a profile, run a resolver, or see the phone.

## What gets blocked

In order:

1. Recovery resources are always open, even when the name contains a keyword. `betblocker.org` contains "bet" and is still allowed. The exempt hosts are `988lifeline.org`, `1800gambler.net`, `betblocker.org`, `ncpgambling.org`, and `gamblersanonymous.org`, including subdomains.
2. A personal allowlist entry is open. Adding one is a weakening of the filter.
3. A known gambling domain matches a category: sportsbook, online casino, poker, lottery, sweepstakes casino, or crypto casino. The list ships with the app. People do not curate it.
4. A gambling keyword in the domain name matches. The words are betting, bet, casino, poker, sportsbook, wager, slots, odds, parlay, lottery, scratch-offs, roulette, blackjack, sweepstakes, and crypto casino.
5. On the native blocker only, the same keywords in page text match. DNS cannot see page text.

Standard mode still blocks every domain hit, and blocks page text for the longer keywords. Strict mode also blocks page text that only says "bet" or "odds". That extra pass is noisier, which is why the caught list and the allowlist exist.

## Caught sites

Every block is logged with the domain, when it happened, and the trigger (category or keyword, and whether it was the domain list, the domain name, or the page). The person can allowlist a false positive such as `betterhelp.com` or `beta.weather.example`.

If the optional trusted-contact lock is on, allowlisting asks for that contact's PIN or an approved unlock request. Putting a site back on the block list does not need a PIN, because that makes the filter stronger. The lock is optional. The blanket filter works without it.

## DNS filter

A device profile (iOS `.mobileconfig`) or Android Private DNS hostname points at `dns.betonyourself.app`. The resolver answers from our category list and from keyword matches on the hostname. It sinks those queries and resolves everything else, including the exempt recovery hosts.

DNS cannot read a page, so content keywords are not enforced on this layer. The caught-sites log marks those blocks as domain-list or domain-keyword.

On an unsupervised iPhone, Settings can still delete a profile. The real app notices the profile is gone and tells the trusted contact when the lock is on. A PIN in our app cannot stop the iOS Settings app. Supervised devices and the later Screen Time shield are what make removal actually gated. The sample profile in this demo must not be installed. The hostname is not a live resolver, and installing it could break network access.

## Native blocker (later)

Android: a local VPN using the same category list, the same domain keywords, and page-content matching inside the tunnel. No third-party blocker SDK.

iOS: Screen Time / FamilyControls shields for gambling apps and sites, plus the DNS profile. Page text is classified in the shield.

Both platforms write the same caught-sites log. Allowlisting calls the same PIN check before the shield is opened for that host. Turning the blocker off, pausing it, or leaving strict mode already uses that PIN when a trusted contact is set.

## Trusted contact

The contact's PIN is hashed (scrypt or argon2) on the server in the real product. This demo stores a 4-digit PIN in `localStorage` so the flow can be tried. That storage is not acceptable in production.

An unlock request notifies the contact. Approval permits one weakening, including one allowlist addition. The lock stays on afterward.

## Prototype limits

- The downloaded `.mobileconfig` is a sample. Do not install it.
- No DNS server is deployed here.
- The demo "check" classifies a fixed set of visits locally. It does not watch the network.
- Caught sites, the allowlist, and the PIN live in `localStorage`.
