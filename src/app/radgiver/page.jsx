import { krevRolle } from '@/lib/auth';
import LogoutButton from '../components/LogoutButton';

export const dynamic = 'force-dynamic';

export default async function Radgiverportal() {
  const bruker = await krevRolle(['radgiver', 'admin'], '/logg-inn');
  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-2">Rådgiverportal</h1>
      <p className="mb-4">Innlogget som {bruker.navn} ({bruker.rolle})</p>
      <LogoutButton redirectTil="/logg-inn" />
    </main>
  );
}