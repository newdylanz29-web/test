"use client";

import React, { useState } from "react";
import {
  Check,
  MapPin,
  Mountain,
  Nfc,
  RotateCcw,
  Volume2,
} from "lucide-react";
import { LandmarkViewer } from "@/components/LandmarkViewer";
import { getUiCopy } from "@/data/i18n";
import type { Landmark, Language } from "@/data/landmarks";

interface LandmarkSectionProps {
  landmark: Landmark;
  lang: Language;
  isActive: boolean;
  isAudioPlaying: boolean;
  shouldMount3D: boolean;
  sectionRef: (el: HTMLElement | null) => void;
  onActivateAndPlay: (slug: Landmark["slug"]) => void;
  onRequestActivate: (slug: Landmark["slug"]) => void;
}

export function LandmarkSection({
  landmark,
  lang,
  isActive,
  isAudioPlaying,
  shouldMount3D,
  sectionRef,
  onActivateAndPlay,
  onRequestActivate,
}: LandmarkSectionProps) {
  const t = getUiCopy(lang);
  const [copied, setCopied] = useState(false);

  const name = lang === "vi" ? landmark.name_vi : landmark.name_en;
  const description = lang === "vi" ? landmark.desc_vi : landmark.desc_en;
  const location = lang === "vi" ? landmark.location_vi : landmark.location_en;
  const category = lang === "vi" ? landmark.category_vi : landmark.category_en;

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
    <section
      id={landmark.slug}
      ref={sectionRef}
      data-landmark-slug={landmark.slug}
      aria-labelledby={`landmark-title-${landmark.slug}`}
      className="scroll-mt-24 py-4 sm:py-6"
    >
      <article
        className={`overflow-hidden rounded-[28px] p-4 transition-all duration-300 sm:p-6 lg:p-7 ${
          isActive ? "museum-card-active" : "museum-card"
        }`}
      >
        {/* 2-column layout on desktop (55% left viewer / 45% right narration), stacked on mobile */}
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[55fr_45fr] lg:gap-9">
          {/* Left Column (55%): 3D / PNG / 360 Display Frame */}
          <div className="w-full">
            <LandmarkViewer
              landmark={landmark}
              lang={lang}
              shouldMount3D={shouldMount3D}
              onRequestActivate={() => onRequestActivate(landmark.slug)}
            />
          </div>

          {/* Right Column (45%): Bilingual Title & Narration */}
          <div className="flex flex-col justify-between space-y-5">
            <div>
              {/* Chapter Index & Location Metadata */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(26,34,29,0.1)] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold tracking-wider text-[#1d4d3d]">
                    {String(landmark.order).padStart(2, "0")} / 06
                  </span>
                  <span className="text-[rgba(26,34,29,0.25)]">·</span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#526058]">
                    <MapPin className="h-3.5 w-3.5 text-[#a83529]" />
                    {location}
                  </span>
                </div>

                {isActive && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e3eee9] px-2.5 py-0.5 text-[11px] font-semibold text-[#1d4d3d]">
                    {isAudioPlaying && (
                      <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                        <span className="eq-bar h-2.5 w-[2px] rounded-full bg-[#1d4d3d]" />
                        <span className="eq-bar eq-bar-delay-1 h-3 w-[2px] rounded-full bg-[#1d4d3d]" />
                        <span className="eq-bar eq-bar-delay-2 h-2 w-[2px] rounded-full bg-[#1d4d3d]" />
                      </span>
                    )}
                    {t.landmarkActiveBadge}
                  </span>
                )}
              </div>

              {/* Category Label */}
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#b07a2c]">
                {category}
              </p>

              {/* Landmark Title */}
              <h2
                id={`landmark-title-${landmark.slug}`}
                className="mt-2 font-serif text-2xl font-semibold leading-snug tracking-tight text-[#1a221d] sm:text-[28px]"
              >
                {name}
              </h2>

              {/* Bilingual Narration Content */}
              <p className="mt-4 text-[15px] leading-[1.78] text-[#35403a] sm:text-base">
                {description}
              </p>
            </div>

            {/* Technical Geo Metadata & Action Strip */}
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[#f3ede2] px-4 py-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6c7770]">
                    {t.landmarkElevationLabel}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-xs font-medium text-[#1a221d]">
                    <Mountain className="h-3.5 w-3.5 text-[#1d4d3d]" />
                    <span>{landmark.elevation}</span>
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6c7770]">
                    {t.landmarkCoordLabel}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-xs font-medium text-[#1a221d]">
                    {landmark.coordinates}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  id={`landmark-play-${landmark.slug}`}
                  onClick={() => onActivateAndPlay(landmark.slug)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1d4d3d] px-4 py-2 text-xs font-semibold text-[#fbf9f4] transition-colors hover:bg-[#14392c] sm:text-sm"
                >
                  {isActive && isAudioPlaying ? (
                    <RotateCcw className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {isActive && isAudioPlaying
                      ? t.landmarkReplayBtn
                      : t.landmarkListenBtn}
                  </span>
                </button>

                <button
                  type="button"
                  id={`landmark-nfc-${landmark.slug}`}
                  onClick={handleCopyNfcLink}
                  title={`/?place=${landmark.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(26,34,29,0.16)] bg-[#fbf9f4] px-3.5 py-2 font-mono text-[11px] font-medium text-[#445049] transition-colors hover:border-[#1d4d3d]/45 hover:text-[#1a221d]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#1d4d3d]" />
                      <span className="font-sans text-xs font-medium text-[#1d4d3d]">
                        {t.landmarkNfcCopied}
                      </span>
                    </>
                  ) : (
                    <>
                      <Nfc className="h-3.5 w-3.5 text-[#b07a2c]" />
                      <span>?place={landmark.slug}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}
