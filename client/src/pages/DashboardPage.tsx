import { useMe } from '../auth/useAuth';

export default function DashboardPage() {
  const { data: user } = useMe();

  return (
    <section>
      <h1 className="text-2xl font-bold">Hi, {user?.name}</h1>
      <p className="mt-2 text-gray-600">Topics and notes are coming next.</p>
    </section>
  );
}
