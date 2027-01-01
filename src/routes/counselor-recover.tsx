import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AuthShell } from "@/components/AuthShell";
import { TurnstileField } from "@/components/TurnstileField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { recoverCounselorPassword } from "@/lib/auth.functions";

export const Route = createFileRoute("/counselor-recover")({
  head: () => ({
    meta: [{ title: "Reset counselor password — ScoutCode AI" }],
  }),
  component: Recover,
});

function Recover() {
  const recover = useServerFn(recoverCounselorPassword);
  const [email, setEmail] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const onToken = useCallback((value: string) => setToken(value), []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const result = await recover({
        data: { email, recoveryCode, password, turnstileToken: token || undefined },
      });
      if (!result.ok) return setError(result.error);
      setDone(true);
    } catch {
      setError("Could not reset the password.");
    } finally {
      setResetKey((n) => n + 1);
      setToken("");
    }
  }

  return (
    <AuthShell
      title="Forgot password?"
      subtitle="Use a one-time recovery code. Email reset is not used."
    >
      {done ? (
        <div className="space-y-4">
          <p>Password updated. Sign in with the new password.</p>
          <Button asChild className="w-full">
            <Link to="/counselor-login">Counselor sign in</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="code">Recovery code</Label>
            <Input
              id="code"
              value={recoveryCode}
              onChange={(e) => setRecoveryCode(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pw">New password (12+ characters)</Label>
            <Input
              id="pw"
              type="password"
              minLength={12}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <TurnstileField action="recover" onToken={onToken} resetKey={resetKey} />
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full">
            Reset password
          </Button>
          <p className="text-sm text-muted-foreground">
            <Link to="/counselor-login" className="underline">
              Back to counselor sign in
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
