import { db, tracks } from '@/lib/db';
export const runtime = 'edge';

export async function GET() {
  const all = await db.select().from(tracks).limit(100);
  return Response.json(all);
}
