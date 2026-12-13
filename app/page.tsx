import ProPlayer from '@/components/player/ProPlayer';
import { auth } from '@/lib/auth';

export default async function Home() {
  const session = await auth();
  return <ProPlayer session={session} />;
}
