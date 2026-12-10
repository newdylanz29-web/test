"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  Compass,
  Image as ImageIcon,
  ImageOff,
  Loader2,
  Lock,
  Maximize2,
  Move,
  RotateCcw,
  Unlock,
  X,
} from "lucide-react";
import { getUiCopy } from "@/data/i18n";
import {
  getLandmarkName,
  type Landmark,
  type Language,
  type ViewMode,
} from "@/data/landmarks";

const Panorama360Canvas = dynamic(
  () => import("@/components/Panorama360Canvas"),
  {
    ssr: false,
  }
);

interface LandmarkPanoramaViewerProps {
  landmark: Landmark;
  lang: Language;
}

function buildImageCandidates(imageSrc: string, slug: string): string[] {
  const withoutExt = imageSrc.replace(/\.(png|jpe?g|webp)$/i, "");
  const base = withoutExt || `/images/${slug}`;
  const candidates = [imageSrc, `${base}.png`, `${base}.jpg`, `${base}.webp`];
  return Array.from(new Set(candidates));
}

export function LandmarkPanoramaViewer({
  landmark,
  lang,
}: LandmarkPanoramaViewerProps) {
  const t = getUiCopy(lang);
  const name = getLandmarkName(landmark, lang);
  const accent = landmark.theme.accent;

  const [viewMode, setViewMode] = useState<ViewMode>(landmark.defaultView);
  const [isFreeRotate, setIsFreeRotate] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [isNearViewport, setIsNearViewport] = useState(landmark.order <= 1);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const candidates = useMemo(
    () => buildImageCandidates(landmark.imageSrc, landmark.slug),
    [landmark.imageSrc, landmark.slug]
  );

  // Track which fallback image URL resolved cleanly (.png -> .jpg -> .webp)
  const [imageState, setImageState] = useState<{
    status: "checking" | "loaded" | "missing";
    src: string | null;
  }>({
    status: "checking",
    src: null,
  });

  const [panoramaReady, setPanoramaReady] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Probe candidate image formats sequentially (.png -> .jpg -> .webp) without uncaught errors
  useEffect(() => {
    let cancelled = false;

    const tryIndex = (idx: number) => {
      if (cancelled) return;
      if (idx >= candidates.length) {
        setImageState({ status: "missing", src: null });
        return;
      }

      const candidate = candidates[idx];
      const probe = new window.Image();
      probe.onload = () => {
        if (cancelled) return;
        setImageState({ status: "loaded", src: candidate });
      };
      probe.onerror = () => {
        if (cancelled) return;
        tryIndex(idx + 1);
      };
      probe.src = candidate;
    };

    tryIndex(0);

    return () => {
      cancelled = true;
    };
  }, [candidates]);

  // IntersectionObserver (rootMargin: 200px) mounts WebGL only when near viewport & releases when far away
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === "undefined" || !("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsNearViewport(entry.isIntersecting);
        if (!entry.isIntersecting) {
          setPanoramaReady(false);
        }
      },
      {
        rootMargin: "200px 0px 200px 0px",
        threshold: 0.01,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handlePanoramaReady = useCallback(() => {
    setPanoramaReady(true);
  }, []);

  const handlePanoramaError = useCallback(() => {
    setImageState({ status: "missing", src: null });
  }, []);

  const handleSwitchMode = (nextMode: ViewMode) => {
    setViewMode(nextMode);
    if (nextMode === "png") {
      setIsFreeRotate(false);
      setPanoramaReady(false);
    }
  };

  const handleResetView = () => {
    setResetSignal((prev) => prev + 1);
  };

  const shouldMountCanvas =
    viewMode === "360" &&
    isNearViewport &&
    imageState.status === "loaded" &&
    Boolean(imageState.src);

  return (
    <>
      <div
        ref={containerRef}
        id={`landmark-viewer-${landmark.slug}`}
        data-view-mode={viewMode}
        data-webgl-mounted={shouldMountCanvas ? "true" : "false"}
        data-free-rotate={isFreeRotate ? "true" : "false"}
        style={{
          touchAction: viewMode === "360" && isFreeRotate ? "none" : "pan-y",
        }}
        className={`group relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-white/15 bg-black/35 shadow-[0_28px_72px_-18px_rgba(0,0,0,0.72)] select-none ${
          viewMode === "360"
            ? isFreeRotate
              ? "cursor-grab active:cursor-grabbing [&_canvas]:!touch-none"
              : "cursor-grab active:cursor-grabbing [&_canvas]:!touch-pan-y"
            : ""
        }`}
      >
        {/* Missing image graceful fallback card */}
        {imageState.status === "missing" ? (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-black/50 via-black/35 to-black/60 p-6 text-center">
            <div
              style={{
                borderColor: `${accent}55`,
                backgroundColor: `${accent}18`,
                color: accent,
              }}
              className="flex h-14 w-14 items-center justify-center rounded-2xl border"
            >
              <ImageOff className="h-7 w-7" />
            </div>
            <p className="mt-4 font-serif text-lg font-semibold text-[#F5F3EE]">
              {t.viewerMissingImageTitle}
            </p>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#F5F3EE]/72 sm:text-sm">
              {t.viewerMissingImageHint}
            </p>
            <code className="mt-3 rounded-xl border border-white/15 bg-black/45 px-3.5 py-2 font-mono text-xs text-[#F5F3EE]">
              /images/{landmark.slug}.png (.jpg / .webp)
            </code>
          </div>
        ) : viewMode === "360" ? (
          /* 360° Equirectangular Panorama View (Default) */
          <div className="relative h-full w-full">
            {/* Poster preview shown smoothly while WebGL mounts or when scrolled far off-screen */}
            {imageState.src && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageState.src}
                alt={name}
                loading={landmark.order <= 2 ? "eager" : "lazy"}
                className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                  shouldMountCanvas && panoramaReady ? "opacity-0" : "opacity-100"
                }`}
              />
            )}

            {/* WebGL 360° Sphere Canvas (mounted only within 200px of viewport) */}
            {shouldMountCanvas && imageState.src && (
              <div className="absolute inset-0 h-full w-full">
                <Panorama360Canvas
                  imageUrl={imageState.src}
                  isFreeRotate={isFreeRotate}
                  resetSignal={resetSignal}
                  onReady={handlePanoramaReady}
                  onError={handlePanoramaError}
                />
              </div>
            )}

            {/* Loading / standby indicator while WebGL initializes */}
            {(!shouldMountCanvas || !panoramaReady) && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3.5 py-1.5 text-xs font-medium text-[#F5F3EE] backdrop-blur-md">
                  {shouldMountCanvas ? (
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin"
                      style={{ color: accent }}
                    />
                  ) : (
                    <Compass
                      className="h-3.5 w-3.5"
                      style={{ color: accent }}
                    />
                  )}
                  <span>
                    {shouldMountCanvas ? t.viewerLoading : t.viewerStandby}
                  </span>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Crisp Flat 2D PNG Photo View */
          <div className="relative h-full w-full">
            {imageState.src && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageState.src}
                alt={name}
                loading={landmark.order <= 2 ? "eager" : "lazy"}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            )}
          </div>
        )}

        {/* Subtle edge vignette so overlay buttons stay high-contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30"
        />

        {/* Top Bar: Stop Badge (left) + Clear 360° | Ảnh PNG Mode Toggle (right) */}
        <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2 sm:inset-x-4 sm:top-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-black/58 px-3 py-1.5 font-mono text-xs font-semibold text-[#F5F3EE] backdrop-blur-md">
            <span style={{ color: accent }}>
              {String(landmark.order).padStart(2, "0")}
            </span>
            <span className="text-white/40">/</span>
            <span className="text-white/75">06</span>
          </div>

          <div
            role="group"
            aria-label="View mode switcher"
            className="pointer-events-auto inline-flex items-center rounded-full border border-white/22 bg-black/62 p-1 shadow-lg backdrop-blur-md"
          >
            <button
              type="button"
              id={`viewer-mode-png-${landmark.slug}`}
              onClick={() => handleSwitchMode("png")}
              aria-pressed={viewMode === "png"}
              style={
                viewMode === "png"
                  ? { backgroundColor: accent, color: "#111815" }
                  : undefined
              }
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-all sm:px-3.5 ${
                viewMode === "png"
                  ? "shadow-xs"
                  : "text-[#F5F3EE]/82 hover:text-white"
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{t.viewerModePng}</span>
            </button>

            <button
              type="button"
              id={`viewer-mode-360-${landmark.slug}`}
              onClick={() => handleSwitchMode("360")}
              aria-pressed={viewMode === "360"}
              style={
                viewMode === "360"
                  ? { backgroundColor: accent, color: "#111815" }
                  : undefined
              }
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-all sm:px-3.5 ${
                viewMode === "360"
                  ? "shadow-xs"
                  : "text-[#F5F3EE]/82 hover:text-white"
              }`}
            >
              <Compass className="h-3.5 w-3.5 shrink-0" />
              <span>{t.viewerMode360}</span>
            </button>
          </div>
        </div>

        {/* Bottom Controls Bar */}
        {imageState.status === "loaded" && (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex flex-wrap items-end justify-between gap-2 sm:inset-x-4 sm:bottom-4">
            {viewMode === "360" ? (
              <>
                {/* Interaction Hint */}
                <span className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-[11px] font-medium text-[#F5F3EE]/88 backdrop-blur-md sm:inline-flex">
                  <Move className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
                  <span>
                    {isFreeRotate
                      ? t.viewerDragHintUnlocked
                      : t.viewerDragHintLocked}
                  </span>
                </span>

                {/* Mobile-Friendly Free-Rotate Lock/Unlock + Reset View Controls */}
                <div className="pointer-events-auto ml-auto flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    id={`viewer-lock-${landmark.slug}`}
                    onClick={() => setIsFreeRotate((prev) => !prev)}
                    aria-pressed={isFreeRotate}
                    style={
                      isFreeRotate
                        ? {
                            borderColor: accent,
                            backgroundColor: `${accent}30`,
                            color: "#FFFFFF",
                          }
                        : undefined
                    }
                    className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold backdrop-blur-md transition-colors ${
                      isFreeRotate
                        ? "shadow-md"
                        : "border-white/20 bg-black/62 text-[#F5F3EE] hover:bg-black/78"
                    }`}
                  >
                    {isFreeRotate ? (
                      <Unlock
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ color: accent }}
                      />
                    ) : (
                      <Lock className="h-3.5 w-3.5 shrink-0 text-[#F5F3EE]/75" />
                    )}
                    <span>
                      {isFreeRotate ? t.viewerLockRotate : t.viewerUnlockRotate}
                    </span>
                  </button>

                  <button
                    type="button"
                    id={`viewer-reset-${landmark.slug}`}
                    onClick={handleResetView}
                    title={t.viewerResetView}
                    aria-label={t.viewerResetView}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/20 bg-black/62 px-3 text-xs font-semibold text-[#F5F3EE] backdrop-blur-md transition-colors hover:bg-black/78"
                  >
                    <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                    <span className="hidden sm:inline">{t.viewerResetView}</span>
                  </button>
                </div>
              </>
            ) : (
              /* Flat PNG Inspect Fullscreen Button */
              <div className="pointer-events-auto ml-auto">
                <button
                  type="button"
                  id={`landmark-zoom-${landmark.slug}`}
                  onClick={() => setIsLightboxOpen(true)}
                  title={t.landmarkFullscreen}
                  aria-label={t.landmarkFullscreen}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/20 bg-black/62 px-3.5 text-xs font-semibold text-[#F5F3EE] backdrop-blur-md transition-colors hover:bg-black/80"
                >
                  <Maximize2 className="h-4 w-4 shrink-0" />
                  <span>{t.landmarkFullscreen}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* High-Res Flat PNG Lightbox */}
      {isLightboxOpen && imageState.src && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={name}
          onClick={() => setIsLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-md"
        >
          <div
            className="relative max-h-[90vh] max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-[#121916] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageState.src}
              alt={name}
              className="max-h-[80vh] w-auto object-contain"
            />
            <div className="flex items-center justify-between gap-4 border-t border-white/10 px-4 py-3 text-[#F5F3EE]">
              <p className="font-serif text-sm font-medium sm:text-base">{name}</p>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-white/12 px-4 text-xs font-semibold text-[#F5F3EE] transition-colors hover:bg-white/22"
              >
                <X className="h-4 w-4" />
                <span>{t.landmarkCloseModal}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
