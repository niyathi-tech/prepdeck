import { Navigate, Outlet, useLocation } from 'react-router';
import { useMe } from '../auth/useAuth';

export default function RequireAuth() {
  const me = useMe();
  const location = useLocation();

  if (me.isPending) {
    return (
      <p className="p-8 text-gray-500">
        Loading… the free server can take up to a minute to wake up.
      </p>
    );
  }

  if (me.isError) {
    return <p className="p-8 text-red-600">Can't reach the server right now. Try again shortly.</p>;
  }

  if (!me.data) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
