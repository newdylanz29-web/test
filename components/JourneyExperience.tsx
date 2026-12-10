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
 * Reads `?place=[slug]` inside a Suspense boundary so Next.js static export
 * (`output: 'export'`) builds cleanly without dynamic bailout errors.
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

  // Auto smooth-scroll to NFC target once hydrated and Welcome Modal is satisfied/skipped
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

  // IntersectionObserver tracking active landmark in central reading band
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
        rootMargin: "-22% 0px -30% 0px",
        threshold: [0.05, 0.15, 0.35, 0.55, 0.75],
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
    <div className="relative isolate flex min-h-screen flex-col">
      {/* Fixed full-screen dynamic atmospheric backdrop transitioning smoothly over 900ms ease-out */}
      <div
        id="dynamic-scrollytelling-bg"
        aria-hidden="true"
        data-active-slug={activeLandmark.slug}
        style={{
          backgroundColor: activeLandmark.theme.bg,
          transition: "background-color 900ms ease-out",
        }}
        className="fixed inset-0 -z-10 overflow-hidden"
      >
        <div
          style={{
            background: `radial-gradient(ellipse 75% 55% at 18% 12%, ${activeLandmark.theme.accent}1f 0%, transparent 65%), radial-gradient(ellipse 65% 50% at 86% 78%, ${activeLandmark.theme.accent}14 0%, transparent 65%)`,
            transition: "background 900ms ease-out",
          }}
          className="absolute inset-0"
        />
      </div>

      <Suspense fallback={null}>
        <NfcParamReader onPlaceDetected={handlePlaceDetected} />
      </Suspense>

      <Header accentColor={activeLandmark.theme.accent} />
      <WelcomeModal />
      <EditNameModal />

      {/* pb-28 (>= pb-24) prevents fixed bottom audio dock from obscuring content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-28 pt-7 sm:px-6 sm:pt-10 lg:px-8">
        {/* Atmospheric Glassmorphism Exhibition Hero */}
        <section className="glass-panel relative overflow-hidden rounded-[30px] px-6 py-8 sm:px-10 sm:py-11">
          <svg
            aria-hidden="true"
            viewBox="0 0 900 220"
            className="pointer-events-none absolute -right-10 -top-6 h-56 w-[520px] opacity-[0.12]"
            preserveAspectRatio="none"
          >
            <path
              d="M10 185 C 140 120, 260 190, 410 110 C 560 35, 700 125, 890 48"
              fill="none"
              stroke={activeLandmark.theme.accent}
              strokeWidth="2.2"
            />
            <path
              d="M10 210 C 170 140, 300 212, 460 135 C 610 62, 740 148, 890 85"
              fill="none"
              stroke="#F5F3EE"
              strokeWidth="1.4"
            />
          </svg>

          <div className="relative max-w-3xl">
            <p
              style={{ color: activeLandmark.theme.accent }}
              className="font-mono text-xs font-medium uppercase tracking-[0.15em] transition-colors duration-700"
            >
              {t.heroEyebrow}
            </p>

            <h1 className="mt-3 font-serif text-3xl font-semibold leading-[1.18] tracking-tight text-[#F5F3EE] sm:text-4xl lg:text-[44px]">
              {t.heroTitle}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-[#F5F3EE]/80 sm:text-[17px]">
              {t.heroLead}
            </p>

            {hydrated && playerName && (
              <p className="mt-4 text-sm font-medium text-[#F5F3EE]/90">
                {t.heroGreetingPrefix}{" "}
                <span
                  style={{ textDecorationColor: activeLandmark.theme.accent }}
                  className="font-semibold underline underline-offset-4"
                >
                  {playerName}
                </span>
              </p>
            )}

            {nfcLandmark && (
              <div
                id="nfc-detected-banner"
                style={{
                  borderColor: `${activeLandmark.theme.accent}55`,
                  backgroundColor: `${activeLandmark.theme.accent}1a`,
                }}
                className="mt-5 inline-flex flex-wrap items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-medium text-[#F5F3EE] sm:text-sm"
              >
                <Nfc
                  className="h-4 w-4 shrink-0"
                  style={{ color: activeLandmark.theme.accent }}
                />
                <span>{t.nfcDetectedBanner}</span>
                <strong
                  style={{ color: activeLandmark.theme.accent }}
                  className="font-semibold"
                >
                  {lang === "vi" ? nfcLandmark.name_vi : nfcLandmark.name_en}
                </strong>
              </div>
            )}
          </div>

          {/* 6-Stop Interactive Quick Jump Strip */}
          <div className="relative mt-7 border-t border-white/12 pt-5">
            <div className="mb-3 flex items-center gap-1.5 text-xs font-medium text-[#F5F3EE]/65">
              <ArrowDown
                className="h-3.5 w-3.5"
                style={{ color: activeLandmark.theme.accent }}
              />
              <span>{t.heroScrollHint}</span>
            </div>

            <nav
              aria-label="Landmark quick navigation"
              className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
            >
              {LANDMARKS.map((item) => {
                const isCurrent = item.slug === activeSlug;
                const shortLabel = (
                  lang === "vi" ? item.name_vi : item.name_en
                ).replace(/^\d+\.\s*/, "");

                return (
                  <button
                    key={item.slug}
                    type="button"
                    id={`quick-nav-${item.slug}`}
                    onClick={() => scrollToLandmark(item.slug)}
                    style={
                      isCurrent
                        ? {
                            borderColor: item.theme.accent,
                            backgroundColor: `${item.theme.accent}24`,
                          }
                        : undefined
                    }
                    className={`flex min-h-[60px] flex-col items-start justify-center rounded-2xl border px-3.5 py-2.5 text-left transition-all duration-300 ${
                      isCurrent
                        ? "text-[#F5F3EE] shadow-sm"
                        : "border-white/12 bg-white/[0.04] text-[#F5F3EE]/78 hover:border-white/28 hover:bg-white/[0.09] hover:text-white"
                    }`}
                  >
                    <span
                      style={{
                        color: isCurrent ? item.theme.accent : "rgba(245,243,238,0.5)",
                      }}
                      className="font-mono text-[11px] font-semibold"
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

        {/* 6 Landmark Scrollytelling Sections */}
        <div className="mt-8 space-y-6 sm:mt-12 sm:space-y-10">
          {LANDMARKS.map((landmark) => {
            const isActive = landmark.slug === activeSlug;

            return (
              <LandmarkSection
                key={landmark.slug}
                landmark={landmark}
                lang={lang}
                isActive={isActive}
                isAudioPlaying={
                  isActive && narrator.isPlaying && !narrator.isMuted
                }
                hasAudioFile={isActive ? narrator.hasAudioFile : true}
                needsAudioInteraction={
                  isActive ? narrator.needsInteraction : false
                }
                sectionRef={setSectionRef(landmark.slug)}
                onActivateAndPlay={handleActivateAndPlay}
                onUnlockAndPlayNow={narrator.enableAndPlay}
              />
            );
          })}
        </div>

        {/* Exhibition Footer */}
        <footer className="mt-16 border-t border-white/12 pt-8 text-center">
          <p className="font-serif text-sm font-semibold text-[#F5F3EE]">
            {t.footerCredit}
          </p>
          <p className="mt-1 text-xs text-[#F5F3EE]/60">{t.footerSub}</p>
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
