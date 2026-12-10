"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  LayoutGrid,
  MapPin,
  Mountain,
  Play,
  QrCode,
  RotateCcw,
  Volume2,
} from "lucide-react";
import { AudioControlDock } from "@/components/AudioControlDock";
import { BrocadeDivider } from "@/components/BrocadeDivider";
import { EditNameModal } from "@/components/EditNameModal";
import { Header } from "@/components/Header";
import { LandmarkPanoramaViewer } from "@/components/LandmarkPanoramaViewer";
import { LiquidLanguageSwitcher } from "@/components/LiquidLanguageSwitcher";
import { SiteFooter } from "@/components/SiteFooter";
import { StationProgressBar } from "@/components/StationProgressBar";
import { WelcomeModal } from "@/components/WelcomeModal";
import { useAppContext } from "@/context/AppContext";
import { getUiCopy } from "@/data/i18n";
import {
  getLandmarkCategory,
  getLandmarkDescription,
  getLandmarkLocation,
  getLandmarkName,
  type Landmark,
  type Language,
} from "@/data/landmarks";
import { useAudioNarrator } from "@/hooks/useAudioNarrator";

interface LandmarkDetailViewProps {
  landmark: Landmark;
  prevLandmark: Landmark;
  nextLandmark: Landmark;
}

const cardContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const cardItemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export function LandmarkDetailView({
  landmark,
  prevLandmark,
  nextLandmark,
}: LandmarkDetailViewProps) {
  const {
    playerName,
    lang,
    hydrated,
    hasCompletedWelcome,
    audioUnlocked,
    setLang,
    unlockAudio,
    setBgmDucked,
    registerAudioPrimer,
  } = useAppContext();

  const t = getUiCopy(lang);
  const [copiedQr, setCopiedQr] = useState(false);

  const name = getLandmarkName(landmark, lang);
  const description = getLandmarkDescription(landmark, lang);
  const location = getLandmarkLocation(landmark, lang);
  const category = getLandmarkCategory(landmark, lang);
  const prevShortName = getLandmarkName(prevLandmark, lang).replace(
    /^\d+\.\s*/,
    ""
  );
  const nextShortName = getLandmarkName(nextLandmark, lang).replace(
    /^\d+\.\s*/,
    ""
  );
  const accent = landmark.theme.accent;

  // Attempt playback immediately once Welcome Modal is satisfied; if mobile browser blocks autoplay
  // in a fresh QR tab, useAudioNarrator sets needsInteraction=true to reveal the one-tap play button.
  const narrator = useAudioNarrator({
    activeSlug: landmark.slug,
    lang,
    audioUnlocked: audioUnlocked || hasCompletedWelcome,
    onUnlockAudio: unlockAudio,
  });

  useEffect(() => {
    return registerAudioPrimer(narrator.primeDecks);
  }, [registerAudioPrimer, narrator.primeDecks]);

  useEffect(() => {
    setBgmDucked(narrator.isPlaying && !narrator.isMuted);
    return () => setBgmDucked(false);
  }, [narrator.isPlaying, narrator.isMuted, setBgmDucked]);

  const handleSelectDetailLang = (nextLang: Language) => {
    setLang(nextLang);
    unlockAudio();
  };

  const handleCopyQrLink = async () => {
    try {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const url = `${origin}/di-tich/${landmark.slug}`;
      await navigator.clipboard.writeText(url);
      setCopiedQr(true);
      window.setTimeout(() => setCopiedQr(false), 2000);
    } catch {
      // Clipboard may be unavailable in non-secure contexts
    }
  };

  const isAudioPlaying = narrator.isPlaying && !narrator.isMuted;

  return (
    <div className="relative isolate flex min-h-screen flex-col">
      {/* Landmark-specific full-screen theme backdrop */}
      <div
        id="landmark-detail-bg"
        aria-hidden="true"
        data-landmark-slug={landmark.slug}
        style={{ backgroundColor: landmark.theme.bg }}
        className="fixed inset-0 -z-10 overflow-hidden"
      >
        <div
          style={{
            background: `radial-gradient(ellipse 78% 58% at 16% 10%, ${accent}22 0%, transparent 66%), radial-gradient(ellipse 68% 52% at 86% 80%, ${accent}16 0%, transparent 66%)`,
          }}
          className="absolute inset-0"
        />
      </div>

      {/* Shared Header (VI | EN | Hmoob, Edit Name, /tieng-mong, /giai-do, Home) & Modals */}
      <Header accentColor={accent} />
      <WelcomeModal />
      <EditNameModal />

      {/* pb-28 ensures fixed bottom AudioControlDock never obscures navigation buttons */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-start px-4 pb-28 pt-4 sm:px-6 sm:pt-5 lg:px-8">
        {/* Top Breadcrumb / Visitor Greeting & Liquid Language Strip */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: "easeOut" }}
          className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/28 px-3.5 py-1.5 text-xs font-medium text-[#F5F3EE]/85 backdrop-blur-md">
              <QrCode className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
              <span>{t.detailQrEyebrow}</span>
              <span className="text-white/35">·</span>
              <span className="font-mono font-semibold" style={{ color: accent }}>
                {String(landmark.order).padStart(2, "0")} / 06
              </span>
            </div>

            {hydrated && playerName && (
              <p className="text-xs font-medium text-[#F5F3EE]/82 sm:text-sm">
                {t.heroGreetingPrefix}{" "}
                <span
                  style={{ textDecorationColor: accent }}
                  className="font-semibold text-[#F5F3EE] underline underline-offset-4"
                >
                  {playerName}
                </span>
              </p>
            )}
          </div>

          <LiquidLanguageSwitcher
            value={lang}
            onChange={handleSelectDetailLang}
            accentColor={accent}
            layoutId="detail-liquid-lang-pill"
            variant="hero"
            idPrefix="detail-lang"
          />
        </motion.div>

        {/* 6-Station Connected Progress Bar */}
        <div className="mb-5">
          <StationProgressBar
            activeSlug={landmark.slug}
            lang={lang}
            accentColor={accent}
            mode="link"
          />
        </div>

        {/* Main 2-Column Landmark Showcase (Desktop 54/46, Stacked Mobile) */}
        <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-[54fr_46fr] lg:gap-7">
          {/* Left: PNG Default + 360° Panorama Mode Switcher */}
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <LandmarkPanoramaViewer landmark={landmark} lang={lang} />
          </motion.div>

          {/* Right: Premium Glassmorphism Information Card with Brocade Divider */}
          <motion.article
            initial="hidden"
            animate="visible"
            variants={cardContainerVariants}
            className="overflow-hidden rounded-3xl border border-white/15 bg-white/10 shadow-2xl backdrop-blur-md"
          >
            <BrocadeDivider variant="dark" height={12} />
            <div className="flex flex-col justify-between space-y-4 p-5 sm:p-6">
            {/* Prominent One-Tap Autoplay Fallback Button at TOP of Content Card for QR Mobile Tabs */}
            {narrator.needsInteraction && narrator.hasAudioFile && (
              <motion.div variants={cardItemVariants}>
                <button
                  type="button"
                  id="detail-autoplay-unlock-btn"
                  onClick={narrator.enableAndPlay}
                  style={{ backgroundColor: accent }}
                  className="flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl px-5 py-3.5 text-base font-bold text-[#111815] shadow-[0_14px_34px_-10px_rgba(0,0,0,0.65)] transition-transform hover:brightness-105 active:scale-[0.98]"
                >
                  <Play className="h-5 w-5 fill-current" />
                  <span>{t.detailTapToPlayBtn}</span>
                </button>
              </motion.div>
            )}

            <div className="space-y-4">
              {/* Location & Live Audio Badge */}
              <motion.div
                variants={cardItemVariants}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-3.5"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F5F3EE]/82 sm:text-sm">
                  <MapPin
                    className="h-4 w-4 shrink-0"
                    style={{ color: accent }}
                  />
                  {location}
                </span>

                <span
                  style={{
                    backgroundColor: `${accent}22`,
                    borderColor: `${accent}55`,
                    color: accent,
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold"
                >
                  {isAudioPlaying && (
                    <span
                      className="flex h-3 items-end gap-[2px]"
                      aria-hidden="true"
                    >
                      <span
                        style={{ backgroundColor: accent }}
                        className="eq-bar h-2.5 w-[2px] rounded-full"
                      />
                      <span
                        style={{ backgroundColor: accent }}
                        className="eq-bar eq-bar-delay-1 h-3 w-[2px] rounded-full"
                      />
                      <span
                        style={{ backgroundColor: accent }}
                        className="eq-bar eq-bar-delay-2 h-2 w-[2px] rounded-full"
                      />
                    </span>
                  )}
                  {t.landmarkActiveBadge}
                </span>
              </motion.div>

              {/* Category & Main Heading */}
              <motion.div variants={cardItemVariants}>
                <p
                  style={{ color: accent }}
                  className="text-xs font-semibold uppercase tracking-[0.14em]"
                >
                  {category}
                </p>
                <h1
                  id="detail-landmark-title"
                  className="mt-2 font-serif text-2xl font-semibold leading-snug tracking-tight text-[#F5F3EE] sm:text-3xl lg:text-[34px]"
                >
                  {name}
                </h1>
              </motion.div>

              {/* Trilingual Description */}
              <motion.p
                variants={cardItemVariants}
                id="detail-landmark-desc"
                className="text-[15px] leading-[1.82] text-[#F5F3EE]/88 sm:text-base"
              >
                {description}
              </motion.p>
            </div>

            {/* Elevation / Coordinates & Audio / QR Controls */}
            <motion.div variants={cardItemVariants} className="space-y-4 pt-1">
              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-black/22 px-4 py-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F5F3EE]/55">
                    {t.landmarkElevationLabel}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#F5F3EE]">
                    <Mountain
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: accent }}
                    />
                    <span>{landmark.elevation}</span>
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F5F3EE]/55">
                    {t.landmarkCoordLabel}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-xs font-medium text-[#F5F3EE]">
                    {landmark.coordinates}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {!(narrator.needsInteraction && narrator.hasAudioFile) && (
                  <button
                    type="button"
                    id="detail-play-narration-btn"
                    onClick={() =>
                      narrator.needsInteraction
                        ? narrator.enableAndPlay()
                        : narrator.replay()
                    }
                    style={{ backgroundColor: accent }}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-full px-5 text-sm font-semibold text-[#111815] shadow-sm transition-transform hover:brightness-105 active:scale-[0.98]"
                  >
                    {isAudioPlaying ? (
                      <RotateCcw className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                    <span>
                      {isAudioPlaying
                        ? t.landmarkReplayBtn
                        : t.detailTapToPlayBtn}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  id="detail-copy-qr-btn"
                  onClick={handleCopyQrLink}
                  title={`/di-tich/${landmark.slug}`}
                  className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-white/16 bg-white/[0.06] px-4 font-mono text-xs font-medium text-[#F5F3EE]/85 transition-colors hover:border-white/32 hover:bg-white/[0.12] hover:text-white"
                >
                  {copiedQr ? (
                    <>
                      <Check className="h-4 w-4" style={{ color: accent }} />
                      <span className="font-sans text-xs font-semibold text-[#F5F3EE]">
                        {t.detailQrCopied}
                      </span>
                    </>
                  ) : (
                    <>
                      <QrCode className="h-4 w-4" style={{ color: accent }} />
                      <span>/di-tich/{landmark.slug}</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
            </div>
          </motion.article>
        </div>

        {/* Circular Bottom Landmark Navigation Bar (all >= 48px mobile touch targets) */}
        <nav
          aria-label="Landmark pagination"
          className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <Link
            href={`/di-tich/${prevLandmark.slug}`}
            id="detail-prev-landmark-btn"
            className="group flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl border border-white/16 bg-black/28 px-4 py-3 text-left text-[#F5F3EE] backdrop-blur-md transition-colors hover:border-white/34 hover:bg-white/[0.12] sm:justify-start"
          >
            <ArrowLeft
              className="h-4.5 w-4.5 shrink-0 transition-transform group-hover:-translate-x-0.5"
              style={{ color: accent }}
            />
            <span className="min-w-0">
              <span className="block text-sm font-semibold">
                {t.detailPrevLandmark}
              </span>
              <span className="block truncate text-[11px] text-[#F5F3EE]/65">
                {prevShortName}
              </span>
            </span>
          </Link>

          <Link
            href="/"
            id="detail-all-landmarks-btn"
            style={{
              borderColor: `${accent}55`,
              backgroundColor: `${accent}1c`,
            }}
            className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border px-5 py-3 text-sm font-semibold text-[#F5F3EE] backdrop-blur-md transition-all hover:brightness-110 sm:text-base"
          >
            <LayoutGrid className="h-4.5 w-4.5 shrink-0" style={{ color: accent }} />
            <span>{t.detailViewAllLandmarks}</span>
          </Link>

          <Link
            href={`/di-tich/${nextLandmark.slug}`}
            id="detail-next-landmark-btn"
            className="group flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl border border-white/16 bg-black/28 px-4 py-3 text-right text-[#F5F3EE] backdrop-blur-md transition-colors hover:border-white/34 hover:bg-white/[0.12] sm:justify-end"
          >
            <span className="min-w-0">
              <span className="block text-sm font-semibold">
                {t.detailNextLandmark}
              </span>
              <span className="block truncate text-[11px] text-[#F5F3EE]/65">
                {nextShortName}
              </span>
            </span>
            <ArrowRight
              className="h-4.5 w-4.5 shrink-0 transition-transform group-hover:translate-x-0.5"
              style={{ color: accent }}
            />
          </Link>
        </nav>

        <SiteFooter lang={lang} variant="dark" accentColor={accent} />
      </main>

      <AudioControlDock
        activeLandmark={landmark}
        lang={lang}
        narrator={narrator}
      />
    </div>
  );
}
