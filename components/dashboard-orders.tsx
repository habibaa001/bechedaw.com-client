"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useData } from "@/lib/hooks";
import { api, date, download, errorMessage, json, money } from "@/lib/api";
import type { Order } from "@/lib/types";
import { useAuth } from "./auth-provider";
import { Badge, ConfirmButton, Empty, Photo } from "./ui";
import { DashHeader, DataState, Table } from "./dashboard-common";
export function OrdersList({
  side,
  base,
}: {
  side: "purchases" | "sales";
  base: string;
}) {
  const state = useData<Order[]>(`/orders?side=${side}`, true);
  return (
    <>
      <DashHeader
        title={side === "sales" ? "My sales" : "My orders"}
        description={
          side === "sales"
            ? "Manage paid orders from your listings."
            : "Track purchases, receipts and reviews."
        }
      />
      <DataState {...state}>
        {state.data?.length ? (
          <Table
            headers={[
              "Order",
              "Product",
              side === "sales" ? "Buyer" : "Seller",
              "Amount",
              "Payment",
              "Status",
              "Date",
              "Action",
            ]}
          >
            {state.data.map((o) => (
              <tr key={o._id}>
                <td>#{o._id.slice(-8)}</td>
                <td>
                  <div className="table-product">
                    <Photo src={o.listingImage} alt={o.listingTitle} />
                    <strong>{o.listingTitle}</strong>
                  </div>
                </td>
                <td>{o.counterparty?.name ?? "—"}</td>
                <td>{money(o.amount)}</td>
                <td>
                  <Badge value={o.paymentStatus} />
                </td>
                <td>
                  <Badge value={o.status} />
                </td>
                <td>{date(o.createdAt)}</td>
                <td>
                  <Link className="text-link" href={`${base}/${o._id}`}>
                    View details
                  </Link>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty
            title="No orders yet"
            action={
              side === "purchases" ? (
                <Link href="/listings" className="btn primary">
                  Explore listings
                </Link>
              ) : undefined
            }
          />
        )}
      </DataState>
    </>
  );
}
export function OrderDetails({ id, base }: { id: string; base: string }) {
  const state = useData<Order>(`/orders/${id}`, true);
  const { user } = useAuth();
  const [rating, setRating] = useState(5),
    [comment, setComment] = useState(""),
    [busy, setBusy] = useState(false);
  async function action(path: string) {
    const result = await api<{ message: string }>(
      `/orders/${id}/${path}`,
      json("PATCH"),
      true,
    );
    toast.success(result.message);
    state.reload();
  }
  async function review(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api(
        `/orders/${id}/review`,
        json("POST", { rating, comment }),
        true,
      );
      toast.success("Review submitted");
      state.reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  const o = state.data;
  const buyer = user?.id === o?.buyerId;
  const seller =
    user?.id === o?.sellerId &&
    user?.role === "seller" &&
    user.sellerStatus === "approved";
  const admin = user?.role === "admin";
  const reviewed = Array.isArray(o?.review) ? o.review.length > 0 : !!o?.review;
  return (
    <>
      <DashHeader
        title="Order details"
        description={`Order #${id}`}
        action={
          <Link className="btn secondary" href={base}>
            Back to orders
          </Link>
        }
      />
      <DataState {...state}>
        {o && (
          <>
            <div className="checkout-grid">
              <div className="panel form-panel">
                <div className="table-product">
                  <Photo src={o.listingImage} alt={o.listingTitle} />
                  <div>
                    <h2>{o.listingTitle}</h2>
                    <p>{money(o.amount)}</p>
                  </div>
                </div>
                <div className="detail-meta">
                  <Badge value={o.status} />
                  <Badge value={o.paymentStatus} />
                </div>
                <p>
                  <strong>Buyer:</strong> {o.buyer?.name}
                </p>
                <p>
                  <strong>Seller:</strong>{" "}
                  {o.seller?.businessName ?? o.seller?.name}
                </p>
                <p>
                  <strong>Shipping address:</strong> {o.shippingAddress}
                </p>
                <p>
                  <strong>Placed:</strong> {date(o.createdAt)}
                </p>
                {o.payment && (
                  <p>
                    <strong>Transaction:</strong> {o.payment.transactionId}
                  </p>
                )}
                <div className="action-row">
                  {buyer && o.status === "pending" && (
                    <>
                      <button
                        className="btn primary"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          try {
                            const result = await api<{ url: string }>(
                              `/orders/${id}/checkout`,
                              json("POST"),
                              true,
                            );
                            location.assign(result.url);
                          } catch (e) {
                            toast.error(errorMessage(e));
                            setBusy(false);
                          }
                        }}
                      >
                        Resume payment
                      </button>
                      <ConfirmButton
                        label="Cancel order"
                        confirm="Cancel this unpaid order?"
                        action={() => action("cancel")}
                        variant="danger"
                      />
                    </>
                  )}
                  {seller && o.status === "confirmed" && (
                    <ConfirmButton
                      label="Mark shipped"
                      confirm="Confirm this item has been shipped?"
                      action={() => action("ship")}
                      variant="primary"
                    />
                  )}
                  {buyer && o.status === "shipped" && (
                    <ConfirmButton
                      label="Mark as delivered"
                      confirm="Confirm that you have received this product?"
                      action={() => action("deliver")}
                      variant="primary"
                    />
                  )}
                  {["paid", "refunded"].includes(o.paymentStatus) && (
                    <button
                      className="btn secondary"
                      onClick={() =>
                        download(
                          `/orders/${id}/receipt`,
                          `receipt-${id}.pdf`,
                        ).catch((e) => toast.error(errorMessage(e)))
                      }
                    >
                      Download receipt
                    </button>
                  )}
                  {buyer && o.paymentStatus === "paid" && (
                    <ConfirmButton
                      label={
                        o.refundRequested
                          ? "Refund requested"
                          : "Request refund"
                      }
                      confirm="Request admin review for a refund?"
                      action={() => action("refund-request")}
                    />
                  )}
                  {admin && o.paymentStatus === "paid" && (
                    <ConfirmButton
                      label="Issue refund"
                      confirm="Issue a full Stripe refund for this order?"
                      variant="danger"
                      action={async () => {
                        await api(
                          `/admin/orders/${id}/refund`,
                          json("PATCH"),
                          true,
                        );
                        toast.success("Refund confirmed");
                        state.reload();
                      }}
                    />
                  )}
                </div>
              </div>
              <div className="panel form-panel">
                <h2>Order timeline</h2>
                <div className="timeline">
                  {o.timeline.map((t, i) => (
                    <div key={i}>
                      <span />
                      <div>
                        <strong>{t.status}</strong>
                        <p>{new Date(t.at).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {buyer &&
              o.status === "delivered" &&
              o.paymentStatus === "paid" &&
              !reviewed && (
                <form
                  className="panel form-panel dashboard-form"
                  onSubmit={review}
                >
                  <h2>Leave a review</h2>
                  <label>
                    Rating
                    <select
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                    >
                      {[5, 4, 3, 2, 1].map((r) => (
                        <option key={r} value={r}>
                          {r} stars
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Comment
                    <textarea
                      required
                      minLength={3}
                      maxLength={1000}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                  </label>
                  <button className="btn primary" disabled={busy}>
                    {busy ? "Submitting…" : "Submit review"}
                  </button>
                </form>
              )}
            {reviewed && (
              <p className="panel notice">
                A review has been submitted for this order.
              </p>
            )}
          </>
        )}
      </DataState>
    </>
  );
}
