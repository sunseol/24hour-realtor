import { readFile } from "node:fs/promises";
import path from "node:path";
import { getListings, getSite } from "@/lib/content";
import { canServeListingPhoto } from "@/lib/media-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const noStore = { "Cache-Control": "private, no-store, max-age=0, must-revalidate", "Surrogate-Control": "no-store" };
const photoName = /^[\p{L}\p{N}._-]+\.(?:jpg|jpeg|png|webp)$/iu;

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!photoName.test(name) || name.includes("..")) return new Response(null, { status: 404, headers: noStore });
  const [listings, site] = await Promise.all([getListings(), getSite()]);
  const matching = listings.filter((listing) => listing.img === `/media/listings/${name}`);
  if (matching.length !== 1 || !(await canServeListingPhoto(matching[0], site))) {
    return new Response(null, { status: 404, headers: noStore });
  }
  try {
    const data = await readFile(path.join(process.cwd(), "content", "listing-photos", name));
    const extension = name.split(".").pop()?.toLowerCase();
    const contentType = extension === "png" ? "image/png" : extension === "webp" ? "image/webp" : "image/jpeg";
    return new Response(new Uint8Array(data), { headers: {
      ...noStore,
      "Content-Type": contentType,
      "Content-Disposition": "inline",
      "X-Content-Type-Options": "nosniff",
    } });
  } catch {
    return new Response(null, { status: 404, headers: noStore });
  }
}
