import Link from "next/link";
import { ShieldAlert } from "lucide-react";
export default function Page() {
  return (
    <div className="container page-section">
      <div className="empty">
        <ShieldAlert size={60} />
        <h1>Access restricted</h1>
        <p>
          You do not have permission to view this page. Sign in with the correct
          role.
        </p>
        <Link href="/" className="btn primary">
          Back to home
        </Link>
        <Link href="/login" className="btn secondary">
          Sign in
        </Link>
      </div>
    </div>
  );
}
