import { Link, useLocation } from 'react-router';

export function Home() {
  const name = useLocation().state?.name as string | undefined;

  return (
    <main className="min-h-screen bg-green-50 p-8 text-green-950">
      <h1 className="text-4xl font-bold">AgriLink</h1>
      <p className="mt-2">From farm to buyer, without the phone-tag.</p>
      {name ? (
        <p className="mt-6">Welcome, {name}!</p>
      ) : (
        <nav className="mt-6 space-x-4 underline">
          <Link to="/login">Log in</Link>
          <Link to="/register">Register</Link>
        </nav>
      )}
    </main>
  );
}
