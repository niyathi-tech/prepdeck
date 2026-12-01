import { Link, NavLink, Outlet } from 'react-router';
import { useLogout, useMe } from '../auth/useAuth';
import { useDueCount } from '../review/useReview';
import Sprout from './Sprout';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? 'font-medium text-ink' : 'text-ink-muted hover:text-ink';

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center justify-center gap-1.5 py-4 ${isActive ? 'font-medium text-moss' : 'text-ink-muted'}`;

function NavLinks({ dueCount, tabs = false }: { dueCount?: number; tabs?: boolean }) {
  const className = tabs ? tabClass : navLinkClass;

  return (
    <>
      <NavLink to="/" end className={className}>
        Dashboard
      </NavLink>
      <NavLink to="/topics" className={className}>
        Topics
      </NavLink>
      <NavLink to="/practice" className={className}>
        Practice
        {!!dueCount && (
          <span
            className={`rounded-full bg-blush-100 px-2 py-0.5 text-sm text-blush ${tabs ? '' : 'ml-1.5'}`}
          >
            {dueCount}
            <span className="sr-only"> cards due</span>
          </span>
        )}
      </NavLink>
    </>
  );
}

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
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-8">
            <Link
              to="/"
              className="flex items-center gap-2 font-serif text-xl font-semibold text-moss sm:text-2xl"
            >
              <Sprout className="h-7 w-7 sm:h-8 sm:w-8" />
              PrepDeck
            </Link>
            <nav aria-label="Main" className="hidden gap-6 text-base md:flex">
              <NavLinks dueCount={dueCount} />
            </nav>
          </div>

          <div className="flex items-center gap-4 text-base sm:gap-6">
            {user?.isDemo && (
              <span className="rounded-full bg-blush-100 px-3 py-1 text-blush">Demo</span>
            )}
            {!user?.isDemo && <span className="hidden text-ink-muted sm:inline">{user?.name}</span>}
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

      <main id="main" className="mx-auto max-w-6xl px-4 pt-8 pb-28 sm:px-6 md:py-14">
        <Outlet />
      </main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-3 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <NavLinks dueCount={dueCount} tabs />
      </nav>
    </div>
  );
}
