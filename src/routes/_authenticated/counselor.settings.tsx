import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  changeCounselorPassword,
  deleteCounselorAccount,
  getCounselorProfile,
  regenerateRecoveryCodes,
  regenerateRosterSlug,
  updateCounselorProfile,
} from "@/lib/counselor.functions";
import { signOutEverywhere } from "@/lib/session";
import { useQueryClient } from "@tanstack/react-query";
import { ScrollHeading } from "@/components/art/ScrollHeading";

export const Route = createFileRoute("/_authenticated/counselor/settings")({
  component: Settings,
});

function Settings() {
  const load = useServerFn(getCounselorProfile);
  const save = useServerFn(updateCounselorProfile);
  const changePw = useServerFn(changeCounselorPassword);
  const regenCodes = useServerFn(regenerateRecoveryCodes);
  const regenSlug = useServerFn(regenerateRosterSlug);
  const remove = useServerFn(deleteCounselorAccount);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [troopNumber, setTroopNumber] = useState("");
  const [troopName, setTroopName] = useState("");
  const [council, setCouncil] = useState("");
  const [slug, setSlug] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [codePassword, setCodePassword] = useState("");
  const [codes, setCodes] = useState<string[] | null>(null);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState("");

  useEffect(() => {
    load().then((result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setTroopNumber(result.profile.troop_number);
      setTroopName(result.profile.troop_name);
      setCouncil(result.profile.council);
      setSlug(result.profile.roster_slug);
    });
  }, [load]);

  const signInUrl = slug ? `${window.location.origin}/s/${slug}` : "";

  return (
    <main className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:px-8">
      <ScrollHeading>Camp office</ScrollHeading>
      <h1 className="text-4xl font-bold">Counselor settings</h1>

      <section className="card-paper space-y-4 p-6">
        <h2 className="text-2xl font-bold">Troop</h2>
        <div className="space-y-2">
          <Label htmlFor="tn">Troop number</Label>
          <Input id="tn" value={troopNumber} onChange={(e) => setTroopNumber(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="tname">Troop name</Label>
          <Input id="tname" value={troopName} onChange={(e) => setTroopName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="council">Council</Label>
          <Input id="council" value={council} onChange={(e) => setCouncil(e.target.value)} />
        </div>
        <Button
          onClick={async () => {
            const result = await save({ data: { troopNumber, troopName, council } });
            if (!result.ok) toast.error(result.error);
            else toast.success("Troop details saved");
          }}
        >
          Save troop details
        </Button>
      </section>

      <section className="card-paper space-y-4 p-6">
        <h2 className="text-2xl font-bold">Scout sign-in link</h2>
        <p className="text-sm text-muted-foreground">
          Share this link with your Scouts. They tap their initials and enter a 4-digit PIN.
          Regenerating the link stops the old one from working.
        </p>
        <p className="break-all font-mono text-sm">{signInUrl || "Loading…"}</p>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={async () => {
              await navigator.clipboard.writeText(signInUrl);
              toast.success("Link copied");
            }}
          >
            Copy link
          </Button>
          <Button variant="outline" onClick={() => window.print()}>
            Print link
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              if (!confirm("Regenerate the Scout sign-in link? The old link will stop working."))
                return;
              const result = await regenSlug();
              if (!result.ok) toast.error(result.error);
              else {
                setSlug(result.rosterSlug);
                toast.success("New sign-in link created");
              }
            }}
          >
            Regenerate link
          </Button>
        </div>
        <div className="hidden print:block">
          <p className="text-xl font-bold">Scout sign-in</p>
          <p>{signInUrl}</p>
        </div>
      </section>

      <section className="card-paper space-y-4 p-6">
        <h2 className="text-2xl font-bold">Change password</h2>
        <Input
          type="password"
          placeholder="Current password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
        />
        <Input
          type="password"
          placeholder="New password (12+ characters)"
          minLength={12}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
        <Button
          onClick={async () => {
            const result = await changePw({ data: { currentPassword, newPassword } });
            if (!result.ok) toast.error(result.error);
            else {
              toast.success("Password changed");
              setCurrentPassword("");
              setNewPassword("");
            }
          }}
        >
          Change password
        </Button>
      </section>

      <section className="card-paper space-y-4 p-6">
        <h2 className="text-2xl font-bold">Recovery codes</h2>
        <p className="text-sm text-muted-foreground">
          Re-enter your password to replace all recovery codes. Old codes stop working.
        </p>
        <Input
          type="password"
          placeholder="Password"
          value={codePassword}
          onChange={(e) => setCodePassword(e.target.value)}
        />
        <Button
          onClick={async () => {
            const result = await regenCodes({ data: { password: codePassword } });
            if (!result.ok) toast.error(result.error);
            else {
              setCodes(result.recoveryCodes);
              setCodePassword("");
            }
          }}
        >
          Generate new recovery codes
        </Button>
        {codes && (
          <ul className="grid gap-1 font-mono">
            {codes.map((code) => (
              <li key={code}>{code}</li>
            ))}
          </ul>
        )}
      </section>

      <section className="card-paper space-y-4 p-6">
        <h2 className="text-2xl font-bold">Delete counselor account</h2>
        <p className="text-sm text-muted-foreground">
          This permanently deletes your account, every Scout on your roster, and those Scouts'
          answers and sign-offs.
        </p>
        <Input
          type="password"
          placeholder="Password"
          value={deletePassword}
          onChange={(e) => setDeletePassword(e.target.value)}
        />
        <Input
          placeholder="Type DELETE to confirm"
          value={deleteConfirm}
          onChange={(e) => setDeleteConfirm(e.target.value)}
        />
        <Button
          variant="destructive"
          onClick={async () => {
            if (deleteConfirm !== "DELETE") {
              toast.error("Type DELETE to confirm.");
              return;
            }
            if (!confirm("Permanently delete your counselor account and all of your Scouts?"))
              return;
            const result = await remove({ data: { password: deletePassword, confirm: "DELETE" } });
            if (!result.ok) {
              toast.error(result.error);
              return;
            }
            await signOutEverywhere(qc);
            navigate({ to: "/" });
          }}
        >
          Delete my account
        </Button>
      </section>
    </main>
  );
}
