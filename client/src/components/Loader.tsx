import { SproutShape } from './Sprout';

type Props = { label?: string; compact?: boolean };

// Drops fall onto the leaves one after another: [x, delay in seconds]
const DROPS = [
  [16, 0],
  [31, 0.45],
  [24, 0.9],
] as const;

// Page loaders sit in the middle of the screen, so they don't jump between auth and page loading.
// Compact ones stay inline inside a section.
export default function Loader({ label = 'Loading', compact }: Props) {
  return (
    <div
      role="status"
      className={
        compact
          ? 'flex justify-center py-6'
          : 'pointer-events-none fixed inset-0 flex items-center justify-center'
      }
    >
      <svg
        viewBox="0 0 48 72"
        fill="none"
        aria-hidden="true"
        className={compact ? 'h-12 w-8' : 'h-18 w-12'}
      >
        {DROPS.map(([x, delay]) => (
          <path
            key={x}
            d={`M${x} 4c0 0-3 4-3 6a3 3 0 0 0 6 0c0-2-3-6-3-6Z`}
            className="animate-shower fill-dew"
            style={{ animationDelay: `${delay}s` }}
          />
        ))}
        <g transform="translate(0 24)">
          <SproutShape />
        </g>
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  );
}
