import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { db, tracks } from '@/lib/db';
import { auth } from '@/lib/auth';

export const runtime = 'edge';

const R2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return new Response('Unauthorized', { status: 401 });
  
  const form = await req.formData();
  const file = form.get('file') as File;
  const key = `${session.user.id}/${crypto.randomUUID()}-${file.name}`;
  
  await R2.send(new PutObjectCommand({
    Bucket: process.env.R2_BUCKET!,
    Key: key,
    Body: file,
    ContentType: file.type,
  }));
  
  const url = `https://pub-${process.env.R2_BUCKET}.r2.dev/${key}`;
  
  const [newTrack] = await db.insert(tracks).values({
    id: crypto.randomUUID(),
    userId: session.user.id,
    title: file.name.replace(/\.[^/.]+$/, ""),
    artist: 'Unknown',
    src: url,
    duration: 0, // Parse with music-metadata in Worker if needed
  }).returning();
  
  return Response.json(newTrack);
}
