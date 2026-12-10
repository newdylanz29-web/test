"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpenText, Loader2, Volume2 } from "lucide-react";
import { EditNameModal } from "@/components/EditNameModal";
import { Header } from "@/components/Header";
import { HmongIllustration } from "@/components/HmongIllustration";
import { useAppContext } from "@/context/AppContext";
import { HMONG_PHRASES } from "@/data/hmongPhrases";
import { useHmongAudio } from "@/hooks/useHmongAudio";

export default function HmongDictionaryPage() {
  const { setBgmDucked } = useAppContext();
  const audio = useHmongAudio();

  useEffect(() => {
    setBgmDucked(audio.playingId !== null);
    return () => setBgmDucked(false);
  }, [audio.playingId, setBgmDucked]);

  return (
    <div className="relative isolate flex min-h-screen flex-col">
      {/* Dedicated deep highland forest backdrop */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-[#112A24]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 75% 55% at 15% 8%, rgba(52, 211, 153, 0.16) 0%, transparent 65%), radial-gradient(ellipse 65% 50% at 85% 82%, rgba(234, 179, 8, 0.12) 0%, transparent 65%)",
        }}
      />

      {/* Completely decoupled from Homepage VI|EN language switch */}
      <Header accentColor="#34D399" standaloneVietnamese />
      <EditNameModal />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Overview Header */}
        <section className="glass-panel rounded-[28px] px-6 py-7 sm:px-9 sm:py-9">
          <p className="inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.15em] text-[#34D399]">
            <BookOpenText className="h-4 w-4" />
            <span>Gian hàng STEM Khối 12 · Bảo tồn ngôn ngữ bản địa</span>
          </p>
          <h1 className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-[#F5F3EE] sm:text-4xl">
            Từ điển Tiếng Mông — 10 câu giao tiếp cơ bản
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#F5F3EE]/78 sm:text-base">
            Chạm vào biểu tượng loa để nghe phát âm ghi âm thật, hoặc chọn từng
            thẻ để mở trang chi tiết riêng (tương thích quét mã QR / thẻ NFC từ{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-[#34D399]">
              /tieng-mong/01
            </code>{" "}
            đến{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-[#34D399]">
              /tieng-mong/10
            </code>
            ).
          </p>
        </section>

        {/* 10 Phrase Cards Grid */}
        <section
          aria-label="Danh sách 10 câu giao tiếp tiếng Mông"
          className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {HMONG_PHRASES.map((phrase, index) => {
            const isPlaying = audio.playingId === phrase.id;
            const isLoading = audio.loadingId === phrase.id;
            const isMissing = audio.missingId === phrase.id;

            return (
              <motion.article
                key={phrase.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(index * 0.04, 0.24),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="glass-panel group flex flex-col overflow-hidden rounded-3xl transition-all duration-300 hover:border-[#34D399]/45"
              >
                {/* Link area: Image + 3 Text Fields */}
                <Link
                  href={`/tieng-mong/${phrase.id}`}
                  id={`hmong-card-${phrase.id}`}
                  className="flex flex-1 flex-col focus:outline-none"
                >
                  {/* 1. Action Illustration */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/10 bg-black/25">
                    <HmongIllustration
                      id={phrase.id}
                      alt={phrase.vi}
                      compact
                    />
                    <span className="absolute left-3.5 top-3.5 rounded-full border border-white/18 bg-black/55 px-3 py-1 font-mono text-xs font-semibold text-[#34D399] backdrop-blur-md">
                      {phrase.id}
                    </span>
                  </div>

                  {/* 2, 3, 4. Hmong + Vietnamese Phonetic + Vietnamese Meaning ONLY */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h2 className="font-serif text-xl font-bold leading-snug text-[#F5F3EE] transition-colors group-hover:text-[#34D399] sm:text-2xl">
                        {phrase.hmong}
                      </h2>
                      <p className="mt-1.5 text-sm font-medium text-[#34D399]">
                        Phiên âm: {phrase.phonetic}
                      </p>
                    </div>

                    <p className="mt-4 border-t border-white/10 pt-3.5 text-base font-medium text-[#F5F3EE]/92">
                      {phrase.vi}
                    </p>
                  </div>
                </Link>

                {/* 5. Speaker Button on Card */}
                <div className="border-t border-white/10 bg-white/[0.03] px-5 py-3.5">
                  <button
                    type="button"
                    id={`hmong-card-audio-${phrase.id}`}
                    onClick={() => audio.playPhrase(phrase.id)}
                    aria-label={`Nghe phát âm ${phrase.hmong}`}
                    className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold transition-all ${
                      isPlaying
                        ? "bg-[#34D399] text-[#0D211B]"
                        : "bg-white/[0.09] text-[#F5F3EE] hover:bg-[#34D399] hover:text-[#0D211B]"
                    }`}
                  >
                    {isLoading ? (
                      <Loader2 className="h-4.5 w-4.5 animate-spin" />
                    ) : isPlaying ? (
                      <span
                        className="flex h-4 items-end gap-[2px]"
                        aria-hidden="true"
                      >
                        <span className="eq-bar h-3.5 w-[3px] rounded-full bg-[#0D211B]" />
                        <span className="eq-bar eq-bar-delay-1 h-4 w-[3px] rounded-full bg-[#0D211B]" />
                        <span className="eq-bar eq-bar-delay-2 h-2.5 w-[3px] rounded-full bg-[#0D211B]" />
                      </span>
                    ) : (
                      <Volume2 className="h-4.5 w-4.5" />
                    )}
                    <span>
                      {isPlaying ? "Đang phát âm…" : "Nghe phát âm"}
                    </span>
                  </button>

                  {isMissing && (
                    <p className="mt-2 text-center font-mono text-[11px] text-[#FDE68A]/85">
                      Chưa có file /audio/hmong-basic/{phrase.id}.mp3
                    </p>
                  )}
                </div>
              </motion.article>
            );
          })}
        </section>
      </main>
    </div>
  );
}
