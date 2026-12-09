"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import { ArrowDown, Nfc } from "lucide-react";
import { AudioControlDock } from "@/components/AudioControlDock";
import { EditNameModal } from "@/components/EditNameModal";
import { Header } from "@/components/Header";
import { LandmarkSection } from "@/components/LandmarkSection";
import { WelcomeModal } from "@/components/WelcomeModal";
import { useAppContext } from "@/context/AppContext";
import { getUiCopy } from "@/data/i18n";
import {
  getLandmarkBySlug,
  isValidLandmarkSlug,
  LANDMARKS,
  type LandmarkSlug,
} from "@/data/landmarks";
import { useAudioNarrator } from "@/hooks/useAudioNarrator";

/**
 * Isolated reader for `?place=[slug]` so Next.js static export (`output: 'export'`)
 * prerenders `/` cleanly inside a Suspense boundary.
 */
function NfcParamReader({
  onPlaceDetected,
}: {
  onPlaceDetected: (slug: LandmarkSlug) => void;
}) {
  const searchParams = useSearchParams();
  const placeParam = searchParams.get("place");

  useEffect(() => {
    if (isValidLandmarkSlug(placeParam)) {
      onPlaceDetected(placeParam);
    }
  }, [placeParam, onPlaceDetected]);

  return null;
}

