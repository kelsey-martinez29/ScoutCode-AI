import { formatExactLocal, formatLastActive } from "@/lib/scout-activity";

export function LastActive({ at }: { at: string | null | undefined }) {
  if (!at) return <span>Not started yet</span>;
  return (
    <time dateTime={at} title={formatExactLocal(at)}>
      {formatLastActive(at)}
    </time>
  );
}
