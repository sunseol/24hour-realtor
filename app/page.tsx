import MainPage from "@/components/MainPage";
import { getListings, getSite, visibleListings } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const [listings, site] = await Promise.all([getListings(), getSite()]);
  const demo = (await searchParams).demo === "1";
  return <MainPage listings={visibleListings(listings, site, demo)} site={site} demo={demo} />;
}
