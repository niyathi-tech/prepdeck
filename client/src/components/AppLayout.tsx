import { Link, NavLink, Outlet } from 'react-router';
import { useLogout, useMe } from '../auth/useAuth';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? 'font-medium text-gray-900' : 'text-gray-600 hover:text-gray-900';

export default function AppLayout() {
  const { data: user } = useMe();
  const logout = useLogout();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-6">
            <Link to="/" className="text-lg font-bold">
              PrepDeck
            </Link>
            <nav className="flex gap-4 text-sm">
              <NavLink to="/" end className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/topics" className={navLinkClass}>
                Topics
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-4 text-sm">
            {user?.isDemo && (
              <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800">Demo</span>
            )}
            <span className="text-gray-600">{user?.name}</span>
            <button
              type="button"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="text-gray-600 hover:text-gray-900"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <Outlet />
      </main>
    </div>
  );
}
