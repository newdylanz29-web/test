"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenText,
  Compass,
  PencilLine,
  Trophy,
  User,
} from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { getUiCopy } from "@/data/i18n";

interface HeaderProps {
  accentColor?: string;
  standaloneVietnamese?: boolean;
}

export function Header({
  accentColor = "#EAB308",
  standaloneVietnamese = false,
}: HeaderProps) {
  const pathname = usePathname();
  const { playerName, lang, hydrated, setLang, unlockAudio, openEditName } =
    useAppContext();
  const effectiveLang = standaloneVietnamese ? "vi" : lang;
  const t = getUiCopy(effectiveLang);
  const isQuizPage = pathname?.startsWith("/giai-do");
  const isDictPage = pathname?.startsWith("/tieng-mong");

  const handleSelectLang = (nextLang: "vi" | "en" | "hmong") => {
    setLang(nextLang);
    unlockAudio();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/12 bg-black/40 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-3.5 py-2.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:px-8">
        {/* Top Row on Mobile / Left on Desktop: Brand + Quick VI|EN & Edit Name */}
        <div className="flex items-center justify-between gap-2.5 lg:min-w-0">
          <Link
            href="/"
            id="header-brand-link"
            className="group flex min-h-[48px] min-w-0 items-center gap-3 focus:outline-none"
          >
            <div
              style={{ borderColor: `${accentColor}55` }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-white/[0.08] text-[#F5F3EE] shadow-sm transition-transform duration-200 group-hover:scale-[1.03]"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3.5 17.5L8.2 9.8C8.9 8.7 10.5 8.7 11.2 9.8L13.5 13.4L15.4 10.6C16.1 9.6 17.6 9.6 18.3 10.6L20.8 17.5H3.5Z"
                  stroke="currentColor"
                  strokeWidth="1.65"
                  strokeLinejoin="round"
                />
                <circle cx="12" cy="5.5" r="1.7" fill={accentColor} />
                <path
                  d="M7.5 5.5H9.2M14.8 5.5H16.5"
                  stroke={accentColor}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="truncate font-serif text-sm font-semibold tracking-tight text-[#F5F3EE] sm:text-base">
                {t.schoolName}
              </p>
              <p className="truncate text-[11px] font-medium text-[#F5F3EE]/68 sm:text-xs">
                {t.boothSubtitle}
              </p>
            </div>
          </Link>

          {/* Compact mobile-visible Language Switcher (VI | EN | Hmoob) — hidden on isolated /tieng-mong branch */}
          {!standaloneVietnamese && (
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex min-h-[48px] shrink-0 items-center rounded-full border border-white/15 bg-white/[0.07] p-1 text-xs font-semibold lg:hidden"
            >
              <button
                type="button"
                id="header-lang-vi-mobile"
                onClick={() => handleSelectLang("vi")}
                aria-pressed={lang === "vi"}
                className={`min-h-[40px] min-w-[36px] rounded-full px-2.5 transition-all ${
                  lang === "vi"
                    ? "bg-[#F5F3EE] text-[#111815] shadow-xs"
                    : "text-[#F5F3EE]/75 hover:text-white"
                }`}
              >
                VI
              </button>
              <button
                type="button"
                id="header-lang-en-mobile"
                onClick={() => handleSelectLang("en")}
                aria-pressed={lang === "en"}
                className={`min-h-[40px] min-w-[36px] rounded-full px-2.5 transition-all ${
                  lang === "en"
                    ? "bg-[#F5F3EE] text-[#111815] shadow-xs"
                    : "text-[#F5F3EE]/75 hover:text-white"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                id="header-lang-hmong-mobile"
                onClick={() => handleSelectLang("hmong")}
                aria-pressed={lang === "hmong"}
                className={`min-h-[40px] rounded-full px-2.5 transition-all ${
                  lang === "hmong"
                    ? "bg-[#F5F3EE] text-[#111815] shadow-xs"
                    : "text-[#F5F3EE]/75 hover:text-white"
                }`}
              >
                Hmoob
              </button>
            </div>
          )}
        </div>

        {/* Navigation & Controls Row (all >= 48px touch targets) */}
        <nav
          aria-label="Primary navigation"
          className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap"
        >
          {/* Edit Player Name Button */}
          {hydrated && playerName && (
            <button
              type="button"
              id="header-edit-name-btn"
              onClick={openEditName}
              title={t.editNameLabel}
              className="group inline-flex min-h-[48px] max-w-[165px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 text-xs font-medium text-[#F5F3EE] transition-colors hover:border-white/30 hover:bg-white/[0.12] sm:max-w-[190px] sm:text-sm"
            >
              <User
                className="h-4 w-4 shrink-0"
                style={{ color: accentColor }}
              />
              <span className="truncate">{playerName}</span>
              <PencilLine className="h-3.5 w-3.5 shrink-0 text-[#F5F3EE]/55 transition-colors group-hover:text-[#F5F3EE]" />
            </button>
          )}

          {/* Desktop Language Switcher (VI | EN | Hmoob) — hidden on isolated /tieng-mong branch */}
          {!standaloneVietnamese && (
            <div
              role="group"
              aria-label="Language switcher"
              className="hidden min-h-[48px] shrink-0 items-center rounded-full border border-white/15 bg-white/[0.07] p-1 text-xs font-semibold lg:inline-flex"
            >
              <button
                type="button"
                id="header-lang-vi"
                onClick={() => handleSelectLang("vi")}
                aria-pressed={lang === "vi"}
                className={`min-h-[38px] rounded-full px-3 transition-all ${
                  lang === "vi"
                    ? "bg-[#F5F3EE] text-[#111815] shadow-xs"
                    : "text-[#F5F3EE]/75 hover:text-white"
                }`}
              >
                VI
              </button>
              <button
                type="button"
                id="header-lang-en"
                onClick={() => handleSelectLang("en")}
                aria-pressed={lang === "en"}
                className={`min-h-[38px] rounded-full px-3 transition-all ${
                  lang === "en"
                    ? "bg-[#F5F3EE] text-[#111815] shadow-xs"
                    : "text-[#F5F3EE]/75 hover:text-white"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                id="header-lang-hmong"
                onClick={() => handleSelectLang("hmong")}
                aria-pressed={lang === "hmong"}
                className={`min-h-[38px] rounded-full px-3 transition-all ${
                  lang === "hmong"
                    ? "bg-[#F5F3EE] text-[#111815] shadow-xs"
                    : "text-[#F5F3EE]/75 hover:text-white"
                }`}
              >
                Hmoob
              </button>
            </div>
          )}

          {/* Return to Home button when viewing quiz or dictionary subpages */}
          {(isQuizPage || isDictPage) && (
            <Link
              href="/"
              id="header-home-nav-btn"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-4 text-xs font-semibold text-[#F5F3EE] transition-colors hover:bg-white/[0.15] sm:text-sm"
            >
              <Compass className="h-4 w-4 shrink-0" style={{ color: accentColor }} />
              <span>{t.headerHomeBtn}</span>
            </Link>
          )}

          {/* Hmong Dictionary Button (/tieng-mong) — min-h-[48px] */}
          <Link
            href="/tieng-mong"
            id="header-dict-nav-btn"
            className={`inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full border px-4 text-xs font-semibold transition-all sm:flex-initial sm:text-sm ${
              isDictPage
                ? "border-[#34D399]/60 bg-[#34D399]/20 text-white"
                : "border-white/16 bg-white/[0.08] text-[#F5F3EE] hover:border-white/32 hover:bg-white/[0.15]"
            }`}
          >
            <BookOpenText className="h-4 w-4 shrink-0 text-[#34D399]" />
            <span className="hidden sm:inline">{t.headerDictionaryBtn}</span>
            <span className="sm:hidden">{t.headerDictionaryShort}</span>
          </Link>

          {/* Quiz Arena Button (/giai-do) — min-h-[48px] */}
          <Link
            href="/giai-do"
            id="header-quiz-nav-btn"
            className={`inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold shadow-sm transition-all sm:flex-initial sm:text-sm ${
              isQuizPage
                ? "bg-[#EAB308] text-[#111815]"
                : "bg-[#EAB308] text-[#111815] hover:bg-[#facc15]"
            }`}
          >
            <Trophy className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">{t.headerQuizBtn}</span>
            <span className="sm:hidden">{t.headerQuizShort}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
