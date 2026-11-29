import Sprout from './Sprout';

type Props = { label?: string; fullScreen?: boolean; compact?: boolean };

export default function Loader({ label = 'Loading', fullScreen, compact }: Props) {
  return (
    <div
      role="status"
      className={`flex items-center justify-center ${fullScreen ? 'min-h-screen' : compact ? 'py-6' : 'py-16'}`}
    >
      <Sprout className={`${compact ? 'h-8 w-8' : 'h-12 w-12'} origin-bottom animate-sway`} />
      <span className="sr-only">{label}</span>
    </div>
  );
}
