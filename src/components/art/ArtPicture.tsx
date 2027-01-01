import { ART, type ArtName } from "./assets";

type ArtPictureProps = {
  name: ArtName;
  alt: string;
  decorative?: boolean;
  lazy?: boolean;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  srcSetWebp?: string;
  srcSetFallback?: string;
  fetchPriority?: "high" | "low" | "auto";
};

export function ArtPicture({
  name,
  alt,
  decorative = false,
  lazy = false,
  className,
  imgClassName,
  sizes,
  srcSetWebp,
  srcSetFallback,
  fetchPriority,
}: ArtPictureProps) {
  const meta = ART[name];
  const fallback = `/art/${name}.${meta.fallback}`;
  const webp = `/art/${name}.webp`;

  return (
    <picture className={className}>
      <source type="image/webp" srcSet={srcSetWebp ?? webp} sizes={sizes} />
      {srcSetFallback ? <source srcSet={srcSetFallback} sizes={sizes} /> : null}
      <img
        src={fallback}
        alt={decorative ? "" : alt}
        aria-hidden={decorative ? true : undefined}
        width={meta.width}
        height={meta.height}
        loading={lazy ? "lazy" : "eager"}
        decoding="async"
        fetchPriority={fetchPriority}
        className={imgClassName}
      />
    </picture>
  );
}
