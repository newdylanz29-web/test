"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LandmarkSlug, Language } from "@/data/landmarks";

// Tiny valid silent WAV used to unlock HTMLAudioElement decks synchronously inside a user click gesture
const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

const FADE_OUT_MS = 380;
const FADE_IN_MS = 520;

export interface AudioNarratorState {
  isPlaying: boolean;
  isMuted: boolean;
  isLoading: boolean;
  hasAudioFile: boolean;
  needsInteraction: boolean;
  resolvedUrl: string | null;
  expectedPath: string;
  currentTime: number;
  duration: number;
  togglePlay: () => void;
  toggleMute: () => void;
  replay: () => void;
  seek: (seconds: number) => void;
  enableAndPlay: () => void;
  primeDecks: () => void;
}

interface UseAudioNarratorOptions {
  activeSlug: LandmarkSlug | null;
  lang: Language;
  audioUnlocked: boolean;
  onUnlockAudio: () => void;
}

async function probeAudioUrl(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: "HEAD", cache: "no-store" });
    if (!res.ok) return false;
    const contentType = (res.headers.get("content-type") ?? "").toLowerCase();
    // Guard against static hosts returning an HTML 404/fallback document with 200 status
    if (contentType.includes("text/html") || contentType.includes("application/xhtml")) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function useAudioNarrator({
  activeSlug,
  lang,
  audioUnlocked,
  onUnlockAudio,
}: UseAudioNarratorOptions): AudioNarratorState {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasAudioFile, setHasAudioFile] = useState(true);
  const [needsInteraction, setNeedsInteraction] = useState(false);
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const decksRef = useRef<[HTMLAudioElement, HTMLAudioElement] | null>(null);
  const activeDeckIdxRef = useRef<0 | 1>(0);
  const fadeRafsRef = useRef<[number | null, number | null]>([null, null]);
  const urlCacheRef = useRef<Map<string, string | null>>(new Map());
  const transitionIdRef = useRef(0);
  const isMutedRef = useRef(false);
  const hasAudioFileRef = useRef(true);
  const currentTrackKeyRef = useRef<string | null>(null);

  const expectedPath = activeSlug
    ? `/audio/${lang}/${activeSlug}.mp3`
    : `/audio/${lang}/tan-trao.mp3`;

  const ensureDecks = useCallback((): [HTMLAudioElement, HTMLAudioElement] | null => {
    if (typeof window === "undefined") return null;
    if (!decksRef.current) {
      const deckA = new Audio();
      const deckB = new Audio();
      deckA.preload = "auto";
      deckB.preload = "auto";
      deckA.setAttribute("playsinline", "true");
      deckB.setAttribute("playsinline", "true");
      decksRef.current = [deckA, deckB];
    }
    return decksRef.current;
  }, []);

  const cancelFade = useCallback((deckIdx: 0 | 1) => {
    const raf = fadeRafsRef.current[deckIdx];
    if (raf !== null) {
      window.cancelAnimationFrame(raf);
      fadeRafsRef.current[deckIdx] = null;
    }
  }, []);

  const fadeDeckVolume = useCallback(
    (
      deckIdx: 0 | 1,
      from: number,
      to: number,
      durationMs: number,
      onComplete?: () => void
    ) => {
      const decks = ensureDecks();
      if (!decks) return;
      const audio = decks[deckIdx];
      cancelFade(deckIdx);

      const safeFrom = Math.max(0, Math.min(1, from));
      const safeTo = Math.max(0, Math.min(1, to));
      const startTime = performance.now();

      try {
        audio.volume = safeFrom;
      } catch {
        // Some mobile browsers treat volume as read-only
      }

      if (durationMs <= 0) {
        try {
          audio.volume = safeTo;
        } catch {
          // Ignore
        }
        onComplete?.();
        return;
      }

      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        // Smooth cubic ease-out ramp
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = safeFrom + (safeTo - safeFrom) * eased;
        try {
          audio.volume = Math.max(0, Math.min(1, value));
        } catch {
          // Ignore read-only volume
        }

        if (progress < 1) {
          fadeRafsRef.current[deckIdx] = window.requestAnimationFrame(step);
        } else {
          fadeRafsRef.current[deckIdx] = null;
          onComplete?.();
        }
      };

      fadeRafsRef.current[deckIdx] = window.requestAnimationFrame(step);
    },
    [cancelFade, ensureDecks]
  );

  // Called synchronously inside Welcome Modal "Start Journey" click to unlock mobile/desktop autoplay
  const primeDecks = useCallback(() => {
    const decks = ensureDecks();
    if (!decks) return;
    decks.forEach((audio) => {
      if (!audio.src) {
        audio.src = SILENT_WAV_DATA_URI;
        audio.volume = 0;
        const p = audio.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            if (audio.src.startsWith("data:")) {
              audio.pause();
              audio.currentTime = 0;
            }
          }).catch(() => {
            // Ignored if browser still restricts until explicit play
          });
        }
      }
    });
  }, [ensureDecks]);

  const resolveAudioForLandmark = useCallback(
    async (targetLang: Language, targetSlug: LandmarkSlug): Promise<string | null> => {
      const cacheKey = `${targetLang}:${targetSlug}`;
      if (urlCacheRef.current.has(cacheKey)) {
        return urlCacheRef.current.get(cacheKey) ?? null;
      }

      const mp3Url = `/audio/${targetLang}/${targetSlug}.mp3`;
      if (await probeAudioUrl(mp3Url)) {
        urlCacheRef.current.set(cacheKey, mp3Url);
        return mp3Url;
      }

      const m4aUrl = `/audio/${targetLang}/${targetSlug}.m4a`;
      if (await probeAudioUrl(m4aUrl)) {
        urlCacheRef.current.set(cacheKey, m4aUrl);
        return m4aUrl;
      }

      urlCacheRef.current.set(cacheKey, null);
      return null;
    },
    []
  );

  // Keep time & duration listeners synchronized with whichever deck is active
  useEffect(() => {
    const decks = ensureDecks();
    if (!decks) return;

    const cleanups = decks.map((audio, index) => {
      const handleTimeUpdate = () => {
        if (activeDeckIdxRef.current !== index) return;
        setCurrentTime(audio.currentTime || 0);
      };
      const handleLoadedMetadata = () => {
        if (activeDeckIdxRef.current !== index) return;
        setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
      };
      const handleEnded = () => {
        if (activeDeckIdxRef.current !== index) return;
        setIsPlaying(false);
        setCurrentTime(audio.duration || 0);
      };

      audio.addEventListener("timeupdate", handleTimeUpdate);
      audio.addEventListener("loadedmetadata", handleLoadedMetadata);
      audio.addEventListener("durationchange", handleLoadedMetadata);
      audio.addEventListener("ended", handleEnded);

      return () => {
        audio.removeEventListener("timeupdate", handleTimeUpdate);
        audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
        audio.removeEventListener("durationchange", handleLoadedMetadata);
        audio.removeEventListener("ended", handleEnded);
      };
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [ensureDecks]);

  // Clean up audio decks when unmounting
  useEffect(() => {
    const rafs = fadeRafsRef;
    const decks = decksRef;
    return () => {
      rafs.current.forEach((raf, idx) => {
        if (raf !== null) {
          window.cancelAnimationFrame(raf);
          rafs.current[idx as 0 | 1] = null;
        }
      });
      if (decks.current) {
        decks.current.forEach((audio) => {
          audio.pause();
          audio.removeAttribute("src");
          audio.load();
        });
      }
    };
  }, []);

  const loadAndTransitionTrack = useCallback(
    async (
      targetSlug: LandmarkSlug,
      targetLang: Language,
      shouldAutoPlay: boolean,
      forceRestart = false
    ) => {
      const decks = ensureDecks();
      if (!decks) return;

      const trackKey = `${targetLang}:${targetSlug}`;
      if (!forceRestart && currentTrackKeyRef.current === trackKey) {
        const currentDeck = decks[activeDeckIdxRef.current];
        if (
          shouldAutoPlay &&
          currentDeck.src &&
          !currentDeck.src.startsWith("data:") &&
          currentDeck.paused &&
          hasAudioFileRef.current
        ) {
          try {
            currentDeck.muted = isMutedRef.current;
            await currentDeck.play();
            fadeDeckVolume(
              activeDeckIdxRef.current,
              currentDeck.volume,
              isMutedRef.current ? 0 : 1,
              FADE_IN_MS
            );
            setIsPlaying(true);
            setNeedsInteraction(false);
          } catch {
            setNeedsInteraction(true);
            setIsPlaying(false);
          }
        }
        return;
      }

      const myTransitionId = ++transitionIdRef.current;
      const outgoingIdx = activeDeckIdxRef.current;
      const incomingIdx: 0 | 1 = outgoingIdx === 0 ? 1 : 0;
      const outgoingDeck = decks[outgoingIdx];
      const incomingDeck = decks[incomingIdx];

      // Gracefully fade out previous track right away
      if (!outgoingDeck.paused && outgoingDeck.src && !outgoingDeck.src.startsWith("data:")) {
        fadeDeckVolume(outgoingIdx, outgoingDeck.volume, 0, FADE_OUT_MS, () => {
          outgoingDeck.pause();
        });
      } else {
        outgoingDeck.pause();
      }

      setIsLoading(true);
      setCurrentTime(0);
      setDuration(0);

      const audioUrl = await resolveAudioForLandmark(targetLang, targetSlug);
      if (myTransitionId !== transitionIdRef.current) return;

      currentTrackKeyRef.current = trackKey;
      setResolvedUrl(audioUrl);

      if (!audioUrl) {
        hasAudioFileRef.current = false;
        setHasAudioFile(false);
        setIsLoading(false);
        setIsPlaying(false);
        setNeedsInteraction(false);
        activeDeckIdxRef.current = incomingIdx;
        incomingDeck.pause();
        incomingDeck.removeAttribute("src");
        return;
      }

      hasAudioFileRef.current = true;
      setHasAudioFile(true);
      activeDeckIdxRef.current = incomingIdx;
      cancelFade(incomingIdx);

      incomingDeck.pause();
      incomingDeck.src = audioUrl;
      incomingDeck.currentTime = 0;
      incomingDeck.muted = isMutedRef.current;
      try {
        incomingDeck.volume = 0;
      } catch {
        // Ignore read-only volume
      }
      incomingDeck.load();

      if (!shouldAutoPlay) {
        setIsLoading(false);
        setIsPlaying(false);
        setNeedsInteraction(true);
        return;
      }

      try {
        await incomingDeck.play();
        if (myTransitionId !== transitionIdRef.current) {
          incomingDeck.pause();
          return;
        }
        setIsLoading(false);
        setIsPlaying(true);
        setNeedsInteraction(false);
        fadeDeckVolume(incomingIdx, 0, isMutedRef.current ? 0 : 1, FADE_IN_MS);
      } catch {
        if (myTransitionId !== transitionIdRef.current) return;
        setIsLoading(false);
        setIsPlaying(false);
        setNeedsInteraction(true);
      }
    },
    [cancelFade, ensureDecks, fadeDeckVolume, resolveAudioForLandmark]
  );

  // Trigger smooth crossfade whenever active landmark, language, or audio unlock changes
  useEffect(() => {
    if (!activeSlug) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        void loadAndTransitionTrack(activeSlug, lang, audioUnlocked, false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeSlug, lang, audioUnlocked, loadAndTransitionTrack]);

  const togglePlay = useCallback(() => {
    const decks = ensureDecks();
    if (!decks || !activeSlug) return;

    if (!audioUnlocked) {
      primeDecks();
      onUnlockAudio();
    }

    if (!hasAudioFile || !resolvedUrl) return;

    const deckIdx = activeDeckIdxRef.current;
    const activeDeck = decks[deckIdx];

    if (activeDeck.paused) {
      if (activeDeck.duration && activeDeck.currentTime >= activeDeck.duration - 0.15) {
        activeDeck.currentTime = 0;
      }
      activeDeck.muted = isMutedRef.current;
      activeDeck
        .play()
        .then(() => {
          setIsPlaying(true);
          setNeedsInteraction(false);
          fadeDeckVolume(deckIdx, 0, isMutedRef.current ? 0 : 1, 280);
        })
        .catch(() => {
          setNeedsInteraction(true);
          setIsPlaying(false);
        });
    } else {
      fadeDeckVolume(deckIdx, activeDeck.volume, 0, 220, () => {
        activeDeck.pause();
      });
      setIsPlaying(false);
    }
  }, [
    activeSlug,
    audioUnlocked,
    ensureDecks,
    fadeDeckVolume,
    hasAudioFile,
    onUnlockAudio,
    primeDecks,
    resolvedUrl,
  ]);

  const toggleMute = useCallback(() => {
    const decks = ensureDecks();
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    if (!decks) return;
    const deckIdx = activeDeckIdxRef.current;
    const activeDeck = decks[deckIdx];

    if (nextMuted) {
      fadeDeckVolume(deckIdx, activeDeck.volume, 0, 180, () => {
        activeDeck.muted = true;
      });
    } else {
      activeDeck.muted = false;
      fadeDeckVolume(deckIdx, 0, 1, 220);
    }
  }, [ensureDecks, fadeDeckVolume]);

  const replay = useCallback(() => {
    if (!activeSlug) return;
    if (!audioUnlocked) {
      primeDecks();
      onUnlockAudio();
    }

    const decks = ensureDecks();
    if (!decks || !hasAudioFile || !resolvedUrl) {
      void loadAndTransitionTrack(activeSlug, lang, true, true);
      return;
    }

    const deckIdx = activeDeckIdxRef.current;
    const activeDeck = decks[deckIdx];
    activeDeck.currentTime = 0;
    setCurrentTime(0);
    activeDeck.muted = isMutedRef.current;
    activeDeck
      .play()
      .then(() => {
        setIsPlaying(true);
        setNeedsInteraction(false);
        fadeDeckVolume(deckIdx, 0, isMutedRef.current ? 0 : 1, 260);
      })
      .catch(() => {
        setNeedsInteraction(true);
      });
  }, [
    activeSlug,
    audioUnlocked,
    ensureDecks,
    fadeDeckVolume,
    hasAudioFile,
    lang,
    loadAndTransitionTrack,
    onUnlockAudio,
    primeDecks,
    resolvedUrl,
  ]);

  const seek = useCallback(
    (seconds: number) => {
      const decks = ensureDecks();
      if (!decks || !hasAudioFile) return;
      const activeDeck = decks[activeDeckIdxRef.current];
      const clamped = Math.max(0, Math.min(seconds, activeDeck.duration || 0));
      activeDeck.currentTime = clamped;
      setCurrentTime(clamped);
    },
    [ensureDecks, hasAudioFile]
  );

  const enableAndPlay = useCallback(() => {
    if (!activeSlug) return;
    primeDecks();
    onUnlockAudio();
    void loadAndTransitionTrack(activeSlug, lang, true, true);
  }, [activeSlug, lang, loadAndTransitionTrack, onUnlockAudio, primeDecks]);

  // If browser autoplay policy blocked initial playback on open, automatically unlock
  // and start voiceover on the user's very first tap/click/keypress anywhere on the page.
  useEffect(() => {
    if (!needsInteraction || !hasAudioFile || !audioUnlocked || !activeSlug) {
      return;
    }

    const handleFirstGesture = (event: Event) => {
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (
        target?.closest(
          "#audio-mute-btn, #audio-mute-btn-mobile, #audio-play-pause-btn, #audio-play-pause-btn-mobile, #audio-enable-btn, #audio-enable-btn-mobile, #detail-autoplay-unlock-btn, [id^='landmark-autoplay-unlock-']"
        )
      ) {
        return;
      }

      const decks = ensureDecks();
      if (!decks) return;
      const deckIdx = activeDeckIdxRef.current;
      const activeDeck = decks[deckIdx];

      if (activeDeck.src && !activeDeck.src.startsWith("data:") && activeDeck.paused) {
        activeDeck.muted = isMutedRef.current;
        activeDeck
          .play()
          .then(() => {
            setIsPlaying(true);
            setNeedsInteraction(false);
            onUnlockAudio();
            fadeDeckVolume(deckIdx, 0, isMutedRef.current ? 0 : 1, FADE_IN_MS);
          })
          .catch(() => {
            // Still blocked until an explicit button tap
          });
      } else {
        enableAndPlay();
      }
    };

    window.addEventListener("pointerdown", handleFirstGesture, {
      capture: true,
      passive: true,
    });
    window.addEventListener("keydown", handleFirstGesture, { capture: true });

    return () => {
      window.removeEventListener("pointerdown", handleFirstGesture, true);
      window.removeEventListener("keydown", handleFirstGesture, true);
    };
  }, [
    activeSlug,
    audioUnlocked,
    enableAndPlay,
    ensureDecks,
    fadeDeckVolume,
    hasAudioFile,
    needsInteraction,
    onUnlockAudio,
  ]);

  return {
    isPlaying,
    isMuted,
    isLoading,
    hasAudioFile,
    needsInteraction,
    resolvedUrl,
    expectedPath,
    currentTime,
    duration,
    togglePlay,
    toggleMute,
    replay,
    seek,
    enableAndPlay,
    primeDecks,
  };
}
