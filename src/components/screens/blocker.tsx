"use client";

import { useState } from "react";
import { EXEMPT_RESOURCES, sourceLabel } from "@/lib/blocker-policy";
import { DNS_HOSTNAME, downloadSampleProfile } from "@/lib/blocker-profile";
import { shortDate } from "@/lib/format";
import { useApp } from "@/components/store";
import { Button, Field, PageTitle, Sheet, inputClass } from "@/components/ui";
import { Scene } from "@/components/art";

export function BlockerScreen() {
  const { state, changeBlocker, setLock, requestUnlock, resolveUnlock, simulateBrowse, allowSite, reblockSite } = useApp();
  const blocker = state.blocker;
  const [pinFor, setPinFor] = useState<null | { kind: "setting" | "allow"; action?: string; domain?: string }>(null);
  const [pin, setPin] = useState("");
  const [contact, setContact] = useState({ name: "", channel: "", pin: "" });
  const [warnDownload, setWarnDownload] = useState(false);
  const locked = Boolean(blocker.lock);

  function askPin(action: string) {
    if (!locked) {
      changeBlocker(action as Parameters<typeof changeBlocker>[0], null);
      return;
    }
    setPin("");
    setPinFor({ kind: "setting", action });
  }

  function submitPin() {
    if (!pinFor) return;
    if (pinFor.kind === "allow" && pinFor.domain) allowSite(pinFor.domain, pin);
    if (pinFor.kind === "setting" && pinFor.action) changeBlocker(pinFor.action as Parameters<typeof changeBlocker>[0], pin);
    setPinFor(null);
    setPin("");
  }

  const status = !blocker.enabled ? "Off" : blocker.paused ? "Paused" : blocker.strength === "strict" ? "On, strict" : "On";

  return (
    <div>
      <Scene name="care" className="mb-4" />
      <PageTitle
        kicker="Blanket filter"
        title="Any gambling site, not a list you keep."
        body="You do not pick betting sites. The filter blocks a site when it is on the known gambling list, or when the name or the page contains gambling words."
      />

      <section className="rounded-2xl border border-line bg-card p-4">
        <p className="text-sm text-muted">Status</p>
        <p className="font-serif text-3xl">{status}</p>
        <p className="mt-1 text-sm text-muted">
          {blocker.dnsPlatform === "ios"
            ? "Sample DNS profile marked for iPhone."
            : blocker.dnsPlatform === "android"
              ? "Private DNS hostname marked for Android."
              : "No device profile marked yet."}{" "}
          This demo does not change your phone.
        </p>
        <div className="mt-4 grid gap-2">
          {blocker.enabled ? (
            <Button variant="secondary" onClick={() => askPin("off")} testId="blocker-off">Turn the filter off</Button>
          ) : (
            <Button onClick={() => changeBlocker("on", null)}>Turn the filter on</Button>
          )}
          {blocker.enabled && !blocker.paused ? (
            <Button variant="secondary" onClick={() => askPin("pause")}>Pause it</Button>
          ) : null}
          {blocker.paused ? <Button onClick={() => changeBlocker("resume", null)}>Resume</Button> : null}
          {blocker.strength === "strict" ? (
            <Button variant="secondary" onClick={() => askPin("standard")}>Leave strict mode</Button>
          ) : (
            <Button variant="secondary" onClick={() => changeBlocker("strict", null)}>Use strict page matching</Button>
          )}
        </div>
        {locked ? (
          <p className="mt-3 text-sm text-muted">
            Turning it off, pausing it, or leaving strict mode needs {blocker.lock?.contactName}’s PIN. Making it stronger does not.
          </p>
        ) : null}
      </section>

      <section className="mt-4 rounded-2xl bg-sage p-4">
        <h2 className="font-serif text-xl">How a site gets caught</h2>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm">
          <li>Known categories: sportsbook, casino, poker, lottery, sweepstakes casino, crypto casino.</li>
          <li>Gambling words in the domain, including bet, casino, poker, sportsbook, slots, wager, odds.</li>
          <li>The same words in the page. DNS cannot read a page. The native blocker will.</li>
        </ol>
      </section>
      <p className="mt-3 rounded-2xl border border-line bg-card p-4 text-sm text-muted">
        Standard mode blocks every domain hit, and page text with words like casino or roulette. Strict mode also blocks a page that only says “bet” or “odds”.
      </p>

      <section className="mt-6">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-serif text-2xl">Caught sites</h2>
          <button className="text-sm font-semibold text-teal underline" onClick={simulateBrowse} data-testid="run-check">
            Run a sample check
          </button>
        </div>
        <p className="mt-1 text-sm text-muted">
          Domain, when, and the category or keyword that triggered it. Allow a false positive if you need that site. The rest stay blocked.
        </p>
        {blocker.caught.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-line p-4 text-sm text-muted">
            Nothing caught yet. Run a sample check to see the blanket filter work.
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {blocker.caught.map((row) => (
              <li key={row.id} className="rounded-2xl border border-line bg-card p-4" data-testid={`caught-${row.domain}`}>
                <p className="font-semibold">{row.domain}</p>
                <p className="text-sm text-muted">{shortDate(row.day)} · {row.timeLabel}</p>
                <p className="mt-1 text-sm">{sourceLabel(row.source)} · {row.trigger}</p>
                {row.trigger === "bet" && row.source === "domain-keyword" ? (
                  <p className="mt-1 text-sm text-warn">This may be a false positive. “Bet” is a broad word on purpose.</p>
                ) : null}
                {row.allowed ? (
                  <div className="mt-3">
                    <p className="text-sm text-ok">Allowed by you. Other gambling sites stay blocked.</p>
                    <button className="mt-2 text-sm font-semibold text-teal underline" onClick={() => reblockSite(row.domain)}>
                      Block it again
                    </button>
                  </div>
                ) : (
                  <div className="mt-3">
                    <Button
                      variant="secondary"
                      testId={`allow-${row.domain}`}
                      onClick={() => {
                        if (!locked) allowSite(row.domain, null);
                        else {
                          setPin("");
                          setPinFor({ kind: "allow", domain: row.domain });
                        }
                      }}
                    >
                      Allow this site
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6 rounded-2xl border border-line bg-card p-4">
        <h2 className="font-serif text-xl">Always open</h2>
        <p className="mt-1 text-sm text-muted">
          These stay reachable even when the name contains a gambling word. BetBlocker has “bet” in it and is still exempt. You cannot turn that off.
        </p>
        <ul className="mt-3 space-y-2 text-sm">
          {EXEMPT_RESOURCES.map((item) => (
            <li key={item.domain} className="flex justify-between gap-3 border-t border-line py-2">
              <span>{item.name}</span>
              <span className="text-muted">{item.domain}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="font-serif text-2xl">Trusted contact lock</h2>
        <p className="mt-1 text-sm text-muted">
          Optional. The filter works without it. If you add someone, their PIN is required to weaken the filter or to allow a caught site.
        </p>
        {blocker.lock ? (
          <div className="mt-3 rounded-2xl bg-sage p-4 text-sm">
            <p>{blocker.lock.contactName} holds the PIN.</p>
            <p className="text-muted">{blocker.lock.contactChannel}</p>
            <p className="mt-2 text-muted">Demo only: the PIN is stored on this device so you can try the flow. A real app stores a hash you never see.</p>
            <div className="mt-3 grid gap-2">
              <Button variant="secondary" onClick={() => requestUnlock("allow a site or pause the filter")}>Request an unlock</Button>
              <Button variant="clay" onClick={() => askPin("remove-lock")}>Remove the lock</Button>
              {blocker.unlockRequest ? (
                <p>Request {blocker.unlockRequest.status}. In this demo you can answer as {blocker.lock.contactName}.</p>
              ) : null}
              {blocker.unlockRequest?.status === "sent" ? (
                <div className="grid grid-cols-2 gap-2">
                  <Button onClick={() => resolveUnlock(true)}>Approve once</Button>
                  <Button variant="secondary" onClick={() => resolveUnlock(false)}>Decline</Button>
                </div>
              ) : null}
            </div>
            {blocker.notices[0] ? <p className="mt-3">{blocker.notices[0].text}</p> : null}
          </div>
        ) : (
          <form
            className="mt-3 grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              setLock({ contactName: contact.name, contactChannel: contact.channel, pin: contact.pin });
            }}
          >
            <Field label="Their name">
              <input className={inputClass} value={contact.name} onChange={(event) => setContact({ ...contact, name: event.target.value })} />
            </Field>
            <Field label="Email or phone">
              <input className={inputClass} value={contact.channel} onChange={(event) => setContact({ ...contact, channel: event.target.value })} />
            </Field>
            <Field label="PIN they choose" hint="Four digits. This step stands in for their phone.">
              <input className={inputClass} inputMode="numeric" maxLength={4} value={contact.pin} onChange={(event) => setContact({ ...contact, pin: event.target.value })} />
            </Field>
            <Button type="submit">Add the optional lock</Button>
          </form>
        )}
      </section>

      <section className="mt-6">
        <h2 className="font-serif text-2xl">DNS filter</h2>
        <p className="mt-1 text-sm text-muted">
          The profile points your device at our resolver. It blocks known gambling domains and domain keywords. It does not read pages.
        </p>
        <div className="mt-3 grid gap-2">
          <Button variant="secondary" onClick={() => setWarnDownload(true)}>Download the iPhone sample profile</Button>
          <p className="rounded-xl bg-sage p-3 text-sm">
            Android Private DNS hostname: <span className="font-semibold">{DNS_HOSTNAME}</span>
          </p>
          <Button variant="secondary" onClick={() => changeBlocker("dns-android", null)}>Mark Android Private DNS as set</Button>
          {blocker.dnsPlatform !== "none" ? (
            <Button variant="clay" onClick={() => askPin("remove-dns")}>Remove the sample profile</Button>
          ) : null}
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-dashed border-line p-4">
        <p className="text-sm font-semibold text-teal">Coming soon</p>
        <h2 className="font-serif text-xl">Native blocker</h2>
        <p className="mt-1 text-sm text-muted">
          Android will use our own VPN. iPhone will use Screen Time. Both use this same blanket policy, and the native app also matches keywords in page text. There is still no list of sites to pick. Allowing a false positive will use the same PIN.
        </p>
      </section>

      <Sheet open={pinFor !== null} title="Trusted contact PIN" onClose={() => setPinFor(null)}>
        <p className="text-sm text-muted">
          {pinFor?.kind === "allow"
            ? "Allowing a site weakens the filter, so the PIN is required."
            : "This change weakens the filter."}
        </p>
        <input
          className={`${inputClass} mt-3`}
          inputMode="numeric"
          maxLength={4}
          aria-label="PIN"
          value={pin}
          onChange={(event) => setPin(event.target.value)}
          data-testid="pin-input"
        />
        <div className="mt-3">
          <Button onClick={submitPin} testId="pin-submit">Continue</Button>
        </div>
      </Sheet>

      <Sheet open={warnDownload} title="Do not install this sample" onClose={() => setWarnDownload(false)}>
        <p className="text-sm">
          The file is a real-looking profile so you can see the flow. It points at a resolver that is not running. Installing it could interrupt your internet. The download is for the demo only.
        </p>
        <div className="mt-3 grid gap-2">
          <Button
            onClick={() => {
              downloadSampleProfile();
              changeBlocker("dns-ios", null);
              setWarnDownload(false);
            }}
          >
            Download the sample anyway
          </Button>
          <Button variant="secondary" onClick={() => setWarnDownload(false)}>Keep it closed</Button>
        </div>
      </Sheet>
    </div>
  );
}
