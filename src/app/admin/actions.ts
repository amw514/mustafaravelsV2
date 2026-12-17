"use server";

import { cookies } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { revalidatePath } from "next/cache";
import { timingSafeEqual } from "node:crypto";
import type { Id } from "../../../convex/_generated/dataModel";
import { api, fetchMutation } from "@/lib/convex-server";
import { ADMIN_COOKIE, SESSION_MAX_AGE, isValidSession, sessionToken } from "@/lib/admin-session";
import { locales } from "@/i18n/routing";
import { roomTypes, type Service } from "@/lib/trip-request";

function secret() {
  const s = process.env.ADMIN_SECRET;
  if (!s) throw new Error("ADMIN_SECRET is not set");
  return s;
}

// Every admin action re-checks the cookie; the proxy alone is not enough
// because server actions can be called directly.
export async function requireAdmin() {
  const jar = await cookies();
  if (!(await isValidSession(jar.get(ADMIN_COOKIE)?.value, Date.now()))) redirect("/admin/login");
  return secret();
}

type FormResult = { error?: string; saved?: boolean };

export async function login(_prev: FormResult, formData: FormData): Promise<FormResult> {
  const given = Buffer.from(String(formData.get("password") ?? ""));
  const expected = Buffer.from(process.env.ADMIN_PASSWORD ?? "");
  const ok =
    expected.length > 0 &&
    given.length === expected.length &&
    timingSafeEqual(given, expected);
  if (!ok) {
    // Slow down password guessing: every wrong attempt costs ~1.5 s.
    await new Promise((r) => setTimeout(r, 1500));
    return { error: "Wrong password." };
  }

  (await cookies()).set(ADMIN_COOKIE, await sessionToken(Date.now()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: SESSION_MAX_AGE,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin/login");
}

export async function seedCatalogue() {
  const s = await requireAdmin();
  await fetchMutation(api.admin.seed, { secret: s });
  revalidatePath("/admin");
}

export async function updateInquiry(formData: FormData) {
  const s = await requireAdmin();
  const status = String(formData.get("status") ?? "") as "new" | "contacted" | "booked" | "closed";
  await fetchMutation(api.admin.updateInquiry, {
    secret: s,
    id: String(formData.get("id")) as Id<"inquiries">,
    status: status || undefined,
    notes: formData.has("notes") ? String(formData.get("notes")) : undefined,
  });
  revalidatePath("/admin/inquiries");
}

const lines = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

export async function savePackage(_prev: FormResult, formData: FormData): Promise<FormResult> {
  const s = await requireAdmin();
  const text: Record<string, { title: string; summary: string; features: string[] }> = {};
  for (const l of locales) {
    const title = String(formData.get(`${l}.title`) ?? "").trim();
    if (!title) continue; // empty language = fall back to English on the site
    text[l] = {
      title,
      summary: String(formData.get(`${l}.summary`) ?? "").trim(),
      features: lines(formData.get(`${l}.features`)),
    };
  }
  if (!text.en) return { error: "English title is required." };

  const id = String(formData.get("id") ?? "") || undefined;
  try {
    await fetchMutation(api.admin.savePackage, {
      secret: s,
      id: id as Id<"packages"> | undefined,
      slug: String(formData.get("slug")).trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
      category: String(formData.get("category")) as "umrah" | "hajj" | "ziarat" | "tour",
      priceEur: Number(formData.get("priceEur")),
      nights: Number(formData.get("nights")),
      image: String(formData.get("image")).trim(),
      priceOptions: roomTypes
        .map((room) => ({ room, priceEur: Number(formData.get(`price.${room}`) || NaN) }))
        .filter((o) => Number.isFinite(o.priceEur) && o.priceEur > 0),
      departures: lines(formData.get("departures"))
        .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
        .sort(),
      departureCity: String(formData.get("departureCity") ?? "").trim() || undefined,
      order: Number(formData.get("order") ?? 0),
      featured: formData.get("featured") === "on",
      published: formData.get("published") === "on",
      text,
    });
  } catch (e) {
    // Convex wraps thrown errors as "...Uncaught Error: <message>\n    at ..."
    const msg = e instanceof Error ? e.message : "";
    return { error: msg.split("Uncaught Error: ").pop()?.split("\n")[0] || "Save failed." };
  }
  revalidatePath("/admin/packages");
  redirect("/admin/packages");
}

export async function deletePackage(formData: FormData) {
  const s = await requireAdmin();
  await fetchMutation(api.admin.deletePackage, {
    secret: s,
    id: String(formData.get("id")) as Id<"packages">,
  });
  revalidatePath("/admin/packages");
  redirect("/admin/packages");
}

// ---------- image uploads ----------

// Step 1: a one-time URL the browser can POST the file to (Convex storage).
export async function getUploadUrl() {
  const s = await requireAdmin();
  return await fetchMutation(api.admin.generateUploadUrl, { secret: s });
}

// Step 2: turn the returned storage id into a public URL to save on the record.
export async function resolveUploadedFile(storageId: string) {
  const s = await requireAdmin();
  return await fetchMutation(api.admin.fileUrl, { secret: s, storageId: storageId as Id<"_storage"> });
}

// ---------- offers ----------

export async function saveOffer(_prev: FormResult, formData: FormData): Promise<FormResult> {
  const s = await requireAdmin();
  const text: Record<string, { title: string; summary: string }> = {};
  for (const l of locales) {
    const title = String(formData.get(`${l}.title`) ?? "").trim();
    if (title) text[l] = { title, summary: String(formData.get(`${l}.summary`) ?? "").trim() };
  }
  if (!text.en) return { error: "English title is required." };
  const price = String(formData.get("priceEur") ?? "").trim();
  try {
    await fetchMutation(api.admin.saveOffer, {
      secret: s,
      id: (String(formData.get("id") ?? "") || undefined) as Id<"offers"> | undefined,
      image: String(formData.get("image") ?? "").trim(),
      priceEur: price ? Number(price) : undefined,
      validUntil: String(formData.get("validUntil") ?? "") || undefined,
      service: String(formData.get("service") ?? "other"),
      published: formData.get("published") === "on",
      order: Number(formData.get("order") ?? 0),
      text,
    });
  } catch (e) {
    return { error: convexError(e) };
  }
  revalidatePath("/admin/offers");
  redirect("/admin/offers");
}

export async function deleteOffer(formData: FormData) {
  const s = await requireAdmin();
  await fetchMutation(api.admin.deleteOffer, { secret: s, id: String(formData.get("id")) as Id<"offers"> });
  revalidatePath("/admin/offers");
  redirect("/admin/offers");
}

// ---------- destinations ----------

export async function saveDestination(formData: FormData) {
  const s = await requireAdmin();
  await fetchMutation(api.admin.saveDestination, {
    secret: s,
    id: (String(formData.get("id") ?? "") || undefined) as Id<"destinations"> | undefined,
    name: String(formData.get("name") ?? "").trim(),
    country: String(formData.get("country") ?? "").trim(),
    image: String(formData.get("image") ?? "").trim(),
    published: formData.get("published") === "on",
    order: Number(formData.get("order") ?? 0),
  });
  revalidatePath("/admin/destinations");
}

export async function deleteDestination(formData: FormData) {
  const s = await requireAdmin();
  await fetchMutation(api.admin.deleteDestination, { secret: s, id: String(formData.get("id")) as Id<"destinations"> });
  revalidatePath("/admin/destinations");
}

// ---------- settings ----------

export async function saveSettings(_prev: FormResult, formData: FormData): Promise<FormResult> {
  const s = await requireAdmin();
  const offices: { name: string; address: string }[] = [];
  for (let i = 0; i < 4; i++) {
    const name = String(formData.get(`office${i}.name`) ?? "").trim();
    const address = String(formData.get(`office${i}.address`) ?? "").trim();
    if (address) offices.push({ name: name || address, address });
  }
  try {
    await fetchMutation(api.admin.saveSettings, {
      secret: s,
      whatsapp: String(formData.get("whatsapp") ?? ""),
      email: String(formData.get("email") ?? "").trim(),
      phones: lines(formData.get("phones")),
      offices,
      hours: String(formData.get("hours") ?? "").trim() || undefined,
      instagram: String(formData.get("instagram") ?? "").trim() || undefined,
      facebook: String(formData.get("facebook") ?? "").trim() || undefined,
    });
  } catch (e) {
    return { error: convexError(e) };
  }
  await fetchMutation(api.admin.saveLegal, {
    secret: s,
    legal: {
      companyName: String(formData.get("legal.companyName") ?? "").trim() || "Mustafa Travels & Tours S.L.",
      taxId: String(formData.get("legal.taxId") ?? "").trim().toUpperCase(),
      registry: String(formData.get("legal.registry") ?? "").trim() || undefined,
      address: String(formData.get("legal.address") ?? "").trim(),
    },
  });
  revalidatePath("/", "layout");
  return { saved: true };
}

function convexError(e: unknown) {
  // Convex wraps thrown errors as "...Uncaught Error: <message>\n    at ..."
  const msg = e instanceof Error ? e.message : "";
  return msg.split("Uncaught Error: ").pop()?.split("\n")[0] || "Save failed.";
}

// ---------- about section ----------

export async function saveAbout(_prev: FormResult, formData: FormData): Promise<FormResult> {
  const s = await requireAdmin();
  const text: Record<string, string> = {};
  for (const l of locales) {
    const v = String(formData.get(`text.${l}`) ?? "").trim();
    if (v) text[l] = v;
  }
  if (!text.en) return { error: "English text is required." };
  try {
    await fetchMutation(api.admin.saveAbout, {
      secret: s,
      about: {
        name: String(formData.get("name") ?? "").trim(),
        role: String(formData.get("role") ?? "").trim(),
        photo: String(formData.get("image") ?? "").trim(),
        since: String(formData.get("since") ?? "").trim(),
        yearsExperience: Number(formData.get("yearsExperience") ?? 0),
        text,
      },
    });
  } catch (e) {
    return { error: convexError(e) };
  }
  revalidatePath("/", "layout");
  return { saved: true };
}

// ---------- request form options + quote defaults ----------

export async function saveFormOptions(_prev: FormResult, formData: FormData): Promise<FormResult> {
  const s = await requireAdmin();
  // Services arrive in the order the admin arranged them.
  const order = String(formData.get("serviceOrder") ?? "").split(",");
  const enabled = new Set(formData.getAll("services").map(String));
  const svc = order.filter((k) => enabled.has(k)) as Service[];
  try {
    await fetchMutation(api.admin.saveFormConfig, {
      secret: s,
      form: {
        services: svc,
        departureCities: lines(formData.get("departureCities")),
        rooms: roomTypes.filter((r) => formData.getAll("rooms").includes(r)),
        requireEmail: formData.get("requireEmail") === "on",
        maxTravellers: Math.min(Math.max(Number(formData.get("maxTravellers") ?? 20), 1), 99),
      },
    });
    await fetchMutation(api.admin.saveQuoteDefaults, {
      secret: s,
      quotes: {
        validityDays: Math.max(1, Number(formData.get("validityDays") ?? 3)),
        depositPercent: Math.min(Math.max(Number(formData.get("depositPercent") ?? 0), 0), 100),
        terms: String(formData.get("terms") ?? "").trim(),
      },
    });
  } catch (e) {
    return { error: convexError(e) };
  }
  revalidatePath("/", "layout");
  return { saved: true };
}

// ---------- quotes ----------

type QuoteItemKind = "flight" | "hotel" | "package" | "visa" | "transfer" | "insurance" | "other";

export async function saveQuote(_prev: FormResult & { id?: string }, formData: FormData): Promise<FormResult & { id?: string }> {
  const s = await requireAdmin();
  const num = (k: string) => Number(String(formData.get(k) ?? "").replace(",", ".")) || 0;
  const str = (k: string) => String(formData.get(k) ?? "").trim() || undefined;

  const items = formData
    .getAll("item.title")
    .map((title, i) => ({
      kind: (String(formData.getAll("item.kind")[i]) || "other") as QuoteItemKind,
      title: String(title).trim(),
      detail: String(formData.getAll("item.detail")[i] ?? "").trim() || undefined,
      qty: Number(formData.getAll("item.qty")[i]) || 0,
      unitPrice: Number(String(formData.getAll("item.unitPrice")[i] ?? "").replace(",", ".")) || 0,
    }))
    .filter((i) => i.title);

  try {
    const id = await fetchMutation(api.admin.saveQuote, {
      secret: s,
      id: str("id") as Id<"quotes"> | undefined,
      inquiryId: str("inquiryId") as Id<"inquiries"> | undefined,
      locale: str("locale") ?? "en",
      customer: { name: str("customer.name") ?? "", phone: str("customer.phone") ?? "", email: str("customer.email") },
      title: str("title") ?? "Trip quote",
      route: str("route"),
      departDate: str("departDate"),
      returnDate: str("returnDate"),
      adults: Math.max(1, num("adults")),
      children: num("children"),
      infants: num("infants"),
      items,
      discount: num("discount") || undefined,
      included: lines(formData.get("included")),
      notes: str("notes"),
      internalNotes: str("internalNotes"),
      validUntil: str("validUntil") ?? new Date().toISOString().slice(0, 10),
      depositPercent: num("depositPercent"),
    });
    revalidatePath("/admin/quotes");
    revalidatePath(`/admin/quotes/${id}`);
    if (!str("id")) redirect(`/admin/quotes/${id}?created=1`);
    return { saved: true, id };
  } catch (e) {
    unstable_rethrow(e); // let redirect() through
    return { error: convexError(e) };
  }
}

export async function setQuoteStatus(formData: FormData) {
  const s = await requireAdmin();
  await fetchMutation(api.admin.setQuoteStatus, {
    secret: s,
    id: String(formData.get("id")) as Id<"quotes">,
    status: String(formData.get("status")) as "draft" | "sent" | "accepted" | "declined",
  });
  revalidatePath("/admin/quotes");
}

export async function deleteQuote(formData: FormData) {
  const s = await requireAdmin();
  await fetchMutation(api.admin.deleteQuote, { secret: s, id: String(formData.get("id")) as Id<"quotes"> });
  revalidatePath("/admin/quotes");
  redirect("/admin/quotes");
}

export async function markQuoteSent(id: string) {
  const s = await requireAdmin();
  await fetchMutation(api.admin.setQuoteStatus, { secret: s, id: id as Id<"quotes">, status: "sent" });
  revalidatePath(`/admin/quotes/${id}`);
  revalidatePath("/admin/quotes");
}

// ---------- blog ----------

export async function savePost(_prev: FormResult, formData: FormData): Promise<FormResult> {
  const s = await requireAdmin();
  const text: Record<string, { title: string; excerpt: string; body: string }> = {};
  for (const l of locales) {
    const title = String(formData.get(`${l}.title`) ?? "").trim();
    if (!title) continue;
    text[l] = {
      title,
      excerpt: String(formData.get(`${l}.excerpt`) ?? "").trim(),
      body: String(formData.get(`${l}.body`) ?? "").trim(),
    };
  }
  let id: string | undefined;
  try {
    id = await fetchMutation(api.admin.savePost, {
      secret: s,
      id: (String(formData.get("id") ?? "") || undefined) as Id<"posts"> | undefined,
      slug: String(formData.get("slug") ?? "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      cover: String(formData.get("image") ?? "").trim(),
      author: String(formData.get("author") ?? "").trim(),
      date: String(formData.get("date") ?? new Date().toISOString().slice(0, 10)),
      published: formData.get("published") === "on",
      text,
    });
  } catch (e) {
    return { error: convexError(e) };
  }
  revalidatePath("/admin/blog");
  revalidatePath("/", "layout");
  if (!formData.get("id")) redirect(`/admin/blog/${id}`);
  return { saved: true };
}

export async function deletePost(formData: FormData) {
  const s = await requireAdmin();
  await fetchMutation(api.admin.deletePost, { secret: s, id: String(formData.get("id")) as Id<"posts"> });
  revalidatePath("/admin/blog");
  redirect("/admin/blog");
}

// ---------- reviews ----------

export async function saveReview(formData: FormData) {
  const s = await requireAdmin();
  await fetchMutation(api.admin.saveReview, {
    secret: s,
    id: (String(formData.get("id") ?? "") || undefined) as Id<"reviews"> | undefined,
    name: String(formData.get("name") ?? "").trim(),
    text: String(formData.get("text") ?? "").trim(),
    language: String(formData.get("language") ?? "en"),
    rating: Number(formData.get("rating") ?? 5),
    trip: String(formData.get("trip") ?? "").trim() || undefined,
    date: /^\d{4}-\d{2}$/.test(String(formData.get("date") ?? "")) ? String(formData.get("date")) : undefined,
    reply: String(formData.get("reply") ?? "").trim() || undefined,
    translatedFrom: formData.get("translated") === "on" ? "es" : undefined,
    source: String(formData.get("source") ?? "website") as "google" | "whatsapp" | "website" | "other",
    featured: formData.get("featured") === "on",
    published: formData.get("published") === "on",
    order: Number(formData.get("order") ?? 0),
  });
  revalidatePath("/admin/reviews");
  revalidatePath("/", "layout");
}

export async function deleteReview(formData: FormData) {
  const s = await requireAdmin();
  await fetchMutation(api.admin.deleteReview, { secret: s, id: String(formData.get("id")) as Id<"reviews"> });
  revalidatePath("/admin/reviews");
  revalidatePath("/", "layout");
}

export async function saveGoogle(formData: FormData) {
  const s = await requireAdmin();
  await fetchMutation(api.admin.saveGoogle, {
    secret: s,
    google: {
      placeId: String(formData.get("placeId") ?? "").trim(),
      mapsUrl: String(formData.get("mapsUrl") ?? "").trim() || undefined,
      rating: Number(String(formData.get("rating") ?? "0").replace(",", ".")),
      reviewCount: Number(formData.get("reviewCount") ?? 0),
    },
  });
  revalidatePath("/admin/reviews");
  revalidatePath("/", "layout");
}
