import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { useDemoLogin, useLogin, useMe, useRegister } from '../auth/useAuth';
import Field from '../components/Field';
import Sprout from '../components/Sprout';
import { usePageTitle } from '../lib/usePageTitle';

type Mode = 'login' | 'register';

export default function AuthPage({ mode }: { mode: Mode }) {
  const me = useMe();
  const login = useLogin();
  const register = useRegister();
  const demo = useDemoLogin();
  const location = useLocation();
  usePageTitle(mode === 'register' ? 'Sign up' : 'Log in');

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
    <main className="flex min-h-screen items-center justify-center bg-lichen px-5 py-10">
      <div className="w-full max-w-md">
        <p className="flex items-center gap-2 font-serif text-3xl font-semibold text-moss">
          <Sprout className="h-11 w-11" />
          PrepDeck
        </p>
        <h1 className="mt-8 text-3xl sm:text-4xl">
          {isRegister ? 'Start your deck' : 'Welcome back'}
        </h1>
        <p className="mt-2 text-ink-muted">
          {isRegister
            ? 'Notes and flashcards for interview prep, practised a little each day.'
            : 'Pick up where you left off.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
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
            <p role="alert" className="text-base text-rust">
              {error.message}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-moss px-5 py-2.5 font-medium text-white hover:bg-moss-dark disabled:opacity-50"
          >
            {isRegister ? 'Sign up' : 'Log in'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => demo.mutate()}
          disabled={busy}
          className="mt-3 w-full rounded-lg border border-edge px-5 py-2.5 font-medium hover:bg-moss-50 disabled:opacity-50"
        >
          Try the demo
        </button>

        <p className="mt-6 text-center text-base text-ink-muted">
          {isRegister ? (
            <>
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-ink underline">
                Log in
              </Link>
            </>
          ) : (
            <>
              New here?{' '}
              <Link to="/signup" className="font-medium text-ink underline">
                Create an account
              </Link>
            </>
          )}
        </p>
      </div>
    </main>
  );
}
