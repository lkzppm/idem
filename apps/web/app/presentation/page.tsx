import type { Metadata } from "next";
import { referenceSource } from "@/components/docs/content";
import { Deck } from "@/components/presentation/deck";
import { buildSlides } from "@/components/presentation/slides";
import { presentation } from "@/lib/i18n/messages/presentation";
import { getLocale, getMessages } from "@/lib/i18n/server";
import { parseReferences } from "@/lib/presentation/cite";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages(presentation);
  return { title: t.meta.title, description: t.meta.description };
}

/**
 * `/presentation`: the core idea in a short deck (spec 04 §1.2, ADR-039). Citations link to the
 * bibliography the docs render; the results slide reads the committed runs like `/benchmarks`.
 */
export default async function PresentationPage() {
  const locale = await getLocale();
  const refs = parseReferences(await referenceSource());
  const slides = buildSlides(presentation[locale], locale, refs);
  return (
    <main className="pr-page">
      <Deck slides={slides} />
    </main>
  );
}
