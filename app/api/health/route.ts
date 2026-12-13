import { db } from '@/lib/db';
export const runtime = 'edge';
export async function GET() {
  try {
    await db.execute('SELECT 1');
    return Response.json({ status: 'Neon connected' });
  } catch (e: any) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
