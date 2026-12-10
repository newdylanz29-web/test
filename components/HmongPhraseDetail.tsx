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
import { BrocadeDivider } from "@/components/BrocadeDivider";
import { EditNameModal } from "@/components/EditNameModal";
import { Header } from "@/components/Header";
import { HmongIllustration } from "@/components/HmongIllustration";
import { SiteFooter } from "@/components/SiteFooter";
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
  const { playingId, loadingId, missingId, needsInteractionId, playPhrase } =
    audio;

  useEffect(() => {
    setBgmDucked(playingId !== null);
    return () => setBgmDucked(false);
  }, [playingId, setBgmDucked]);

  // Auto-play authentic Hmong pronunciation as soon as /tieng-mong/[id] opens
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        playPhrase(phrase.id);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [phrase.id, playPhrase]);

  // If mobile browser blocked cold-tab autoplay, play on first tap anywhere on page
  useEffect(() => {
    if (needsInteractionId !== phrase.id) return;

    const handleFirstGesture = (event: Event) => {
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.closest("#hmong-detail-play-btn")) return;
      playPhrase(phrase.id);
    };

    window.addEventListener("pointerdown", handleFirstGesture, {
      capture: true,
      passive: true,
    });
    window.addEventListener("keydown", handleFirstGesture, { capture: true });

    return () => {
      window.removeEventListener("pointerdown", handleFirstGesture, true);
      window.removeEventListener("keydown", handleFirstGesture, true);
    };
  }, [needsInteractionId, phrase.id, playPhrase]);

  const isPlaying = playingId === phrase.id;
  const isLoading = loadingId === phrase.id;
  const isMissing = missingId === phrase.id;

  return (
    <div className="relative isolate flex min-h-screen flex-col text-[#3B1E18]">
      {/* Warm cream paper backdrop (#FAF6EE) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-[#FAF6EE]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 75% 50% at 18% 10%, rgba(200, 138, 25, 0.12) 0%, transparent 65%), radial-gradient(ellipse 65% 50% at 84% 82%, rgba(143, 36, 32, 0.09) 0%, transparent 65%)",
        }}
      />

      {/* Decoupled strictly Vietnamese Header in warm paper palette */}
      <Header accentColor="#8F2420" standaloneVietnamese paperTheme />
      <EditNameModal />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-3.5 py-6 sm:px-6 sm:py-9 lg:px-8">
        {/* Single-Phrase Traditional Printed Card — strictly 1 illustration, 1 speaker button, 3 text fields */}
        <motion.article
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="paper-card overflow-hidden rounded-[28px]"
        >
          <BrocadeDivider variant="paper" height={14} />

          <div className="grid grid-cols-1 items-center lg:grid-cols-[0.95fr_1.05fr]">
            {/* 1. Action Illustration — full native 3:4 portrait display (zero cropping on mobile/desktop) */}
            <div className="relative flex w-full items-center justify-center border-b border-[#5C1D16]/14 bg-[#F4ECDC] p-3 sm:p-4 lg:h-full lg:border-b-0 lg:border-r">
              <div className="relative aspect-[3/4] w-full max-w-[380px] overflow-hidden rounded-2xl border border-[#5C1D16]/15 bg-[#F4ECDC] shadow-sm">
                <HmongIllustration id={phrase.id} alt={phrase.vi} />
                <span className="absolute left-3 top-3 rounded-full border border-[#C88A19]/60 bg-[#5C1D16]/92 px-3 py-1 font-mono text-xs font-bold text-[#FAF6EE] shadow-sm">
                  {phrase.id} / 10
                </span>
              </div>
            </div>

            {/* 2, 3, 4 & 5. Hmong + Vietnamese Phonetic + Vietnamese Meaning + Large Speaker Button */}
            <div className="flex flex-col justify-between space-y-6 p-5 sm:p-8 lg:p-9">
              <div className="space-y-4">
                {/* 2. Tiếng Mông (Bold, Large & Prominent in #5C1D16) */}
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8F2420]/75">
                    Tiếng Mông
                  </p>
                  <h1
                    id="hmong-detail-text"
                    className="mt-1.5 text-3xl font-extrabold leading-tight tracking-tight text-[#5C1D16] sm:text-4xl lg:text-[40px]"
                  >
                    {phrase.hmong}
                  </h1>
                </div>

                {/* 3. Phiên âm tiếng Việt */}
                <div className="rounded-2xl border border-[#1E3A5F]/22 bg-[#1E3A5F]/[0.06] px-4 py-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#1E3A5F]">
                    Phiên âm tiếng Việt
                  </p>
                  <p
                    id="hmong-detail-phonetic"
                    className="mt-1 text-lg font-bold text-[#1E3A5F] sm:text-xl"
                  >
                    {phrase.phonetic}
                  </p>
                </div>

                {/* 4. Nghĩa tiếng Việt */}
                <div className="rounded-2xl border border-[#C88A19]/35 bg-[#F6EFE1] px-4 py-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#8F2420]/80">
                    Nghĩa tiếng Việt
                  </p>
                  <p
                    id="hmong-detail-meaning"
                    className="mt-1 text-lg font-bold text-[#3B1E18] sm:text-xl"
                  >
                    {phrase.vi}
                  </p>
                </div>
              </div>

              {/* 5. Large Real-Audio Speaker Button (min-h-[56px], burnished bronze / burgundy, zero TTS) */}
              <div>
                <button
                  type="button"
                  id="hmong-detail-play-btn"
                  onClick={() => audio.playPhrase(phrase.id)}
                  className={`flex min-h-[56px] w-full items-center justify-center gap-3 rounded-2xl px-6 text-base font-bold shadow-lg transition-all active:scale-[0.98] ${
                    isPlaying
                      ? "bg-[#C88A19] text-[#2B120C] shadow-[#C88A19]/30"
                      : "bg-gradient-to-r from-[#8F2420] via-[#741F1B] to-[#5C1D16] text-[#FAF6EE] hover:brightness-110"
                  }`}
                >
                  {isLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : isPlaying ? (
                    <span
                      className="flex h-5 items-end gap-[3px]"
                      aria-hidden="true"
                    >
                      <span className="eq-bar h-4 w-[3.5px] rounded-full bg-[#2B120C]" />
                      <span className="eq-bar eq-bar-delay-1 h-5 w-[3.5px] rounded-full bg-[#2B120C]" />
                      <span className="eq-bar eq-bar-delay-2 h-3 w-[3.5px] rounded-full bg-[#2B120C]" />
                      <span className="eq-bar eq-bar-delay-3 h-4 w-[3.5px] rounded-full bg-[#2B120C]" />
                    </span>
                  ) : (
                    <Volume2 className="h-6 w-6 shrink-0 text-[#F6D37B]" />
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
                    className="mt-2.5 text-center font-mono text-xs font-semibold text-[#8F2420]"
                  >
                    Chưa có file ghi âm tại /audio/hmong-basic/{phrase.id}.mp3 (hoặc .m4a)
                  </p>
                )}
              </div>
            </div>
          </div>

          <BrocadeDivider variant="paper" height={12} />
        </motion.article>

        {/* Bottom Navigation Bar: ← Câu trước | Xem tất cả 10 câu | Câu tiếp theo → */}
        <nav
          aria-label="Điều hướng các câu tiếng Mông"
          className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {prevId ? (
            <Link
              href={`/tieng-mong/${prevId}`}
              id="hmong-prev-btn"
              className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-[#5C1D16]/25 bg-[#FFFDF8] px-5 text-sm font-bold text-[#5C1D16] shadow-xs transition-colors hover:border-[#8F2420] hover:bg-[#F6EFE1] sm:text-base"
            >
              <ArrowLeft className="h-4.5 w-4.5 shrink-0" />
              <span>Câu trước</span>
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex min-h-[54px] cursor-not-allowed items-center justify-center gap-2 rounded-2xl border border-[#5C1D16]/12 bg-[#F4ECDC]/65 px-5 text-sm font-semibold text-[#5C1D16]/35 sm:text-base"
            >
              <ArrowLeft className="h-4.5 w-4.5 shrink-0" />
              <span>Câu trước</span>
            </span>
          )}

          <Link
            href="/tieng-mong"
            id="hmong-all-btn"
            className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-[#C88A19]/50 bg-[#C88A19]/16 px-5 text-sm font-bold text-[#5C1D16] transition-colors hover:bg-[#C88A19]/26 sm:text-base"
          >
            <LayoutGrid className="h-4.5 w-4.5 shrink-0 text-[#8F2420]" />
            <span>Xem tất cả 10 câu</span>
          </Link>

          {nextId ? (
            <Link
              href={`/tieng-mong/${nextId}`}
              id="hmong-next-btn"
              className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-[#5C1D16]/25 bg-[#FFFDF8] px-5 text-sm font-bold text-[#5C1D16] shadow-xs transition-colors hover:border-[#8F2420] hover:bg-[#F6EFE1] sm:text-base"
            >
              <span>Câu tiếp theo</span>
              <ArrowRight className="h-4.5 w-4.5 shrink-0" />
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex min-h-[54px] cursor-not-allowed items-center justify-center gap-2 rounded-2xl border border-[#5C1D16]/12 bg-[#F4ECDC]/65 px-5 text-sm font-semibold text-[#5C1D16]/35 sm:text-base"
            >
              <span>Câu tiếp theo</span>
              <ArrowRight className="h-4.5 w-4.5 shrink-0" />
            </span>
          )}
        </nav>

        <SiteFooter variant="paper" />
      </main>
    </div>
  );
}
