"use client";
import { ErrorState } from "@/components/ui";
export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="container page-section">
      <ErrorState
        message={error.message || "Something went wrong"}
        retry={reset}
      />
    </div>
  );
}
