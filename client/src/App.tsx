import { useQuery } from '@tanstack/react-query';
import { Route, Routes } from 'react-router';
import { api } from './lib/api';

type Health = { status: string; database?: string };

function StatusDot({ ok, loading }: { ok: boolean; loading: boolean }) {
  const color = loading ? 'bg-gray-400' : ok ? 'bg-green-500' : 'bg-red-500';
  return <span className={`inline-block h-2.5 w-2.5 rounded-full ${color}`} aria-hidden />;
}

function Home() {
  const server = useQuery({ queryKey: ['health'], queryFn: () => api<Health>('/health') });
  const db = useQuery({ queryKey: ['health', 'db'], queryFn: () => api<Health>('/health/db') });

  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-4xl font-bold tracking-tight">PrepDeck</h1>
      <p className="mt-3 text-lg text-gray-600">
        Interview-prep notes, flashcards and spaced repetition, in one place.
      </p>

      <section className="mt-10 rounded-lg border border-gray-200 p-5" aria-label="System status">
        <h2 className="font-semibold">System status</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li className="flex items-center gap-2">
            <StatusDot ok={server.isSuccess} loading={server.isPending} />
            API {server.isPending ? 'checking…' : server.isSuccess ? 'online' : 'unreachable'}
          </li>
          <li className="flex items-center gap-2">
            <StatusDot ok={db.isSuccess} loading={db.isPending} />
            Database {db.isPending ? 'checking…' : db.isSuccess ? 'connected' : 'unreachable'}
          </li>
        </ul>
        <p className="mt-3 text-xs text-gray-500">
          The free API server sleeps when idle; the first check can take up to a minute.
        </p>
      </section>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
    </Routes>
  );
}
