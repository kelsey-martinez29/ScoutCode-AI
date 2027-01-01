import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AuthShell } from "@/components/AuthShell";
import { ArtPicture } from "@/components/art/ArtPicture";
import { TurnstileField } from "@/components/TurnstileField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { rosterSignInList, scoutPinLogin } from "@/lib/auth.functions";
import { supabase } from "@/integrations/supabase/client";
import { markSignedIn } from "@/components/IdleSignOut";

export const Route = createFileRoute("/s/$slug")({
  head: () => ({
    meta: [{ title: "Scout sign in — ScoutCode AI" }],
  }),
  component: ScoutRosterSignIn,
});

function ScoutRosterSignIn() {
  const { slug } = Route.useParams();
  const list = useServerFn(rosterSignInList);
  const login = useServerFn(scoutPinLogin);
  const navigate = useNavigate();
  const [scouts, setScouts] = useState<{ id: string; label: string }[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [picked, setPicked] = useState<{ id: string; label: string } | null>(null);
  const [pin, setPin] = useState("");
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const onToken = useCallback((value: string) => setToken(value), []);

  useEffect(() => {
    list({ data: { slug } })
      .then((result) => {
        if (!result.ok) setLoadError(result.error);
        else setScouts(result.scouts);
      })
      .catch(() => setLoadError("Could not load this sign-in page."));
  }, [list, slug]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!picked) return;
    setBusy(true);
    setError(null);
    try {
      const result = await login({
        data: { slug, scoutId: picked.id, pin, turnstileToken: token || undefined },
      });
      if (!result.ok) return setError(result.error);
      await supabase.auth.setSession({
        access_token: result.access_token,
        refresh_token: result.refresh_token,
      });
      markSignedIn();
      navigate({ to: "/scout" });
    } catch {
      setError("Sign-in failed. Try again.");
    } finally {
      setBusy(false);
      setPin("");
      setResetKey((n) => n + 1);
      setToken("");
    }
  }

  return (
    <AuthShell
      scene="scout"
      title="Welcome, Scout!"
      subtitle="Tap your initials, then enter your 4-digit PIN."
    >
      {loadError ? (
        <p role="alert">{loadError}</p>
      ) : !scouts ? (
        <p>Loading…</p>
      ) : !picked ? (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Who are you?</h2>
          {scouts.length === 0 ? (
            <div className="empty-trail rounded-sm bg-amber-soft p-4 text-amber-foreground">
              <ArtPicture
                name="lantern"
                alt=""
                decorative
                imgClassName="empty-trail-lantern"
              />
              <p>No active Scouts are on this roster yet. Ask your counselor.</p>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-3">
              {scouts.map((scout) => (
                <li key={scout.id}>
                  <Button
                    type="button"
                    size="xl"
                    variant="outline"
                    className="h-16 w-full text-xl"
                    onClick={() => setPicked(scout)}
                  >
                    {scout.label}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <h2 className="text-2xl font-bold">{picked.label}</h2>
          <div className="space-y-2">
            <Label htmlFor="pin" className="text-base">
              4-digit PIN
            </Label>
            <Input
              id="pin"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              className="h-16 text-center font-mono text-3xl tracking-[0.4em]"
              required
            />
          </div>
          <TurnstileField action="pin" onToken={onToken} resetKey={resetKey} />
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" size="xl" className="w-full" disabled={busy || pin.length !== 4}>
            {busy ? "Signing in…" : "Sign in"}
          </Button>
          <Button type="button" variant="ghost" className="h-12 w-full" onClick={() => setPicked(null)}>
            Back to initials
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
