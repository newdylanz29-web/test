"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpenText, Search, Sparkles } from "lucide-react";
import { EditNameModal } from "@/components/EditNameModal";
import { Header } from "@/components/Header";
import { useAppContext } from "@/context/AppContext";
import { getUiCopy } from "@/data/i18n";

interface DictionarySample {
  id: number;
  hmong: string;
  pronunciation: string;
  vi: string;
  en: string;
  category_vi: string;
  category_en: string;
}

const SAMPLE_ENTRIES: DictionarySample[] = [
  {
    id: 1,
    hmong: "Nyob zoo",
    pronunciation: "Nhò giông",
    vi: "Xin chào / Chúc sức khỏe",
    en: "Hello / Wishing you well",
    category_vi: "Chào hỏi",
    category_en: "Greetings",
  },
  {
    id: 2,
    hmong: "Ua tsaug",
    pronunciation: "Ua chàu",
    vi: "Cảm ơn",
    en: "Thank you",
    category_vi: "Giao tiếp",
    category_en: "Everyday",
  },
  {
    id: 3,
    hmong: "Lub roob",
    pronunciation: "Lù rông",
    vi: "Ngọn núi",
    en: "Mountain",
    category_vi: "Thiên nhiên",
    category_en: "Nature",
  },
  {
    id: 4,
    hmong: "Dej",
    pronunciation: "Đê",
    vi: "Nước / Dòng suối",
    en: "Water / Stream",
    category_vi: "Thiên nhiên",
    category_en: "Nature",
  },
  {
    id: 5,
    hmong: "Tsev",
    pronunciation: "Chê",
    vi: "Ngôi nhà",
    en: "House / Home",
    category_vi: "Đời sống",
    category_en: "Daily Life",
  },
  {
    id: 6,
    hmong: "Kev kawm",
    pronunciation: "Kê căng",
    vi: "Học tập / Tri thức",
    en: "Learning / Knowledge",
    category_vi: "Giáo dục",
    category_en: "Education",
  },
];

export default function HmongDictionaryPage() {
  const { lang } = useAppContext();
  const t = getUiCopy(lang);
  const isVi = lang === "vi";
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SAMPLE_ENTRIES;
    return SAMPLE_ENTRIES.filter(
      (item) =>
        item.hmong.toLowerCase().includes(q) ||
        item.vi.toLowerCase().includes(q) ||
        item.en.toLowerCase().includes(q) ||
        item.pronunciation.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="relative isolate flex min-h-screen flex-col">
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-[#112A24]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 75% 55% at 15% 10%, rgba(52, 211, 153, 0.16) 0%, transparent 65%), radial-gradient(ellipse 65% 50% at 85% 80%, rgba(234, 179, 8, 0.1) 0%, transparent 65%)",
        }}
      />

      <Header accentColor="#34D399" />
      <EditNameModal />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <section className="glass-panel rounded-[28px] p-6 sm:p-9">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/12 pb-6">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-[0.15em] text-[#34D399]">
                <BookOpenText className="h-3.5 w-3.5" />
                <span>{t.dictEyebrow}</span>
              </p>
              <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#F5F3EE] sm:text-4xl">
                {t.dictTitle}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#F5F3EE]/80 sm:text-base">
                {t.dictLead}
              </p>
            </div>

            <Link
              href="/"
              id="dict-back-home-btn"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/16 bg-white/[0.08] px-5 text-sm font-semibold text-[#F5F3EE] transition-colors hover:bg-white/[0.16]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t.dictBackHomeBtn}</span>
            </Link>
          </div>

          {/* Mobile-friendly 16px Search Input */}
          <div className="mt-6">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#F5F3EE]/55" />
              <input
                id="hmong-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isVi
                    ? "Tra cứu từ tiếng Mông, tiếng Việt hoặc tiếng Anh…"
                    : "Search Hmong, Vietnamese, or English words…"
                }
                className="min-h-[48px] w-full rounded-2xl border border-white/18 bg-white/[0.08] py-3 pl-11 pr-4 text-base text-[#F5F3EE] placeholder:text-[#F5F3EE]/45 focus:border-[#34D399] focus:outline-none focus:ring-2 focus:ring-[#34D399]/25"
              />
            </div>
          </div>

          {/* Starter Vocabulary Cards */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="glass-panel-subtle flex flex-col justify-between rounded-2xl p-5 transition-colors hover:border-[#34D399]/40 hover:bg-white/[0.09]"
              >
                <div>
                  <span className="inline-block rounded-full bg-[#34D399]/16 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#34D399]">
                    {isVi ? item.category_vi : item.category_en}
                  </span>
                  <h2 className="mt-2.5 font-serif text-xl font-semibold text-[#F5F3EE]">
                    {item.hmong}
                  </h2>
                  <p className="mt-1 font-mono text-xs text-[#F5F3EE]/60">
                    /{item.pronunciation}/
                  </p>
                </div>

                <div className="mt-4 border-t border-white/10 pt-3">
                  <p className="text-sm font-medium text-[#F5F3EE]">
                    {isVi ? item.vi : item.en}
                  </p>
                  <p className="mt-0.5 text-xs text-[#F5F3EE]/60">
                    {isVi ? item.en : item.vi}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-2 rounded-2xl border border-[#34D399]/25 bg-[#34D399]/10 px-4 py-3 text-xs text-[#F5F3EE]/85 sm:text-sm">
            <Sparkles className="h-4 w-4 shrink-0 text-[#34D399]" />
            <span>
              {isVi
                ? "Kho từ vựng mở rộng và âm thanh phát âm bản địa của học sinh Yên Minh sẵn sàng tích hợp ở bước tiếp theo."
                : "Expanded vocabulary entries and native pronunciation recordings from Yen Minh students are ready for the next step."}
            </span>
          </div>
        </section>
      </main>
    </div>
  );
}
