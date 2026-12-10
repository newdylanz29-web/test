"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BookOpenText,
  ChevronRight,
  Compass,
  Globe2,
  Loader2,
  Lock,
  Music,
  PencilLine,
  ScanLine,
  Snowflake,
  Trophy,
  User,
  VolumeX,
} from "lucide-react";
import {
  AdminLoginModal,
  readStoredAdminKey,
} from "@/components/AdminLoginModal";
import { LiquidLanguageSwitcher } from "@/components/LiquidLanguageSwitcher";
import { useAppContext } from "@/context/AppContext";
import { getUiCopy } from "@/data/i18n";
import type { Language } from "@/data/landmarks";

interface HeaderProps {
  accentColor?: string;
  standaloneVietnamese?: boolean;
  paperTheme?: boolean;
}

export function Header({
  accentColor = "#EAB308",
  standaloneVietnamese = false,
  paperTheme = false,
}: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    playerName,
    lang,
    hydrated,
    bgmEnabled,
    bgmPlaying,
    bgmLoading,
    bgmMissing,
    bgmNeedsInteraction,
    snowEnabled,
    setLang,
    unlockAudio,
    openEditName,
    toggleBgm,
    toggleSnow,
  } = useAppContext();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  const effectiveLang = standaloneVietnamese ? "vi" : lang;
  const t = getUiCopy(effectiveLang);

  const isQuizPage = Boolean(pathname?.startsWith("/giai-do"));
  const isDictPage = Boolean(pathname?.startsWith("/tieng-mong"));
  const isHerbPage = Boolean(pathname?.startsWith("/duoc-lieu"));
  const isHomeOrDetail = !isQuizPage && !isDictPage && !isHerbPage;

  // Close menu on Escape key & lock background scroll cleanly while open
  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  const handleSelectLang = (nextLang: Language) => {
    setLang(nextLang);
    unlockAudio();
  };

  const handleOpenEditName = () => {
    setIsMenuOpen(false);
    openEditName();
  };

  const handleOpenAdminTv = () => {
    setIsMenuOpen(false);
    if (readStoredAdminKey()) {
      router.push("/giai-do?tv=1");
      return;
    }
    setIsAdminModalOpen(true);
  };

  const userInitial =
    hydrated && playerName ? playerName.trim().charAt(0).toUpperCase() : "";

  const isBgmActiveVisual = bgmEnabled && bgmPlaying && !bgmMissing;
  const bgmStatusText = bgmMissing
    ? t.menuBgmMissing
    : !bgmEnabled
    ? t.menuBgmOff
    : bgmNeedsInteraction && !bgmPlaying
    ? t.menuBgmTapToStart
    : t.menuBgmOn;

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-2xl ${
          paperTheme
            ? "border-[#5C1D16]/18 bg-[#FAF6EE]/92 text-[#5C1D16]"
            : "border-white/12 bg-black/45 text-[#F5F3EE]"
        }`}
      >
        <div className="mx-auto flex h-[64px] max-w-7xl items-center justify-between gap-2.5 px-3.5 sm:h-[68px] sm:px-6 lg:px-8">
          {/* Brand Logo & Title */}
          <Link
            href="/"
            id="header-brand-link"
            onClick={() => setIsMenuOpen(false)}
            className="group flex min-h-[48px] min-w-0 items-center gap-2.5 focus:outline-none sm:gap-3"
          >
            <div
              style={{
                borderColor: paperTheme
                  ? "rgba(92,29,22,0.3)"
                  : `${accentColor}58`,
                boxShadow: paperTheme
                  ? "0 4px 12px -4px rgba(92,29,22,0.22)"
                  : `inset 0 1px 0 rgba(255,255,255,0.18), 0 0 20px -6px ${accentColor}66`,
              }}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-[1.04] ${
                paperTheme
                  ? "bg-[#5C1D16] text-[#FAF6EE]"
                  : "bg-white/[0.08] text-[#F5F3EE]"
              }`}
            >
              <svg
                width="21"
                height="21"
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
                <circle
                  cx="12"
                  cy="5.5"
                  r="1.7"
                  fill={paperTheme ? "#EAB308" : accentColor}
                />
                <path
                  d="M7.5 5.5H9.2M14.8 5.5H16.5"
                  stroke={paperTheme ? "#EAB308" : accentColor}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div className="min-w-0">
              <p
                className={`truncate font-serif text-sm font-bold tracking-tight sm:text-base ${
                  paperTheme ? "text-[#5C1D16]" : "text-[#F5F3EE]"
                }`}
              >
                {t.schoolName}
              </p>
              <p
                className={`truncate text-[11px] font-medium sm:text-xs ${
                  paperTheme ? "text-[#7A352A]/82" : "text-[#F5F3EE]/65"
                }`}
              >
                {t.boothSubtitle}
              </p>
            </div>
          </Link>

          {/* Right Controls: Quick Snow Toggle + Quick BGM Toggle + Single Unified Expanding Menu Button */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* 1-Tap Snowfall Toggle Button */}
            <motion.button
              type="button"
              id="header-snow-toggle-btn"
              onClick={toggleSnow}
              whileTap={{ scale: 0.94 }}
              aria-pressed={hydrated && snowEnabled}
              aria-label={
                hydrated && snowEnabled ? t.snowOffTitle : t.snowOnTitle
              }
              title={hydrated && snowEnabled ? t.snowOffTitle : t.snowOnTitle}
              style={
                hydrated && snowEnabled
                  ? {
                      borderColor: paperTheme
                        ? "rgba(30, 58, 95, 0.45)"
                        : "rgba(186, 230, 253, 0.45)",
                      backgroundColor: paperTheme
                        ? "rgba(30, 58, 95, 0.1)"
                        : "rgba(56, 189, 248, 0.18)",
                    }
                  : undefined
              }
              className={`inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full border transition-all ${
                paperTheme
                  ? hydrated && snowEnabled
                    ? "text-[#1E3A5F] shadow-xs"
                    : "border-[#5C1D16]/20 bg-[#5C1D16]/[0.05] text-[#5C1D16]/45 hover:bg-[#5C1D16]/10"
                  : hydrated && snowEnabled
                  ? "text-[#BAE6FD] shadow-sm"
                  : "border-white/15 bg-white/[0.06] text-[#F5F3EE]/45 hover:border-white/28 hover:bg-white/[0.12] hover:text-[#F5F3EE]/80"
              }`}
            >
              <Snowflake
                className={`h-4 w-4 ${
                  hydrated && snowEnabled ? "animate-[spin_9s_linear_infinite]" : ""
                }`}
              />
            </motion.button>

            {/* 1-Tap Background Music Toggle Button (min 48px touch target) */}
            <motion.button
              type="button"
              id="header-bgm-toggle-btn"
              onClick={toggleBgm}
              whileTap={{ scale: 0.94 }}
              aria-pressed={isBgmActiveVisual}
              aria-label={
                isBgmActiveVisual ? t.bgmToggleOffTitle : t.bgmToggleOnTitle
              }
              title={
                bgmMissing
                  ? t.menuBgmMissing
                  : isBgmActiveVisual
                  ? t.bgmToggleOffTitle
                  : t.bgmToggleOnTitle
              }
              style={
                isBgmActiveVisual
                  ? {
                      borderColor: paperTheme ? "#8F2420" : `${accentColor}66`,
                      backgroundColor: paperTheme
                        ? "rgba(143, 36, 32, 0.12)"
                        : `${accentColor}20`,
                    }
                  : undefined
              }
              className={`inline-flex min-h-[48px] min-w-[48px] items-center justify-center gap-2 rounded-full border px-3 text-xs font-semibold transition-all ${
                paperTheme
                  ? isBgmActiveVisual
                    ? "text-[#5C1D16] shadow-xs"
                    : "border-[#5C1D16]/22 bg-[#5C1D16]/[0.06] text-[#5C1D16]/80 hover:bg-[#5C1D16]/12"
                  : isBgmActiveVisual
                  ? "text-[#F5F3EE] shadow-sm"
                  : "border-white/16 bg-white/[0.07] text-[#F5F3EE]/78 hover:border-white/30 hover:bg-white/[0.13] hover:text-white"
              }`}
            >
              {bgmLoading ? (
                <Loader2
                  className="h-4 w-4 animate-spin"
                  style={{ color: paperTheme ? "#8F2420" : accentColor }}
                />
              ) : isBgmActiveVisual ? (
                <span
                  className="flex h-4 items-end gap-[2.5px]"
                  aria-hidden="true"
                >
                  <span
                    style={{ backgroundColor: paperTheme ? "#8F2420" : accentColor }}
                    className="eq-bar h-3 w-[2.5px] rounded-full"
                  />
                  <span
                    style={{ backgroundColor: paperTheme ? "#8F2420" : accentColor }}
                    className="eq-bar eq-bar-delay-1 h-4 w-[2.5px] rounded-full"
                  />
                  <span
                    style={{ backgroundColor: paperTheme ? "#8F2420" : accentColor }}
                    className="eq-bar eq-bar-delay-2 h-2.5 w-[2.5px] rounded-full"
                  />
                  <span
                    style={{ backgroundColor: paperTheme ? "#8F2420" : accentColor }}
                    className="eq-bar eq-bar-delay-3 h-3.5 w-[2.5px] rounded-full"
                  />
                </span>
              ) : bgmEnabled && !bgmMissing ? (
                <Music
                  className="h-4 w-4"
                  style={{ color: paperTheme ? "#8F2420" : accentColor }}
                />
              ) : (
                <VolumeX
                  className={`h-4 w-4 ${
                    paperTheme ? "text-[#5C1D16]/55" : "text-[#F5F3EE]/60"
                  }`}
                />
              )}

              <span className="hidden sm:inline">
                {isBgmActiveVisual
                  ? t.menuBgmOn
                  : bgmEnabled && bgmNeedsInteraction && !bgmMissing
                  ? t.menuBgmTitle
                  : t.menuBgmOff}
              </span>
            </motion.button>

            {/* Unified Big-Tech Expanding Menu Trigger (Name + Language + Hmong Dict + Quiz) */}
            <motion.button
              type="button"
              id="header-unified-menu-btn"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              whileTap={{ scale: 0.95 }}
              aria-expanded={isMenuOpen}
              aria-controls="header-mega-menu"
              aria-label={isMenuOpen ? t.menuCloseLabel : t.menuBtnLabel}
              style={
                isMenuOpen
                  ? {
                      borderColor: paperTheme ? "#5C1D16" : `${accentColor}75`,
                      backgroundColor: paperTheme
                        ? "#5C1D16"
                        : `${accentColor}24`,
                      color: paperTheme ? "#FAF6EE" : undefined,
                    }
                  : undefined
              }
              className={`inline-flex min-h-[48px] items-center gap-2.5 rounded-full border px-3.5 text-xs font-semibold transition-all sm:px-4 sm:text-sm ${
                paperTheme
                  ? isMenuOpen
                    ? "shadow-md"
                    : "border-[#5C1D16]/25 bg-[#5C1D16] text-[#FAF6EE] hover:bg-[#74241C]"
                  : isMenuOpen
                  ? "text-[#F5F3EE] shadow-md"
                  : "border-white/18 bg-white/[0.09] text-[#F5F3EE] hover:border-white/34 hover:bg-white/[0.15]"
              }`}
            >
              {/* Compact User Initial Avatar Badge */}
              {userInitial && (
                <span
                  style={{
                    backgroundColor: accentColor,
                    color: "#0F1915",
                  }}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold shadow-xs"
                >
                  {userInitial}
                </span>
              )}

              <span className="font-semibold tracking-tight">
                {isMenuOpen ? t.menuCloseLabel : t.menuBtnLabel}
              </span>

              {/* Smooth animated 2-line hamburger -> X glyph */}
              <span
                aria-hidden="true"
                className="relative flex h-4 w-4 flex-col items-center justify-center"
              >
                <motion.span
                  animate={
                    isMenuOpen
                      ? { rotate: 45, y: 0 }
                      : { rotate: 0, y: -3.2 }
                  }
                  transition={{ type: "spring", stiffness: 420, damping: 28 }}
                  className="absolute h-[1.75px] w-4 rounded-full bg-current"
                />
                <motion.span
                  animate={
                    isMenuOpen
                      ? { rotate: -45, y: 0 }
                      : { rotate: 0, y: 3.2 }
                  }
                  transition={{ type: "spring", stiffness: 420, damping: 28 }}
                  className="absolute h-[1.75px] w-4 rounded-full bg-current"
                />
              </span>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Single-Click Expanding Liquid Glass Mega-Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <div className="fixed inset-0 z-50">
            {/* Soft dimmed backdrop */}
            <motion.button
              type="button"
              aria-label={t.menuCloseLabel}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 cursor-default bg-black/55 backdrop-blur-[4px]"
            />

            {/* Floating Menu Container aligned cleanly beneath header */}
            <div className="pointer-events-none relative mx-auto flex max-w-7xl justify-end px-3 pt-[72px] sm:px-6 sm:pt-[78px] lg:px-8">
              <motion.div
                id="header-mega-menu"
                role="dialog"
                aria-modal="true"
                aria-label={t.menuBtnLabel}
                initial={{ opacity: 0, y: -14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.97 }}
                transition={{
                  type: "spring",
                  stiffness: 380,
                  damping: 30,
                  mass: 0.85,
                }}
                className="menu-glass-surface pointer-events-auto max-h-[calc(100dvh-88px)] w-full overflow-y-auto rounded-[28px] p-4 text-[#F5F3EE] sm:w-[410px] sm:p-5"
              >
                <div className="space-y-4">
                  {/* 1. Visitor Profile & Edit Name */}
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.05] px-3.5 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        style={{
                          backgroundColor: `${accentColor}24`,
                          borderColor: `${accentColor}55`,
                          color: accentColor,
                        }}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border font-serif text-base font-bold"
                      >
                        {userInitial || <User className="h-5 w-5" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F5F3EE]/55">
                          {t.menuProfileTitle}
                        </p>
                        <p className="truncate font-serif text-base font-semibold text-[#F5F3EE]">
                          {hydrated && playerName
                            ? playerName
                            : t.menuGuestName}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      id="header-edit-name-btn"
                      onClick={handleOpenEditName}
                      className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-white/18 bg-white/[0.08] px-3.5 text-xs font-semibold text-[#F5F3EE] transition-colors hover:border-white/32 hover:bg-white/[0.16]"
                    >
                      <PencilLine
                        className="h-3.5 w-3.5"
                        style={{ color: accentColor }}
                      />
                      <span>{t.editNameLabel}</span>
                    </button>
                  </div>

                  {/* 2. Liquid Sliding Language Switcher (hidden on isolated /tieng-mong branch) */}
                  {!standaloneVietnamese && (
                    <div className="space-y-2">
                      <p className="flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-[0.13em] text-[#F5F3EE]/60">
                        <Globe2
                          className="h-3.5 w-3.5"
                          style={{ color: accentColor }}
                        />
                        <span>{t.menuLanguageTitle}</span>
                      </p>
                      <LiquidLanguageSwitcher
                        value={lang}
                        onChange={handleSelectLang}
                        accentColor={accentColor}
                        layoutId="menu-liquid-lang-pill"
                        variant="menu"
                        idPrefix="header-lang"
                      />
                    </div>
                  )}

                  {/* 3. Main Exhibition Destinations (Home, Hmong Dict, Quiz Arena) */}
                  <div className="space-y-2">
                    <p className="px-1 text-[11px] font-semibold uppercase tracking-[0.13em] text-[#F5F3EE]/60">
                      {t.menuNavigationTitle}
                    </p>

                    <nav
                      aria-label="Primary navigation"
                      className="space-y-2"
                    >
                      {/* Home / Diorama Journey */}
                      <Link
                        href="/"
                        id="header-home-nav-btn"
                        onClick={() => setIsMenuOpen(false)}
                        style={
                          isHomeOrDetail
                            ? {
                                borderColor: `${accentColor}60`,
                                backgroundColor: `${accentColor}16`,
                              }
                            : undefined
                        }
                        className={`group flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 transition-all ${
                          isHomeOrDetail
                            ? "text-white"
                            : "border-white/10 bg-white/[0.04] text-[#F5F3EE] hover:border-white/25 hover:bg-white/[0.09]"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            style={{
                              backgroundColor: `${accentColor}22`,
                              color: accentColor,
                            }}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                          >
                            <Compass className="h-5 w-5" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold">
                              {t.headerHomeBtn}
                            </span>
                            <span className="block truncate text-xs text-[#F5F3EE]/65">
                              {t.menuHomeDesc}
                            </span>
                          </span>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-[#F5F3EE]/45 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
                      </Link>

                      {/* Hmong Dictionary (/tieng-mong) */}
                      <Link
                        href="/tieng-mong"
                        id="header-dict-nav-btn"
                        onClick={() => setIsMenuOpen(false)}
                        className={`group flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 transition-all ${
                          isDictPage
                            ? "border-[#34D399]/60 bg-[#34D399]/16 text-white"
                            : "border-white/10 bg-white/[0.04] text-[#F5F3EE] hover:border-[#34D399]/40 hover:bg-white/[0.09]"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#34D399]/20 text-[#34D399]">
                            <BookOpenText className="h-5 w-5" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold">
                              {t.headerDictionaryBtn}
                            </span>
                            <span className="block truncate text-xs text-[#F5F3EE]/65">
                              {t.menuDictDesc}
                            </span>
                          </span>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-[#F5F3EE]/45 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
                      </Link>

                      {/* AI Medicinal Herb Lens (/duoc-lieu) */}
                      <Link
                        href="/duoc-lieu"
                        id="header-herb-nav-btn"
                        onClick={() => setIsMenuOpen(false)}
                        className={`group flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 transition-all ${
                          isHerbPage
                            ? "border-[#10B981]/65 bg-[#10B981]/18 text-white"
                            : "border-white/10 bg-white/[0.04] text-[#F5F3EE] hover:border-[#10B981]/45 hover:bg-white/[0.09]"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#10B981]/22 text-[#34D399]">
                            <ScanLine className="h-5 w-5" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold">
                              {t.menuHerbBtn}
                            </span>
                            <span className="block truncate text-xs text-[#F5F3EE]/65">
                              {t.menuHerbDesc}
                            </span>
                          </span>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-[#F5F3EE]/45 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
                      </Link>

                      {/* Quiz Arena (/giai-do) */}
                      <Link
                        href="/giai-do"
                        id="header-quiz-nav-btn"
                        onClick={() => setIsMenuOpen(false)}
                        className={`group flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 transition-all ${
                          isQuizPage
                            ? "border-[#EAB308]/70 bg-[#EAB308]/20 text-white"
                            : "border-[#EAB308]/25 bg-[#EAB308]/10 text-[#F5F3EE] hover:border-[#EAB308]/55 hover:bg-[#EAB308]/18"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAB308] text-[#111815] shadow-xs">
                            <Trophy className="h-5 w-5" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold">
                              {t.headerQuizBtn}
                            </span>
                            <span className="block truncate text-xs text-[#F5F3EE]/72">
                              {t.menuQuizDesc}
                            </span>
                          </span>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-[#EAB308] transition-transform group-hover:translate-x-0.5" />
                      </Link>

                      {/* Instant Top 50 Leaderboard Shortcut (/giai-do#leaderboard-section) */}
                      <Link
                        href="/giai-do#leaderboard-section"
                        id="header-leaderboard-nav-btn"
                        onClick={() => setIsMenuOpen(false)}
                        className="group flex min-h-[54px] items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-[#F5F3EE] transition-all hover:border-[#EAB308]/45 hover:bg-white/[0.09]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAB308]/18 text-[#FACC15]">
                            <Award className="h-4.5 w-4.5" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold">
                              {effectiveLang === "en"
                                ? "View Top 50 Leaderboard"
                                : "Xem Bảng xếp hạng ngay"}
                            </span>
                            <span className="block truncate text-[11px] text-[#F5F3EE]/62">
                              {effectiveLang === "en"
                                ? "Check rankings instantly without taking the quiz"
                                : "Xem thứ hạng trực tiếp không cần làm bài trước"}
                            </span>
                          </span>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-[#F5F3EE]/45 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
                      </Link>
                    </nav>
                  </div>

                  {/* 4. Ambient Background Music & Snowfall Controls */}
                  <div className="space-y-2 border-t border-white/10 pt-3">
                    <button
                      type="button"
                      id="menu-snow-toggle-row"
                      onClick={toggleSnow}
                      role="switch"
                      aria-checked={hydrated && snowEnabled}
                      className="flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-left transition-colors hover:border-white/25 hover:bg-white/[0.08]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            hydrated && snowEnabled
                              ? "bg-[#38BDF8]/22 text-[#BAE6FD]"
                              : "bg-white/10 text-[#F5F3EE]/55"
                          }`}
                        >
                          <Snowflake className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-[#F5F3EE]">
                            {t.snowTitle}
                          </span>
                          <span className="block truncate text-[11px] text-[#F5F3EE]/62">
                            {hydrated && snowEnabled ? t.menuBgmOn : t.menuBgmOff}
                          </span>
                        </span>
                      </div>

                      <span
                        style={{
                          backgroundColor:
                            hydrated && snowEnabled
                              ? "#38BDF8"
                              : "rgba(255,255,255,0.18)",
                        }}
                        className="relative flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors duration-300"
                      >
                        <motion.span
                          layout
                          transition={{
                            type: "spring",
                            stiffness: 450,
                            damping: 30,
                          }}
                          className={`h-6 w-6 rounded-full bg-white shadow-sm ${
                            hydrated && snowEnabled ? "ml-auto" : "mr-auto"
                          }`}
                        />
                      </span>
                    </button>

                    <button
                      type="button"
                      id="menu-bgm-toggle-row"
                      onClick={toggleBgm}
                      role="switch"
                      aria-checked={isBgmActiveVisual}
                      className="flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-left transition-colors hover:border-white/25 hover:bg-white/[0.08]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          style={
                            isBgmActiveVisual
                              ? {
                                  backgroundColor: `${accentColor}24`,
                                  color: accentColor,
                                }
                              : undefined
                          }
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            isBgmActiveVisual
                              ? ""
                              : "bg-white/10 text-[#F5F3EE]/65"
                          }`}
                        >
                          {bgmLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : isBgmActiveVisual ? (
                            <Music className="h-4 w-4" />
                          ) : (
                            <VolumeX className="h-4 w-4" />
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-[#F5F3EE]">
                            {t.menuBgmTitle}
                          </span>
                          <span
                            className={`block truncate text-[11px] ${
                              bgmMissing
                                ? "font-mono text-[#FDE68A]/85"
                                : "text-[#F5F3EE]/62"
                            }`}
                          >
                            {bgmStatusText}
                          </span>
                        </span>
                      </div>

                      {/* Spring-animated iOS-style switch */}
                      <span
                        style={{
                          backgroundColor: isBgmActiveVisual
                            ? accentColor
                            : "rgba(255,255,255,0.18)",
                        }}
                        className="relative flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors duration-300"
                      >
                        <motion.span
                          layout
                          transition={{
                            type: "spring",
                            stiffness: 450,
                            damping: 30,
                          }}
                          className={`h-6 w-6 rounded-full bg-white shadow-sm ${
                            isBgmActiveVisual ? "ml-auto" : "mr-auto"
                          }`}
                        />
                      </span>
                    </button>

                    {/* Admin Login -> TV Gold Board */}
                    <button
                      type="button"
                      id="menu-admin-login-btn"
                      onClick={handleOpenAdminTv}
                      className="flex min-h-[50px] w-full items-center justify-between gap-3 rounded-2xl border border-[#EAB308]/25 bg-[#EAB308]/[0.07] px-3.5 py-2.5 text-left transition-colors hover:border-[#EAB308]/55 hover:bg-[#EAB308]/16"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAB308]/20 text-[#FACC15]">
                          <Lock className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-[#F5F3EE]">
                            Đăng nhập Admin
                          </span>
                          <span className="block truncate text-[11px] text-[#F5F3EE]/62">
                            Mở Màn hình TV trình chiếu &amp; điều khiển Bảng vàng
                          </span>
                        </span>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#EAB308]" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      <AdminLoginModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onSuccess={() => {
          setIsAdminModalOpen(false);
          router.push("/giai-do?tv=1");
        }}
      />
    </>
  );
}
