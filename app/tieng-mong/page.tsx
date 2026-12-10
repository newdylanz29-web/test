"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpenText, Loader2, Volume2 } from "lucide-react";
import { BrocadeDivider } from "@/components/BrocadeDivider";
import { EditNameModal } from "@/components/EditNameModal";
import { Header } from "@/components/Header";
import { HmongIllustration } from "@/components/HmongIllustration";
import { SiteFooter } from "@/components/SiteFooter";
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
    <div className="relative isolate flex min-h-screen flex-col text-[#3B1E18]">
      {/* Warm traditional cream paper backdrop (#FAF6EE) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-[#FAF6EE]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 75% 50% at 15% 6%, rgba(200, 138, 25, 0.12) 0%, transparent 65%), radial-gradient(ellipse 65% 50% at 88% 86%, rgba(143, 36, 32, 0.09) 0%, transparent 65%)",
        }}
      />

      {/* Completely decoupled strictly Vietnamese Header with warm paper styling */}
      <Header accentColor="#8F2420" standaloneVietnamese paperTheme />
      <EditNameModal />

      <main className="mx-auto w-full max-w-6xl flex-1 px-3.5 py-6 sm:px-6 sm:py-9 lg:px-8">
        {/* Overview Header Card framed with Brocade Divider */}
        <section className="paper-card overflow-hidden rounded-3xl">
          <BrocadeDivider variant="paper" height={14} />

          <div className="px-5 py-6 sm:px-9 sm:py-8">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#8F2420]">
              <BookOpenText className="h-4 w-4 text-[#B87A14]" />
              <span>Gian hàng STEM Khối 12 · Bảo tồn ngôn ngữ bản địa</span>
            </p>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#5C1D16] sm:text-4xl">
              Từ điển Tiếng Mông — 10 câu giao tiếp cơ bản
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C3A31] sm:text-base">
              Chạm vào nút loa để nghe phát âm ghi âm thật, hoặc chọn từng thẻ
              để mở trang chi tiết riêng (tương thích quét mã QR / thẻ NFC từ{" "}
              <code className="rounded-md border border-[#5C1D16]/20 bg-[#F4ECDC] px-1.5 py-0.5 font-mono text-xs font-semibold text-[#5C1D16]">
                /tieng-mong/01
              </code>{" "}
              đến{" "}
              <code className="rounded-md border border-[#5C1D16]/20 bg-[#F4ECDC] px-1.5 py-0.5 font-mono text-xs font-semibold text-[#5C1D16]">
                /tieng-mong/10
              </code>
              ).
            </p>
          </div>

          <BrocadeDivider variant="paper" height={10} />
        </section>

        {/* 10 Traditional Printed Flashcards Grid (3:4 native aspect ratio — zero mobile cropping) */}
        <section
          aria-label="Danh sách 10 câu giao tiếp tiếng Mông"
          className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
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
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(index * 0.04, 0.24),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="paper-card group flex flex-col overflow-hidden rounded-3xl transition-all duration-300 hover:-translate-y-0.5 hover:border-[#8F2420]/55 hover:shadow-[0_18px_38px_-14px_rgba(92,29,22,0.28)]"
              >
                {/* Top brocade ribbon */}
                <BrocadeDivider variant="paper" height={11} />

                {/* Link area: Full Portrait 3:4 Image + 3 Vietnamese/Hmong Text Fields */}
                <Link
                  href={`/tieng-mong/${phrase.id}`}
                  id={`hmong-card-${phrase.id}`}
                  className="flex flex-1 flex-col focus:outline-none"
                >
                  {/* 1. Action Illustration — native 3:4 portrait frame with object-contain so 0% is cut off */}
                  <div className="relative aspect-[3/4] w-full overflow-hidden border-b border-[#5C1D16]/14 bg-[#F4ECDC]">
                    <HmongIllustration
                      id={phrase.id}
                      alt={phrase.vi}
                      compact
                    />
                    <span className="absolute left-3 top-3 rounded-full border border-[#C88A19]/60 bg-[#5C1D16]/92 px-3 py-1 font-mono text-xs font-bold text-[#FAF6EE] shadow-sm">
                      {phrase.id}
                    </span>
                  </div>

                  {/* 2, 3, 4. Hmong + Vietnamese Phonetic + Vietnamese Meaning ONLY */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h2 className="text-xl font-extrabold leading-snug text-[#5C1D16] transition-colors group-hover:text-[#8F2420] sm:text-2xl">
                        {phrase.hmong}
                      </h2>
                      <p className="mt-1.5 text-sm font-semibold text-[#1E3A5F]">
                        Phiên âm: {phrase.phonetic}
                      </p>
                    </div>

                    <p className="mt-3.5 border-t border-[#5C1D16]/12 pt-3 text-base font-semibold text-[#3B1E18]">
                      {phrase.vi}
                    </p>
                  </div>
                </Link>

                {/* 5. Prominent Burnished Gold / Burgundy Speaker Button on Card */}
                <div className="border-t border-[#5C1D16]/12 bg-[#F6EFE1] px-5 py-3.5">
                  <button
                    type="button"
                    id={`hmong-card-audio-${phrase.id}`}
                    onClick={() => audio.playPhrase(phrase.id)}
                    aria-label={`Nghe phát âm ${phrase.hmong}`}
                    className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-sm font-bold shadow-sm transition-all active:scale-[0.98] ${
                      isPlaying
                        ? "bg-[#C88A19] text-[#2B120C] shadow-md"
                        : "bg-gradient-to-r from-[#8F2420] to-[#5C1D16] text-[#FAF6EE] hover:from-[#A12C27] hover:to-[#6E231B]"
                    }`}
                  >
                    {isLoading ? (
                      <Loader2 className="h-4.5 w-4.5 animate-spin" />
                    ) : isPlaying ? (
                      <span
                        className="flex h-4 items-end gap-[2.5px]"
                        aria-hidden="true"
                      >
                        <span className="eq-bar h-3.5 w-[3px] rounded-full bg-[#2B120C]" />
                        <span className="eq-bar eq-bar-delay-1 h-4 w-[3px] rounded-full bg-[#2B120C]" />
                        <span className="eq-bar eq-bar-delay-2 h-2.5 w-[3px] rounded-full bg-[#2B120C]" />
                        <span className="eq-bar eq-bar-delay-3 h-3.5 w-[3px] rounded-full bg-[#2B120C]" />
                      </span>
                    ) : (
                      <Volume2 className="h-4.5 w-4.5 text-[#F6D37B]" />
                    )}
                    <span>
                      {isPlaying ? "Đang phát âm…" : "Nghe phát âm"}
                    </span>
                  </button>

                  {isMissing && (
                    <p className="mt-2 text-center font-mono text-[11px] font-medium text-[#8F2420]">
                      Chưa có file /audio/hmong-basic/{phrase.id}.mp3
                    </p>
                  )}
                </div>

                {/* Bottom brocade trim */}
                <BrocadeDivider variant="paper" height={8} />
              </motion.article>
            );
          })}
        </section>

        <SiteFooter variant="paper" />
      </main>
    </div>
  );
}
