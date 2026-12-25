"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "../../../lib/supabase/browser";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/admin";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) throw signInError;

      // Verify admin authorization server-side.
      const res = await fetch("/api/admin/session", { cache: "no-store" });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body?.isAdmin) {
        await supabase.auth.signOut();
        throw new Error(body?.error || "This account is not authorized for admin access.");
      }

      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err?.message || "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-root">
      <div className="admin-login-wrap">
        <div className="admin-login-card">
          <div className="admin-login-brand">
            <span className="admin-brand-mark">YK</span>
            <span className="admin-brand-text">
              <strong>Yosef Kebede</strong>
              <small>Portfolio Admin</small>
            </span>
          </div>
          <p className="admin-eyebrow">Secure Access</p>
          <h1>Welcome back</h1>
          <p>Sign in to manage your portfolio content, projects, services, and client inquiries.</p>

          {error && <div className="admin-alert admin-alert-error" role="alert">{error}</div>}

          <form className="admin-login-form" onSubmit={onSubmit}>
            <div className="admin-field">
              <label htmlFor="admin-email">Email</label>
              <input
                id="admin-email"
                className="admin-input"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="admin-password">Password</label>
              <input
                id="admin-password"
                className="admin-input"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
            </div>
            <button type="submit" className="admin-btn admin-btn-primary" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="admin-login-note">
            Private administrator access only. Public registration is disabled.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="admin-root"><div className="admin-login-wrap"><div className="admin-login-card"><p>Loading...</p></div></div></div>}>
      <LoginForm />
    </Suspense>
  );
}
