"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, PencilLine, Trophy, User } from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { getUiCopy } from "@/data/i18n";

export function Header() {
  const pathname = usePathname();
  const { playerName, lang, hydrated, setLang, openEditName } = useAppContext();
  const t = getUiCopy(lang);
  const isQuizPage = pathname?.startsWith("/giai-do");

  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(26,34,29,0.11)] bg-[#f6f2ea]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Emblem & School STEM Identity */}
        <Link
          href="/"
          id="header-brand-link"
          className="group flex min-w-0 items-center gap-3 focus:outline-none"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1d4d3d] text-[#fbf9f4] shadow-sm transition-transform duration-200 group-hover:scale-[1.03]">
            {/* Custom emblem: Karst twin peaks + digital heritage compass */}
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3.5 17.5L8.2 9.8C8.9 8.7 10.5 8.7 11.2 9.8L13.5 13.4L15.4 10.6C16.1 9.6 17.6 9.6 18.3 10.6L20.8 17.5H3.5Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="5.5" r="1.6" fill="#e6b865" />
              <path
                d="M7.5 5.5H9.2M14.8 5.5H16.5"
                stroke="#e6b865"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="truncate font-serif text-sm font-semibold tracking-tight text-[#1a221d] sm:text-base">
              {t.schoolName}
            </p>
            <p className="truncate text-[11px] font-medium text-[#526058] sm:text-xs">
              {t.boothSubtitle}
            </p>
          </div>
        </Link>

        {/* Right: Quick Controls */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {/* Edit Player Name Button */}
          {hydrated && playerName && (
            <button
              type="button"
              id="header-edit-name-btn"
              onClick={openEditName}
              title={t.editNameLabel}
              className="group inline-flex max-w-[140px] items-center gap-1.5 rounded-full border border-[rgba(26,34,29,0.14)] bg-[#fbf9f4] px-2.5 py-1.5 text-xs font-medium text-[#1a221d] transition-colors hover:border-[#1d4d3d]/50 hover:bg-[#e3eee9]/60 sm:max-w-[200px] sm:px-3"
            >
              <User className="h-3.5 w-3.5 shrink-0 text-[#1d4d3d]" />
              <span className="truncate">{playerName}</span>
              <PencilLine className="h-3 w-3 shrink-0 text-[#6c7770] transition-colors group-hover:text-[#1d4d3d]" />
            </button>
          )}

          {/* Language Switcher (VI | EN) */}
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-full border border-[rgba(26,34,29,0.15)] bg-[#ebe4d7]/80 p-0.5 text-xs font-semibold"
          >
            <button
              type="button"
              id="header-lang-vi"
              onClick={() => setLang("vi")}
              aria-pressed={lang === "vi"}
              className={`rounded-full px-2.5 py-1 transition-all duration-150 ${
                lang === "vi"
                  ? "bg-[#1d4d3d] text-[#fbf9f4] shadow-xs"
                  : "text-[#445049] hover:text-[#1a221d]"
              }`}
            >
              VI
            </button>
            <button
              type="button"
              id="header-lang-en"
              onClick={() => setLang("en")}
              aria-pressed={lang === "en"}
              className={`rounded-full px-2.5 py-1 transition-all duration-150 ${
                lang === "en"
                  ? "bg-[#1d4d3d] text-[#fbf9f4] shadow-xs"
                  : "text-[#445049] hover:text-[#1a221d]"
              }`}
            >
              EN
            </button>
          </div>

          {/* Quiz Arena / Home Navigation Button */}
          {isQuizPage ? (
            <Link
              href="/"
              id="header-home-nav-btn"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1d4d3d] px-3 py-1.5 text-xs font-semibold text-[#fbf9f4] shadow-xs transition-colors hover:bg-[#14392c] sm:px-4 sm:py-2"
            >
              <Compass className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">{t.headerHomeBtn}</span>
              <span className="sm:hidden">{lang === "vi" ? "Sa bàn" : "Tour"}</span>
            </Link>
          ) : (
            <Link
              href="/giai-do"
              id="header-quiz-nav-btn"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#a83529] px-3 py-1.5 text-xs font-semibold text-[#fbf9f4] shadow-xs transition-colors hover:bg-[#8d2b21] sm:px-4 sm:py-2"
            >
              <Trophy className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">{t.headerQuizBtn}</span>
              <span className="sm:hidden">{lang === "vi" ? "Giải đố" : "Quiz"}</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
