import { load } from "js-yaml";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { isPublishable, listingPhotoPath, type CMSListing, type SiteContent } from "./content";

const repo = "sunseol/24hour-realtor";
const contentRef = () => process.env.BROKER_CONTENT_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || "main";

async function currentFile(relative: string) {
  const token = process.env.BROKER_MEDIA_GITHUB_TOKEN;
  if (!token) return null;
  const url = `https://api.github.com/repos/${repo}/contents/${relative.split("/").map(encodeURIComponent).join("/")}?ref=${encodeURIComponent(contentRef())}`;
  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github.raw+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
      cache: "no-store",
    });
    return response.ok ? Buffer.from(await response.arrayBuffer()) : null;
  } catch {
    return null;
  }
}

export async function currentListingPhoto(listing: CMSListing) {
  const relative = listingPhotoPath(listing);
  if (!relative) return null;
  if (process.env.NODE_ENV === "production") {
    return currentFile(`content/listing-photos/${relative}`);
  }
  try {
    return await readFile(path.join(process.cwd(), "content", "listing-photos", relative));
  } catch {
    return null;
  }
}

export async function canServeListingPhoto(listing: CMSListing, site: SiteContent) {
  if (!isPublishable(listing, site)) return false;
  if (process.env.NODE_ENV !== "production") return true;

  const currentYaml = await currentFile(`content/listings/${listing.slug}.yaml`);
  if (!currentYaml) return false;
  try {
    const current = load(currentYaml.toString("utf8"));
    if (!current || typeof current !== "object" || Array.isArray(current)) return false;
    const entry = current as Record<string, unknown>;
    return entry.image === listing.img &&
      (entry.status === "live" || entry.status === "talk") &&
      entry.photoVerified === true && entry.factsVerified === true;
  } catch {
    return false;
  }
}
