import { renderToBuffer, Font } from "@react-pdf/renderer";
import path from "node:path";
import sharp from "sharp";
import { getListings, getSite, visibleListings } from "@/lib/content";
import { ListingPdf } from "@/lib/listing-pdf";
import { canServeListingPhoto, currentListingPhoto } from "@/lib/media-access";
import { isSample } from "@/lib/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

Font.register({
  family: "Pretendard",
  fonts: [
    { src: path.join(process.cwd(), "public/fonts/Pretendard-Regular.otf") },
    {
      src: path.join(process.cwd(), "public/fonts/Pretendard-Bold.otf"),
      fontWeight: 700,
    },
  ],
});

function kstDate() {
  const d = new Date();
  const kst = new Date(d.getTime() + 9 * 3600 * 1000);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, "0");
  const day = String(kst.getUTCDate()).padStart(2, "0");
  return `${y}.${m}.${day}`;
}

export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await ctx.params;
    const [listings, site] = await Promise.all([getListings(), getSite()]);
    const demo = new URL(req.url).searchParams.get("demo") === "1";
    const listing = visibleListings(listings, site, demo).find(
      (l) => l.id.toLowerCase() === decodeURIComponent(id).toLowerCase()
    );
    if (!listing || (!isSample(listing) && !(await canServeListingPhoto(listing, site)))) {
      return new Response("Listing not found", { status: 404, headers: { "Cache-Control": "no-store" } });
    }

    let photo: Buffer | undefined;
    if (!isSample(listing)) {
      const current = await currentListingPhoto(listing);
      if (!current) return new Response("Listing photo not found", { status: 404, headers: { "Cache-Control": "no-store" } });
      photo = listing.img.toLowerCase().endsWith(".webp") ? await sharp(current).png().toBuffer() : current;
    }
    const doc = (
      <ListingPdf listing={listing} site={site} dateStr={kstDate()} photo={photo} />
    );
    const buffer = await renderToBuffer(doc);

    const download = new URL(req.url).searchParams.get("dl");
    const fname = `24estate_${listing.id}_${listing.name}.pdf`;
    const asciiName = `24estate_${listing.id.replace(/[^A-Za-z0-9._-]/g, "_")}.pdf`;
    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(fname)}`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    console.error("PDF generation failed", e);
    return new Response("PDF 생성에 실패했습니다.", {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
