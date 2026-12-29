import type { Metadata } from "next";
import { ListingCard } from "@/components/ListingCard";
import { OfficeShell } from "@/components/OfficeShell";
import { getListings, getSite, isVerifiedOffice, visibleListings } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return { title: isVerifiedOffice(site) ? `${site.officeName} | 매물` : "사무소 정보 확인 중" };
}
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ trade?: string }> }) {
  const [all, site] = await Promise.all([getListings(), getSite()]);
  const { trade } = await searchParams;
  const listings = visibleListings(all, site);
  const filter = trade === "sale" || trade === "rent" ? trade : "all";
  const filtered = listings.filter(listing => filter === "all" || (filter === "sale" ? listing.trade === "매매" : listing.trade !== "매매"));
  const link = (value: string) => `/listings?trade=${value}`;
  return <OfficeShell site={site}>
    <main id="main-content" className="office-container office-page">
      <div className="office-page-heading"><span className="office-kicker">현재 매물</span><h1>보유 매물</h1><p>거래 가능한 매물 {listings.length}건</p></div>
      <nav className="office-trade-tabs" aria-label="거래 방식"><a href={link("all")} aria-current={filter === "all" ? "page" : undefined}>전체</a><a href={link("sale")} aria-current={filter === "sale" ? "page" : undefined}>매매</a><a href={link("rent")} aria-current={filter === "rent" ? "page" : undefined}>전월세</a></nav>
      {filtered.length ? <div className="office-listing-grid">{filtered.map(listing => <ListingCard key={listing.id} listing={listing} />)}</div> : <p className="office-empty">{filter === "all" ? "지금 공개된 매물이 없습니다. 새 매물은 확인 후 소개합니다." : "이 거래 방식의 공개 매물이 없습니다."}</p>}
    </main>
  </OfficeShell>;
}
