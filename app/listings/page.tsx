import { Suspense } from "react";
import { Browse } from "@/components/market";
export default function Page() {
  return (
    <Suspense fallback={<div className="loading">Loading listings…</div>}>
      <Browse />
    </Suspense>
  );
}
