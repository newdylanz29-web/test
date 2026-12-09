"use client";

import React, { useCallback, useState } from "react";
import Image from "next/image";
import {
  Box,
  Compass,
  FolderOpen,
  Image as ImageIcon,
  Maximize2,
  Move,
  RotateCcw,
  X,
} from "lucide-react";
import { LandmarkStageCanvas, Panorama360Scene } from "@/components/scenes";
import { getUiCopy } from "@/data/i18n";
import type { DisplayMode, Landmark, Language } from "@/data/landmarks";

interface LandmarkViewerProps {
  landmark: Landmark;
  lang: Language;
  shouldMount3D: boolean;
  onRequestActivate?: () => void;
}

async function verifyImageExists(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: "HEAD", cache: "no-store" });
    if (!res.ok) return false;
    const contentType = (res.headers.get("content-type") ?? "").toLowerCase();
    if (contentType.includes("text/html") || contentType.includes("application/xhtml")) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function LandmarkViewer({
  landmark,
  lang,
  shouldMount3D,
  onRequestActivate,
}: LandmarkViewerProps) {
  const t = getUiCopy(lang);
  const [overrideMode, setOverrideMode] = useState<DisplayMode | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [imageMissing, setImageMissing] = useState(false);
  const [imgRetryCount, setImgRetryCount] = useState(0);
  const [resetToken, setResetToken] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const handleSelectMode = useCallback(
    (nextMode: DisplayMode) => {
      setImageMissing(false);
      setOverrideMode(nextMode);
      if ((nextMode === "3d" || nextMode === "360") && !shouldMount3D) {
        onRequestActivate?.();
      }
    },
    [onRequestActivate, shouldMount3D]
  );

  const handleWebglError = useCallback(() => {
    setWebglFailed(true);
    setImageMissing(false);
    setOverrideMode("png");
  }, []);

  // Verify via HEAD before showing missing-image guide so transient/aborted loads retry cleanly
  const handleImgElementError = useCallback(() => {
    void verifyImageExists(landmark.imageSrc).then((exists) => {
      if (exists && imgRetryCount < 2) {
        setImgRetryCount((n) => n + 1);
      } else {
        setImageMissing(!exists);
      }
    });
  }, [landmark.imageSrc, imgRetryCount]);

  const handlePanoramaError = useCallback(() => {
    setImageMissing(true);
  }, []);

  const handleImageLoaded = useCallback(() => {
    setImageMissing(false);
  }, []);

  const title = lang === "vi" ? landmark.name_vi : landmark.name_en;
  const requestedMode: DisplayMode = overrideMode ?? landmark.displayMode;
  const effectiveMode: DisplayMode =
    (requestedMode === "3d" || requestedMode === "360") && webglFailed
      ? "png"
      : requestedMode;

  const missingImageGuide = (
    <div
      id={`viewer-missing-image-${landmark.slug}`}
      className="flex h-full w-full flex-col items-center justify-center bg-[#f1eadc] px-6 text-center"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e3eee9] text-[#1d4d3d]">
        <FolderOpen className="h-6 w-6" />
      </div>
      <p className="mt-3 font-serif text-base font-semibold text-[#1a221d]">
        {t.viewerMissingImageTitle}
      </p>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#526058] sm:text-sm">
        {t.viewerMissingImageHint}
      </p>
      <code className="mt-3 rounded-lg border border-[rgba(26,34,29,0.14)] bg-[#fbf9f4] px-3 py-1.5 font-mono text-xs font-medium text-[#1d4d3d]">
        public{landmark.imageSrc}
      </code>
      {!webglFailed && (
        <button
          type="button"
          onClick={() => handleSelectMode("3d")}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#1d4d3d] px-4 py-1.5 text-xs font-semibold text-[#fbf9f4] transition-colors hover:bg-[#14392c]"
        >
          <Box className="h-3.5 w-3.5" />
          <span>{t.viewerBackTo3d}</span>
        </button>
      )}
    </div>
  );

  return (
    <>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[rgba(26,34,29,0.12)] bg-[#e8e1d3] select-none">
        {/* Keep static PNG base layer mounted cleanly for instant 3D/360/PNG switching & offscreen preview */}
        <div className="absolute inset-0 z-0">
          {imageMissing ? (
            effectiveMode === "png" || !shouldMount3D ? (
              missingImageGuide
            ) : null
          ) : (
            <Image
              key={`${landmark.slug}-${imgRetryCount}`}
              src={landmark.imageSrc}
              alt={title}
              fill
              priority={landmark.order <= 2 || effectiveMode === "png"}
              sizes="(max-width: 1024px) 100vw, 55vw"
              onError={handleImgElementError}
              onLoad={handleImageLoaded}
              className="object-cover"
            />
          )}
        </div>

        {/* Interactive React Three Fiber 3D Diorama Mode */}
        {effectiveMode === "3d" && shouldMount3D && (
          <div className="absolute inset-0 z-10">
            <LandmarkStageCanvas
              slug={landmark.slug}
              resetToken={resetToken}
              onWebglError={handleWebglError}
            />
          </div>
        )}

        {/* Interactive 360° Spherical Panorama Mode (wraps /images/[slug].png inside SphereGeometry) */}
        {effectiveMode === "360" && shouldMount3D && (
          <div className="absolute inset-0 z-10">
            {imageMissing ? (
              missingImageGuide
            ) : (
              <Panorama360Scene
                imageSrc={landmark.imageSrc}
                resetToken={resetToken}
                onImageError={handlePanoramaError}
                onImageLoaded={handleImageLoaded}
              />
            )}
          </div>
        )}

        {/* Top-left compact mode toggle: 3D | Ảnh 360° | PNG (honors landmark.displayMode default) */}
        <div className="absolute left-3 top-3 z-20 inline-flex items-center rounded-full border border-[rgba(26,34,29,0.14)] bg-[#fbf9f4]/92 p-0.5 text-[11px] font-semibold shadow-sm backdrop-blur-md">
          {!webglFailed && (
            <button
              type="button"
              id={`viewer-mode-3d-${landmark.slug}`}
              onClick={() => handleSelectMode("3d")}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition-colors ${
                effectiveMode === "3d"
                  ? "bg-[#1d4d3d] text-[#fbf9f4]"
                  : "text-[#445049] hover:text-[#1a221d]"
              }`}
            >
              <Box className="h-3 w-3" />
              <span>{t.viewerMode3d}</span>
            </button>
          )}
          {!webglFailed && (
            <button
              type="button"
              id={`viewer-mode-360-${landmark.slug}`}
              onClick={() => handleSelectMode("360")}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition-colors ${
                effectiveMode === "360"
                  ? "bg-[#1d4d3d] text-[#fbf9f4]"
                  : "text-[#445049] hover:text-[#1a221d]"
              }`}
            >
              <Compass className="h-3 w-3" />
              <span>{t.viewerMode360}</span>
            </button>
          )}
          <button
            type="button"
            id={`viewer-mode-png-${landmark.slug}`}
            onClick={() => handleSelectMode("png")}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition-colors ${
              effectiveMode === "png"
                ? "bg-[#1d4d3d] text-[#fbf9f4]"
                : "text-[#445049] hover:text-[#1a221d]"
            }`}
          >
            <ImageIcon className="h-3 w-3" />
            <span>{t.viewerModePng}</span>
          </button>
        </div>

        {/* Bottom-left subtle touch/mouse gesture hint */}
        {effectiveMode !== "png" && !(effectiveMode === "360" && imageMissing) && (
          <div className="pointer-events-none absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#1a221d]/72 px-3 py-1 text-[11px] font-medium text-[#fbf9f4] backdrop-blur-sm">
            <Move className="h-3.5 w-3.5 text-[#e6c785]" />
            <span>
              {effectiveMode === "3d" ? t.viewerDragHint3d : t.viewerDragHint360}
            </span>
          </div>
        )}

        {/* Bottom-right utility control (Reset camera for 3D/360° or Lightbox zoom for PNG) */}
        <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5">
          {(effectiveMode === "3d" ||
            (effectiveMode === "360" && !imageMissing)) &&
            shouldMount3D && (
              <button
                type="button"
                id={`viewer-reset-${landmark.slug}`}
                onClick={() => setResetToken((n) => n + 1)}
                title={t.viewerResetView}
                aria-label={t.viewerResetView}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(26,34,29,0.14)] bg-[#fbf9f4]/92 text-[#1a221d] shadow-sm backdrop-blur-sm transition-colors hover:bg-[#fbf9f4]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          {effectiveMode === "png" && !imageMissing && (
            <button
              type="button"
              id={`viewer-lightbox-${landmark.slug}`}
              onClick={() => setIsLightboxOpen(true)}
              title={t.viewerFullscreen}
              aria-label={t.viewerFullscreen}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(26,34,29,0.14)] bg-[#fbf9f4]/92 text-[#1a221d] shadow-sm backdrop-blur-sm transition-colors hover:bg-[#fbf9f4]"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Lightbox Modal for PNG photo inspection */}
      {isLightboxOpen && !imageMissing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={() => setIsLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18221e]/88 p-4 backdrop-blur-md"
        >
          <div
            className="relative max-h-[90vh] max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-[#1a221d] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={landmark.imageSrc}
              alt={title}
              width={1152}
              height={864}
              className="max-h-[82vh] w-auto object-contain"
            />
            <div className="flex items-center justify-between gap-4 border-t border-white/10 px-4 py-3 text-[#fbf9f4]">
              <p className="font-serif text-sm font-medium sm:text-base">{title}</p>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-[#fbf9f4] transition-colors hover:bg-white/20"
              >
                <X className="h-3.5 w-3.5" />
                <span>{t.viewerCloseModal}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
