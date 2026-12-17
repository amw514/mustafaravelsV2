import "server-only";
import { cache } from "react";
import { fetchMutation, fetchQuery } from "convex/nextjs";
import { api } from "../../convex/_generated/api";
import { defaultAbout, defaultForm, defaultGoogle, defaultLegal, seedSettings } from "../../convex/seedData";

export { api, fetchMutation, fetchQuery };

export const convexConfigured = Boolean(process.env.NEXT_PUBLIC_CONVEX_URL);

export type SiteSettings = Omit<typeof seedSettings, "hours"> & { hours?: string };

// Public data degrades to empty/defaults instead of crashing when Convex
// isn't reachable, so the marketing pages still render.
export const getPublishedPackages = cache(async () => {
  if (!convexConfigured) return [];
  try {
    return await fetchQuery(api.packages.listPublished, {});
  } catch (e) {
    console.error("Convex listPublished failed", e);
    return [];
  }
});

export async function getPackageBySlug(slug: string) {
  if (!convexConfigured) return null;
  return await fetchQuery(api.packages.bySlug, { slug });
}

// Cached per request: layout, header, footer and page can all call it.
export const getSiteData = cache(async () => {
  let data: Awaited<ReturnType<typeof fetchQuery<typeof api.site.get>>> | null = null;
  if (convexConfigured) {
    try {
      data = await fetchQuery(api.site.get, {});
    } catch (e) {
      console.error("Convex site.get failed", e);
    }
  }
  const s = data?.settings;
  const settings: SiteSettings = s
    ? {
        whatsapp: s.whatsapp,
        email: s.email,
        phones: s.phones,
        offices: s.offices,
        hours: s.hours,
        instagram: s.instagram ?? "",
        facebook: s.facebook ?? "",
      }
    : seedSettings;
  return {
    settings,
    form: data?.form ?? defaultForm,
    about: data?.about ?? defaultAbout,
    google: data?.google ?? defaultGoogle,
    legal: data?.legal ?? defaultLegal,
    reviews: data?.reviews ?? [],
    offers: data?.offers ?? [],
    destinations: data?.destinations ?? [],
  };
});
