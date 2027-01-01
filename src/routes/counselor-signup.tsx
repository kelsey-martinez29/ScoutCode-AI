import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AuthShell } from "@/components/AuthShell";
import { TurnstileField } from "@/components/TurnstileField";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { counselorSignup } from "@/lib/auth.functions";

export const Route = createFileRoute("/counselor-signup")({
  head: () => ({
    meta: [
      { title: "Counselor sign up — ScoutCode AI" },
      { name: "description", content: "Create a counselor account for ScoutCode AI." },
    ],
  }),
  component: CounselorSignup,
});

function CounselorSignup() {
  const signup = useServerFn(counselorSignup);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [troopNumber, setTroopNumber] = useState("");
  const [troopName, setTroopName] = useState("");
  const [council, setCouncil] = useState("");
  const [attestation, setAttestation] = useState(false);
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [codes, setCodes] = useState<string[] | null>(null);
  const onToken = useCallback((value: string) => setToken(value), []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== password2) return setError("Passwords don't match.");
    if (!attestation) return setError("Confirm the counselor attestation to continue.");
    try {
      const result = await signup({
        data: {
          email,
          password,
          troopNumber,
          troopName,
          council,
          attestation: true,
          turnstileToken: token || undefined,
        },
      });
      if (!result.ok) return setError(result.error);
      setCodes(result.recoveryCodes);
    } catch {
      setError("Could not create the counselor account.");
    } finally {
      setResetKey((n) => n + 1);
      setToken("");
    }
  }

  return (
    <AuthShell
      title="Counselor sign up"
      subtitle="Create your own counselor account. Each counselor sees only their own Scouts."
    >
      {codes ? (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Save these recovery codes</h2>
          <p>They are shown once. Each code works one time if you forget your password.</p>
          <ul className="grid gap-1 font-mono">
            {codes.map((code) => (
              <li key={code}>{code}</li>
            ))}
          </ul>
          <Button asChild size="xl" className="w-full">
            <Link to="/counselor-login">Go to counselor sign in</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <h2 className="text-2xl font-bold">Create counselor account</h2>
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
            <Label htmlFor="pw">Password (12+ characters)</Label>
            <Input
              id="pw"
              type="password"
              minLength={12}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pw2">Confirm password</Label>
            <Input
              id="pw2"
              type="password"
              minLength={12}
              value={password2}
              onChange={(e) => setPassword2(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tn">Troop number</Label>
            <Input
              id="tn"
              value={troopNumber}
              onChange={(e) => setTroopNumber(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tname">Troop name</Label>
            <Input
              id="tname"
              value={troopName}
              onChange={(e) => setTroopName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="council">Council</Label>
            <Input
              id="council"
              value={council}
              onChange={(e) => setCouncil(e.target.value)}
              required
            />
          </div>
          <label className="flex items-start gap-3 text-sm">
            <Checkbox checked={attestation} onCheckedChange={(v) => setAttestation(v === true)} />
            <span>
              I am a registered Scouting America merit badge counselor or troop leader, and I will
              enter only Scout initials.
            </span>
          </label>
          <TurnstileField action="signup" onToken={onToken} resetKey={resetKey} />
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" size="xl" className="w-full">
            Create account
          </Button>
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/counselor-login" className="underline">
              Sign in
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
