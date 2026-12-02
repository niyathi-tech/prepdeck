import Sprout from './Sprout';

type Props = { label?: string; compact?: boolean };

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
      <Sprout className={`${compact ? 'h-8 w-8' : 'h-12 w-12'} origin-bottom animate-sway`} />
      <span className="sr-only">{label}</span>
    </div>
  );
}
