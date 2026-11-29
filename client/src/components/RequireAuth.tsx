import { Navigate, Outlet, useLocation } from 'react-router';
import { useMe } from '../auth/useAuth';
import Loader from './Loader';

export default function RequireAuth() {
  const me = useMe();
  const location = useLocation();

  if (me.isPending) {
    return <Loader fullScreen />;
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
