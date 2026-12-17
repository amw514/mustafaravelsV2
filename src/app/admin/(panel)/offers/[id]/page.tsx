import { notFound } from "next/navigation";
import type { Id } from "../../../../../../convex/_generated/dataModel";
import { api, fetchQuery } from "@/lib/convex-server";
import { deleteOffer, requireAdmin } from "../../../actions";
import { OfferEditor } from "./offer-editor";

export default async function EditOffer({ params }: { params: Promise<{ id: string }> }) {
  const secret = await requireAdmin();
  const { id } = await params;
  const offer =
    id === "new"
      ? null
      : (await fetchQuery(api.admin.listOffers, { secret })).find((o) => o._id === (id as Id<"offers">)) ?? null;
  if (id !== "new" && !offer) notFound();
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">{offer ? offer.text.en?.title : "New offer"}</h1>
      <OfferEditor offer={offer} />
      {offer && (
        <form action={deleteOffer} className="mt-10 border-t border-line pt-6">
          <input type="hidden" name="id" value={offer._id} />
          <button className="text-sm text-red-700 underline underline-offset-4">Delete this offer</button>
        </form>
      )}
    </>
  );
}
