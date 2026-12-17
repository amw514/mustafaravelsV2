import { api, fetchQuery } from "@/lib/convex-server";
import { defaultForm, defaultQuotes } from "../../../../../convex/seedData";
import { requireAdmin } from "../../actions";
import { FormOptions } from "./form-options";

export default async function FormAdmin() {
  const secret = await requireAdmin();
  const settings = await fetchQuery(api.admin.getSettings, { secret });
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Request form & quotes</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">What customers can ask for on the website, and the defaults for quotes you send.</p>
      <FormOptions form={settings?.form ?? defaultForm} quotes={settings?.quotes ?? defaultQuotes} />
    </>
  );
}
