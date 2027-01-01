import { Link } from "@tanstack/react-router";
import { ScoutCodeCrest } from "@/components/decor/Ornaments";

export function Brand({ to = "/" }: { to?: "/" | "/scout" | "/counselor" }) {
  return (
    <Link to={to} className="flex items-center gap-3 rounded-sm focus-visible:outline-offset-4">
      <ScoutCodeCrest className="size-11 shrink-0" />
      <span className="leading-tight">
        <span className="block font-display text-lg font-bold tracking-wide">ScoutCode AI</span>
        <span className="block text-xs opacity-80">Troop 99 · Programming Merit Badge</span>
      </span>
    </Link>
  );
}

export function Disclaimer() {
  return (
    <p className="text-xs text-muted-foreground">
      An independent Troop 99 learning tool. Not an official Scouting America website or product. Lessons are
      original and map to the Programming merit badge requirements; consult the official requirements and your
      counselor.
    </p>
  );
}
