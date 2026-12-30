import { load } from "js-yaml";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { isPublishable, isVerifiedOffice, listingPhotoPath, type CMSListing, type SiteContent } from "./content";

const repo = "sunseol/24hour-realtor";
const contentRef = () => process.env.BROKER_CONTENT_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || "main";

async function githubFile(relative: string, ref: string, token: string) {
  const url = `https://api.github.com/repos/${repo}/contents/${relative.split("/").map(encodeURIComponent).join("/")}?ref=${encodeURIComponent(ref)}`;
  const response = await fetch(url, {
    headers: {
      Accept: "application/vnd.github.raw+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
    },
    cache: "no-store",
  });
  return response.ok ? Buffer.from(await response.arrayBuffer()) : null;
}

async function currentCommit(token: string) {
  const response = await fetch(`https://api.github.com/repos/${repo}/commits/${encodeURIComponent(contentRef())}`, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
    },
    cache: "no-store",
  });
  if (!response.ok) return null;
  const { sha } = await response.json();
  return typeof sha === "string" && /^[0-9a-f]{40}$/i.test(sha) ? sha : null;
}

export async function currentListingPhoto(listing: CMSListing, site: SiteContent) {
  const relative = listingPhotoPath(listing);
  if (!relative || !isPublishable(listing, site)) return null;
  if (process.env.NODE_ENV !== "production") {
    try {
      return await readFile(path.join(process.cwd(), "content", "listing-photos", relative));
    } catch {
      return null;
    }
  }

  const token = process.env.BROKER_MEDIA_GITHUB_TOKEN;
  if (!token) return null;
  try {
    const ref = await currentCommit(token);
    if (!ref) return null;
    const siteYaml = await githubFile("content/site.yaml", ref, token);
    if (!siteYaml) return null;
    const currentSite = load(siteYaml.toString("utf8"));
    if (!currentSite || typeof currentSite !== "object" || Array.isArray(currentSite)) return null;
    const office = currentSite as Record<string, unknown>;
    if (!isVerifiedOffice({
      ...site,
      verified: office.verified === true,
      officeName: typeof office.officeName === "string" ? office.officeName : "",
      agentName: typeof office.agentName === "string" ? office.agentName : "",
      phone: typeof office.phone === "string" ? office.phone : "",
      address: typeof office.address === "string" ? office.address : "",
      license: typeof office.license === "string" ? office.license : "",
      insurance: typeof office.insurance === "string" ? office.insurance : "",
      officePhoto: typeof office.officePhoto === "string" ? office.officePhoto : "",
      agentPhoto: typeof office.agentPhoto === "string" ? office.agentPhoto : "",
    })) return null;
    const yaml = await githubFile(`content/listings/${listing.slug}.yaml`, ref, token);
    if (!yaml) return null;
    const current = load(yaml.toString("utf8"));
    if (!current || typeof current !== "object" || Array.isArray(current)) return null;
    const entry = current as Record<string, unknown>;
    if (entry.image !== listing.img ||
        (entry.status !== "live" && entry.status !== "talk") ||
        entry.photoVerified !== true || entry.factsVerified !== true) return null;
    return await githubFile(`content/listing-photos/${relative}`, ref, token);
  } catch {
    return null;
  }
}
