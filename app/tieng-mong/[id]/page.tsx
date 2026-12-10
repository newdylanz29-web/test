import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HmongPhraseDetail } from "@/components/HmongPhraseDetail";
import {
  getHmongPhraseById,
  HMONG_PHRASE_IDS,
  HMONG_PHRASES,
} from "@/data/hmongPhrases";

export const dynamicParams = false;

export function generateStaticParams() {
  return HMONG_PHRASE_IDS.map((id) => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const phrase = getHmongPhraseById(id);

  if (!phrase) {
    return {
      title: "Từ điển Tiếng Mông | STEM Khối 12 Yên Minh",
    };
  }

  return {
    title: `${phrase.id}. ${phrase.hmong} — ${phrase.vi} | Từ điển Tiếng Mông`,
    description: `Học câu tiếng Mông "${phrase.hmong}" (Phiên âm: ${phrase.phonetic}) — Nghĩa tiếng Việt: ${phrase.vi}.`,
  };
}

export default async function HmongPhrasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const index = HMONG_PHRASES.findIndex((item) => item.id === id);
  if (index === -1) {
    notFound();
  }

  const phrase = HMONG_PHRASES[index];
  const prevId = index > 0 ? HMONG_PHRASES[index - 1].id : null;
  const nextId =
    index < HMONG_PHRASES.length - 1 ? HMONG_PHRASES[index + 1].id : null;

  return <HmongPhraseDetail phrase={phrase} prevId={prevId} nextId={nextId} />;
}
