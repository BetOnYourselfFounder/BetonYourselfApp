import { Suspense } from "react";
import { ThreadScreen } from "@/components/screens/people";

export function generateStaticParams() {
  return [{ id: "thread-june" }];
}

export default function Page() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Opening.</p>}>
      <ThreadScreen />
    </Suspense>
  );
}
