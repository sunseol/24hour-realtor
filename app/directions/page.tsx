import type { Metadata } from "next";
import { HugeiconsIcon } from "@hugeicons/react";
import { Location01Icon } from "@hugeicons/core-free-icons";
import { OfficeShell, PhoneLink } from "@/components/OfficeShell";
import { getSite, isVerifiedOffice } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return { title: isVerifiedOffice(site) ? `${site.officeName} | 오시는 길` : "사무소 정보 확인 중" };
}
export const dynamic = "force-dynamic";

export default async function Page() {
  const site = await getSite();
  const verified = isVerifiedOffice(site);
  const hasMap = verified && site.officeLat >= -90 && site.officeLat <= 90 && site.officeLng >= -180 && site.officeLng <= 180 && site.officeLat !== 0 && site.officeLng !== 0;
  const { officeLat: lat, officeLng: lng } = site;
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.005}%2C${lat - 0.003}%2C${lng + 0.005}%2C${lat + 0.003}&layer=mapnik&marker=${lat}%2C${lng}`;
  return <OfficeShell site={site}><main id="main-content" className="office-container office-page office-directions"><div className="office-page-heading"><span className="office-kicker">방문 안내</span><h1>오시는 길</h1><p>{verified ? site.address : "사무실 주소 확인 후 길 안내를 게시합니다."}</p></div>
    <div className="office-location-layout"><div className="office-map">{hasMap ? <iframe title={`${site.officeName} 사무실 위치 지도`} loading="lazy" src={mapUrl} /> : <div className="office-photo-placeholder">사무실 위치 확인 후 지도가 표시됩니다</div>}</div><div className="office-location-copy"><h2>{verified ? site.officeName : "사무소 위치 확인 중"}</h2>{verified && <><p className="office-address">{site.address}</p>{site.transit && <div><span>대중교통</span><p>{site.transit}</p></div>}{site.parking && <div><span>주차</span><p>{site.parking}</p></div>}{site.hours && <div><span>운영시간</span><p>{site.hours}</p></div>}<div className="office-actions"><PhoneLink site={site} className="office-primary-button" /><a className="office-secondary-button" href={`https://map.naver.com/p/search/${encodeURIComponent(site.address)}`} target="_blank" rel="noopener noreferrer"><HugeiconsIcon icon={Location01Icon} size={19} aria-hidden="true" /> 네이버 지도</a></div></>}</div></div>
  </main></OfficeShell>;
}
