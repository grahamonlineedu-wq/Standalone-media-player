import { put } from '@vercel/blob';
import { db, tracks } from '@/lib/db';
import { auth } from '@/lib/auth';

export const runtime = 'edge';

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return new Response('Unauthorized', { status: 401 });
  
  const form = await req.formData();
  const file = form.get('file') as File;
  const blob = await put(file.name, file, { access: 'public' });
  
  const newTrack = await db.insert(tracks).values({
    id: crypto.randomUUID(),
    userId: session.user.id,
    title: file.name.replace(/\.[^/.]+$/, ""),
    artist: 'Unknown',
    src: blob.url,
    duration: 0
  }).returning();
  
  return Response.json(newTrack[0]);
}
