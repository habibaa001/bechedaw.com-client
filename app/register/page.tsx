import { Suspense } from "react";
import { AuthPage } from "@/components/auth-pages";
export default function Page() {
  return (
    <Suspense fallback={<div className="loading">Loading…</div>}>
      <AuthPage register />
    </Suspense>
  );
}
