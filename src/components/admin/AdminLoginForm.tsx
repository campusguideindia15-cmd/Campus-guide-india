"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Loader2, Lock, ShieldAlert } from "lucide-react";
import { getClientAuth, hasFirebaseClientConfig } from "@/lib/firebase/client";
import { Button } from "@/components/ui/Button";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clientReady = hasFirebaseClientConfig();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!clientReady) {
      setError(
        "Firebase Client environment variables (NEXT_PUBLIC_FIREBASE_*) are not configured yet."
      );
      return;
    }

    setLoading(true);
    try {
      const auth = getClientAuth();
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      const idToken = await credential.user.getIdToken();

      const res = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        role?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || "Sign-in denied.");
        return;
      }

      router.push(data.role === "counsellor" ? "/admin/leads" : "/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Invalid credentials or unable to reach Firebase Auth."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-blue-800 text-white">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h1 className="font-heading text-xl font-bold text-slate-900">
            Admin Portal Sign-In
          </h1>
          <p className="text-xs text-slate-500">
            Allow-listed Campus Guide.india team members only
          </p>
        </div>
      </div>

      {!clientReady ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            Configure <code className="font-mono">NEXT_PUBLIC_FIREBASE_*</code>{" "}
            and server Admin credentials in <code className="font-mono">.env.local</code>,
            then run <code className="font-mono">npm run create-admin</code> to
            create your first <code className="font-mono">super_admin</code>.
          </span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="admin-email"
            className="block text-sm font-semibold text-slate-800"
          >
            Admin Email
          </label>
          <input
            id="admin-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@campusguideindia.in"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block text-sm font-semibold text-slate-800"
          >
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        {error ? (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-900"
          >
            {error}
          </div>
        ) : null}

        <Button
          type="submit"
          variant="primary"
          fullWidth
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Signing In...
            </>
          ) : (
            "Sign In to Dashboard"
          )}
        </Button>
      </form>
    </div>
  );
}
