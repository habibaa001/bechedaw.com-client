"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ShieldCheck,
  Wallet,
  Recycle,
  UserRoundPlus,
  Search,
  PackageCheck,
  Star,
  Sparkles,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";
import { useData } from "@/lib/hooks";
import type { Category, ListingsPage, Review } from "@/lib/types";
import {
  Photo,
  ListingCard,
  Loading,
  ErrorState,
  Empty,
  SectionHeading,
} from "./ui";
const steps = [
  {
    icon: UserRoundPlus,
    title: "Create an account",
    text: "Join as a buyer or apply to become a verified seller.",
  },
  {
    icon: Search,
    title: "Find or list goods",
    text: "Discover something you love, or list a product for its next owner.",
  },
  {
    icon: Wallet,
    title: "Pay securely",
    text: "Complete the online transaction through verified checkout.",
  },
  {
    icon: PackageCheck,
    title: "Receive & review",
    text: "Confirm delivery and share your buying experience.",
  },
];
const benefits = [
  {
    icon: ShieldCheck,
    title: "Verified sellers",
    text: "Admin-approved sellers you can buy from with confidence.",
  },
  {
    icon: CheckCircle2,
    title: "Moderated listings",
    text: "Every listing is reviewed before it goes live.",
  },
  {
    icon: Wallet,
    title: "Secure payments",
    text: "Server-verified payments and clear order tracking.",
  },
  {
    icon: Star,
    title: "Community reviews",
    text: "Real feedback from completed, paid orders.",
  },
  {
    icon: Sparkles,
    title: "AI shopping assistant",
    text: "Find matching products using natural language.",
  },
];
export default function Home() {
  const categories = useData<Category[]>("/categories"),
    featured = useData<ListingsPage>("/listings?featured=true&limit=8"),
    testimonials = useData<Review[]>("/testimonials");
  return (
    <>
      <section className="hero container">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="hero-kicker">
            <span /> The community marketplace for Bangladesh
          </div>
          <h1>
            Good things deserve a <em>second life.</em>
          </h1>
          <p>
            Find affordable pre-owned treasures near you, and give the things
            you no longer need a new home. Buy smarter, sell with confidence.
          </p>
          <div className="hero-actions">
            <Link href="/become-seller" className="btn primary large">
              Start Selling <ArrowUpRight size={19} />
            </Link>
            <Link href="/listings" className="btn secondary large">
              Explore Listings <ArrowRight size={19} />
            </Link>
          </div>
          <div className="hero-trust">
            <span>
              <ShieldCheck size={18} /> Verified sellers
            </span>
            <span>
              <Recycle size={18} /> Reuse more, waste less
            </span>
          </div>
        </motion.div>
        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Photo
            src="/media/hero.jpg"
            alt="A community shopper browsing clothing"
          />
          <div className="hero-image-label">
            <span className="label-icon">
              <Recycle size={22} />
            </span>
            <div>
              <strong>Shop with purpose.</strong>
              <small>Pre-loved. Re-loved.</small>
            </div>
          </div>
        </motion.div>
      </section>
      <section className="container content-section">
        <SectionHeading
          title="Shop by category"
          description="Find what you're looking for, faster."
          href="/categories"
          linkText="All categories"
        />
        {categories.loading ? (
          <Loading />
        ) : categories.error ? (
          <ErrorState message={categories.error} retry={categories.reload} />
        ) : categories.data?.length ? (
          <div className="category-grid">
            {categories.data.map((c) => (
              <Link
                key={c._id}
                className="category-card"
                href={`/categories/${c._id}`}
              >
                <Photo src={c.image} alt={c.name} />
                <div>
                  <strong>{c.name}</strong>
                  <ArrowUpRight size={17} />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <Empty title="No categories yet" />
        )}
      </section>
      <section className="container content-section">
        <SectionHeading
          eyebrow="DISCOVER SOMETHING GOOD"
          title="Featured finds"
          description="Handpicked and approved listings from our community."
          href="/listings"
          linkText="Browse all listings"
        />
        {featured.loading ? (
          <Loading cards />
        ) : featured.error ? (
          <ErrorState message={featured.error} retry={featured.reload} />
        ) : featured.data?.items.length ? (
          <div className="listing-grid">
            {featured.data.items.map((item) => (
              <ListingCard key={item._id} item={item} />
            ))}
          </div>
        ) : (
          <Empty
            title="No featured listings yet"
            message="Check the marketplace for new arrivals."
            action={
              <Link className="btn primary" href="/listings">
                Browse listings
              </Link>
            }
          />
        )}
      </section>
      <section className="how-section">
        <div className="container content-section">
          <SectionHeading
            title="From unused to useful in four steps"
            description="A simple, secure way to buy and sell locally."
          />
          <div className="steps-grid">
            {steps.map((s, i) => (
              <motion.article
                key={s.title}
                className="step"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <span className="step-icon">
                  <s.icon size={27} />
                </span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
      <section className="container content-section">
        <SectionHeading
          title="Why choose Bechedaw.com?"
          description="A marketplace built around trust, convenience and community."
        />
        <div className="benefit-grid">
          {benefits.map((b) => (
            <article key={b.title}>
              <b.icon size={27} />
              <h3>{b.title}</h3>
              <p>{b.text}</p>
            </article>
          ))}
        </div>
      </section>
      {testimonials.data?.length ? (
        <section className="container content-section">
          <SectionHeading title="What our community says" />
          <div className="testimonial-grid">
            {testimonials.data.map((r) => (
              <article key={r._id}>
                <div className="stars">{"★".repeat(r.rating)}</div>
                <p>“{r.comment}”</p>
                <strong>{r.reviewer?.name ?? "Verified buyer"}</strong>
              </article>
            ))}
          </div>
        </section>
      ) : null}
      <section className="container cta-wrap">
        <div className="cta-block">
          <div>
            <span className="eyebrow">PASS IT ON</span>
            <h2>
              Clear some space.
              <br />
              Make someone&apos;s day.
            </h2>
            <p>Turn your unused goods into someone&apos;s next good find.</p>
            <Link href="/become-seller" className="btn light-btn">
              Become a seller <ArrowRight size={18} />
            </Link>
          </div>
          <Photo
            src="/media/chair.jpg"
            alt="A pre-owned wooden chair ready for its next home"
          />
        </div>
      </section>
    </>
  );
}
