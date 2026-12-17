import { notFound } from "next/navigation";
import type { Id } from "../../../../../../convex/_generated/dataModel";
import { api, fetchQuery } from "@/lib/convex-server";
import { deletePackage, requireAdmin } from "../../../actions";
import { PackageEditor } from "./package-editor";

export default async function EditPackage({ params }: { params: Promise<{ id: string }> }) {
  const secret = await requireAdmin();
  const { id } = await params;
  const pkg =
    id === "new"
      ? null
      : await fetchQuery(api.admin.getPackage, { secret, id: id as Id<"packages"> }).catch(() => null);
  if (id !== "new" && !pkg) notFound();

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">{pkg ? pkg.text.en?.title : "New package"}</h1>
      <PackageEditor pkg={pkg} />
      {pkg && (
        <form action={deletePackage} className="mt-10 border-t border-line pt-6">
          <input type="hidden" name="id" value={pkg._id} />
          <button className="text-sm text-red-700 underline underline-offset-4">Delete this package</button>
        </form>
      )}
    </>
  );
}
