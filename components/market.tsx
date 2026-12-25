"use client";
import { useState, useEffect, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowLeft,
  Search,
  MapPin,
  ShieldCheck,
  Heart,
  Eye,
  SlidersHorizontal,
  ShoppingCart,
} from "lucide-react";
import { toast } from "sonner";
import { useData } from "@/lib/hooks";
import { api, errorMessage, json, money, query } from "@/lib/api";
import type { Category, Listing, ListingsPage } from "@/lib/types";
import { useAuth } from "./auth-provider";
import {
  Badge,
  Empty,
  ErrorState,
  ListingCard,
  Loading,
  Photo,
  SectionHeading,
} from "./ui";
const filterDefaults = {
  q: "",
  category: "",
  min: "",
  max: "",
  condition: "",
  location: "",
  sort: "newest",
  page: "1",
};
export function Browse({ categoryId }: { categoryId?: string }) {
  const router = useRouter(),
    params = useSearchParams();
  const [filters, setFilters] = useState(filterDefaults);
  const urlFilters = {
    q: params.get("q") ?? "",
    category: categoryId ?? params.get("category") ?? "",
    min: params.get("min") ?? "",
    max: params.get("max") ?? "",
    condition: params.get("condition") ?? "",
    location: params.get("location") ?? "",
    sort: params.get("sort") ?? "newest",
    page: params.get("page") ?? "1",
  };
  const serialized = JSON.stringify(urlFilters);
  useEffect(() => {
    setFilters(JSON.parse(serialized) as typeof filterDefaults);
  }, [serialized]);
  const categories = useData<Category[]>("/categories");
  const result = useData<ListingsPage>(
    `/listings?${query({ ...urlFilters, limit: 8 })}`,
  );
  function update(key: keyof typeof filterDefaults, value: string) {
    setFilters((v) => ({ ...v, [key]: value }));
  }
  function apply(e: FormEvent) {
    e.preventDefault();
    if (
      filters.min &&
      filters.max &&
      Number(filters.min) > Number(filters.max)
    ) {
      toast.error("Minimum price cannot exceed maximum.");
      return;
    }
    router.push(
      `${categoryId ? `/categories/${categoryId}` : "/listings"}?${query({ ...filters, page: 1 })}`,
    );
  }
  function page(n: number) {
    router.push(
      `${categoryId ? `/categories/${categoryId}` : "/listings"}?${query({ ...urlFilters, page: n })}`,
    );
  }
  const category = categories.data?.find((c) => c._id === categoryId);
  return (
    <div className="container page-section">
      <div className="page-heading">
        <span className="eyebrow">THE MARKETPLACE</span>
        <h1>{category?.name ?? "Browse listings"}</h1>
        <p>
          Discover quality pre-owned products from approved sellers around
          Bangladesh.
        </p>
      </div>
      <div className="browse-layout">
        <form className="filter-panel panel" onSubmit={apply}>
          <div className="filter-title">
            <SlidersHorizontal size={20} />
            <h3>Filters</h3>
            <button
              type="button"
              className="text-link"
              onClick={() => {
                setFilters({ ...filterDefaults, category: categoryId ?? "" });
                router.push(
                  categoryId ? `/categories/${categoryId}` : "/listings",
                );
              }}
            >
              Reset
            </button>
          </div>
          <label>
            Search
            <input
              placeholder="Search products"
              value={filters.q}
              onChange={(e) => update("q", e.target.value)}
            />
          </label>
          <label>
            Category
            <select
              value={filters.category}
              disabled={!!categoryId}
              onChange={(e) => update("category", e.target.value)}
            >
              <option value="">All categories</option>
              {categories.data?.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Price range (BDT)
            <div className="input-pair">
              <input
                type="number"
                min="0"
                placeholder="Min"
                value={filters.min}
                onChange={(e) => update("min", e.target.value)}
              />
              <input
                type="number"
                min="0"
                placeholder="Max"
                value={filters.max}
                onChange={(e) => update("max", e.target.value)}
              />
            </div>
          </label>
          <label>
            Condition
            <select
              value={filters.condition}
              onChange={(e) => update("condition", e.target.value)}
            >
              <option value="">All conditions</option>
              {["new", "like-new", "used", "refurbished"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Location
            <input
              placeholder="e.g. Dhaka"
              value={filters.location}
              onChange={(e) => update("location", e.target.value)}
            />
          </label>
          <label>
            Sort by
            <select
              value={filters.sort}
              onChange={(e) => update("sort", e.target.value)}
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="popular">Popularity</option>
            </select>
          </label>
          <button className="btn primary full" type="submit">
            <Search size={17} /> Apply filters
          </button>
        </form>
        <div>
          <div className="results-bar">
            <strong>
              {result.loading
                ? "Searching…"
                : `${result.data?.total ?? 0} results`}
            </strong>
            <span>{urlFilters.q && `Search: “${urlFilters.q}”`}</span>
          </div>
          {result.loading ? (
            <Loading cards />
          ) : result.error ? (
            <ErrorState message={result.error} retry={result.reload} />
          ) : result.data?.items.length ? (
            <>
              <div className="listing-grid browse-grid">
                {result.data.items.map((item) => (
                  <ListingCard key={item._id} item={item} />
                ))}
              </div>
              <div className="pagination">
                <button
                  className="btn secondary"
                  disabled={result.data.page <= 1}
                  onClick={() => page(result.data!.page - 1)}
                >
                  <ArrowLeft size={16} /> Previous
                </button>
                <span>
                  Page {result.data.page} of {result.data.pages}
                </span>
                <button
                  className="btn secondary"
                  disabled={result.data.page >= result.data.pages}
                  onClick={() => page(result.data!.page + 1)}
                >
                  Next <ArrowRight size={16} />
                </button>
              </div>
            </>
          ) : (
            <Empty
              title="No matching listings"
              message="Try removing a filter or using a different search term."
            />
          )}
        </div>
      </div>
    </div>
  );
}
export function Categories() {
  const { data, loading, error, reload } = useData<Category[]>("/categories");
  return (
    <div className="container page-section">
      <div className="page-heading">
        <h1>Explore categories</h1>
        <p>Start with what you need and find your next favorite.</p>
      </div>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorState message={error} retry={reload} />
      ) : data?.length ? (
        <div className="category-page-grid">
          {data.map((c) => (
            <Link
              href={`/categories/${c._id}`}
              className="category-card"
              key={c._id}
            >
              <Photo src={c.image} alt={c.name} />
              <div>
                <strong>{c.name}</strong>
                <ArrowRight size={18} />
              </div>
              <p>{c.description}</p>
            </Link>
          ))}
        </div>
      ) : (
        <Empty title="No active categories" />
      )}
    </div>
  );
}
export function Details() {
  const { id } = useParams<{ id: string }>();
  const {
    data: item,
    loading,
    error,
    reload,
  } = useData<Listing>(`/listings/${id}`);
  const { user, refresh } = useAuth();
  const router = useRouter();
  const [active, setActive] = useState(0),
    [busy, setBusy] = useState(false);
  async function save() {
    if (!user) {
      router.push("/login");
      return;
    }
    if (user.role === "admin") {
      toast.info("Admins do not have a buyer wishlist.");
      return;
    }
    setBusy(true);
    try {
      await api(
        `/me/wishlist/${id}`,
        json(user.wishlist.includes(id) ? "DELETE" : "PUT"),
        true,
      );
      await refresh();
      toast.success(user.wishlist.includes(id) ? "Removed" : "Saved");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  if (loading) return <Loading />;
  if (error || !item)
    return (
      <div className="container page-section">
        <ErrorState message={error || "Listing unavailable"} retry={reload} />
        <Link href="/listings" className="btn secondary">
          Browse listings
        </Link>
      </div>
    );
  return (
    <div className="container page-section">
      <Link href="/listings" className="text-link back-link">
        <ArrowLeft size={17} /> All listings
      </Link>
      <div className="details-grid">
        <div className="gallery">
          <Photo
            className="gallery-main"
            src={item.images[active]}
            alt={item.title}
          />
          <div className="thumbnails">
            {item.images.map((image, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={active === i ? "selected" : ""}
              >
                <Photo src={image} alt={`Product view ${i + 1}`} />
              </button>
            ))}
          </div>
        </div>
        <div className="detail-panel">
          <span className="eyebrow">{item.category?.name}</span>
          <h1>{item.title}</h1>
          <div className="price-large">{money(item.price)}</div>
          <div className="detail-meta">
            <Badge value={item.condition} />
            <span>
              <MapPin size={17} />
              {item.location}
            </span>
            <span>
              <Eye size={17} />
              {item.views} views
            </span>
          </div>
          <p>{item.description}</p>
          <div className="seller-card">
            <span className="step-icon">
              <ShieldCheck size={25} />
            </span>
            <div>
              <strong>{item.seller?.businessName ?? item.seller?.name}</strong>
              <p>
                Verified seller ·{" "}
                {item.trust?.count
                  ? `${item.trust.rating.toFixed(1)} / 5 (${item.trust.count} reviews)`
                  : "No reviews yet"}
              </p>
            </div>
          </div>
          <div className="detail-actions">
            <Link
              className="btn primary large"
              href={
                user
                  ? `/checkout/${item._id}`
                  : `/login?next=${encodeURIComponent(`/checkout/${item._id}`)}`
              }
            >
              <ShoppingCart size={19} /> Buy Now
            </Link>
            <button
              disabled={busy}
              onClick={save}
              className="btn secondary large"
            >
              <Heart
                size={19}
                fill={user?.wishlist.includes(id) ? "currentColor" : "none"}
              />{" "}
              {user?.wishlist.includes(id) ? "Saved" : "Save"}
            </button>
          </div>
          <p className="secure-note">
            <ShieldCheck size={17} /> Secure payment · Order tracking · Verified
            sellers
          </p>
        </div>
      </div>
      <section className="content-section">
        <SectionHeading title="Seller reviews" />
        {item.reviews?.length ? (
          <div className="testimonial-grid">
            {item.reviews.map((r) => (
              <article key={r._id}>
                <div className="stars">{"★".repeat(r.rating)}</div>
                <p>{r.comment}</p>
                <strong>{r.reviewer?.name ?? "Verified buyer"}</strong>
              </article>
            ))}
          </div>
        ) : (
          <Empty
            title="No reviews yet"
            message="Reviews appear after completed purchases."
          />
        )}
      </section>
    </div>
  );
}
export function Checkout() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const { data: item, loading, error } = useData<Listing>(`/listings/${id}`);
  const [address, setAddress] = useState(""),
    [busy, setBusy] = useState(false);
  const router = useRouter();
  useEffect(() => {
    if (user?.address) setAddress(user.address);
  }, [user?.address]);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const result = await api<{ url: string }>(
        "/checkout",
        json("POST", { listingId: id, shippingAddress: address }),
        true,
      );
      window.location.assign(result.url);
    } catch (e) {
      toast.error(errorMessage(e));
      setBusy(false);
    }
  }
  if (authLoading || loading) return <Loading />;
  if (!user)
    return (
      <div className="container page-section">
        <Empty
          title="Sign in to check out"
          action={
            <Link className="btn primary" href={`/login?next=/checkout/${id}`}>
              Sign in
            </Link>
          }
        />
      </div>
    );
  if (user.role === "admin")
    return (
      <ErrorState message="Administrator accounts cannot make purchases." />
    );
  if (error || !item)
    return <ErrorState message={error || "Product unavailable"} />;
  if (user.id === item.sellerId)
    return <ErrorState message="You can't buy your own listing." />;
  return (
    <div className="container page-section">
      <div className="page-heading">
        <h1>Secure checkout</h1>
        <p>Confirm your shipping information, then pay through Stripe.</p>
      </div>
      <div className="checkout-grid">
        <form className="panel form-panel" onSubmit={submit}>
          <h2>Shipping details</h2>
          <label>
            Name
            <input value={user.name} readOnly />
          </label>
          <label>
            Email
            <input value={user.email} readOnly />
          </label>
          <label>
            Shipping address
            <textarea
              required
              minLength={10}
              maxLength={500}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street, area, district, postcode, phone number"
            />
          </label>
          <button className="btn primary full" disabled={busy}>
            {busy ? "Opening secure checkout…" : "Continue to payment"}{" "}
            <ArrowRight size={18} />
          </button>
          <button
            type="button"
            className="btn secondary full"
            onClick={() => router.back()}
          >
            Go back
          </button>
        </form>
        <div className="panel order-summary">
          <h2>Order summary</h2>
          <Photo src={item.images[0]} alt={item.title} />
          <strong>{item.title}</strong>
          <Badge value={item.condition} />
          <div className="summary-total">
            <span>Total (BDT)</span>
            <strong>{money(item.price)}</strong>
          </div>
          <p>
            The final amount is determined by the backend. No card data is
            stored by Bechedaw.com.
          </p>
        </div>
      </div>
    </div>
  );
}
