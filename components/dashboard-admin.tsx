"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  api,
  date,
  download,
  errorMessage,
  fileData,
  json,
  money,
  query,
} from "@/lib/api";
import { useData } from "@/lib/hooks";
import type {
  Application,
  Category,
  Listing,
  Order,
  Payment,
  Review,
  User,
} from "@/lib/types";
import { Badge, ConfirmButton, Empty, Photo } from "./ui";
import { DashHeader, DataState, Table, OrderRows } from "./dashboard-common";
async function mutate(
  path: string,
  method: string,
  body: unknown,
  reload: () => void,
) {
  const result = await api<{ message?: string }>(
    path,
    json(method, body),
    true,
  );
  toast.success(result.message ?? "Saved successfully");
  reload();
}
export function AdminUsers({ sellers = false }: { sellers?: boolean }) {
  const [q, setQ] = useState(""),
    [status, setStatus] = useState("");
  const state = useData<User[]>(
    `/admin/${sellers ? "sellers" : "users"}?${query({ q, status })}`,
    true,
  );
  const apps = useData<Application[]>(
    sellers ? `/admin/applications?${query({ status })}` : null,
    true,
  );
  return (
    <>
      <DashHeader
        title={sellers ? "Manage sellers" : "Manage users"}
        description={
          sellers
            ? "Review seller applications and suspend or restore seller accounts."
            : "Search accounts, manage permissions and view activity."
        }
      />
      <div className="filter-strip panel">
        <input
          placeholder="Search name or email"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        {sellers && (
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All seller statuses</option>
            {["pending", "approved", "rejected"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        )}
      </div>
      <DataState {...state}>
        {state.data?.length ? (
          <Table
            headers={["Name", "Email", "Role", "Status", "Joined", "Actions"]}
          >
            {state.data.map((u) => (
              <tr key={u.id}>
                <td>
                  <strong>{u.name}</strong>
                </td>
                <td>{u.email}</td>
                <td>
                  <Badge value={u.role} />
                </td>
                <td>
                  <div className="action-row">
                    <Badge value={u.isBanned ? "banned" : "active"} />
                    {u.sellerStatus && <Badge value={u.sellerStatus} />}
                  </div>
                </td>
                <td>{date(u.createdAt)}</td>
                <td>
                  <div className="action-row">
                    <Link
                      className="btn btn-sm secondary"
                      href={`/dashboard/admin/users/${u.id}`}
                    >
                      Details
                    </Link>
                    <ConfirmButton
                      label={u.isBanned ? "Unban" : "Ban"}
                      confirm={
                        u.isBanned
                          ? "Restore this account?"
                          : "Suspend this account?"
                      }
                      variant={u.isBanned ? "secondary" : "danger"}
                      action={() =>
                        mutate(
                          `/admin/users/${u.id}/ban`,
                          "PATCH",
                          { isBanned: !u.isBanned },
                          state.reload,
                        )
                      }
                    />
                    {u.role === "user" && !u.isBanned && (
                      <ConfirmButton
                        label="Promote"
                        confirm="Promote this buyer to an approved seller?"
                        action={() =>
                          mutate(
                            `/admin/users/${u.id}/promote`,
                            "PATCH",
                            {},
                            () => {
                              state.reload();
                              apps.reload();
                            },
                          )
                        }
                      />
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty title="No matching accounts" />
        )}
      </DataState>
      {sellers && (
        <>
          <h2 className="dash-section-title">Seller applications</h2>
          <DataState {...apps}>
            {apps.data?.length ? (
              <Table
                headers={[
                  "Applicant",
                  "Business",
                  "Description",
                  "Status",
                  "Date",
                  "Actions",
                ]}
              >
                {apps.data.map((a) => (
                  <tr key={a._id}>
                    <td>
                      {a.user?.name ?? a.userId}
                      <small>{a.user?.email}</small>
                    </td>
                    <td>{a.businessName}</td>
                    <td>{a.businessDescription}</td>
                    <td>
                      <Badge value={a.status} />
                    </td>
                    <td>{date(a.createdAt)}</td>
                    <td>
                      <div className="action-row">
                        <button
                          className="btn btn-sm secondary"
                          onClick={() =>
                            download(
                              `/admin/applications/${a._id}/document`,
                              `seller-document-${a._id}`,
                            ).catch((e) => toast.error(errorMessage(e)))
                          }
                        >
                          Document
                        </button>
                        {a.status === "pending" &&
                          (["approved", "rejected"] as const).map((s) => (
                            <ConfirmButton
                              key={s}
                              label={s === "approved" ? "Approve" : "Reject"}
                              confirm={`Mark this application ${s}?`}
                              variant={s === "approved" ? "primary" : "danger"}
                              action={() =>
                                mutate(
                                  `/admin/applications/${a._id}`,
                                  "PATCH",
                                  { status: s },
                                  () => {
                                    apps.reload();
                                    state.reload();
                                  },
                                )
                              }
                            />
                          ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </Table>
            ) : (
              <Empty title="No applications" />
            )}
          </DataState>
        </>
      )}
    </>
  );
}
export function AdminUserDetails({ id }: { id: string }) {
  const state = useData<{
    user: User;
    orders: Order[];
    listings: Listing[];
    sales: Order[];
  }>(`/admin/users/${id}`, true);
  return (
    <>
      <DashHeader
        title="Account details"
        action={
          <Link className="btn secondary" href="/dashboard/admin/users">
            Back to users
          </Link>
        }
      />
      <DataState {...state}>
        {state.data && (
          <>
            <div className="panel form-panel">
              <h2>{state.data.user.name}</h2>
              <p>{state.data.user.email}</p>
              <p>
                {state.data.user.phone ?? "No phone"} ·{" "}
                {state.data.user.address ?? "No address"}
              </p>
              <div className="action-row">
                <Badge value={state.data.user.role} />
                <Badge value={state.data.user.isBanned ? "banned" : "active"} />
              </div>
            </div>
            <h2 className="dash-section-title">Purchase orders</h2>
            <OrderRows
              orders={state.data.orders}
              base="/dashboard/admin/orders"
            />
            <h2 className="dash-section-title">Seller listings</h2>
            {state.data.listings.length ? (
              <Table headers={["Listing", "Price", "Status", "Views"]}>
                {state.data.listings.map((l) => (
                  <tr key={l._id}>
                    <td>{l.title}</td>
                    <td>{money(l.price)}</td>
                    <td>
                      <Badge value={l.status} />
                    </td>
                    <td>{l.views}</td>
                  </tr>
                ))}
              </Table>
            ) : (
              <Empty title="No listings" />
            )}
            <h2 className="dash-section-title">Sales</h2>
            <OrderRows
              orders={state.data.sales}
              base="/dashboard/admin/orders"
            />
          </>
        )}
      </DataState>
    </>
  );
}
export function AdminListings() {
  const [q, setQ] = useState(""),
    [status, setStatus] = useState(""),
    [sort, setSort] = useState("newest");
  const state = useData<Listing[]>(
    `/admin/listings?${query({ q, status, sort })}`,
    true,
  );
  return (
    <>
      <DashHeader
        title="Manage listings"
        description="Moderate, feature or remove marketplace listings."
      />
      <div className="panel filter-strip">
        <input
          placeholder="Search title or description"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {["pending", "approved", "active", "sold", "rejected"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest</option>
          <option value="price-asc">Price low to high</option>
          <option value="price-desc">Price high to low</option>
          <option value="popular">Popular</option>
        </select>
      </div>
      <DataState {...state}>
        {state.data?.length ? (
          <Table
            headers={[
              "Listing",
              "Price",
              "Seller ID",
              "Status",
              "Featured",
              "Views",
              "Actions",
            ]}
          >
            {state.data.map((l) => (
              <tr key={l._id}>
                <td>
                  <div className="table-product">
                    <Photo src={l.images[0]} alt={l.title} />
                    <div>
                      <strong>{l.title}</strong>
                      <small>{l.description}</small>
                    </div>
                  </div>
                </td>
                <td>{money(l.price)}</td>
                <td>
                  <Link
                    className="text-link"
                    href={`/dashboard/admin/users/${l.sellerId}`}
                  >
                    #{l.sellerId.slice(-8)}
                  </Link>
                </td>
                <td>
                  <Badge value={l.status} />
                </td>
                <td>{l.isFeatured ? "Yes" : "No"}</td>
                <td>{l.views}</td>
                <td>
                  <div className="action-row">
                    {!l.reservedOrderId && l.status !== "sold" && (
                      <>
                        {l.status !== "approved" && (
                          <ConfirmButton
                            label="Approve"
                            confirm="Approve this listing for the public marketplace?"
                            variant="primary"
                            action={() =>
                              mutate(
                                `/admin/listings/${l._id}/moderate`,
                                "PATCH",
                                { status: "approved" },
                                state.reload,
                              )
                            }
                          />
                        )}
                        {l.status !== "rejected" && (
                          <ConfirmButton
                            label="Reject"
                            confirm="Reject this listing?"
                            variant="danger"
                            action={() =>
                              mutate(
                                `/admin/listings/${l._id}/moderate`,
                                "PATCH",
                                { status: "rejected" },
                                state.reload,
                              )
                            }
                          />
                        )}
                      </>
                    )}
                    {["approved", "active"].includes(l.status) && (
                      <ConfirmButton
                        label={l.isFeatured ? "Unfeature" : "Feature"}
                        confirm="Change the featured status?"
                        action={() =>
                          mutate(
                            `/admin/listings/${l._id}/feature`,
                            "PATCH",
                            { isFeatured: !l.isFeatured },
                            state.reload,
                          )
                        }
                      />
                    )}
                    <ConfirmButton
                      label="Remove"
                      confirm="Archive this product from the marketplace?"
                      variant="danger"
                      action={() =>
                        mutate(
                          `/admin/listings/${l._id}`,
                          "DELETE",
                          undefined,
                          state.reload,
                        )
                      }
                    />
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty title="No matching listings" />
        )}
      </DataState>
    </>
  );
}
export function AdminCategories() {
  const state = useData<Category[]>("/admin/categories", true);
  const [editing, setEditing] = useState<Category | null>(null),
    [name, setName] = useState(""),
    [description, setDescription] = useState(""),
    [image, setImage] = useState(""),
    [isActive, setIsActive] = useState(true),
    [busy, setBusy] = useState(false);
  function reset() {
    setEditing(null);
    setName("");
    setDescription("");
    setImage("");
    setIsActive(true);
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!image) {
      toast.error("Add a category image");
      return;
    }
    setBusy(true);
    try {
      await mutate(
        editing ? `/admin/categories/${editing._id}` : "/admin/categories",
        editing ? "PATCH" : "POST",
        { name, description, image, isActive },
        state.reload,
      );
      reset();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <DashHeader
        title="Manage categories"
        description="Create, edit, deactivate or delete unused product categories."
      />
      <form onSubmit={submit} className="panel form-panel dashboard-form">
        <h2>{editing ? "Edit category" : "New category"}</h2>
        <label>
          Name
          <input
            required
            minLength={2}
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          Description
          <textarea
            required
            minLength={3}
            maxLength={400}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <label>
          Image URL
          <input
            placeholder="https://..."
            value={image.startsWith("data:") ? "Uploaded image" : image}
            onChange={(e) => setImage(e.target.value)}
          />
        </label>
        <label>
          Or upload image
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f)
                try {
                  setImage(await fileData(f));
                } catch (e) {
                  toast.error(errorMessage(e));
                }
            }}
          />
        </label>
        {image && (
          <Photo
            src={image}
            alt="Category preview"
            className="preview-avatar"
          />
        )}
        <label className="check-label">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />{" "}
          Active
        </label>
        <div className="action-row">
          <button className="btn primary" disabled={busy}>
            {busy ? "Saving…" : editing ? "Update category" : "Create category"}
          </button>
          {editing && (
            <button className="btn secondary" type="button" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>
      <DataState {...state}>
        {state.data?.length ? (
          <Table headers={["Category", "Description", "Status", "Actions"]}>
            {state.data.map((c) => (
              <tr key={c._id}>
                <td>
                  <div className="table-product">
                    <Photo src={c.image} alt={c.name} />
                    <strong>{c.name}</strong>
                  </div>
                </td>
                <td>{c.description}</td>
                <td>
                  <Badge value={c.isActive ? "active" : "inactive"} />
                </td>
                <td>
                  <div className="action-row">
                    <button
                      className="btn btn-sm secondary"
                      onClick={() => {
                        setEditing(c);
                        setName(c.name);
                        setDescription(c.description);
                        setImage(c.image);
                        setIsActive(c.isActive);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      Edit
                    </button>
                    <ConfirmButton
                      label="Delete"
                      confirm="Delete this category? Categories with attached listings cannot be removed."
                      variant="danger"
                      action={() =>
                        mutate(
                          `/admin/categories/${c._id}`,
                          "DELETE",
                          undefined,
                          state.reload,
                        )
                      }
                    />
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty title="No categories" />
        )}
      </DataState>
    </>
  );
}
export function AdminOrders() {
  const [q, setQ] = useState(""),
    [status, setStatus] = useState(""),
    [paymentStatus, setPaymentStatus] = useState(""),
    [from, setFrom] = useState(""),
    [to, setTo] = useState("");
  const state = useData<Order[]>(
    `/admin/orders?${query({ q, status, paymentStatus, from, to })}`,
    true,
  );
  return (
    <>
      <DashHeader
        title="Manage orders"
        description="Monitor order status, payments and refund requests."
      />
      <div className="panel filter-strip">
        <input
          placeholder="Order ID, title, buyer or seller"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {[
            "pending",
            "confirmed",
            "shipped",
            "delivered",
            "cancelled",
            "refunded",
          ].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
        >
          <option value="">All payment statuses</option>
          {["unpaid", "paid", "failed", "refunded"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <label>
          From
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </label>
        <label>
          To
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </label>
      </div>
      <DataState {...state}>
        {state.data?.length ? (
          <Table
            headers={[
              "Order",
              "Product",
              "Buyer",
              "Seller",
              "Amount",
              "Payment",
              "Status",
              "Refund",
              "Date",
              "Actions",
            ]}
          >
            {state.data.map((o) => (
              <tr key={o._id}>
                <td>#{o._id.slice(-8)}</td>
                <td>{o.listingTitle}</td>
                <td>#{o.buyerId.slice(-8)}</td>
                <td>#{o.sellerId.slice(-8)}</td>
                <td>{money(o.amount)}</td>
                <td>
                  <Badge value={o.paymentStatus} />
                </td>
                <td>
                  <Badge value={o.status} />
                </td>
                <td>{o.refundRequested ? "Requested" : "—"}</td>
                <td>{date(o.createdAt)}</td>
                <td>
                  <Link
                    href={`/dashboard/admin/orders/${o._id}`}
                    className="btn btn-sm secondary"
                  >
                    Details
                  </Link>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty title="No matching orders" />
        )}
      </DataState>
    </>
  );
}
export function Transactions() {
  const state = useData<Payment[]>("/admin/transactions", true);
  return (
    <>
      <DashHeader
        title="Transactions"
        description="Payment records and platform revenue."
      />
      <DataState {...state}>
        {state.data?.length ? (
          <Table
            headers={[
              "Transaction",
              "Order",
              "Buyer",
              "Seller",
              "Amount",
              "Method",
              "Status",
              "Date",
            ]}
          >
            {state.data.map((p) => (
              <tr key={p._id}>
                <td className="break-id">{p.transactionId}</td>
                <td>
                  <Link
                    className="text-link"
                    href={`/dashboard/admin/orders/${p.orderId}`}
                  >
                    #{p.orderId.slice(-8)}
                  </Link>
                </td>
                <td>{p.buyer?.[0]?.name ?? "—"}</td>
                <td>{p.seller?.[0]?.name ?? "—"}</td>
                <td>{money(p.amount)}</td>
                <td>{p.method}</td>
                <td>
                  <Badge value={p.status} />
                </td>
                <td>{date(p.createdAt)}</td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty title="No transactions yet" />
        )}
      </DataState>
    </>
  );
}
export function AdminReviews() {
  const state = useData<Review[]>("/admin/reviews", true);
  return (
    <>
      <DashHeader
        title="Manage reviews"
        description="Review community feedback and remove abusive content."
      />
      <DataState {...state}>
        {state.data?.length ? (
          <Table
            headers={[
              "Order",
              "Rating",
              "Comment",
              "Reviewer",
              "Seller",
              "Date",
              "Action",
            ]}
          >
            {state.data.map((r) => (
              <tr key={r._id}>
                <td>#{r.orderId.slice(-8)}</td>
                <td>{r.rating}/5</td>
                <td>{r.comment}</td>
                <td>#{r.reviewerId.slice(-8)}</td>
                <td>#{r.sellerId.slice(-8)}</td>
                <td>{date(r.createdAt)}</td>
                <td>
                  <ConfirmButton
                    label="Remove"
                    confirm="Remove this review from the platform?"
                    variant="danger"
                    action={() =>
                      mutate(
                        `/admin/reviews/${r._id}`,
                        "DELETE",
                        undefined,
                        state.reload,
                      )
                    }
                  />
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty title="No reviews yet" />
        )}
      </DataState>
    </>
  );
}
