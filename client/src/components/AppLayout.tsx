import { Link, NavLink, Outlet } from 'react-router';
import { useLogout, useMe } from '../auth/useAuth';
import { useDueCount } from '../review/useReview';
import Sprout from './Sprout';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? 'font-medium text-ink' : 'text-ink-muted hover:text-ink';

export default function AppLayout() {
  const { data: user } = useMe();
  const logout = useLogout();
  const { data: dueCount } = useDueCount();

  return (
    <div className="min-h-screen bg-lichen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-8">
            <Link
              to="/"
              className="flex items-center gap-2 font-serif text-2xl font-semibold text-moss"
            >
              <Sprout className="h-8 w-8" />
              PrepDeck
            </Link>
            <nav aria-label="Main" className="flex gap-6 text-base">
              <NavLink to="/" end className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/topics" className={navLinkClass}>
                Topics
              </NavLink>
              <NavLink to="/practice" className={navLinkClass}>
                Practice
                {!!dueCount && (
                  <span className="ml-1.5 rounded-full bg-blush-100 px-2 py-0.5 text-sm text-blush">
                    {dueCount}
                    <span className="sr-only"> cards due</span>
                  </span>
                )}
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-6 text-base">
            {user?.isDemo && (
              <span className="rounded-full bg-blush-100 px-3 py-1 text-blush">Demo</span>
            )}
            {!user?.isDemo && <span className="text-ink-muted">{user?.name}</span>}
            <button
              type="button"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="text-ink-muted hover:text-ink"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-6 py-14">
        <Outlet />
      </main>
    </div>
  );
}
