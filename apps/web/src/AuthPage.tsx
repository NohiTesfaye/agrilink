import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

const input = 'w-full rounded border border-green-300 bg-white p-2';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: {
    preventDefault(): void;
    currentTarget: HTMLFormElement;
  }) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    if (!body.phone) delete body.phone;
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/api/v1/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error([data.message].flat().join(', '));
      navigate('/', { state: { name: data.user.fullName } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-green-50 p-8 text-green-950">
      <form key={mode} onSubmit={submit} className="mx-auto max-w-sm space-y-3">
        <h1 className="text-3xl font-bold">
          {isRegister ? 'Create account' : 'Log in'}
        </h1>
        {isRegister && (
          <>
            <input
              className={input}
              name="fullName"
              placeholder="Full name"
              required
            />
            <input
              className={input}
              name="phone"
              placeholder="Phone (optional)"
            />
          </>
        )}
        <input
          className={input}
          name="email"
          type="email"
          placeholder="Email"
          required
        />
        <input
          className={input}
          name="password"
          type="password"
          placeholder="Password (8+ characters)"
          minLength={8}
          required
        />
        {error && <p className="text-red-700">{error}</p>}
        <button
          disabled={busy}
          className="w-full rounded bg-green-800 p-2 text-white"
        >
          {busy ? 'Please wait...' : isRegister ? 'Register' : 'Log in'}
        </button>
        <Link
          className="block underline"
          to={isRegister ? '/login' : '/register'}
        >
          {isRegister ? 'I already have an account' : 'Create an account'}
        </Link>
      </form>
    </main>
  );
}
