import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { type CMSListing } from "@/lib/content";

export function ListingPhoto({ listing, className = "" }: { listing: CMSListing; className?: string }) {
  return <div className={`office-listing-image ${className}`}>
    {listing.img ? <img src={listing.img} alt={`${listing.name} 실제 매물 사진`} /> : <span>실제 매물 사진 준비 중</span>}
  </div>;
}

export function ListingCard({ listing, headingLevel = 2 }: { listing: CMSListing; headingLevel?: 2 | 3 }) {
  return <a className="office-listing-card" href={`/listings/${encodeURIComponent(listing.id)}`}>
    <ListingPhoto listing={listing} />
    <div className="office-card-copy">
      <div className="office-card-overline">{listing.district} · {listing.trade}</div>
      {headingLevel === 2 ? <h2>{listing.price}</h2> : <h3>{listing.price}</h3>}
      <strong>{listing.name}</strong>
      <p>{listing.type} · 전용 {listing.area} · {listing.floor} · {listing.dir}</p>
      <span className="office-card-more">자세히 보기 <HugeiconsIcon icon={ArrowRight01Icon} size={17} aria-hidden="true" /></span>
    </div>
  </a>;
}
