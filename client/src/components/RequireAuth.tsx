import { Navigate, Outlet, useLocation } from 'react-router';
import { useMe } from '../auth/useAuth';

export default function RequireAuth() {
  const me = useMe();
  const location = useLocation();

  if (me.isPending) {
    return (
      <p role="status" className="p-8 text-ink-muted">
        Loading… the free server can take up to a minute to wake up.
      </p>
    );
  }

  if (me.isError) {
    return (
      <p role="alert" className="p-8 text-rust">
        Can't reach the server right now. Try again shortly.
      </p>
    );
  }

  if (!me.data) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
