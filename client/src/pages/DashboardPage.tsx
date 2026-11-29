import { Link } from 'react-router';
import { useMe } from '../auth/useAuth';

export default function DashboardPage() {
  const { data: user } = useMe();

  return (
    <section>
      <h1 className="text-2xl font-bold">Hi, {user?.name}</h1>
      <p className="mt-2 text-gray-600">Organise what you're studying into topics first.</p>
      <Link
        to="/topics"
        className="mt-6 inline-block rounded-md bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-700"
      >
        Go to topics
      </Link>
    </section>
  );
}
