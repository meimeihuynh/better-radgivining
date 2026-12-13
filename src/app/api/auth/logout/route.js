import { avsluttSesjon } from '@/lib/auth';

export async function POST() {
  await avsluttSesjon();
  return Response.json({ ok: true });
}
