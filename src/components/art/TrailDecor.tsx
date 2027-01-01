import type { ReactNode } from "react";
import { ArtPicture } from "./ArtPicture";

export function CounselorTrailDecor() {
  return (
    <div className="counselor-trail-decor no-print" aria-hidden>
      <ArtPicture name="compass-brass" alt="" decorative imgClassName="decor-compass" />
      <ArtPicture name="spyglass" alt="" decorative imgClassName="decor-spyglass" />
      <ArtPicture name="rolled-map" alt="" decorative imgClassName="decor-map" />
      <ArtPicture name="lantern" alt="" decorative imgClassName="decor-lantern" />
    </div>
  );
}

export function CampfireBanner({
  alt = "A scoutmaster and three teens sit around a campfire with a flowchart journal and a laptop.",
}: {
  alt?: string;
}) {
  return (
    <figure className="campfire-banner no-print">
      <ArtPicture
        name="scoutmaster-campfire"
        alt={alt}
        sizes="(max-width: 640px) 100vw, 1100px"
        srcSetWebp="/art/scoutmaster-campfire-800.webp 800w, /art/scoutmaster-campfire.webp 1200w"
        srcSetFallback="/art/scoutmaster-campfire-800.jpg 800w, /art/scoutmaster-campfire.jpg 1200w"
        imgClassName="campfire-banner-img"
      />
    </figure>
  );
}

export function EmptyTrail({
  kind = "hiker",
  children,
}: {
  kind?: "hiker" | "lantern";
  children: ReactNode;
}) {
  return (
    <div className="empty-trail card-paper">
      <ArtPicture
        name={kind === "lantern" ? "lantern" : "scoutmaster-hiker"}
        alt=""
        decorative
        lazy
        imgClassName={kind === "lantern" ? "empty-trail-lantern" : "empty-trail-hiker"}
      />
      <div>{children}</div>
    </div>
  );
}
