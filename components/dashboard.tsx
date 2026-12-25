"use client";
import { useState, useEffect, type ReactNode } from "react";
import Link from "next/link";
import { useParams, useRouter, usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Heart,
  Star,
  Store,
  UserRound,
  ClipboardList,
  PackagePlus,
  Users,
  Tags,
  Wallet,
  LogOut,
  Bell,
  Menu,
  X,
  ArrowLeft,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "./auth-provider";
import { Avatar, Logo, Loading, Empty, ErrorState } from "./ui";
import {
  ApplicationForm,
  MyReviews,
  Notifications,
  Overview,
  Profile,
  Wishlist,
} from "./dashboard-common";
import { OrdersList, OrderDetails } from "./dashboard-orders";
import { SellerListings, ListingForm } from "./dashboard-seller";
import {
  AdminCategories,
  AdminListings,
  AdminOrders,
  AdminReviews,
  AdminUsers,
  AdminUserDetails,
  Transactions,
} from "./dashboard-admin";
import { errorMessage } from "@/lib/api";
type Nav = { name: string; path: string; icon: LucideIcon };
const shared = [
  { name: "Notifications", path: "notifications", icon: Bell },
  { name: "Profile settings", path: "profile", icon: UserRound },
];
const buyer: Nav[] = [
  { name: "Overview", path: "", icon: LayoutDashboard },
  { name: "My orders", path: "orders", icon: ShoppingBag },
  { name: "Wishlist", path: "wishlist", icon: Heart },
  { name: "My reviews", path: "reviews", icon: Star },
  { name: "Become a seller", path: "become-seller", icon: Store },
  ...shared,
];
const seller: Nav[] = [
  { name: "Overview", path: "", icon: LayoutDashboard },
  { name: "My listings", path: "listings", icon: ClipboardList },
  { name: "Create listing", path: "listings/create", icon: PackagePlus },
  { name: "My sales", path: "sales", icon: Wallet },
  { name: "My purchases", path: "purchases", icon: ShoppingBag },
  { name: "Wishlist", path: "wishlist", icon: Heart },
  { name: "My reviews", path: "reviews", icon: Star },
  ...shared,
];
const pending: Nav[] = [
  { name: "Seller approval", path: "", icon: ShieldCheck },
  { name: "My purchases", path: "purchases", icon: ShoppingBag },
  { name: "Wishlist", path: "wishlist", icon: Heart },
  { name: "My reviews", path: "reviews", icon: Star },
  { name: "Application", path: "become-seller", icon: Store },
  ...shared,
];
const admin: Nav[] = [
  { name: "Overview", path: "", icon: LayoutDashboard },
  { name: "Manage users", path: "users", icon: Users },
  { name: "Manage sellers", path: "sellers", icon: Store },
  { name: "Manage listings", path: "listings", icon: ClipboardList },
  { name: "Manage categories", path: "categories", icon: Tags },
  { name: "Manage orders", path: "orders", icon: ShoppingBag },
  { name: "Transactions", path: "transactions", icon: Wallet },
  { name: "Manage reviews", path: "reviews", icon: Star },
  ...shared,
];
export default function Dashboard() {
  const { role, section } = useParams<{ role: string; section?: string[] }>(),
    path = usePathname(),
    router = useRouter();
  const { user, loading, error, logout } = useAuth();
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    if (!loading && !user && !error)
      router.replace(`/login?next=${encodeURIComponent(path)}`);
    else if (user && user.role !== role)
      router.replace(
        user.role === "seller" &&
          role === "user" &&
          path.includes("become-seller")
          ? "/dashboard/seller"
          : "/unauthorized",
      );
  }, [loading, user, error, role, path, router]);
  if (loading) return <Loading />;
  if (!user)
    return error ? (
      <div className="container page-section">
        <ErrorState message={error} />
        <Link href="/login" className="btn secondary">
          Sign in
        </Link>
      </div>
    ) : (
      <Loading />
    );
  if (user.role !== role) return <Loading />;
  const base = `/dashboard/${role}`,
    parts = section ?? [],
    key = parts[0] ?? "",
    approved = user.role === "seller" && user.sellerStatus === "approved";
  const nav =
    user.role === "admin"
      ? admin
      : user.role === "user"
        ? buyer
        : approved
          ? seller
          : pending;
  let content: ReactNode;
  if (!key) {
    content =
      user.role === "seller" && !approved ? (
        <ApplicationForm />
      ) : (
        <Overview role={user.role} />
      );
  } else if (key === "profile" && parts.length === 1) content = <Profile />;
  else if (key === "notifications" && parts.length === 1)
    content = <Notifications />;
  else if (user.role === "admin") {
    if (key === "users" && parts.length === 1) content = <AdminUsers />;
    else if (key === "users" && parts[1] && parts.length === 2)
      content = <AdminUserDetails id={parts[1]} />;
    else if (key === "sellers" && parts.length === 1)
      content = <AdminUsers sellers />;
    else if (key === "listings" && parts.length === 1)
      content = <AdminListings />;
    else if (key === "categories" && parts.length === 1)
      content = <AdminCategories />;
    else if (key === "orders" && parts.length === 1) content = <AdminOrders />;
    else if (key === "orders" && parts[1] && parts.length === 2)
      content = <OrderDetails id={parts[1]} base={`${base}/orders`} />;
    else if (key === "transactions" && parts.length === 1)
      content = <Transactions />;
    else if (key === "reviews" && parts.length === 1)
      content = <AdminReviews />;
  } else {
    if (key === "wishlist" && parts.length === 1) content = <Wishlist />;
    else if (key === "reviews" && parts.length === 1) content = <MyReviews />;
    else if (key === "become-seller" && parts.length === 1)
      content = <ApplicationForm />;
    else if (
      (role === "user" && key === "orders") ||
      (role === "seller" && key === "purchases") ||
      (approved && key === "sales")
    ) {
      content =
        parts[1] && parts.length === 2 ? (
          <OrderDetails id={parts[1]} base={`${base}/${key}`} />
        ) : parts.length === 1 ? (
          <OrdersList
            side={key === "sales" ? "sales" : "purchases"}
            base={`${base}/${key}`}
          />
        ) : undefined;
    } else if (approved && key === "listings") {
      content =
        parts.length === 1 ? (
          <SellerListings />
        ) : parts[1] === "create" && parts.length === 2 ? (
          <ListingForm />
        ) : parts[2] === "edit" && parts[1] && parts.length === 3 ? (
          <ListingForm id={parts[1]} />
        ) : undefined;
    }
  }
  return (
    <div className="dashboard-shell">
      {menu && (
        <button
          className="sidebar-overlay"
          onClick={() => setMenu(false)}
          aria-label="Close menu"
        />
      )}
      <aside className={`dashboard-sidebar ${menu ? "open" : ""}`}>
        <Logo />
        <div className="sidebar-role">{user.role} dashboard</div>
        <nav>
          {nav.map((n) => {
            const href = n.path ? `${base}/${n.path}` : base;
            const active =
              path === href ||
              (n.path &&
                path.startsWith(href + "/") &&
                !nav.some(
                  (other) =>
                    other.path.startsWith(n.path + "/") &&
                    path.startsWith(base + "/" + other.path),
                ));
            return (
              <Link
                key={n.path}
                href={href}
                onClick={() => setMenu(false)}
                className={active ? "active" : ""}
              >
                <n.icon size={19} />
                {n.name}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <Link href="/">
            <ArrowLeft size={19} /> Back to marketplace
          </Link>
          <button
            onClick={async () => {
              try {
                await logout();
                router.replace("/");
                toast.success("Signed out");
              } catch (e) {
                toast.error(errorMessage(e));
              }
            }}
          >
            <LogOut size={19} /> Logout
          </button>
        </div>
      </aside>
      <div className="dashboard-body">
        <header className="dashboard-header">
          <button
            className="dashboard-menu icon-btn"
            onClick={() => setMenu((v) => !v)}
            aria-label="Open dashboard menu"
          >
            {menu ? <X /> : <Menu />}
          </button>
          <strong>
            {user.role[0]?.toUpperCase() + user.role.slice(1)} dashboard
          </strong>
          <div className="dashboard-header-profile">
            <Link
              href={`${base}/notifications`}
              className="icon-btn"
              aria-label="Notifications"
            >
              <Bell size={21} />
            </Link>
            <Avatar user={user} />
            <div>
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </div>
          </div>
        </header>
        <div className="dashboard-content">
          {content ?? (
            <Empty
              title="Page unavailable"
              message="This route is not available for your account or role."
              action={
                <Link href={base} className="btn primary">
                  Dashboard home
                </Link>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
