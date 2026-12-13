import { krevRolle } from '@/lib/auth';
import LogoutButton from '@/components/LogoutButton';

export const dynamic = 'force-dynamic';

export default async function MineAvtaler() {
  const bruker = await krevRolle(['elev'], '/logg-inn');
  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-2">Mine avtaler</h1>
      <p className="mb-4">Innlogget som {bruker.navn}</p>
      <LogoutButton redirectTil="/logg-inn" />
    </main>
  );
}