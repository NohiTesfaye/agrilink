import { useEffect, useState } from 'react';
import { Link } from 'react-router';

// The lock stops two refreshes from using the same token at once
async function restoreSession(): Promise<string> {
  return await navigator.locks.request('auth-refresh', async () => {
    const res = await fetch('/api/v1/auth/refresh', { method: 'POST' });
    return res.ok ? ((await res.json()).user.fullName as string) : '';
  });
}

export function Home() {
  const [name, setName] = useState<string>();

  useEffect(() => {
    restoreSession()
      .then(setName)
      .catch(() => setName(''));
  }, []);

  async function logout() {
    const res = await fetch('/api/v1/auth/logout', { method: 'POST' });
    if (res.ok) setName('');
  }

  return (
    <main className="min-h-screen bg-green-50 p-8 text-green-950">
      <h1 className="text-4xl font-bold">AgriLink</h1>
      <p className="mt-2">From farm to buyer, without the phone-tag.</p>
      {name ? (
        <div className="mt-6 space-x-4">
          <span>Welcome, {name}!</span>
          <button onClick={logout} className="underline">
            Log out
          </button>
        </div>
      ) : (
        name === '' && (
          <nav className="mt-6 space-x-4 underline">
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </nav>
        )
      )}
    </main>
  );
}
