"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import { useAuth } from "./auth-provider";
import { api, errorMessage, json } from "@/lib/api";
import { Loading, ErrorState } from "./ui";
export function PaymentResult({ success }: { success: boolean }) {
  const params = useSearchParams();
  const { user, loading } = useAuth();
  const [state, setState] = useState<{
      orderId?: string;
      error?: string;
    } | null>(null),
    [retry, setRetry] = useState(0);
  const sessionId = params.get("session_id");
  useEffect(() => {
    if (!success || !sessionId || !user) return;
    let live = true;
    api<{ orderId: string }>(
      "/payments/verify",
      json("POST", { sessionId }),
      true,
    )
      .then((v) => {
        if (live) setState(v);
      })
      .catch((e) => {
        if (live) setState({ error: errorMessage(e) });
      });
    return () => {
      live = false;
    };
  }, [success, sessionId, user, retry]);
  if (loading) return <Loading />;
  const dashboard =
    user?.role === "seller"
      ? "/dashboard/seller/purchases"
      : "/dashboard/user/orders";
  if (!user)
    return (
      <div className="container page-section">
        <ErrorState message="Sign in to view your payment result." />
        <Link href="/login" className="btn primary">
          Login
        </Link>
      </div>
    );
  if (success && sessionId && !state) return <Loading />;
  if (success && (!sessionId || state?.error))
    return (
      <div className="container page-section">
        <ErrorState
          message={state?.error ?? "Missing payment reference."}
          retry={() => {
            setState(null);
            setRetry((v) => v + 1);
          }}
        />
        <Link href={dashboard}>View purchases</Link>
      </div>
    );
  return (
    <div className="container page-section">
      <div className="empty payment-state">
        {success ? <CheckCircle2 size={58} /> : <XCircle size={58} />}
        <h1>{success ? "Payment verified" : "Checkout not completed"}</h1>
        <p>
          {success
            ? "Your payment has been confirmed. The seller can now prepare shipment."
            : "Your order may still be reserved. Resume payment or cancel it from your orders."}
        </p>
        <Link
          className="btn primary"
          href={state?.orderId ? `${dashboard}/${state.orderId}` : dashboard}
        >
          View order
        </Link>
        <Link href="/listings" className="btn secondary">
          Continue browsing
        </Link>
      </div>
    </div>
  );
}
