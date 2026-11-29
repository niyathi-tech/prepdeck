import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { useDemoLogin, useLogin, useMe, useRegister } from '../auth/useAuth';
import Field from '../components/Field';

type Mode = 'login' | 'register';

export default function AuthPage({ mode }: { mode: Mode }) {
  const me = useMe();
  const login = useLogin();
  const register = useRegister();
  const demo = useDemoLogin();
  const location = useLocation();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const goTo = (location.state as { from?: string } | null)?.from ?? '/';
  if (me.data) return <Navigate to={goTo} replace />;

  const isRegister = mode === 'register';
  const submit = isRegister ? register : login;
  const error = submit.error ?? demo.error;
  const busy = submit.isPending || demo.isPending;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isRegister) register.mutate({ name, email, password });
    else login.mutate({ email, password });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-6">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-bold tracking-tight">PrepDeck</h1>
        <p className="mt-2 text-gray-600">
          {isRegister ? 'Create your account' : 'Log in to keep studying'}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          {isRegister && (
            <Field
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />
          )}
          <Field
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
          <Field
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            minLength={isRegister ? 8 : undefined}
            required
          />

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error.message}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-md bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-700 disabled:opacity-50"
          >
            {isRegister ? 'Sign up' : 'Log in'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => demo.mutate()}
          disabled={busy}
          className="mt-3 w-full rounded-md border border-gray-300 px-4 py-2 font-medium hover:bg-gray-100 disabled:opacity-50"
        >
          Try the demo
        </button>

        <p className="mt-6 text-center text-sm text-gray-600">
          {isRegister ? (
            <>
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-gray-900 underline">
                Log in
              </Link>
            </>
          ) : (
            <>
              New here?{' '}
              <Link to="/signup" className="font-medium text-gray-900 underline">
                Create an account
              </Link>
            </>
          )}
        </p>
      </div>
    </main>
  );
}
