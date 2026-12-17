import { api, fetchQuery } from "@/lib/convex-server";
import { defaultLegal, seedSettings } from "../../../../../convex/seedData";
import { requireAdmin } from "../../actions";
import { SettingsForm } from "./settings-form";

export default async function Settings() {
  const secret = await requireAdmin();
  const s = (await fetchQuery(api.admin.getSettings, { secret })) ?? { ...seedSettings, hours: undefined };
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Contact & settings</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        Used across the site. The WhatsApp number is where every trip request is sent.
      </p>
      <SettingsForm settings={s} legal={("legal" in s && s.legal) || defaultLegal} />
    </>
  );
}
