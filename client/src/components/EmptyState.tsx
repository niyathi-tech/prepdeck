import type { ReactNode } from 'react';
import Sprout from './Sprout';

export default function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-12 text-center text-ink-muted">
      <Sprout />
      <p className="mt-4">{children}</p>
    </div>
  );
}
