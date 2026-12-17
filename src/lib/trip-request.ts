// Shared by the request form (client) and the save action (server).

export const services = ["umrah", "hajj", "ziarat", "flights", "hotel", "visa", "holiday", "other"] as const;
export type Service = (typeof services)[number];
export const pilgrimage: Service[] = ["umrah", "hajj", "ziarat"];

export const roomTypes = ["quad", "triple", "double", "single"] as const;
export type RoomType = (typeof roomTypes)[number];

export type TripRequest = {
  ref: string;
  service: Service;
  name: string;
  phone: string;
  email?: string;
  adults: number;
  children: number;
  infants: number;
  packageSlug?: string;
  packageTitle?: string;
  room?: RoomType;
  from?: string;
  to?: string;
  oneWay?: boolean;
  departDate?: string;
  returnDate?: string;
  travelMonth?: string;
  flexible?: boolean;
  nationality?: string;
  message?: string;
  locale: string;
};

export type FormConfig = {
  services: Service[];
  departureCities: string[];
  rooms: RoomType[];
  requireEmail: boolean;
  maxTravellers: number;
};

// Short, unambiguous reference the customer and the team can both quote.
export function newRef() {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0/O, 1/I
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return "MT-" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export function formatDate(iso: string, locale: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return new Intl.DateTimeFormat(locale === "ur" ? "ur-PK" : locale, {
    day: d ? "numeric" : undefined,
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

type Labels = {
  heading: string;
  ref: string;
  service: string;
  name: string;
  phone: string;
  email: string;
  travellers: string;
  adults: string;
  children: string;
  infants: string;
  package: string;
  room: string;
  roomName?: string; // translated name of r.room, e.g. "Quad room"
  route: string;
  city: string;
  dates: string;
  month: string;
  nationality: string;
  flexible: string;
  oneWay: string;
  message: string;
  sentFrom: string;
};

/**
 * The text the agency receives on WhatsApp / by email. WhatsApp renders
 * *bold*; email shows the asterisks, which still reads fine.
 * Lines with no value are left out so the message stays short.
 */
export function buildMessage(r: TripRequest, l: Labels) {
  const date = (s?: string) => (s ? formatDate(s, r.locale) : undefined);
  const people = [
    `${r.adults} ${l.adults}`,
    r.children ? `${r.children} ${l.children}` : "",
    r.infants ? `${r.infants} ${l.infants}` : "",
  ]
    .filter(Boolean)
    .join(", ");

  const isHotel = r.service === "hotel";
  const dates = [date(r.departDate), r.oneWay ? undefined : date(r.returnDate)].filter(Boolean).join(" → ");

  const rows: [string, string | undefined][] = [
    [l.ref, r.ref],
    [l.name, r.name],
    [l.phone, r.phone],
    [l.email, r.email],
    [l.travellers, people],
    [l.package, r.packageTitle],
    [l.room, l.roomName],
    [isHotel ? l.city : l.route, r.from && r.to ? `${r.from} → ${r.to}${r.oneWay ? ` (${l.oneWay})` : ""}` : r.to],
    [l.dates, dates || undefined],
    [l.month, r.travelMonth ? formatDate(r.travelMonth, r.locale) : undefined],
    [l.nationality, r.nationality],
  ];

  const lines = [
    `*${l.heading} · ${l.service}*`,
    "",
    ...rows.filter(([k, v]) => k && v).map(([k, v]) => `*${k}:* ${v}`),
  ];
  if (r.flexible) lines.push(`_${l.flexible}_`);
  if (r.message) lines.push("", `*${l.message}:*`, r.message);
  lines.push("", `— ${l.sentFrom}`);
  return lines.join("\n");
}
