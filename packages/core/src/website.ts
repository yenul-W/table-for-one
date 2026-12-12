import { chainFor } from "./chains";

export interface VenueWebsite {
  url: string;
  /** The URL without scheme, www or a trailing slash, for display. */
  label: string;
  /** Set when this is the chain's main site rather than the branch's own. */
  chainName: string | null;
}

/** A place's own website, or else its chain's main site. */
export function venueWebsite(venue: {
  website: string | null;
  brand_wikidata: string | null;
}): VenueWebsite | null {
  const chain = venue.website ? null : chainFor(venue.brand_wikidata);
  const url = venue.website ?? chain?.website;
  if (!url) return null;
  return {
    url,
    label: url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
    chainName: chain?.name ?? null,
  };
}
