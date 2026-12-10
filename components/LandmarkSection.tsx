"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  MapPin,
  Mountain,
  Nfc,
  Play,
  RotateCcw,
  Volume2,
} from "lucide-react";
import { BrocadeDivider } from "@/components/BrocadeDivider";
import { LandmarkPanoramaViewer } from "@/components/LandmarkPanoramaViewer";
import { getUiCopy } from "@/data/i18n";
import {
  getLandmarkCategory,
  getLandmarkDescription,
  getLandmarkLocation,
  getLandmarkName,
  type Landmark,
  type Language,
} from "@/data/landmarks";

interface LandmarkSectionProps {
  landmark: Landmark;
  lang: Language;
  isActive: boolean;
  isAudioPlaying: boolean;
  hasAudioFile: boolean;
  needsAudioInteraction: boolean;
  sectionRef: (el: HTMLElement | null) => void;
  onActivateAndPlay: (slug: Landmark["slug"]) => void;
  onUnlockAndPlayNow: () => void;
}

const textContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const textItemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.52,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export function LandmarkSection({
  landmark,
  lang,
  isActive,
  isAudioPlaying,
  hasAudioFile,
  needsAudioInteraction,
  sectionRef,
  onActivateAndPlay,
  onUnlockAndPlayNow,
}: LandmarkSectionProps) {
  const t = getUiCopy(lang);
  const [copied, setCopied] = useState(false);

  const name = getLandmarkName(landmark, lang);
  const description = getLandmarkDescription(landmark, lang);
  const location = getLandmarkLocation(landmark, lang);
  const category = getLandmarkCategory(landmark, lang);
  const accent = landmark.theme.accent;

  const handleCopyNfcLink = async () => {
    try {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const url = `${origin}/?place=${landmark.slug}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable in non-secure contexts
    }
  };

  return (
    <motion.section
      id={landmark.slug}
      ref={sectionRef}
      data-landmark-slug={landmark.slug}
      aria-labelledby={`landmark-title-${landmark.slug}`}
      animate={{ opacity: isActive ? 1 : 0.45 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className="scroll-mt-36 py-4 sm:scroll-mt-40 sm:py-7"
    >
      {/* 2 columns on desktop (Left: PNG/360° viewer, Right: Glassmorphism card), stacked on mobile */}
      <div className="grid grid-cols-1 items-center gap-4 sm:gap-5 lg:grid-cols-[54fr_46fr] lg:gap-8">
        {/* Left Column: PNG Default / 360° Panorama Frame with Framer Motion scale/opacity reveal */}
        <motion.div
          initial={{ scale: 0.94, opacity: 0.4 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
        >
          <LandmarkPanoramaViewer landmark={landmark} lang={lang} />
        </motion.div>

        {/* Right Column: Premium Glassmorphism Info Card with Brocade Divider */}
        <motion.article
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.35 }}
          variants={textContainerVariants}
          className="overflow-hidden rounded-3xl border border-white/15 bg-white/10 shadow-2xl backdrop-blur-md"
        >
          <BrocadeDivider variant="dark" height={12} />
          <div className="flex flex-col justify-between space-y-4 p-4 sm:p-6">
          <div className="space-y-4">
            {/* Stagger Item 1: Location & Active State */}
            <motion.div
              variants={textItemVariants}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-3.5"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F5F3EE]/80">
                <MapPin
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: accent }}
                />
                {location}
              </span>

              {isActive && (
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
              )}
            </motion.div>

            {/* Stagger Item 2: Category & Title */}
            <motion.div variants={textItemVariants}>
              <p
                style={{ color: accent }}
                className="text-xs font-semibold uppercase tracking-[0.14em]"
              >
                {category}
              </p>
              <h2
                id={`landmark-title-${landmark.slug}`}
                className="mt-2 font-serif text-2xl font-semibold leading-snug tracking-tight text-[#F5F3EE] sm:text-[30px]"
              >
                {name}
              </h2>
            </motion.div>

            {/* Stagger Item 3: Trilingual Narration Description */}
            <motion.p
              variants={textItemVariants}
              className="text-[15px] leading-[1.8] text-[#F5F3EE]/86 sm:text-base"
            >
              {description}
            </motion.p>
          </div>

          {/* Stagger Item 4: Geo Specs + Audio Controls */}
          <motion.div variants={textItemVariants} className="space-y-4 pt-2">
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

            {/* Prominent One-Tap Button when Mobile Browser Blocks Autoplay */}
            {isActive && needsAudioInteraction && hasAudioFile && (
              <button
                type="button"
                id={`landmark-autoplay-unlock-${landmark.slug}`}
                onClick={onUnlockAndPlayNow}
                style={{ backgroundColor: accent }}
                className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl px-5 py-3 text-base font-semibold text-[#111815] shadow-lg transition-transform hover:brightness-105 active:scale-[0.99]"
              >
                <Play className="h-5 w-5 fill-current" />
                <span>{t.landmarkPlayNowBtn}</span>
              </button>
            )}

            {/* Standard Action Buttons (min-h-[48px]) */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              {!(isActive && needsAudioInteraction && hasAudioFile) && (
                <button
                  type="button"
                  id={`landmark-play-${landmark.slug}`}
                  onClick={() => onActivateAndPlay(landmark.slug)}
                  style={{ backgroundColor: accent }}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-[#111815] shadow-sm transition-transform hover:brightness-105 active:scale-[0.98] sm:flex-initial sm:px-5"
                >
                  {isActive && isAudioPlaying ? (
                    <RotateCcw className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                  <span>
                    {isActive && isAudioPlaying
                      ? t.landmarkReplayBtn
                      : t.landmarkListenBtn}
                  </span>
                </button>
              )}

              <Link
                href={`/di-tich/${landmark.slug}`}
                id={`landmark-open-detail-${landmark.slug}`}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/[0.08] px-4 text-xs font-semibold text-[#F5F3EE] transition-colors hover:border-white/38 hover:bg-white/[0.16] sm:flex-initial sm:text-sm"
              >
                <span>{t.landmarkOpenPageBtn}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" style={{ color: accent }} />
              </Link>

              <button
                type="button"
                id={`landmark-nfc-${landmark.slug}`}
                onClick={handleCopyNfcLink}
                title={`/?place=${landmark.slug}`}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-full border border-white/16 bg-white/[0.06] px-4 font-mono text-xs font-medium text-[#F5F3EE]/82 transition-colors hover:border-white/32 hover:bg-white/[0.12] hover:text-white sm:w-auto"
              >
                {copied ? (
                  <>
                    <Check
                      className="h-4 w-4"
                      style={{ color: accent }}
                    />
                    <span className="font-sans text-xs font-semibold text-[#F5F3EE]">
                      {t.landmarkNfcCopied}
                    </span>
                  </>
                ) : (
                  <>
                    <Nfc className="h-4 w-4" style={{ color: accent }} />
                    <span>?place={landmark.slug}</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
          </div>
        </motion.article>
      </div>
    </motion.section>
  );
}
