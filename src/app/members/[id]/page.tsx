import { Suspense } from "react";
import { MemberScreen } from "@/components/screens/people";
import { MEMBERS } from "@/lib/members";

export function generateStaticParams() {
  return MEMBERS.map((member) => ({ id: member.id }));
}

export default function Page() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Opening.</p>}>
      <MemberScreen />
    </Suspense>
  );
}
