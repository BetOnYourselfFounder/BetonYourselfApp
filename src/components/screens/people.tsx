"use client";

import { Link, useParams } from "@/components/nav";
import { useState } from "react";
import { displayName, MEMBERS, memberById } from "@/lib/members";
import { money } from "@/lib/format";
import { authorName, cleanDays, effortPoints, people, savedVersusGambling, youAre } from "@/lib/selectors";
import { useApp } from "@/components/store";
import { Avatar, Button, Field, PageTitle, inputClass } from "@/components/ui";
import { Scene } from "@/components/art";

export function CommunityScreen() {
  const { state, addPost, addReply, supportPost, reportPost } = useApp();
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [guidelines, setGuidelines] = useState(false);
  return (
    <div>
      <Scene name="together" className="mb-4" />
      <PageTitle title="Community" body="Honest is welcome. Advice that pushes someone back toward gambling is not. This is not a ranking." />
      <button type="button" className="text-sm font-semibold text-teal underline" onClick={() => setGuidelines((value) => !value)}>Community guidelines</button>
      {guidelines ? (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
          <li>No tips, links, or screenshots that help someone gamble.</li>
          <li>No shaming a slip. The days already kept stay kept.</li>
          <li>Report something that breaks this. In the demo, a report is only stored on this device.</li>
        </ul>
      ) : null}
      <form className="mt-4 grid gap-2" onSubmit={(event) => { event.preventDefault(); addPost(body); setBody(""); }}>
        <textarea className={`${inputClass} min-h-24 py-3`} value={body} onChange={(event) => setBody(event.target.value)} aria-label="Post" placeholder="Say something true." />
        <Button type="submit">Post</Button>
      </form>
      <ul className="mt-4 space-y-4">
        {state.posts.map((post) => {
          const author = authorName(state, post.authorId);
          return (
            <li key={post.id} className="rounded-2xl border border-line bg-card p-4">
              {post.reported ? <p className="text-sm text-muted">Reported in this demo. Thanks. Nothing was sent.</p> : null}
              <p className="text-sm font-semibold">{author.name}</p>
              <p className="mt-1">{post.body}</p>
              <div className="mt-2 flex gap-3 text-sm">
                <button type="button" className="font-semibold text-teal" onClick={() => supportPost(post.id)}>With you · {post.support}</button>
                <button type="button" className="font-semibold text-teal" onClick={() => setReplyTo(post.id)}>Reply</button>
                <button type="button" className="text-muted" onClick={() => reportPost(post.id)}>Report</button>
              </div>
              <ul className="mt-2 space-y-2 text-sm">
                {post.replies.map((item) => (
                  <li key={item.id}><span className="font-semibold">{authorName(state, item.authorId).name}. </span>{item.body}</li>
                ))}
              </ul>
              {replyTo === post.id ? (
                <form className="mt-2 grid gap-2" onSubmit={(event) => { event.preventDefault(); addReply(post.id, reply); setReply(""); setReplyTo(null); }}>
                  <input className={inputClass} value={reply} onChange={(event) => setReply(event.target.value)} aria-label="Reply" />
                  <Button type="submit">Send reply</Button>
                </form>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function MessagesScreen() {
  const { state } = useApp();
  return (
    <div>
      <PageTitle title="Messages" body="A quiet thread. In this demo, replies are sample text, not a live person." />
      <ul className="grid gap-2">
        {state.threads.map((thread) => {
          const member = memberById(thread.memberId);
          const name = member ? displayName(member) : "Member";
          return (
            <li key={thread.id}>
              <Link href={`/messages/${thread.id}`} className="block rounded-2xl border border-line bg-card px-4 py-3">
                <span className="font-semibold">{name}</span>
                <span className="mt-1 block text-sm text-muted">{thread.messages.at(-1)?.body}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ThreadScreen() {
  const params = useParams<{ id: string }>();
  const { state, sendMessage, reportThread } = useApp();
  const thread = state.threads.find((item) => item.id === params.id);
  const [body, setBody] = useState("");
  if (!thread) return <PageTitle title="That thread is gone." />;
  const member = memberById(thread.memberId);
  const name = member ? displayName(member) : "Member";
  return (
    <div>
      <PageTitle title={name} />
      <ul className="space-y-3">
        {thread.messages.map((message) => (
          <li key={message.id} className={`rounded-2xl px-3 py-2 text-sm ${message.from === "me" ? "bg-sage" : "bg-card border border-line"}`}>{message.body}</li>
        ))}
      </ul>
      <form className="mt-4 grid gap-2" onSubmit={(event) => { event.preventDefault(); sendMessage(thread.memberId, body); setBody(""); }}>
        <input className={inputClass} value={body} onChange={(event) => setBody(event.target.value)} aria-label="Message" />
        <Button type="submit">Send</Button>
      </form>
      <button type="button" className="mt-3 text-sm text-muted underline" onClick={() => reportThread(thread.id)}>Report</button>
      {thread.reported ? <p className="text-sm">Reported in this demo.</p> : null}
    </div>
  );
}

export function MembersScreen() {
  const { state } = useApp();
  const directory = people(state);
  return (
    <div>
      <PageTitle title="People" body="Profiles show that this can work. This is not a leaderboard, and nobody’s cash-out is announced." />
      <ul className="grid gap-2">
        {directory.you ? (
          <li><Link href="/profile" className="block rounded-2xl border border-line bg-card px-4 py-3"><PersonRow name={youAre(state)} detail={`${directory.you.membership} · ${directory.you.daysFree} days free`} /></Link></li>
        ) : null}
        {MEMBERS.map((member) => (
          <li key={member.id}>
            <Link href={`/members/${member.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-card px-4 py-3">
              <Avatar id={member.avatar} label={displayName(member)} />
              <span>
                <span className="block font-semibold">{displayName(member)}</span>
                <span className="block text-sm text-muted">{member.membership} · {member.daysFree} days free</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PersonRow({ name, detail }: { name: string; detail: string }) {
  return <span><span className="block font-semibold">{name}</span><span className="block text-sm text-muted">{detail}</span></span>;
}

export function MemberScreen() {
  const params = useParams<{ id: string }>();
  const member = memberById(params.id);
  const { sendMessage } = useApp();
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState("");
  if (!member) return <PageTitle title="No profile by that name." />;
  const name = displayName(member);
  return (
    <div>
      <div className="flex items-center gap-3">
        <Avatar id={member.avatar} label={name} />
        <PageTitle title={name} body={member.privacy === "anonymous" ? "Fully anonymous. Alias and avatar only." : member.membership} />
      </div>
      <p>{member.bio}</p>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <Stat label="Days free" value={String(member.daysFree)} />
        <Stat label="Kept vs gambling" value={money(member.savedCents)} />
        <Stat label="Earned here" value={money(member.earnedCents)} />
        <Stat label="Check-ins" value={String(member.checkIns)} />
      </dl>
      {open ? (
        <form className="mt-4 grid gap-2" onSubmit={(event) => { event.preventDefault(); sendMessage(member.id, body); setBody(""); }}>
          <input className={inputClass} value={body} onChange={(event) => setBody(event.target.value)} aria-label="Message" />
          <Button type="submit">Send</Button>
        </form>
      ) : <div className="mt-4"><Button onClick={() => setOpen(true)}>Message {name}</Button></div>}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-sage p-3"><dt className="text-muted">{label}</dt><dd className="font-semibold tabular-nums">{value}</dd></div>;
}

export function ProfileScreen() {
  const { state, updateUser } = useApp();
  const user = state.user;
  if (!user) return null;
  const name = youAre(state);
  return (
    <div>
      <div className="flex items-center gap-3">
        <Avatar id={user.avatar} label={name} />
        <div>
          <h1 className="font-serif text-3xl">{name}</h1>
          <p className="text-sm text-muted">{user.privacy === "anonymous" ? "Fully anonymous" : "Named"} · {state.commitment?.label ?? "Free"}</p>
        </div>
      </div>
      <p className="mt-3">{user.bio}</p>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <Stat label="Days free" value={String(cleanDays(state))} />
        <Stat label="Kept vs gambling" value={money(savedVersusGambling(state))} />
        <Stat label="Check-ins" value={String(state.checkIns.length)} />
        <Stat label="Effort points" value={String(effortPoints(state))} />
      </dl>
      <p className="mt-3 text-sm">Badges stay even if a week slips: {state.badges.join(", ") || "None yet."}</p>
      <Field label="Bio">
        <textarea className={`${inputClass} min-h-20 py-2`} defaultValue={user.bio} onBlur={(event) => updateUser({ bio: event.target.value })} />
      </Field>
      <ul className="mt-6 space-y-2 text-sm font-semibold text-teal">
        <li><Link href="/settings">Settings and privacy</Link></li>
        <li><Link href="/rewards">Receipt</Link></li>
        <li><Link href="/savings">Savings</Link></li>
        <li><Link href="/history">Gambling history</Link></li>
        <li><Link href="/blocker">Blanket filter</Link></li>
        <li><Link href="/members">Browse profiles</Link></li>
        <li><Link href="/messages">Messages</Link></li>
        <li><Link href="/about">About Rhiley</Link></li>
        <li><Link href="/impact">Outcomes</Link></li>
        <li><Link href="/economics">Economics</Link></li>
      </ul>
    </div>
  );
}

export function CounselorScreen() {
  const { state, openCounselor, sendCounselor, finishCounselor, lockSurprise } = useApp();
  const [topic, setTopic] = useState("person");
  const [text, setText] = useState("");
  const session = state.sessions[0];
  const topics = [
    ["urge", "An urge right now"],
    ["money", "Money shame"],
    ["slip", "A slip"],
    ["relationship", "Someone I hurt"],
    ["person", "I just need a person"],
  ] as const;
  return (
    <div>
      <PageTitle kicker="Free for every membership" title="Talk to a pro" body="In the real app this reaches a licensed clinician, any hour. This demo replies with a sample so you can see the path. It is not care." />
      <div className="grid gap-2">
        {topics.map(([id, label]) => (
          <Button key={id} variant={topic === id ? "primary" : "secondary"} onClick={() => setTopic(id)}>{label}</Button>
        ))}
      </div>
      <div className="mt-3 grid gap-2">
        <Button onClick={() => openCounselor({ topic, mode: "chat" })}>Start a demo chat</Button>
        <Button variant="secondary" onClick={() => openCounselor({ topic, mode: "call", whenLabel: "Next open hour" })}>Book a demo call</Button>
      </div>
      {session ? (
        <section className="mt-4 rounded-2xl border border-line bg-card p-4">
          <p className="text-sm text-muted">{session.mode === "call" ? `Call requested · ${session.whenLabel}` : "Chat"} · demo counselor</p>
          <ul className="mt-2 space-y-2 text-sm">
            {session.messages.map((message) => <li key={message.id}>{message.body}</li>)}
          </ul>
          <form className="mt-3 grid gap-2" onSubmit={(event) => { event.preventDefault(); sendCounselor(session.id, text); setText(""); }}>
            <input className={inputClass} value={text} onChange={(event) => setText(event.target.value)} aria-label="Message the demo counselor" />
            <Button type="submit">Send</Button>
          </form>
          <button type="button" className="mt-3 text-sm underline" onClick={() => finishCounselor(session.id)}>Mark the session done</button>
          <div className="mt-4 border-t border-line pt-3 text-sm">
            <p className="font-semibold">Counselor tools, demo</p>
            <p className="text-muted">A clinician can turn Surprise Bonus off and lock it. Published amounts stay the same.</p>
            <div className="mt-2 grid gap-2">
              <Button variant="secondary" onClick={() => lockSurprise("counselor", true)}>Lock Surprise Bonus off</Button>
              <Button variant="quiet" onClick={() => lockSurprise("counselor", false)}>Remove that lock</Button>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
