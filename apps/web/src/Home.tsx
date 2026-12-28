import { useEffect, useState } from 'react';
import { CURRENCY } from '@agrilink/shared';

export function Home() {
  const [status, setStatus] = useState('checking...');

  useEffect(() => {
    fetch('/api/v1/health')
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data: { status: string }) => setStatus(data.status))
      .catch(() => setStatus('offline'));
  }, []);

  return (
    <main className="min-h-screen bg-green-50 p-8 text-green-950">
      <h1 className="text-4xl font-bold">AgriLink</h1>
      <p className="mt-2">From farm to buyer, without the phone-tag.</p>
      <p className="mt-6">
        API: {status} | Prices in {CURRENCY}
      </p>
    </main>
  );
}
