import type { ReactNode } from "react";
import { ArtPicture } from "./ArtPicture";

export function ScrollHeading({
  children,
  as: Tag = "p",
  className = "",
}: {
  children: ReactNode;
  as?: "p" | "h1" | "h2";
  className?: string;
}) {
  return (
    <div className={`scroll-heading ${className}`.trim()}>
      <ArtPicture
        name="scroll-banner"
        alt=""
        decorative
        imgClassName="scroll-heading-art"
      />
      <Tag className="scroll-heading-text">{children}</Tag>
    </div>
  );
}
