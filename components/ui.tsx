"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  AlertCircle,
  ArrowRight,
  Heart,
  MapPin,
  Package,
  RefreshCw,
  ShoppingBag,
  Tag,
} from "lucide-react";
import { toast } from "sonner";
import { api, errorMessage, json, money } from "@/lib/api";
import type { Listing, User } from "@/lib/types";
import { useAuth } from "./auth-provider";
export function Logo() {
  return (
    <Link className="logo" href="/">
      <span className="logo-icon">
        <ShoppingBag size={22} />
      </span>
      <span>
        bechedaw<span className="brand-dot">.</span>
        <small>com</small>
      </span>
    </Link>
  );
}
export function Photo({
  src,
  alt,
  className = "",
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  return (
    <img
      src={src || "/media/hero.jpg"}
      alt={alt}
      className={className}
      onError={(e) => {
        if (!e.currentTarget.src.endsWith("/media/hero.jpg"))
          e.currentTarget.src = "/media/hero.jpg";
      }}
    />
  );
}
export function Avatar({
  user,
}: {
  user: Pick<User, "name" | "profileImage">;
}) {
  return user.profileImage ? (
    <Photo src={user.profileImage} alt={user.name} className="avatar-img" />
  ) : (
    <span className="avatar-initial">
      {user.name.slice(0, 2).toUpperCase()}
    </span>
  );
}
export function Badge({ value }: { value: string }) {
  return (
    <span
      className={`status-badge status-${value.toLowerCase().replace(/\s+/g, "-")}`}
    >
      {value.replaceAll("-", " ")}
    </span>
  );
}
export function Loading({ cards = false }: { cards?: boolean }) {
  return cards ? (
    <div className="listing-grid">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="skeleton-card">
          <div />
          <span />
          <span />
        </div>
      ))}
    </div>
  ) : (
    <div className="loading">
      <span className="loading loading-spinner loading-lg" />
      <p>Loading…</p>
    </div>
  );
}
export function Empty({
  title = "Nothing here yet",
  message = "New activity will appear here.",
  action,
}: {
  title?: string;
  message?: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <Package size={38} />
      <h3>{title}</h3>
      <p>{message}</p>
      {action}
    </div>
  );
}
export function ErrorState({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  return (
    <div className="empty error-state">
      <AlertCircle size={30} />
      <h3>Something went wrong</h3>
      <p>{message}</p>
      {retry && (
        <button className="btn secondary" onClick={retry}>
          <RefreshCw size={16} /> Try again
        </button>
      )}
    </div>
  );
}
export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkText = "See all",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkText?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {href && (
        <Link className="text-link" href={href}>
          {linkText}
          <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}
export function ListingCard({
  item,
  onChange,
}: {
  item: Listing;
  onChange?: () => void;
}) {
  const { user, refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  const saved = user?.wishlist.includes(item._id);
  async function toggle() {
    if (!user) {
      toast.info("Sign in to save items");
      return;
    }
    if (user.role === "admin") {
      toast.info("Wishlist is for buyers and sellers.");
      return;
    }
    setBusy(true);
    try {
      await api(
        `/me/wishlist/${item._id}`,
        json(saved ? "DELETE" : "PUT"),
        true,
      );
      await refresh();
      toast.success(saved ? "Removed from wishlist" : "Saved to wishlist");
      onChange?.();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <article className="listing-card">
      <div className="listing-photo">
        <Link href={`/listings/${item._id}`}>
          <Photo src={item.images[0]} alt={item.title} />
        </Link>
        <Badge value={item.condition} />
        <button
          disabled={busy}
          onClick={toggle}
          className={`heart-button ${saved ? "saved" : ""}`}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
        >
          <Heart size={20} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="listing-content">
        <span className="listing-category">
          <Tag size={13} />
          {item.category?.name ?? "Pre-owned product"}
        </span>
        <h3>
          <Link href={`/listings/${item._id}`}>{item.title}</Link>
        </h3>
        <p className="clamp">{item.description}</p>
        <div className="listing-location">
          <MapPin size={15} />
          {item.location}
        </div>
        <div className="listing-bottom">
          <strong>{money(item.price)}</strong>
          <Link href={`/listings/${item._id}`} className="text-link">
            View details <ArrowRight size={15} />
          </Link>
        </div>
        {!["approved", "active"].includes(item.status) && (
          <Badge value={item.status} />
        )}
      </div>
    </article>
  );
}
export function ConfirmButton({
  label,
  confirm,
  action,
  variant = "secondary",
}: {
  label: string;
  confirm: string;
  action: () => Promise<void>;
  variant?: string;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      disabled={busy}
      className={`btn btn-sm ${variant}`}
      onClick={async () => {
        if (!window.confirm(confirm)) return;
        setBusy(true);
        try {
          await action();
        } catch (e) {
          toast.error(errorMessage(e));
        } finally {
          setBusy(false);
        }
      }}
    >
      {busy ? "Working…" : label}
    </button>
  );
}
