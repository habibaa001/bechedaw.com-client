"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, ShieldCheck, ShoppingBag, Store } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "./auth-provider";
import { fileData, errorMessage } from "@/lib/api";
import { Loading, Photo } from "./ui";
export function AuthPage({ register = false }: { register?: boolean }) {
  const auth = useAuth(),
    router = useRouter(),
    params = useSearchParams();
  const [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [image, setImage] = useState(""),
    [intent, setIntent] = useState<"buy" | "sell">("buy"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (register && !image) {
      setError("Upload a profile image.");
      return;
    }
    if (
      register &&
      (!/[A-Z]/.test(password) ||
        !/[a-z]/.test(password) ||
        password.length < 6)
    ) {
      setError(
        "Password needs at least six characters, one uppercase and one lowercase letter.",
      );
      return;
    }
    setBusy(true);
    try {
      const user = register
        ? await auth.register({
            name,
            email,
            password,
            image,
            registrationIntent: intent,
          })
        : await auth.login(email, password);
      toast.success(register ? "Account created" : "Welcome back");
      const next = params.get("next");
      router.replace(
        next?.startsWith("/") && !next.startsWith("//") && !next.includes("\\")
          ? next
          : `/dashboard/${user.role}`,
      );
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  if (auth.loading) return <Loading />;
  return (
    <div className="container auth-layout">
      <div className="auth-visual">
        <Photo src="/media/hero.jpg" alt="Shopping in a local marketplace" />
        <div>
          <h2>
            Find something good.
            <br />
            Give something good.
          </h2>
          <p>Join a safer community for second-hand shopping.</p>
        </div>
      </div>
      <form className="auth-form" onSubmit={submit}>
        <span className="eyebrow">
          WELCOME {register ? "TO BECHEDAW" : "BACK"}
        </span>
        <h1>{register ? "Create your account" : "Sign in"}</h1>
        <p>
          {register
            ? "Choose how you want to use Bechedaw.com."
            : "Enter your registered email and password."}
        </p>
        {register && (
          <>
            <div className="role-options">
              <button
                className={intent === "buy" ? "selected" : ""}
                type="button"
                onClick={() => setIntent("buy")}
              >
                <ShoppingBag size={23} />
                <strong>I want to Buy</strong>
                <small>Find pre-owned goods</small>
              </button>
              <button
                className={intent === "sell" ? "selected" : ""}
                type="button"
                onClick={() => setIntent("sell")}
              >
                <Store size={23} />
                <strong>I want to Sell</strong>
                <small>Admin approval required</small>
              </button>
            </div>
            <label>
              Full name
              <input
                autoComplete="name"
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
                  const file = e.target.files?.[0];
                  if (file)
                    try {
                      setImage(await fileData(file));
                      setError("");
                    } catch (e) {
                      setImage("");
                      setError(errorMessage(e));
                    }
                }}
              />
              {image && (
                <Photo
                  src={image}
                  alt="Profile preview"
                  className="preview-avatar"
                />
              )}
            </label>
          </>
        )}
        <label>
          Email
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label>
          Password
          <input
            type="password"
            autoComplete={register ? "new-password" : "current-password"}
            required
            minLength={register ? 6 : 1}
            maxLength={128}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {register && (
          <small>
            At least 6 characters, with uppercase and lowercase letters.
          </small>
        )}
        {error && <div className="form-error">{error}</div>}
        {auth.error && <div className="form-error">{auth.error}</div>}
        <button className="btn primary full large" disabled={busy}>
          {busy ? "Please wait…" : register ? "Create account" : "Sign in"}
          <ArrowRight size={18} />
        </button>
        <div className="auth-switch">
          {register ? "Already have an account?" : "New to Bechedaw?"}{" "}
          <Link href={register ? "/login" : "/register"}>
            {register ? "Sign in" : "Create account"}
          </Link>
        </div>
        <p className="secure-note">
          <ShieldCheck size={17} /> Your account is protected with secure
          authentication.
        </p>
      </form>
    </div>
  );
}
