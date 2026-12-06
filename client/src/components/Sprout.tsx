export default function Sprout({ className = 'h-12 w-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
      <SproutShape />
    </svg>
  );
}

// The drawing on its own, for use inside a bigger SVG (the loader)
export function SproutShape() {
  return (
    <>
      <path d="M24 40V22" className="stroke-moss" strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M24 27c-1-7-6-11-13-11 0 7 5 12 13 11Z"
        className="fill-moss-100 stroke-moss"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M24 23c1-7 6-11 13-11 0 7-5 12-13 11Z"
        className="fill-blush-100 stroke-blush"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M16 40h16" className="stroke-edge" strokeWidth="2.5" strokeLinecap="round" />
    </>
  );
}
