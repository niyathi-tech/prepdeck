import { Link } from 'react-router';
import { useMe } from '../auth/useAuth';

export default function DashboardPage() {
  const { data: user } = useMe();

  return (
    <section>
      <h1 className="text-3xl font-semibold">Hi, {user?.name}</h1>
      <p className="mt-2 text-ink-muted">Organise what you're studying into topics first.</p>
      <Link
        to="/topics"
        className="mt-6 inline-block rounded-lg bg-moss px-5 py-2.5 font-medium text-white hover:bg-moss-dark"
      >
        Go to topics
      </Link>
    </section>
  );
}
