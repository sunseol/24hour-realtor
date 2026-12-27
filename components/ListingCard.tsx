import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { isSample, type CMSListing } from "@/lib/content";
import { officeHref } from "./OfficeShell";

export function ListingPhoto({ listing, className = "" }: { listing: CMSListing; className?: string }) {
  return <div className={`office-listing-image ${className}`}>
    {listing.img && !isSample(listing) ? <img src={listing.img} alt={`${listing.name} 실제 매물 사진`} /> : <span>실제 매물 사진 준비 중</span>}
  </div>;
}

export function ListingCard({ listing, demo }: { listing: CMSListing; demo: boolean }) {
  return <a className="office-listing-card" href={officeHref(`/listings/${encodeURIComponent(listing.id)}`, demo)}>
    <ListingPhoto listing={listing} />
    <div className="office-card-copy">
      <div className="office-card-overline">{listing.district} · {listing.trade}{demo && " · 시연용"}</div>
      <h3>{listing.price}</h3>
      <strong>{listing.name}</strong>
      <p>{listing.type} · 전용 {listing.area} · {listing.floor} · {listing.dir}</p>
      <span className="office-card-more">자세히 보기 <HugeiconsIcon icon={ArrowRight01Icon} size={17} aria-hidden="true" /></span>
    </div>
  </a>;
}
