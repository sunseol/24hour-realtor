import { getListings, getSite, isPublishable, listingPhotoPath } from "@/lib/content";
import { currentListingPhoto } from "@/lib/media-access";
import { mediaQuota } from "@/lib/media-quota";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const noStore = { "Cache-Control": "private, no-store, max-age=0, must-revalidate", "Surrogate-Control": "no-store" };

export async function GET(_req: Request, { params }: { params: Promise<{ name: string[] }> }) {
  const { name } = await params;
  const relative = name.join("/");
  const [listings, site] = await Promise.all([getListings(), getSite()]);
  const matching = listings.filter((listing) => listing.img === `/media/listings/${relative}`);
  if (matching.length !== 1 || listingPhotoPath(matching[0]) !== relative || !isPublishable(matching[0], site)) {
    return new Response(null, { status: 404, headers: noStore });
  }
  const quota = await mediaQuota();
  if (quota.status !== 200) return new Response(null, { status: quota.status, headers: { ...noStore, ...(quota.retryAfter ? { "Retry-After": quota.retryAfter } : {}) } });
  const data = await currentListingPhoto(matching[0], site);
  if (!data) return new Response(null, { status: 404, headers: noStore });
  const extension = relative.split(".").pop()?.toLowerCase();
  const contentType = extension === "png" ? "image/png" : extension === "webp" ? "image/webp" : "image/jpeg";
  return new Response(new Uint8Array(data), { headers: {
    ...noStore,
    "Content-Type": contentType,
    "Content-Disposition": "inline",
    "X-Content-Type-Options": "nosniff",
  } });
}
