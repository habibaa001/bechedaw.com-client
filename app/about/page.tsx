import Link from "next/link";
import { ShieldCheck, Recycle, Users, Search } from "lucide-react";
export default function Page() {
  return (
    <div className="container page-section">
      <div className="about-hero">
        <div>
          <span className="eyebrow">ABOUT US</span>
          <h1>A better way to buy and sell pre-owned goods.</h1>
          <p>
            Bechedaw.com gives communities across Bangladesh a searchable,
            moderated place to find affordable goods and pass on items they no
            longer use.
          </p>
          <Link href="/listings" className="btn primary">
            Explore marketplace
          </Link>
        </div>
        <img src="/media/hero.jpg" alt="People shopping for pre-owned goods" />
      </div>
      <section className="content-section">
        <h2>What makes us different</h2>
        <div className="benefit-grid">
          {[
            {
              icon: ShieldCheck,
              title: "Trust",
              text: "Verified sellers and moderated product listings.",
            },
            {
              icon: Recycle,
              title: "Circular living",
              text: "Keep useful goods in circulation longer.",
            },
            {
              icon: Users,
              title: "Community",
              text: "Real reviews and accountability.",
            },
            {
              icon: Search,
              title: "Discovery",
              text: "Advanced filters and AI-powered product search.",
            },
          ].map((x) => (
            <article key={x.title}>
              <x.icon size={30} />
              <h3>{x.title}</h3>
              <p>{x.text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
