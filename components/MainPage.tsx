import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Location01Icon } from "@hugeicons/core-free-icons";
import { ListingCard } from "./ListingCard";
import { OfficeShell, PhoneLink, officeHref } from "./OfficeShell";
import { isVerifiedOffice, type CMSListing, type SiteContent } from "@/lib/content";

export default function MainPage({ listings, site, demo }: { listings: CMSListing[]; site: SiteContent; demo: boolean }) {
  const verified = isVerifiedOffice(site);
  return <OfficeShell site={site} demo={demo}>
    <main>
      <section className="office-container office-hero">
        <div className="office-hero-text">
          <span className="office-kicker">우리 동네 중개사무소</span>
          <h1>{verified ? site.officeName : "24부동산"}</h1>
          <p className="office-lead">{verified ? `${site.agentName} 공인중개사가 상담합니다.` : "사무소와 중개사 정보를 확인한 뒤 안내합니다."}</p>
          <div className="office-hero-facts">
            <span>현재 매물 <strong>{listings.length}건</strong>{demo && " · 시연용"}</span>
            {verified && <span>{site.address}</span>}
          </div>
          <div className="office-actions"><PhoneLink site={site} className="office-primary-button" /><a href={officeHref("/directions", demo)} className="office-secondary-button"><HugeiconsIcon icon={Location01Icon} size={20} aria-hidden="true" /> 오시는 길</a></div>
        </div>
        <div className="office-hero-photo">{verified && site.officePhoto ? <img src={site.officePhoto} alt={`${site.officeName} 사무실 실제 모습`} /> : <div className="office-photo-placeholder"><span>사무실 실제 사진이 들어갈 자리</span><small>실물 사진 확인 후 게시합니다</small></div>}</div>
      </section>
      <section className="office-container office-section office-home-listings">
        <div className="office-section-heading"><div><span className="office-kicker">매물</span><h2>현재 소개하는 매물</h2></div><a href={officeHref("/listings", demo)}>매물 전체 보기 <HugeiconsIcon icon={ArrowRight01Icon} size={18} aria-hidden="true" /></a></div>
        {listings.length ? <div className="office-home-list"><ListingCard listing={listings[0]} demo={demo} />{listings.length > 1 && <div className="office-home-others">{listings.slice(1, 3).map(listing => <a key={listing.id} href={officeHref(`/listings/${encodeURIComponent(listing.id)}`, demo)}><span>{listing.district} · {listing.trade}</span><strong>{listing.price}</strong><span>{listing.type} · {listing.area}</span></a>)}</div>}</div> : <p className="office-empty">지금 공개된 매물이 없습니다. 새 매물은 사무실에서 확인 후 소개합니다.</p>}
      </section>
      <section className="office-container office-visit-strip"><div><span className="office-kicker">방문 안내</span><h2>사무소에 오시는 길</h2><p>{verified ? site.address : "주소와 방문 안내는 등록정보 확인 후 게시합니다."}</p></div><a href={officeHref("/directions", demo)}>길 안내 보기 <HugeiconsIcon icon={ArrowRight01Icon} size={19} aria-hidden="true" /></a></section>
    </main>
  </OfficeShell>;
}
