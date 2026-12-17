import "server-only";

export type GoogleReview = {
  id: string;
  author: string;
  authorUrl?: string;
  authorPhoto?: string;
  rating: number;
  text: string;
  language?: string;
  when: string; // e.g. "a month ago", localized by Google
  url?: string;
};

export type GooglePlace = { rating?: number; count?: number; reviews: GoogleReview[] };

/**
 * Live rating and up to five reviews from the Google Business Profile, via
 * Places API (New). Needs GOOGLE_MAPS_API_KEY; without it returns null and
 * the site falls back to the rating saved in Admin → Reviews.
 * Google requires each review to show its author (name, photo, profile link).
 */
export async function getGooglePlace(placeId: string, locale: string): Promise<GooglePlace | null> {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key || !placeId) return null;
  try {
    const res = await fetch(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=${locale === "ca" ? "es" : locale}`,
      {
        headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "rating,userRatingCount,reviews" },
        next: { revalidate: 60 * 60 * 12 },
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!res.ok) {
      console.error("Google Places", res.status, await res.text());
      return null;
    }
    const d = (await res.json()) as {
      rating?: number;
      userRatingCount?: number;
      reviews?: {
        name: string;
        rating: number;
        relativePublishTimeDescription: string;
        text?: { text: string; languageCode: string };
        authorAttribution?: { displayName: string; uri?: string; photoUri?: string };
        googleMapsUri?: string;
      }[];
    };
    return {
      rating: d.rating,
      count: d.userRatingCount,
      reviews: (d.reviews ?? [])
        .filter((r) => r.text?.text)
        .map((r) => ({
          id: r.name,
          author: r.authorAttribution?.displayName ?? "Google user",
          authorUrl: r.authorAttribution?.uri,
          authorPhoto: r.authorAttribution?.photoUri,
          rating: r.rating,
          text: r.text!.text,
          language: r.text!.languageCode,
          when: r.relativePublishTimeDescription,
          url: r.googleMapsUri,
        })),
    };
  } catch (e) {
    console.error("Google Places failed", e);
    return null;
  }
}

export const googleMapsUrl = (placeId: string) => `https://www.google.com/maps/place/?q=place_id:${placeId}`;
export const googleWriteReviewUrl = (placeId: string) => `https://search.google.com/local/writereview?placeid=${placeId}`;