export function JourneyExperience() {
  const {
    playerName,
    lang,
    hydrated,
    hasCompletedWelcome,
    audioUnlocked,
    unlockAudio,
    registerAudioPrimer,
  } = useAppContext();

  const t = getUiCopy(lang);
  const [activeSlug, setActiveSlug] = useState<LandmarkSlug>("tan-trao");
  const [nfcTargetSlug, setNfcTargetSlug] = useState<LandmarkSlug | null>(null);

  const sectionElementsRef = useRef<Map<LandmarkSlug, HTMLElement>>(new Map());
  const programmaticScrollLockUntilRef = useRef<number>(0);
  const hasScrolledInitialNfcRef = useRef<boolean>(false);

  const narrator = useAudioNarrator({
    activeSlug,
    lang,
    audioUnlocked,
    onUnlockAudio: unlockAudio,
  });

  // Register audio deck primer so Welcome Modal "Start Journey" synchronously unlocks autoplay
  useEffect(() => {
    return registerAudioPrimer(narrator.primeDecks);
  }, [registerAudioPrimer, narrator.primeDecks]);

  const scrollToLandmark = useCallback((slug: LandmarkSlug) => {
    setActiveSlug(slug);
    programmaticScrollLockUntilRef.current = Date.now() + 950;
    const targetEl = sectionElementsRef.current.get(slug);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handlePlaceDetected = useCallback((slug: LandmarkSlug) => {
    setNfcTargetSlug(slug);
    setActiveSlug(slug);
  }, []);

  // Perform smooth NFC auto-scroll once DOM is hydrated (and again after Welcome Modal closes)
  useEffect(() => {
    if (!hydrated || !nfcTargetSlug) return;
    if (!hasCompletedWelcome) return;
    if (hasScrolledInitialNfcRef.current) return;

    hasScrolledInitialNfcRef.current = true;
    const timer = window.setTimeout(() => {
      scrollToLandmark(nfcTargetSlug);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [hydrated, hasCompletedWelcome, nfcTargetSlug, scrollToLandmark]);

  // IntersectionObserver: automatically activate whichever landmark enters central reading focus
  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      return;
    }

    const ratios = new Map<LandmarkSlug, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const slug = entry.target.getAttribute("data-landmark-slug");
          if (isValidLandmarkSlug(slug)) {
            ratios.set(slug, entry.isIntersecting ? entry.intersectionRatio : 0);
          }
        });

        // Respect programmatic smooth-scroll target until landing
        if (Date.now() < programmaticScrollLockUntilRef.current) {
          return;
        }

        let bestSlug: LandmarkSlug | null = null;
        let bestRatio = 0;
        ratios.forEach((ratio, slug) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestSlug = slug;
          }
        });

        if (bestSlug && bestRatio >= 0.12) {
          setActiveSlug(bestSlug);
        }
      },
      {
        rootMargin: "-20% 0px -30% 0px",
        threshold: [0.05, 0.15, 0.3, 0.5, 0.75],
      }
    );

    sectionElementsRef.current.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, []);

  const activeLandmark = useMemo(
    () => getLandmarkBySlug(activeSlug) ?? LANDMARKS[0],
    [activeSlug]
  );

  const nfcLandmark = useMemo(
    () => (nfcTargetSlug ? getLandmarkBySlug(nfcTargetSlug) : undefined),
    [nfcTargetSlug]
  );

  const handleActivateAndPlay = useCallback(
    (slug: LandmarkSlug) => {
      if (slug === activeSlug) {
        narrator.replay();
      } else {
        narrator.primeDecks();
        unlockAudio();
        scrollToLandmark(slug);
      }
    },
    [activeSlug, narrator, scrollToLandmark, unlockAudio]
  );

  const setSectionRef = useCallback(
    (slug: LandmarkSlug) => (el: HTMLElement | null) => {
      if (el) {
        sectionElementsRef.current.set(slug, el);
      } else {
        sectionElementsRef.current.delete(slug);
      }
    },
    []
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={null}>
        <NfcParamReader onPlaceDetected={handlePlaceDetected} />
      </Suspense>

      <Header />
      <WelcomeModal />
      <EditNameModal />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-32 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        {/* Editorial Exhibition Hero */}
        <section className="relative overflow-hidden rounded-[30px] border border-[rgba(26,34,29,0.12)] bg-[#fbf9f4] px-6 py-8 shadow-[0_14px_38px_-16px_rgba(26,34,29,0.1)] sm:px-10 sm:py-11">
          {/* Decorative subtle topographic ridge line SVG */}
          <svg
            aria-hidden="true"
            viewBox="0 0 900 220"
            className="pointer-events-none absolute -right-10 -top-6 h-56 w-[520px] opacity-[0.08]"
            preserveAspectRatio="none"
          >
            <path
              d="M10 185 C 140 120, 260 190, 410 110 C 560 35, 700 125, 890 48"
              fill="none"
              stroke="#1d4d3d"
              strokeWidth="2.5"
            />
            <path
              d="M10 210 C 170 140, 300 212, 460 135 C 610 62, 740 148, 890 85"
              fill="none"
              stroke="#b07a2c"
              strokeWidth="2"
            />
          </svg>

          <div className="relative max-w-3xl">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.15em] text-[#1d4d3d]">
              {t.heroEyebrow}
            </p>

            <h1 className="mt-3 font-serif text-3xl font-semibold leading-[1.18] tracking-tight text-[#1a221d] sm:text-4xl lg:text-[42px]">
              {t.heroTitle}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-[#445049] sm:text-[17px]">
              {t.heroLead}
            </p>

            {hydrated && playerName && (
              <p className="mt-4 text-sm font-medium text-[#1d4d3d]">
                {t.heroGreetingPrefix}{" "}
                <span className="font-semibold underline decoration-[#b07a2c]/60 underline-offset-4">
                  {playerName}
                </span>
              </p>
            )}

            {nfcLandmark && (
              <div
                id="nfc-detected-banner"
                className="mt-5 inline-flex flex-wrap items-center gap-2 rounded-2xl border border-[#1d4d3d]/25 bg-[#e3eee9]/80 px-4 py-2 text-xs font-medium text-[#1a221d] sm:text-sm"
              >
                <Nfc className="h-4 w-4 shrink-0 text-[#1d4d3d]" />
                <span>{t.nfcDetectedBanner}</span>
                <strong className="font-semibold text-[#1d4d3d]">
                  {lang === "vi" ? nfcLandmark.name_vi : nfcLandmark.name_en}
                </strong>
              </div>
            )}
          </div>

          {/* 6-Stop Interactive Journey Strip */}
          <div className="relative mt-7 border-t border-[rgba(26,34,29,0.1)] pt-5">
            <div className="mb-3 flex items-center gap-1.5 text-xs font-medium text-[#6c7770]">
              <ArrowDown className="h-3.5 w-3.5 text-[#b07a2c]" />
              <span>{t.heroScrollHint}</span>
            </div>

            <nav
              aria-label="Landmark quick navigation"
              className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
            >
              {LANDMARKS.map((item) => {
                const isCurrent = item.slug === activeSlug;
                const shortLabel = (lang === "vi" ? item.name_vi : item.name_en).replace(
                  /^\d+\.\s*/,
                  ""
                );
                return (
                  <button
                    key={item.slug}
                    type="button"
                    id={`quick-nav-${item.slug}`}
                    onClick={() => scrollToLandmark(item.slug)}
                    className={`flex flex-col items-start rounded-2xl border px-3 py-2.5 text-left transition-all ${
                      isCurrent
                        ? "border-[#1d4d3d] bg-[#1d4d3d] text-[#fbf9f4] shadow-sm"
                        : "border-[rgba(26,34,29,0.12)] bg-[#f6f2ea]/80 text-[#1a221d] hover:border-[#1d4d3d]/45 hover:bg-[#e3eee9]/50"
                    }`}
                  >
                    <span
                      className={`font-mono text-[10px] font-semibold ${
                        isCurrent ? "text-[#e6c785]" : "text-[#6c7770]"
                      }`}
                    >
                      0{item.order}
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-xs font-semibold leading-snug">
                      {shortLabel}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </section>

        {/* 6 Landmark Exhibition Sections */}
        <div className="mt-6 space-y-5 sm:mt-8 sm:space-y-8">
          {LANDMARKS.map((landmark) => {
            const isActive = landmark.slug === activeSlug;
            // Mount only 1 live WebGL canvas at a time (active stop) for rock-solid 60 FPS on phones
            const shouldMount3D = isActive;

            return (
              <LandmarkSection
                key={landmark.slug}
                landmark={landmark}
                lang={lang}
                isActive={isActive}
                isAudioPlaying={
                  isActive && narrator.isPlaying && !narrator.isMuted
                }
                shouldMount3D={shouldMount3D}
                sectionRef={setSectionRef(landmark.slug)}
                onActivateAndPlay={handleActivateAndPlay}
                onRequestActivate={setActiveSlug}
              />
            );
          })}
        </div>

        {/* Exhibition Footer */}
        <footer className="mt-14 border-t border-[rgba(26,34,29,0.12)] pt-8 text-center">
          <p className="font-serif text-sm font-semibold text-[#1a221d]">
            {t.footerCredit}
          </p>
          <p className="mt-1 text-xs text-[#6c7770]">{t.footerSub}</p>
        </footer>
      </main>

      <AudioControlDock
        activeLandmark={activeLandmark}
        lang={lang}
        narrator={narrator}
      />
    </div>
  );
}
