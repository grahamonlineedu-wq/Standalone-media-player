import { db, comments } from '@/lib/db';
import { auth } from '@/lib/auth';
import { eq } from 'drizzle-orm';

export const runtime = 'edge';

export async function GET(req: Request) {
  const trackId = new URL(req.url).searchParams.get('trackId')!;
  const data = await db.select().from(comments).where(eq(comments.trackId, trackId));
  return Response.json(data);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return new Response('Unauthorized', { status: 401 });
  const { trackId, text } = await req.json();
  const newComment = await db.insert(comments).values({
    id: crypto.randomUUID(),
    trackId, userId: session.user.id, text,
    createdAt: new Date()
  }).returning();
  return Response.json(newComment[0]);
}
