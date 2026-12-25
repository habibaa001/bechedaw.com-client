import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container page-section">
      <div className="empty">
        <span className="error-code">404</span>
        <h1>We could not find that page.</h1>
        <p>The page may have moved or the link may be invalid.</p>
        <Link href="/" className="btn primary">
          Back to home
        </Link>
      </div>
    </div>
  );
}
