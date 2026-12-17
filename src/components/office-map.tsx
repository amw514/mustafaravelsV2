// Google map of the office. Google's own card in the map shows the name,
// rating and an "Open in Maps" link. The iframe loads lazily (when it
// scrolls near the viewport), so it does not slow down the top of the page.
export function OfficeMap({ query, address }: { query: string; address: string }) {
  return (
    <div className="aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-sand sm:aspect-[21/9]">
      <iframe
        title={address}
        src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`}
        className="size-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </div>
  );
}
