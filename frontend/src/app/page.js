import HomeClient from './HomeClient';
import { getHome } from '@/lib/cms';

export default async function Home() {
  const cms = await getHome();
  return <HomeClient cms={cms} />;
}
