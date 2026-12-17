"use server";

import { generateText, Output } from "ai";
import { z } from "zod";
import { localeNames, locales, type Locale } from "@/i18n/routing";
import { requireAdmin } from "./actions";

const text = z.object({
  title: z.string(),
  summary: z.string(),
  features: z.array(z.string()),
});
type Text = z.infer<typeof text>;

// Via Vercel AI Gateway: needs AI_GATEWAY_API_KEY locally (vercel env pull),
// and works with no key once deployed on Vercel.
const MODEL = process.env.TRANSLATE_MODEL ?? "anthropic/claude-sonnet-5.5";

export async function translatePackageText(
  source: Text,
  targets: Locale[],
): Promise<{ translations: Partial<Record<Locale, Text>> } | { error: string }> {
  await requireAdmin();
  const wanted = targets.filter((l) => l !== "en" && locales.includes(l));
  if (!source.title || wanted.length === 0) return { translations: {} };

  try {
    const { output } = await generateText({
      model: MODEL,
      output: Output.object({
        schema: z.object(Object.fromEntries(wanted.map((l) => [l, text])) as Record<Locale, typeof text>),
      }),
      system:
        "You translate travel-package copy for a Barcelona travel agency serving Muslim pilgrims and families. " +
        "Keep it natural and warm, not literal. Keep proper nouns and religious terms in their usual form for each language " +
        "(Makkah/Meca/La Meca/مکہ/مكة, Madinah, Haram, Umrah, Ziarat, Karbala, Najaf). " +
        "Keep numbers, prices and star ratings unchanged. Return the same number of features in the same order.",
      prompt:
        `Translate into: ${wanted.map((l) => `${l} (${localeNames[l]})`).join(", ")}.\n\n` +
        JSON.stringify(source),
    });
    return { translations: output };
  } catch (e) {
    console.error("translatePackageText failed", e);
    return {
      error:
        "Translation failed. Check AI_GATEWAY_API_KEY in .env.local (run `vercel env pull` after linking the project).",
    };
  }
}
