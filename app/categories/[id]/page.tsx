import { Suspense } from "react";
import { Browse } from "@/components/market";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={<div className="loading">Loading category…</div>}>
      <Browse categoryId={id} />
    </Suspense>
  );
}
