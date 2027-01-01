import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AuthShell } from "@/components/AuthShell";
import { TurnstileField } from "@/components/TurnstileField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { counselorLogin } from "@/lib/auth.functions";
import { supabase } from "@/integrations/supabase/client";
import { markSignedIn } from "@/components/IdleSignOut";

export const Route = createFileRoute("/counselor-login")({
  head: () => ({
    meta: [
      { title: "Counselor sign in — ScoutCode AI" },
      { name: "description", content: "Merit badge counselor sign in for ScoutCode AI." },
    ],
  }),
  component: CounselorAuth,
});

function CounselorAuth() {
  const login = useServerFn(counselorLogin);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const onToken = useCallback((value: string) => setToken(value), []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await login({ data: { email, password, turnstileToken: token || undefined } });
      if (!r.ok) return setError(r.error);
      await supabase.auth.setSession({
        access_token: r.access_token,
        refresh_token: r.refresh_token,
      });
      markSignedIn();
      navigate({ to: "/counselor" });
    } catch {
      setError("Sign-in failed. Please try again.");
    } finally {
      setBusy(false);
      setResetKey((n) => n + 1);
      setToken("");
    }
  }

  return (
    <AuthShell
      title="Counselor portal"
      subtitle="Review answers, sign off demonstrations, and manage your roster."
    >
      <form onSubmit={submit} className="space-y-6">
        <h2 className="text-2xl font-bold">Counselor sign in</h2>
        <div className="space-y-2">
          <Label htmlFor="email" className="text-base">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-12 text-lg"
            required
            autoComplete="username"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pw" className="text-base">
            Password
          </Label>
          <Input
            id="pw"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-12 text-lg"
            required
            autoComplete="current-password"
          />
        </div>
        <TurnstileField action="login" onToken={onToken} resetKey={resetKey} />
        {error && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" size="xl" className="w-full" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </Button>
        <p className="text-sm text-muted-foreground">
          <Link to="/counselor-signup" className="underline">
            Create a counselor account
          </Link>
          {" · "}
          <Link to="/counselor-recover" className="underline">
            Forgot password? Use a recovery code
          </Link>
        </p>
        <p className="text-sm text-muted-foreground">
          <Link to="/" className="underline">
            Back home
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
