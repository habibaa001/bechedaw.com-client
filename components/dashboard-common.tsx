"use client";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { ArrowRight, Bell, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { api, date, errorMessage, fileData, json, money } from "@/lib/api";
import { useData } from "@/lib/hooks";
import type {
  Analytics,
  Application,
  Listing,
  Notification,
  Order,
  Review,
  User,
} from "@/lib/types";
import { useAuth } from "./auth-provider";
import {
  Badge,
  Empty,
  ErrorState,
  Loading,
  Photo,
  ListingCard,
  Avatar,
} from "./ui";
export function DashHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="dash-heading">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}
export function DataState({
  loading,
  error,
  reload,
  children,
}: {
  loading: boolean;
  error: string;
  reload?: () => void;
  children: ReactNode;
}) {
  return loading ? (
    <Loading />
  ) : error ? (
    <ErrorState message={error} retry={reload} />
  ) : (
    children
  );
}
export function Table({
  headers,
  children,
}: {
  headers: string[];
  children: ReactNode;
}) {
  return (
    <div className="table-wrap panel">
      <table>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
export function OrderRows({ orders, base }: { orders: Order[]; base: string }) {
  return orders.length ? (
    <Table
      headers={[
        "Order / Product",
        "Amount",
        "Payment",
        "Status",
        "Date",
        "Details",
      ]}
    >
      {orders.map((o) => (
        <tr key={o._id}>
          <td>
            <div className="table-product">
              <Photo src={o.listingImage} alt={o.listingTitle} />
              <div>
                <strong>{o.listingTitle}</strong>
                <small>#{o._id.slice(-8)}</small>
              </div>
            </div>
          </td>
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
              View <ArrowRight size={15} />
            </Link>
          </td>
        </tr>
      ))}
    </Table>
  ) : (
    <Empty title="No orders yet" />
  );
}
const colors = [
  "#16775e",
  "#e8a54d",
  "#5b9c8c",
  "#dc7165",
  "#7185a8",
  "#8db76a",
];
function ChartPanel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="panel chart-panel">
      <h3>{title}</h3>
      <div className="chart-area">{children}</div>
    </section>
  );
}
export function Overview({ role }: { role: User["role"] }) {
  const user = useAuth().user;
  const { data, loading, error, reload } = useData<Analytics>(
    `/analytics/${role}`,
    true,
  );
  const base =
    role === "admin"
      ? "/dashboard/admin/orders"
      : role === "seller"
        ? "/dashboard/seller/sales"
        : "/dashboard/user/orders";
  return (
    <>
      <DashHeader
        title={`Welcome, ${user?.name.split(" ")[0] ?? "there"}`}
        description={
          role === "admin"
            ? "Marketplace performance and moderation at a glance."
            : role === "seller"
              ? "Track the performance of your listings and sales."
              : "Track purchases, saved items and reviews."
        }
      />
      <DataState loading={loading} error={error} reload={reload}>
        {data && (
          <>
            <div className="metrics-grid">
              {data.metrics.map((m) => (
                <article className="metric panel" key={m.label}>
                  <span>{m.label}</span>
                  <strong>
                    {m.label.includes("BDT")
                      ? money(m.value)
                      : m.value.toLocaleString()}
                  </strong>
                </article>
              ))}
            </div>
            <div className="charts-grid">
              <ChartPanel title="Monthly orders and revenue">
                {data.monthly.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.monthly}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="_id" fontSize={12} />
                      <YAxis yAxisId="count" allowDecimals={false} />
                      <YAxis yAxisId="revenue" orientation="right" />
                      <Tooltip />
                      <Legend />
                      <Line
                        yAxisId="count"
                        type="monotone"
                        dataKey="orders"
                        name="Orders"
                        stroke="#15785e"
                        strokeWidth={3}
                      />
                      <Line
                        yAxisId="revenue"
                        type="monotone"
                        dataKey="revenue"
                        name="Revenue (BDT)"
                        stroke="#d68b31"
                        strokeWidth={3}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <Empty
                    title="No trend data yet"
                    message="Data appears as orders are placed."
                  />
                )}
              </ChartPanel>
              <ChartPanel
                title={
                  data.listingStatus
                    ? "Listing status distribution"
                    : "Order status distribution"
                }
              >
                {(data.listingStatus ?? data.orderStatus)?.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.listingStatus ?? data.orderStatus}
                        dataKey="count"
                        nameKey="_id"
                        outerRadius={80}
                        innerRadius={44}
                      >
                        {(data.listingStatus ?? data.orderStatus)?.map(
                          (x, i) => (
                            <Cell
                              key={x._id}
                              fill={colors[i % colors.length]}
                            />
                          ),
                        )}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <Empty title="No status data" />
                )}
              </ChartPanel>
              {data.listingMonthly && (
                <ChartPanel title="Monthly listing trends">
                  {data.listingMonthly.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.listingMonthly}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="_id" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar
                          dataKey="count"
                          name="Listings"
                          fill="#15785e"
                          radius={[5, 5, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <Empty title="No listing trends" />
                  )}
                </ChartPanel>
              )}
              {data.categoryCounts && (
                <ChartPanel title="Popular categories by listing count">
                  {data.categoryCounts.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.categoryCounts} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" allowDecimals={false} />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={95}
                          fontSize={11}
                        />
                        <Tooltip />
                        <Bar dataKey="count" fill="#e8a54d" name="Listings" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <Empty title="No categories yet" />
                  )}
                </ChartPanel>
              )}
              {data.approvalTrends && (
                <ChartPanel title="Seller application decisions">
                  {data.approvalTrends.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.approvalTrends}>
                        <XAxis dataKey="_id" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="approved" fill="#15785e" />
                        <Bar dataKey="rejected" fill="#dc7165" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <Empty title="No application decisions yet" />
                  )}
                </ChartPanel>
              )}
            </div>
            <h2 className="dash-section-title">Recent orders</h2>
            <OrderRows orders={data.recentOrders ?? []} base={base} />
            {data.recentReviews && (
              <>
                <h2 className="dash-section-title">Recent reviews</h2>
                {data.recentReviews.length ? (
                  <ReviewTable reviews={data.recentReviews} />
                ) : (
                  <Empty title="No reviews yet" />
                )}
              </>
            )}
          </>
        )}
      </DataState>
    </>
  );
}
export function Profile() {
  const { user, refresh } = useAuth();
  const [name, setName] = useState(user?.name ?? ""),
    [image, setImage] = useState(user?.profileImage ?? ""),
    [phone, setPhone] = useState(user?.phone ?? ""),
    [address, setAddress] = useState(user?.address ?? ""),
    [businessName, setBusinessName] = useState(user?.businessName ?? ""),
    [businessDescription, setBusinessDescription] = useState(
      user?.businessDescription ?? "",
    ),
    [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api(
        "/me",
        json("PATCH", {
          name,
          ...(image ? { profileImage: image } : {}),
          phone,
          address,
          ...(user?.role === "seller"
            ? { businessName, businessDescription }
            : {}),
        }),
        true,
      );
      await refresh();
      toast.success("Profile updated");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <DashHeader
        title="Profile settings"
        description="Manage your personal and contact information."
      />
      <form className="panel form-panel dashboard-form" onSubmit={submit}>
        <div className="profile-preview">
          <Avatar user={{ name, profileImage: image }} />
          <div>
            <strong>{user?.name}</strong>
            <p>{user?.email}</p>
          </div>
          <Badge value={user?.role ?? "user"} />
        </div>
        <label>
          Full name
          <input
            required
            minLength={2}
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          Profile image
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
        <label>
          Phone number
          <input
            maxLength={30}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
        <label>
          Address
          <textarea
            maxLength={300}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </label>
        {user?.role === "seller" && (
          <>
            <label>
              Business name
              <input
                maxLength={100}
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
            </label>
            <label>
              Business description
              <textarea
                maxLength={1000}
                value={businessDescription}
                onChange={(e) => setBusinessDescription(e.target.value)}
              />
            </label>
          </>
        )}
        <button className="btn primary" disabled={busy}>
          {busy ? "Saving…" : "Save profile"}
        </button>
      </form>
    </>
  );
}
export function ApplicationForm() {
  const { user, refresh } = useAuth(),
    router = useRouter();
  const info = useData<Application | null>("/me/application", true);
  const [name, setName] = useState(user?.businessName ?? ""),
    [desc, setDesc] = useState(user?.businessDescription ?? ""),
    [document, setDocument] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    if (user?.role === "seller" && user.sellerStatus === "approved")
      router.replace("/dashboard/seller");
  }, [user?.role, user?.sellerStatus, router]);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!document) {
      toast.error("Upload your NID or verification document.");
      return;
    }
    setBusy(true);
    try {
      await api(
        "/me/application",
        json("POST", {
          businessName: name,
          businessDescription: desc,
          nidOrDocument: document,
        }),
        true,
      );
      toast.success("Application submitted");
      info.reload();
      await refresh();
      setDocument("");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <DashHeader
        title="Become a seller"
        description="Apply to join our verified seller community."
      />
      <DataState loading={info.loading} error={info.error} reload={info.reload}>
        {info.data && (
          <div className="panel application-status">
            <ShieldCheck size={28} />
            <div>
              <h3>Application status</h3>
              <p>
                {info.data.status === "pending"
                  ? "Your application is awaiting admin review. You may complete missing registration details below."
                  : info.data.status === "rejected"
                    ? "The application was rejected. You can submit a new application."
                    : "Your seller account is approved."}
              </p>
            </div>
            <Badge value={info.data.status} />
          </div>
        )}
        {info.data?.status !== "approved" && (
          <form className="panel form-panel dashboard-form" onSubmit={submit}>
            <label>
              Business name
              <input
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              Business description
              <textarea
                required
                minLength={10}
                maxLength={1000}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
              />
            </label>
            <label>
              NID / verification document
              <input
                required
                type="file"
                accept="application/pdf,image/png,image/jpeg,image/webp"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f)
                    try {
                      setDocument(await fileData(f, true));
                    } catch (e) {
                      setDocument("");
                      toast.error(errorMessage(e));
                    }
                }}
              />
            </label>
            <small>
              Only administrators can download your document. PDF, PNG, JPG or
              WebP up to about 1.4 MB.
            </small>
            <button className="btn primary" disabled={busy}>
              {busy ? "Submitting…" : "Submit application"}
            </button>
          </form>
        )}
      </DataState>
    </>
  );
}
export function Notifications() {
  const state = useData<Notification[]>("/me/notifications", true);
  return (
    <>
      <DashHeader
        title="Notifications"
        description="Latest marketplace, payment and account updates."
        action={
          <button
            className="btn secondary"
            onClick={async () => {
              try {
                await api("/me/notifications", json("PATCH"), true);
                state.reload();
                toast.success("Marked as read");
              } catch (e) {
                toast.error(errorMessage(e));
              }
            }}
          >
            Mark all read
          </button>
        }
      />
      <DataState {...state}>
        {state.data?.length ? (
          <div className="notification-list">
            {state.data.map((n) => (
              <article
                key={n._id}
                className={`panel notification ${n.read ? "" : "unread"}`}
              >
                <Bell size={21} />
                <div>
                  <strong>{n.message}</strong>
                  <p>{date(n.createdAt)}</p>
                </div>
                {!n.read && <span className="unread-indicator" />}
              </article>
            ))}
          </div>
        ) : (
          <Empty title="You're all caught up" />
        )}
      </DataState>
    </>
  );
}
export function Wishlist() {
  const state = useData<Listing[]>("/me/wishlist", true);
  return (
    <>
      <DashHeader title="Wishlist" description="Your saved favorites." />
      <DataState {...state}>
        {state.data?.length ? (
          <div className="listing-grid">
            {state.data.map((item) => (
              <ListingCard key={item._id} item={item} onChange={state.reload} />
            ))}
          </div>
        ) : (
          <Empty
            title="Your wishlist is empty"
            action={
              <Link href="/listings" className="btn primary">
                Browse listings
              </Link>
            }
          />
        )}
      </DataState>
    </>
  );
}
export function ReviewTable({ reviews }: { reviews: Review[] }) {
  return (
    <Table headers={["Order", "Rating", "Comment", "Date"]}>
      {reviews.map((r) => (
        <tr key={r._id}>
          <td>#{r.orderId.slice(-8)}</td>
          <td>
            <span className="stars">{"★".repeat(r.rating)}</span> {r.rating}/5
          </td>
          <td>{r.comment}</td>
          <td>{date(r.createdAt)}</td>
        </tr>
      ))}
    </Table>
  );
}
export function MyReviews() {
  const state = useData<Review[]>("/me/reviews", true);
  return (
    <>
      <DashHeader
        title="My reviews"
        description="Feedback you have shared on completed orders."
      />
      <DataState {...state}>
        {state.data?.length ? (
          <ReviewTable reviews={state.data} />
        ) : (
          <Empty
            title="No reviews yet"
            message="Buy a product, confirm delivery and leave your feedback."
          />
        )}
      </DataState>
    </>
  );
}
