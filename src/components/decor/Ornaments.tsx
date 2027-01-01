import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { title?: string };

function Svg({ title, children, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden={title ? undefined : true} role={title ? "img" : undefined} {...props}>
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

/** Original ScoutCode crest: compass, pines, and code brackets. Not an official insignia. */
export function ScoutCodeCrest({ className, title = "ScoutCode crest" }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} role="img" aria-label={title}>
      <circle cx="40" cy="40" r="38" fill="#1e4632" />
      <circle cx="40" cy="40" r="34.5" fill="none" stroke="#c4a15a" strokeWidth="1.6" />
      <circle cx="40" cy="40" r="31" fill="none" stroke="#f3ead6" strokeOpacity="0.35" strokeWidth="0.8" />
      <path d="M40 12.5 43.2 28 40 25.6 36.8 28Z" fill="#c4a15a" />
      <path d="M40 67.5 36.8 52 40 54.4 43.2 52Z" fill="#f3ead6" />
      <path d="M12.5 40 28 36.8 25.6 40 28 43.2Z" fill="#f3ead6" />
      <path d="M67.5 40 52 43.2 54.4 40 52 36.8Z" fill="#c4a15a" />
      <circle cx="40" cy="40" r="7.5" fill="#143226" stroke="#c4a15a" strokeWidth="1.4" />
      <circle cx="40" cy="40" r="2.2" fill="#f3ead6" />
      <path d="M18 50.5 22 42l4 8.5H18Zm6.5 0L28 44.5 31.5 50.5h-7Z" fill="#dce8df" />
      <path d="M48.5 50.5 52 42l4 8.5h-7.5Zm6.5 0L58.5 44.5 62 50.5h-7Z" fill="#dce8df" />
      <path d="M27 58.5h6.5M46.5 58.5H53" stroke="#c4a15a" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M30.5 56.2 27.8 58.5l2.7 2.3M49.5 56.2l2.7 2.3-2.7 2.3" stroke="#f3ead6" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CompassRose({ className, title }: IconProps) {
  return (
    <Svg className={className} {...(title ? { title } : {})} viewBox="0 0 64 64">
      <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="32" cy="32" r="22" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
      <path d="M32 8 36 28 32 24.5 28 28Z" fill="currentColor" />
      <path d="M32 56 28 36 32 39.5 36 36Z" fill="currentColor" opacity="0.7" />
      <path d="M8 32 28 28 24.5 32 28 36Z" fill="currentColor" opacity="0.7" />
      <path d="M56 32 36 36 39.5 32 36 28Z" fill="currentColor" />
      <circle cx="32" cy="32" r="3.2" fill="currentColor" />
    </Svg>
  );
}

export function PineTrees({ className, title }: IconProps) {
  return (
    <Svg className={className} {...(title ? { title } : {})}>
      <path d="M20 50h8L24 38l5 1.5L24 28l4.5 1.2L24 18l-4.5 11.2L24 28l-5 11.5L24 38Z" fill="currentColor" />
      <path d="M36 52h10l-5-12 6 1.8L42 30l5.5 1.4L42 18l-5.5 13.4L42 30l-5 11.8L42 40Z" fill="currentColor" opacity="0.85" />
      <path d="M10 54h44" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </Svg>
  );
}

export function CanoePaddle({ className, title }: IconProps) {
  return (
    <Svg className={className} {...(title ? { title } : {})}>
      <path d="M10 40c8 8 36 8 44 0-6 6-38 6-44 0Z" fill="currentColor" />
      <path d="M12 38c10-6 30-6 40 0" stroke="currentColor" strokeWidth="1.6" />
      <path d="M42 14c4 1 8 6 8 10-3-1-7-1-10 1l-16 22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M46 12c3 2 6 6 5 9-2-2-5-3-8-2Z" fill="currentColor" />
    </Svg>
  );
}

export function Campfire({ className, title }: IconProps) {
  return (
    <Svg className={className} {...(title ? { title } : {})}>
      <path d="M32 14c2 8-6 10-4 18 6-4 8-10 4-18Z" fill="currentColor" />
      <path d="M26 28c-2 6 2 10 6 12 6-3 8-8 4-14-2 4-6 4-10 2Z" fill="currentColor" opacity="0.8" />
      <path d="M18 48 32 40l14 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 52h32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

export function Lantern({ className, title }: IconProps) {
  return (
    <Svg className={className} {...(title ? { title } : {})}>
      <path d="M26 12h12v4H26z" fill="currentColor" />
      <path d="M24 16h16l4 8v22H20V24Z" stroke="currentColor" strokeWidth="1.8" />
      <path d="M28 28h8v12h-8z" fill="currentColor" opacity="0.35" />
      <path d="M22 50h20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M32 8v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  );
}

export function RopeDivider({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 16" className={className} aria-hidden>
      <path
        d="M4 8c12-6 20 6 32 0s20 6 32 0 20 6 32 0 20 6 32 0 20 6 32 0 20 6 32 0 20 6 32 0 20 6 32 0 20 6 32 0 16-4 24 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TopoBand({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 640 80" className={className} aria-hidden preserveAspectRatio="none">
      <path d="M0 28c80-18 140 16 220-4s150-22 240 8 120 10 180-6" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M0 46c70-14 150 12 230-2s140-18 230 6 110 8 180-8" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M0 64c90-16 130 10 220-4s160-14 250 8 110 6 170-6" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function ParchmentEdge({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 640 18" className={className} aria-hidden preserveAspectRatio="none">
      <path
        d="M0 8c20-8 36 6 56 0s34 8 54 1 38-8 58 1 36 7 56-1 40-8 60 0 34 8 54 1 38-8 58 1 36 7 56-1 40-8 60 0 34 8 54 0 28-6 44 2v10H0Z"
        fill="currentColor"
      />
    </svg>
  );
}
