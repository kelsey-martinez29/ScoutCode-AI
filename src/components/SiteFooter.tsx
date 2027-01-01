import { Disclaimer } from "@/components/Brand";
import { ArtPicture } from "@/components/art/ArtPicture";
import { RopeDivider } from "@/components/decor/Ornaments";

export function SiteFooter({ band = false }: { band?: boolean }) {
  if (band) {
    return (
      <footer className="site-footer-band no-print mt-auto">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:px-8">
          <div className="flex items-center gap-3 text-forest-foreground/90">
            <ArtPicture
              name="compass-brass"
              alt=""
              decorative
              lazy
              imgClassName="h-10 w-auto"
            />
            <RopeDivider className="h-4 flex-1 text-brass" />
            <ArtPicture name="lantern" alt="" decorative lazy imgClassName="h-10 w-auto" />
          </div>
          <p className="text-xs text-forest-foreground/90">
            An independent learning tool. Not an official Scouting America website or product. Lessons
            are original and map to the Programming merit badge requirements; consult the official requirements
            and your counselor.
          </p>
        </div>
      </footer>
    );
  }
  return (
    <footer className="no-print mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <Disclaimer />
    </footer>
  );
}
