"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  LayoutGrid,
  Loader2,
  Volume2,
} from "lucide-react";
import { EditNameModal } from "@/components/EditNameModal";
import { Header } from "@/components/Header";
import { HmongIllustration } from "@/components/HmongIllustration";
import { useAppContext } from "@/context/AppContext";
import type { HmongPhrase, HmongPhraseId } from "@/data/hmongPhrases";
import { useHmongAudio } from "@/hooks/useHmongAudio";

interface HmongPhraseDetailProps {
  phrase: HmongPhrase;
  prevId: HmongPhraseId | null;
  nextId: HmongPhraseId | null;
}

export function HmongPhraseDetail({
  phrase,
  prevId,
  nextId,
}: HmongPhraseDetailProps) {
  const { setBgmDucked } = useAppContext();
  const audio = useHmongAudio();
  const isPlaying = audio.playingId === phrase.id;
  const isLoading = audio.loadingId === phrase.id;
  const isMissing = audio.missingId === phrase.id;

  useEffect(() => {
    setBgmDucked(audio.playingId !== null);
    return () => setBgmDucked(false);
  }, [audio.playingId, setBgmDucked]);

  return (
    <div className="relative isolate flex min-h-screen flex-col">
      {/* Dedicated highland emerald backdrop */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-[#112A24]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 75% 55% at 18% 12%, rgba(52, 211, 153, 0.16) 0%, transparent 65%), radial-gradient(ellipse 65% 50% at 84% 80%, rgba(234, 179, 8, 0.12) 0%, transparent 65%)",
        }}
      />

      {/* Decoupled strictly Vietnamese Header */}
      <Header accentColor="#34D399" standaloneVietnamese />
      <EditNameModal />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        {/* Single-Phrase Flashcard — strictly 1 illustration, 1 speaker button, 3 text fields */}
        <motion.article
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="glass-panel overflow-hidden rounded-[30px]"
        >
          <div className="grid grid-cols-1 items-center lg:grid-cols-[1.08fr_1fr]">
            {/* 1. Action Illustration (/images/hmong-basic/[id].png -> .jpg -> .webp -> SVG fallback) */}
            <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/12 bg-black/25 lg:aspect-auto lg:h-full lg:min-h-[380px] lg:border-b-0 lg:border-r">
              <HmongIllustration id={phrase.id} alt={phrase.vi} />
              <span className="absolute left-4 top-4 rounded-full border border-white/18 bg-black/58 px-3.5 py-1.5 font-mono text-xs font-semibold text-[#34D399] backdrop-blur-md">
                {phrase.id} / 10
              </span>
            </div>

            {/* 2, 3, 4 & 5. Hmong + Vietnamese Phonetic + Vietnamese Meaning + Large Speaker Button */}
            <div className="flex flex-col justify-between space-y-6 p-6 sm:p-8 lg:p-9">
              <div className="space-y-5">
                {/* 2. Tiếng Mông (Bold, Large & Prominent) */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F3EE]/55">
                    Tiếng Mông
                  </p>
                  <h1
                    id="hmong-detail-text"
                    className="mt-1.5 font-serif text-3xl font-bold leading-tight tracking-tight text-[#F5F3EE] sm:text-4xl lg:text-[42px]"
                  >
                    {phrase.hmong}
                  </h1>
                </div>

                {/* 3. Phiên âm tiếng Việt */}
                <div className="rounded-2xl border border-[#34D399]/30 bg-[#34D399]/10 px-4 py-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#34D399]">
                    Phiên âm tiếng Việt
                  </p>
                  <p
                    id="hmong-detail-phonetic"
                    className="mt-1 text-lg font-semibold text-[#F5F3EE] sm:text-xl"
                  >
                    {phrase.phonetic}
                  </p>
                </div>

                {/* 4. Nghĩa tiếng Việt */}
                <div className="rounded-2xl border border-white/12 bg-white/[0.05] px-4 py-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F5F3EE]/58">
                    Nghĩa tiếng Việt
                  </p>
                  <p
                    id="hmong-detail-meaning"
                    className="mt-1 text-lg font-semibold text-[#F5F3EE] sm:text-xl"
                  >
                    {phrase.vi}
                  </p>
                </div>
              </div>

              {/* 5. Large Real-Audio Speaker Button (min-h-[56px], .mp3 -> .m4a, zero TTS) */}
              <div>
                <button
                  type="button"
                  id="hmong-detail-play-btn"
                  onClick={() => audio.playPhrase(phrase.id)}
                  className="flex min-h-[56px] w-full items-center justify-center gap-3 rounded-2xl bg-[#34D399] px-6 text-base font-bold text-[#0C201A] shadow-lg transition-all hover:bg-[#4ade80] active:scale-[0.98]"
                >
                  {isLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : isPlaying ? (
                    <span
                      className="flex h-5 items-end gap-[3px]"
                      aria-hidden="true"
                    >
                      <span className="eq-bar h-4 w-[3.5px] rounded-full bg-[#0C201A]" />
                      <span className="eq-bar eq-bar-delay-1 h-5 w-[3.5px] rounded-full bg-[#0C201A]" />
                      <span className="eq-bar eq-bar-delay-2 h-3 w-[3.5px] rounded-full bg-[#0C201A]" />
                    </span>
                  ) : (
                    <Volume2 className="h-6 w-6 shrink-0" />
                  )}
                  <span>
                    {isLoading
                      ? "Đang tải file ghi âm…"
                      : isPlaying
                      ? "Đang phát phát âm…"
                      : "Nghe phát âm Tiếng Mông"}
                  </span>
                </button>

                {isMissing && (
                  <p
                    id="hmong-audio-missing-note"
                    className="mt-2.5 text-center font-mono text-xs text-[#FDE68A]/90"
                  >
                    Chưa có file ghi âm tại /audio/hmong-basic/{phrase.id}.mp3 (hoặc .m4a)
                  </p>
                )}
              </div>
            </div>
          </div>
        </motion.article>

        {/* Bottom Navigation Bar: ← Câu trước | Danh sách 10 câu | Câu tiếp theo → */}
        <nav
          aria-label="Điều hướng các câu tiếng Mông"
          className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {prevId ? (
            <Link
              href={`/tieng-mong/${prevId}`}
              id="hmong-prev-btn"
              className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-white/16 bg-white/[0.07] px-5 text-sm font-semibold text-[#F5F3EE] transition-colors hover:border-white/32 hover:bg-white/[0.14] sm:text-base"
            >
              <ArrowLeft className="h-4.5 w-4.5 shrink-0" />
              <span>Câu trước</span>
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex min-h-[54px] cursor-not-allowed items-center justify-center gap-2 rounded-2xl border border-white/8 bg-white/[0.03] px-5 text-sm font-semibold text-[#F5F3EE]/35 sm:text-base"
            >
              <ArrowLeft className="h-4.5 w-4.5 shrink-0" />
              <span>Câu trước</span>
            </span>
          )}

          <Link
            href="/tieng-mong"
            id="hmong-all-btn"
            className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-[#34D399]/35 bg-[#34D399]/14 px-5 text-sm font-semibold text-[#F5F3EE] transition-colors hover:bg-[#34D399]/24 sm:text-base"
          >
            <LayoutGrid className="h-4.5 w-4.5 shrink-0 text-[#34D399]" />
            <span>Danh sách 10 câu</span>
          </Link>

          {nextId ? (
            <Link
              href={`/tieng-mong/${nextId}`}
              id="hmong-next-btn"
              className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-white/16 bg-white/[0.07] px-5 text-sm font-semibold text-[#F5F3EE] transition-colors hover:border-white/32 hover:bg-white/[0.14] sm:text-base"
            >
              <span>Câu tiếp theo</span>
              <ArrowRight className="h-4.5 w-4.5 shrink-0" />
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex min-h-[54px] cursor-not-allowed items-center justify-center gap-2 rounded-2xl border border-white/8 bg-white/[0.03] px-5 text-sm font-semibold text-[#F5F3EE]/35 sm:text-base"
            >
              <span>Câu tiếp theo</span>
              <ArrowRight className="h-4.5 w-4.5 shrink-0" />
            </span>
          )}
        </nav>
      </main>
    </div>
  );
}
