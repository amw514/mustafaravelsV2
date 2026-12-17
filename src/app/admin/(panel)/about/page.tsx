import { api, fetchQuery } from "@/lib/convex-server";
import { defaultAbout } from "../../../../../convex/seedData";
import { requireAdmin } from "../../actions";
import { AboutForm } from "./about-form";

export default async function AboutAdmin() {
  const secret = await requireAdmin();
  const settings = await fetchQuery(api.admin.getSettings, { secret });
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">About section</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">The founder&apos;s photo and story on the home page.</p>
      <AboutForm about={settings?.about ?? defaultAbout} />
    </>
  );
}
