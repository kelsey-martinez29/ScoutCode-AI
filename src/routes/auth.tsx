import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthShell } from "@/components/AuthShell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Scout sign in — ScoutCode AI" },
      {
        name: "description",
        content: "Scouts sign in with the link from their counselor, then a 4-digit PIN.",
      },
    ],
  }),
  component: ScoutAuth,
});

function ScoutAuth() {
  return (
    <AuthShell
      scene="scout"
      title="Welcome, Scout!"
      subtitle="Use the sign-in link from your counselor."
    >
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Scout sign in</h2>
        <p>
          Your counselor will give you a sign-in link. Open that link, tap your initials, and enter
          your 4-digit PIN. You do not type an account ID.
        </p>
        <Button asChild size="xl" className="w-full">
          <Link to="/">Back home</Link>
        </Button>
      </div>
    </AuthShell>
  );
}
