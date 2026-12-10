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
import { BrocadeDivider } from "@/components/BrocadeDivider";
import { EditNameModal } from "@/components/EditNameModal";
import { Header } from "@/components/Header";
import { LandmarkSection } from "@/components/LandmarkSection";
import { LiquidLanguageSwitcher } from "@/components/LiquidLanguageSwitcher";
import { SiteFooter } from "@/components/SiteFooter";
import { StationProgressBar } from "@/components/StationProgressBar";
import { WelcomeModal } from "@/components/WelcomeModal";
import { useAppContext } from "@/context/AppContext";
import { getUiCopy } from "@/data/i18n";
import {
  getLandmarkBySlug,
  getLandmarkName,
  isValidLandmarkSlug,
  LANDMARKS,
  type LandmarkSlug,
  type Language,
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
    setLang,
    unlockAudio,
    setBgmDucked,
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
    audioUnlocked: audioUnlocked || hasCompletedWelcome,
    onUnlockAudio: unlockAudio,
  });

  useEffect(() => {
    return registerAudioPrimer(narrator.primeDecks);
  }, [registerAudioPrimer, narrator.primeDecks]);

  // Gently duck ambient background music while voice narration plays
  useEffect(() => {
    setBgmDucked(narrator.isPlaying && !narrator.isMuted);
    return () => setBgmDucked(false);
  }, [narrator.isPlaying, narrator.isMuted, setBgmDucked]);

  const handleSelectHeroLang = useCallback(
    (nextLang: Language) => {
      setLang(nextLang);
      unlockAudio();
    },
    [setLang, unlockAudio]
  );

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
      <main className="mx-auto w-full max-w-7xl flex-1 px-3.5 pb-28 pt-4 sm:px-6 sm:pt-8 lg:px-8">
        {/* Atmospheric Glassmorphism Exhibition Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/10 shadow-2xl backdrop-blur-md">
          <BrocadeDivider variant="dark" height={14} />

          <div className="relative px-4 py-6 sm:px-9 sm:py-9">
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

          <div className="relative flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
            <div className="max-w-3xl">
              <p
                style={{ color: activeLandmark.theme.accent }}
                className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] transition-colors duration-700 sm:text-xs"
              >
                {t.heroEyebrow}
              </p>

              <h1 className="mt-2.5 font-serif text-[26px] font-semibold leading-[1.18] tracking-tight text-[#F5F3EE] sm:mt-3 sm:text-4xl lg:text-[44px]">
                {t.heroTitle}
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-[#F5F3EE]/80 sm:mt-4 sm:text-[17px]">
                {t.heroLead}
              </p>

              {hydrated && playerName && (
                <p className="mt-3.5 text-xs font-medium text-[#F5F3EE]/90 sm:mt-4 sm:text-sm">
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
                  className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-medium text-[#F5F3EE] sm:mt-5 sm:px-4 sm:py-2.5 sm:text-sm"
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
                    {getLandmarkName(nfcLandmark, lang)}
                  </strong>
                </div>
              )}
            </div>

            {/* Liquid Glass Language Switcher directly on Homepage Hero */}
            <div className="w-full shrink-0 lg:w-auto lg:pt-1">
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F5F3EE]/58 lg:text-right">
                {t.menuLanguageTitle}
              </p>
              <LiquidLanguageSwitcher
                value={lang}
                onChange={handleSelectHeroLang}
                accentColor={activeLandmark.theme.accent}
                layoutId="homepage-hero-liquid-lang"
                variant="hero"
                idPrefix="hero-lang"
              />
            </div>
          </div>

          {/* 6-Stop Interactive Quick Jump Strip */}
          <div className="relative mt-5 border-t border-white/12 pt-4 sm:mt-7 sm:pt-5">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-[#F5F3EE]/65 sm:mb-3">
              <ArrowDown
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: activeLandmark.theme.accent }}
              />
              <span>{t.heroScrollHint}</span>
            </div>

            <nav
              aria-label="Landmark quick navigation"
              className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5 lg:grid-cols-6"
            >
              {LANDMARKS.map((item) => {
                const isCurrent = item.slug === activeSlug;
                const shortLabel = getLandmarkName(item, lang).replace(
                  /^\d+\.\s*/,
                  ""
                );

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
                            boxShadow: `0 6px 20px -8px ${item.theme.accent}66`,
                          }
                        : undefined
                    }
                    className={`flex min-h-[54px] flex-col items-start justify-center rounded-2xl border px-3 py-2 text-left transition-all duration-300 active:scale-[0.98] sm:min-h-[60px] sm:px-3.5 sm:py-2.5 ${
                      isCurrent
                        ? "text-[#F5F3EE]"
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
          </div>
        </section>

        {/* Sticky 6-Station Connected Progress Bar */}
        <div className="sticky top-[68px] z-20 mt-5 sm:top-[74px] sm:mt-7">
          <StationProgressBar
            activeSlug={activeLandmark.slug}
            lang={lang}
            accentColor={activeLandmark.theme.accent}
            mode="scroll"
            onSelect={scrollToLandmark}
          />
        </div>

        {/* 6 Landmark Scrollytelling Sections */}
        <div className="mt-6 space-y-5 sm:mt-10 sm:space-y-10">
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

        {/* Exhibition Footer with Brocade Divider & Credit */}
        <SiteFooter
          lang={lang}
          variant="dark"
          accentColor={activeLandmark.theme.accent}
        />
      </main>

      <AudioControlDock
        activeLandmark={activeLandmark}
        lang={lang}
        narrator={narrator}
      />
    </div>
  );
}
