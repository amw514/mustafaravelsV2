"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

// Click-to-load Google map: nothing is fetched from Google (and no Google
// cookies are set) until the visitor asks for the map.
export function OfficeMap({
  query,
  address,
  mapsUrl,
  labels,
}: {
  query: string;
  address: string;
  mapsUrl: string;
  labels: { show: string; open: string; note: string };
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-sand sm:aspect-[21/9]">
      {show ? (
        <iframe
          title={address}
          src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`}
          className="size-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className="grid size-full place-items-center bg-[radial-gradient(circle_at_30%_40%,#e7e0d1,transparent_60%),radial-gradient(circle_at_75%_70%,#dfe8e2,transparent_55%)] p-6 text-center">
          <div>
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-accent text-paper shadow-soft">
              <MapPin size={22} />
            </span>
            <p className="mt-3 font-display text-lg font-semibold" dir="ltr">{address}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => setShow(true)} className="rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-paper transition hover:bg-accent">
                {labels.show}
              </button>
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-line bg-paper px-4 py-2.5 text-sm font-medium transition hover:border-ink">
                {labels.open}
              </a>
            </div>
            <p className="mt-3 text-xs text-muted">{labels.note}</p>
          </div>
        </div>
      )}
    </div>
  );
}
