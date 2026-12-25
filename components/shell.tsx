"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowRight,
  Menu,
  X,
  Search,
  ChevronDown,
  LogOut,
  ShoppingBag,
  UserRound,
  LayoutDashboard,
  Bell,
  Mail,
  MapPin,
  Instagram,
  Facebook,
  Send,
  Sparkles,
} from "lucide-react";
import { toast, Toaster } from "sonner";
import { AuthProvider, useAuth } from "./auth-provider";
import { Logo, Avatar, Photo } from "./ui";
import { api, errorMessage, json, money } from "@/lib/api";
import type { ProductSuggestion } from "@/lib/types";
const links = [
  ["Home", "/"],
  ["Browse Listings", "/listings"],
  ["Categories", "/categories"],
  ["About Us", "/about"],
  ["Contact", "/contact"],
];
export function Header() {
  const router = useRouter(),
    path = usePathname();
  const { user, loading, logout } = useAuth();
  const [menu, setMenu] = useState(false),
    [profile, setProfile] = useState(false),
    [search, setSearch] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    router.push(`/listings?q=${encodeURIComponent(search)}`);
    setMenu(false);
  }
  return (
    <header className="site-header">
      <div className="nav-primary container">
        <Logo />
        <form onSubmit={submit} className="nav-search">
          <Search size={18} />
          <input
            aria-label="Search listings"
            placeholder="Search phones, furniture, bikes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" aria-label="Submit search">
            <ArrowRight size={19} />
          </button>
        </form>
        <div className="nav-actions">
          {loading ? (
            <span className="loading loading-spinner" />
          ) : user ? (
            <>
              <Link
                href={`/dashboard/${user.role}/notifications`}
                aria-label="Notifications"
                className="icon-btn"
              >
                <Bell size={21} />
              </Link>
              <div className="profile-menu">
                <button
                  className="profile-toggle"
                  onClick={() => setProfile((v) => !v)}
                  aria-expanded={profile}
                >
                  <Avatar user={user} />
                  <ChevronDown size={15} />
                </button>
                {profile && (
                  <div className="dropdown-panel">
                    <strong>{user.name}</strong>
                    <small>{user.role}</small>
                    <Link
                      onClick={() => setProfile(false)}
                      href={`/dashboard/${user.role}`}
                    >
                      <LayoutDashboard size={17} /> Dashboard
                    </Link>
                    {user.role === "seller" && (
                      <Link
                        onClick={() => setProfile(false)}
                        href="/dashboard/seller/listings"
                      >
                        <ShoppingBag size={17} /> My Listings
                      </Link>
                    )}
                    {user.role !== "admin" && (
                      <Link
                        onClick={() => setProfile(false)}
                        href={`/dashboard/${user.role}/${user.role === "seller" ? "purchases" : "orders"}`}
                      >
                        <ShoppingBag size={17} /> My Orders
                      </Link>
                    )}
                    <Link
                      onClick={() => setProfile(false)}
                      href={`/dashboard/${user.role}/profile`}
                    >
                      <UserRound size={17} /> Profile Settings
                    </Link>
                    <button
                      onClick={async () => {
                        try {
                          await logout();
                          setProfile(false);
                          router.push("/");
                          toast.success("Signed out");
                        } catch (e) {
                          toast.error(errorMessage(e));
                        }
                      }}
                    >
                      <LogOut size={17} /> Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-login">
                Login
              </Link>
              <Link href="/register" className="btn primary">
                Register
              </Link>
            </>
          )}
          <button
            className="hamburger icon-btn"
            onClick={() => setMenu((v) => !v)}
            aria-label="Toggle menu"
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <div className={`nav-secondary ${menu ? "open" : ""}`}>
        <div className="container nav-links">
          {links.map(([title, href]) => (
            <Link
              key={href}
              onClick={() => setMenu(false)}
              href={href!}
              className={path === href ? "active" : ""}
            >
              {title}
            </Link>
          ))}
          <Link href="/become-seller" className="sell-link">
            <ShoppingBag size={17} /> Start selling
          </Link>
        </div>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="footer-main">
      <div className="container footer-grid">
        <div>
          <Logo />
          <p>
            Give good things a second life. Buy and sell pre-owned goods with a
            more trusted local community.
          </p>
          <div className="socials">
            <a href="https://www.facebook.com/" aria-label="Facebook">
              <Facebook size={20} />
            </a>
            <a href="https://www.instagram.com/" aria-label="Instagram">
              <Instagram size={20} />
            </a>
            <a href="https://x.com/" aria-label="X">
              𝕏
            </a>
          </div>
        </div>
        <div>
          <h4>Explore</h4>
          {links.map(([t, h]) => (
            <Link key={h} href={h!}>
              {t}
            </Link>
          ))}
        </div>
        <div>
          <h4>Help & information</h4>
          <Link href="/become-seller">Become a seller</Link>
          <Link href="/terms">Terms of use</Link>
          <Link href="/contact">Contact support</Link>
          <p>
            <Mail size={15} /> support@bechedaw.com
          </p>
          <p>
            <MapPin size={15} /> Dhaka, Bangladesh
          </p>
        </div>
        <div>
          <h4>Stay in the loop</h4>
          <p>Get marketplace updates and second-hand inspiration.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              toast.info("Newsletter preview only. No email is stored.");
            }}
            className="newsletter"
          >
            <input
              type="email"
              required
              placeholder="Your email"
              aria-label="Newsletter email"
            />
            <button aria-label="Subscribe">
              <ArrowRight size={20} />
            </button>
          </form>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>
          © {new Date().getFullYear()} Bechedaw.com. All rights reserved.
        </span>
        <span>Made for a more circular future.</span>
      </div>
    </footer>
  );
}
interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  listings?: ProductSuggestion[];
}
export function ChatAssistant() {
  const [open, setOpen] = useState(false),
    [draft, setDraft] = useState(""),
    [busy, setBusy] = useState(false),
    [messages, setMessages] = useState<ChatMessage[]>([
      {
        role: "assistant",
        text: "Hi! I'm Bechedaw Assistant. Tell me what you are looking for, your budget and location.",
      },
    ]);
  async function send(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    const next = [...messages, { role: "user" as const, text }];
    setMessages(next);
    setDraft("");
    setBusy(true);
    try {
      const result = await api<{
        answer: string;
        listings: ProductSuggestion[];
      }>(
        "/assistant",
        json("POST", {
          messages: next
            .slice(-12)
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      );
      setMessages([
        ...next,
        { role: "assistant", text: result.answer, listings: result.listings },
      ]);
    } catch (e) {
      setMessages([...next, { role: "assistant", text: errorMessage(e) }]);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        className="chat-launch"
        aria-label="Open Bechedaw Assistant"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? (
          <X size={25} />
        ) : (
          <>
            <Sparkles size={22} />
            <span>Ask Bechedaw</span>
          </>
        )}
      </button>
      {open && (
        <aside className="chat-panel">
          <header>
            <div>
              <Sparkles size={20} />
              <strong>Bechedaw Assistant</strong>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close assistant">
              <X size={20} />
            </button>
          </header>
          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={`bubble ${m.role}`}>
                <p>{m.text}</p>
                {m.listings?.map((item) => (
                  <Link
                    key={item._id}
                    className="chat-product"
                    href={`/listings/${item._id}`}
                    onClick={() => setOpen(false)}
                  >
                    <Photo src={item.images[0]} alt={item.title} />
                    <div>
                      <strong>{item.title}</strong>
                      <p>
                        {money(item.price)} · {item.location}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ))}
            {busy && (
              <div className="bubble assistant">
                <span className="loading loading-dots" /> Searching marketplace…
              </div>
            )}
          </div>
          <form onSubmit={send}>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={1500}
              placeholder="Ask about a product…"
              aria-label="Chat message"
            />
            <button disabled={busy || !draft.trim()} aria-label="Send message">
              <Send size={20} />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
function LayoutContainer({ children }: { children: ReactNode }) {
  const path = usePathname();
  const dashboard = path.startsWith("/dashboard");
  return (
    <>
      {!dashboard && <Header />}
      <main className={dashboard ? "dashboard-main" : "public-main"}>
        {children}
      </main>
      {!dashboard && <Footer />}
      <ChatAssistant />
      <Toaster richColors position="top-right" />
    </>
  );
}
export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <LayoutContainer>{children}</LayoutContainer>
    </AuthProvider>
  );
}
