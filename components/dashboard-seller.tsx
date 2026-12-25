"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useData } from "@/lib/hooks";
import { api, date, errorMessage, fileData, json, money } from "@/lib/api";
import type { Listing, Category } from "@/lib/types";
import { DashHeader, DataState, Table } from "./dashboard-common";
import { Badge, ConfirmButton, Empty, Loading, Photo, ErrorState } from "./ui";
export function SellerListings() {
  const state = useData<Listing[]>("/seller/listings", true);
  return (
    <>
      <DashHeader
        title="My listings"
        description="Create and manage listings; edits are reviewed again."
        action={
          <Link
            href="/dashboard/seller/listings/create"
            className="btn primary"
          >
            <Plus size={18} /> New listing
          </Link>
        }
      />
      <DataState {...state}>
        {state.data?.length ? (
          <Table
            headers={[
              "Product",
              "Price",
              "Status",
              "Views",
              "Created",
              "Actions",
            ]}
          >
            {state.data.map((item) => (
              <tr key={item._id}>
                <td>
                  <div className="table-product">
                    <Photo src={item.images[0]} alt={item.title} />
                    <strong>{item.title}</strong>
                  </div>
                </td>
                <td>{money(item.price)}</td>
                <td>
                  <Badge value={item.status} />
                </td>
                <td>{item.views}</td>
                <td>{date(item.createdAt)}</td>
                <td>
                  <div className="action-row">
                    {item.status !== "sold" && !item.reservedOrderId && (
                      <Link
                        href={`/dashboard/seller/listings/${item._id}/edit`}
                        className="btn secondary btn-sm"
                      >
                        Edit
                      </Link>
                    )}
                    <ConfirmButton
                      label="Archive"
                      confirm="Archive this listing? Historical orders are preserved."
                      variant="danger"
                      action={async () => {
                        await api(
                          `/seller/listings/${item._id}`,
                          json("DELETE"),
                          true,
                        );
                        toast.success("Listing archived");
                        state.reload();
                      }}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty
            title="No listings yet"
            action={
              <Link
                href="/dashboard/seller/listings/create"
                className="btn primary"
              >
                Create your first listing
              </Link>
            }
          />
        )}
      </DataState>
    </>
  );
}
const initial = {
  title: "",
  description: "",
  categoryId: "",
  condition: "used",
  price: "",
  location: "",
};
export function ListingForm({ id }: { id?: string }) {
  const router = useRouter(),
    categories = useData<Category[]>("/categories"),
    existing = useData<Listing>(id ? `/seller/listings/${id}` : null, true);
  const [form, setForm] = useState(initial),
    [images, setImages] = useState<string[]>([]),
    [imageUrl, setImageUrl] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    const v = existing.data;
    if (v) {
      setForm({
        title: v.title,
        description: v.description,
        categoryId: v.categoryId,
        condition: v.condition,
        price: String(v.price),
        location: v.location,
      });
      setImages(v.images);
    }
  }, [existing.data]);
  function field(key: keyof typeof initial, value: string) {
    setForm((v) => ({ ...v, [key]: value }));
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!images.length) {
      toast.error("Add at least one product image");
      return;
    }
    setBusy(true);
    try {
      await api(
        id ? `/seller/listings/${id}` : "/seller/listings",
        json(id ? "PATCH" : "POST", {
          ...form,
          price: Number(form.price),
          images,
        }),
        true,
      );
      toast.success("Listing submitted for moderation");
      router.push("/dashboard/seller/listings");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  if (id && existing.loading) return <Loading />;
  if (existing.error) return <ErrorState message={existing.error} />;
  return (
    <>
      <DashHeader
        title={id ? "Edit listing" : "Create listing"}
        description="All new and edited listings require admin approval."
      />
      <form className="panel form-panel dashboard-form" onSubmit={submit}>
        <label>
          Product title
          <input
            required
            minLength={3}
            maxLength={120}
            value={form.title}
            onChange={(e) => field("title", e.target.value)}
          />
        </label>
        <label>
          Description
          <textarea
            required
            minLength={10}
            maxLength={2500}
            value={form.description}
            onChange={(e) => field("description", e.target.value)}
          />
        </label>
        <div className="input-pair">
          <label>
            Category
            <select
              required
              value={form.categoryId}
              onChange={(e) => field("categoryId", e.target.value)}
            >
              <option value="">Select category</option>
              {categories.data?.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Condition
            <select
              value={form.condition}
              onChange={(e) => field("condition", e.target.value)}
            >
              {["new", "like-new", "used", "refurbished"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="input-pair">
          <label>
            Price (BDT)
            <input
              required
              type="number"
              min=".01"
              step=".01"
              max="9999999"
              value={form.price}
              onChange={(e) => field("price", e.target.value)}
            />
          </label>
          <label>
            Location
            <input
              required
              minLength={2}
              maxLength={100}
              value={form.location}
              onChange={(e) => field("location", e.target.value)}
            />
          </label>
        </div>
        <label>
          Upload images (up to 4)
          <input
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp"
            onChange={async (e) => {
              try {
                const files = Array.from(e.target.files ?? []).slice(
                  0,
                  4 - images.length,
                );
                const add = await Promise.all(files.map((f) => fileData(f)));
                setImages((v) => [...v, ...add].slice(0, 4));
              } catch (e) {
                toast.error(errorMessage(e));
              }
            }}
          />
        </label>
        <div className="input-pair">
          <input
            type="url"
            placeholder="Or add HTTPS image URL"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
          <button
            type="button"
            className="btn secondary"
            disabled={images.length >= 4}
            onClick={() => {
              if (!imageUrl.startsWith("https://")) {
                toast.error("Use an HTTPS image URL");
                return;
              }
              setImages((v) => [...v, imageUrl]);
              setImageUrl("");
            }}
          >
            Add image
          </button>
        </div>
        <div className="image-previews">
          {images.map((image, i) => (
            <div key={i}>
              <Photo src={image} alt="Product preview" />
              <button
                type="button"
                className="btn btn-sm danger"
                onClick={() => setImages((v) => v.filter((_, n) => n !== i))}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <button className="btn primary" disabled={busy}>
          {busy ? "Submitting…" : "Submit for approval"}
        </button>
      </form>
    </>
  );
}
