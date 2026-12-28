import { load } from "js-yaml";
import { isPublishable, type CMSListing, type SiteContent } from "./content";

const repo = "sunseol/24hour-realtor";

export async function canServeListingPhoto(listing: CMSListing, site: SiteContent) {
  if (!isPublishable(listing, site)) return false;
  if (process.env.NODE_ENV !== "production") return true;

  const token = process.env.BROKER_MEDIA_GITHUB_TOKEN;
  if (!token) return false;

  const ref = process.env.BROKER_CONTENT_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || "main";
  const url = `https://api.github.com/repos/${repo}/contents/content/listings/${encodeURIComponent(listing.slug)}.yaml?ref=${encodeURIComponent(ref)}`;
  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github.raw+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
      cache: "no-store",
    });
    if (!response.ok) return false;
    const current = load(await response.text());
    if (!current || typeof current !== "object" || Array.isArray(current)) return false;
    const entry = current as Record<string, unknown>;
    return entry.image === listing.img &&
      (entry.status === "live" || entry.status === "talk") &&
      entry.photoVerified === true && entry.factsVerified === true;
  } catch {
    return false;
  }
}
