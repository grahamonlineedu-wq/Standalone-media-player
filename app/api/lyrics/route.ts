export const runtime = 'edge';
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const trackId = searchParams.get('trackId');
  // Fetch from DB or Musixmatch API
  return Response.json({ lrc: "[00:10.00]Line one\n[00:13.50]Line two" });
}
