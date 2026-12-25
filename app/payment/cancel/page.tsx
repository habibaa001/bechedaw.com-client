import { Suspense } from "react";
import { PaymentResult } from "@/components/payment-pages";
export default function Page() {
  return (
    <Suspense fallback={<div className="loading">Loading…</div>}>
      <PaymentResult success={false} />
    </Suspense>
  );
}
