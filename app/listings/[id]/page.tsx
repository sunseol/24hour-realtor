import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { ListingPhoto } from "@/components/ListingCard";
import { OfficeShell, PhoneLink } from "@/components/OfficeShell";
import { getListings, getSite, isVerifiedOffice, visibleListings } from "@/lib/content";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const [all, site, { id }] = await Promise.all([getListings(), getSite(), params]);
  const listing = visibleListings(all, site).find(item => item.id.toLowerCase() === decodeURIComponent(id).toLowerCase());
  return { title: listing && isVerifiedOffice(site) ? `${listing.name} | ${site.officeName}` : "사무소 정보 확인 중" };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const [all, site, { id }] = await Promise.all([getListings(), getSite(), params]);
  const listing = visibleListings(all, site).find(item => item.id.toLowerCase() === decodeURIComponent(id).toLowerCase());
  if (!listing) notFound();
  const facts = [
    ["매물 종류", listing.type], ["거래 방식", listing.trade], ["전용면적", listing.area],
    ["층", listing.floor], ["건물 전체 층수", listing.totalFloors], ["방향", listing.dir],
    ["방향 기준", listing.directionBasis], ["방", listing.rooms], ["욕실", listing.bathrooms],
    ["입주 가능일", listing.moveIn], ["사용승인일", listing.approvedAt],
    ["주차대수", listing.parkingSpaces], ["관리비", listing.maintenanceFee],
  ].filter(([, value]) => Boolean(value));
  return <OfficeShell site={site}>
    <main id="main-content" className="office-container office-page office-detail">
      <a className="office-back" href="/listings"><HugeiconsIcon icon={ArrowLeft01Icon} size={18} aria-hidden="true" /> 매물 목록</a>
      <div className="office-detail-layout"><ListingPhoto listing={listing} className="office-detail-photo" />
        <div className="office-detail-summary"><span className="office-kicker">{listing.district} · {listing.trade}</span><h1>{listing.name}</h1><strong className="office-detail-price">{listing.price}</strong><p>{listing.type} · 전용 {listing.area} · {listing.floor} · {listing.dir}</p><span className="office-status">{listing.status === "talk" ? "협의중" : listing.status === "done" ? "거래완료" : "거래가능"}</span><PhoneLink site={site} className="office-primary-button" /></div>
      </div>
      <section className="office-detail-facts"><h2>매물 정보</h2><dl>{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>{listing.address && <p>소재지: {listing.address}</p>}<a href={`/listing/${encodeURIComponent(listing.id)}/pdf`}>매물 요약 PDF 보기</a></section>
    </main>
  </OfficeShell>;
}
