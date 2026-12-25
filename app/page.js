import HomePage from "../components/HomePage";
import { getPublicSiteBundle } from "../lib/public-data";

export const revalidate = 60;

export default async function Home() {
  const bundle = await getPublicSiteBundle();
  return <HomePage bundle={bundle} />;
}
