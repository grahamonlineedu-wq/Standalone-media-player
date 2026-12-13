import { db, tracks } from '@/lib/db';
import { desc } from 'drizzle-orm';

export const runtime = 'edge'; // Runs on Cloudflare

export async function GET() {
  const data = await db.select().from(tracks).orderBy(desc(tracks.createdAt)).limit(100);
  return Response.json(data);
}
