import { createReader } from "@keystatic/core/reader";
import keystaticConfig from "@/keystatic.config";

export interface CMSListing {
  slug: string;
  id: string;
  name: string;
  district: string;
  trade: string;
  price: string;
  area: string;
  floor: string;
  dir: string;
  moveIn: string;
  type: string;
  status: "live" | "talk" | "done" | "hidden";
  img: string;
  address: string;
  totalFloors: string;
  rooms: string;
  bathrooms: string;
  approvedAt: string;
  parkingSpaces: string;
  maintenanceFee: string;
  directionBasis: string;
  photoVerified: boolean;
  factsVerified: boolean;
}

export interface SiteContent {
  officeName: string;
  agentName: string;
  verified: boolean;
  officePhoto: string;
  agentPhoto: string;
  email: string;
  phone: string;
  hours: string;
  address: string;
  license: string;
  insurance: string;
  transit: string;
  parking: string;
  officeLat: number;
  officeLng: number;
}

const reader = createReader(process.cwd(), keystaticConfig);

export function listingPhotoPath(listing: Pick<CMSListing, "slug" | "img">) {
  const prefix = "/media/listings/";
  if (!listing.img.startsWith(prefix)) return null;
  const relative = listing.img.slice(prefix.length);
  const parts = relative.split("/");
  const validPart = (part: string) => /^[\p{L}\p{N}._-]+$/u.test(part) && !part.includes("..");
  if (parts.length === 2 && parts[0] !== listing.slug) return null;
  if ((parts.length !== 1 && parts.length !== 2) ||
      !parts.every(validPart) ||
      !/\.(jpg|jpeg|png|webp)$/iu.test(parts.at(-1) ?? "")) return null;
  return relative;
}

export const isSample = (listing: CMSListing) => /^test[-_]/i.test(listing.id);

export function isVerifiedOffice(site: SiteContent) {
  return site.verified && Boolean(
    site.officeName && site.agentName && site.phone && site.address && site.license &&
    site.insurance && site.officePhoto.startsWith("/office-images/") &&
    site.agentPhoto.startsWith("/office-images/")
  );
}

export function isPublishable(listing: CMSListing, site: SiteContent) {
  return isVerifiedOffice(site) && !isSample(listing) &&
    (listing.status === "live" || listing.status === "talk") &&
    listing.photoVerified && listing.factsVerified && Boolean(
      listingPhotoPath(listing) && listing.name && listing.district && listing.trade && listing.price &&
      listing.area && listing.floor && listing.dir && listing.moveIn && listing.type &&
      listing.address && listing.totalFloors && listing.rooms && listing.bathrooms &&
      listing.approvedAt && listing.parkingSpaces && listing.directionBasis &&
      listing.maintenanceFee
    );
}

export function visibleListings(listings: CMSListing[], site: SiteContent, demo: boolean) {
  return listings.filter((listing) => demo
    ? isSample(listing) && listing.status !== "hidden"
    : isPublishable(listing, site));
}

export async function getListings(): Promise<CMSListing[]> {
  const entries = await reader.collections.listings.all();
  return entries.map(({ slug, entry }) => ({
    slug,
    id: String(entry.id || slug),
    name: entry.name ?? "",
    district: entry.district ?? "",
    trade: entry.trade ?? "매매",
    price: entry.price ?? "",
    area: entry.area ?? "",
    floor: entry.floor ?? "",
    dir: entry.dir ?? "",
    moveIn: entry.moveIn ?? "",
    type: entry.type ?? "",
    status: (entry.status as CMSListing["status"]) ?? "hidden",
    img: entry.image ?? "",
    address: entry.address ?? "",
    totalFloors: entry.totalFloors ?? "",
    rooms: entry.rooms ?? "",
    bathrooms: entry.bathrooms ?? "",
    approvedAt: entry.approvedAt ?? "",
    parkingSpaces: entry.parkingSpaces ?? "",
    maintenanceFee: entry.maintenanceFee ?? "",
    directionBasis: entry.directionBasis ?? "",
    photoVerified: entry.photoVerified ?? false,
    factsVerified: entry.factsVerified ?? false,
  })).sort((a, b) => a.id.localeCompare(b.id));
}

export async function getSite(): Promise<SiteContent> {
  const site = await reader.singletons.site.read();
  return {
    officeName: site?.officeName ?? "",
    agentName: site?.agentName ?? "",
    verified: site?.verified ?? false,
    officePhoto: site?.officePhoto ?? "",
    agentPhoto: site?.agentPhoto ?? "",
    email: site?.email ?? "",
    phone: site?.phone ?? "",
    hours: site?.hours ?? "",
    address: site?.address ?? "",
    license: site?.license ?? "",
    insurance: site?.insurance ?? "",
    transit: site?.transit ?? "",
    parking: site?.parking ?? "",
    officeLat: site?.officeLat ?? 0,
    officeLng: site?.officeLng ?? 0,
  };
}
