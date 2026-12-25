"use client";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { Loading } from "@/components/ui";
import { ShieldCheck, PackagePlus, Wallet } from "lucide-react";
export default function Page() {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  return (
    <div className="container page-section">
      <div className="about-hero">
        <div>
          <span className="eyebrow">SELL WITH CONFIDENCE</span>
          <h1>Let your unused goods find a new home.</h1>
          <p>
            Apply to become a verified seller, create listings and receive
            secure online orders. Every seller and listing is reviewed by our
            administration team.
          </p>
          <Link
            className="btn primary large"
            href={
              !user
                ? "/register"
                : user.role === "admin"
                  ? "/dashboard/admin"
                  : user.role === "seller"
                    ? "/dashboard/seller"
                    : "/dashboard/user/become-seller"
            }
          >
            {!user
              ? "Register to sell"
              : user.role === "admin"
                ? "Admin dashboard"
                : "Continue to seller application"}
          </Link>
        </div>
        <img
          src="/media/desk.jpg"
          alt="Pre-owned furniture ready to be listed"
        />
      </div>
      <div className="benefit-grid content-section">
        {[
          {
            icon: ShieldCheck,
            title: "Get verified",
            text: "Submit an application for admin approval.",
          },
          {
            icon: PackagePlus,
            title: "Create listings",
            text: "Add photos and details for moderation.",
          },
          {
            icon: Wallet,
            title: "Receive orders",
            text: "Track secure payments and shipments.",
          },
        ].map((s) => (
          <article key={s.title}>
            <s.icon size={26} />
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
