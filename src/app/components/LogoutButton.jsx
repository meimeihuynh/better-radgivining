'use client';

import { useRouter } from 'next/navigation';

export default function LogoutButton({ redirectTil }) {
  const router = useRouter();

  async function loggUt() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push(redirectTil);
    router.refresh();
  }

  return (
    <button onClick={loggUt} className="border px-4 py-2 rounded">
      Logg ut
    </button>
  );
}