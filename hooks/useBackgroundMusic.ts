"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

const BGM_CANDIDATES = ["/audio/bgm.mp3", "/audio/bgm.m4a"] as const;
const NORMAL_VOLUME = 0.24;
const DUCKED_VOLUME = 0.07;

async function probeBgmUrl(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: "HEAD", cache: "no-store" });
    if (!res.ok) return false;
    const ct = (res.headers.get("content-type") ?? "").toLowerCase();
    if (ct.includes("text/html") || ct.includes("application/xhtml")) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export interface BackgroundMusicState {
  bgmEnabled: boolean;
  bgmPlaying: boolean;
  bgmLoading: boolean;
  bgmMissing: boolean;
  bgmNeedsInteraction: boolean;
  bgmResolvedUrl: string | null;
  toggleBgm: () => void;
  primeBgm: () => void;
  setBgmDucked: (ducked: boolean) => void;
}

interface UseBackgroundMusicOptions {
  enabled: boolean;
  onSetEnabled: (next: boolean) => void;
}

/**
 * Persistent ambient background music player backed by real audio files:
 *   1. /audio/bgm.mp3
 *   2. /audio/bgm.m4a (automatic fallback)
 * Supports smooth fade-in/out and automatic volume ducking whenever voice
 * narration or Hmong pronunciation is active.
 */
export function useBackgroundMusic({
  enabled,
  onSetEnabled,
}: UseBackgroundMusicOptions): BackgroundMusicState {
  const [bgmPlaying, setBgmPlaying] = useState(false);
  const [bgmLoading, setBgmLoading] = useState(false);
  const [bgmMissing, setBgmMissing] = useState(false);
  const [bgmNeedsInteraction, setBgmNeedsInteraction] = useState(false);
  const [bgmResolvedUrl, setBgmResolvedUrl] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const resolvedUrlRef = useRef<string | null | undefined>(undefined);
  const fadeRafRef = useRef<number | null>(null);
  const duckedRef = useRef(false);
  const enabledRef = useRef(enabled);
  const lastHandledEnabledRef = useRef<boolean | null>(null);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  const ensureAudio = useCallback((): HTMLAudioElement | null => {
    if (typeof window === "undefined") return null;
    if (!audioRef.current) {
      const el = new Audio();
      el.loop = true;
      el.preload = "auto";
      el.setAttribute("playsinline", "true");
      try {
        el.volume = 0;
      } catch {
        // Ignore read-only volume on iOS Safari
      }
      audioRef.current = el;
    }
    return audioRef.current;
  }, []);

  const cancelFade = useCallback(() => {
    if (fadeRafRef.current !== null && typeof window !== "undefined") {
      window.cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  const fadeVolumeTo = useCallback(
    (targetVolume: number, durationMs: number, onDone?: () => void) => {
      const el = audioRef.current;
      if (!el || typeof window === "undefined") {
        onDone?.();
        return;
      }
      cancelFade();

      const safeTarget = Math.max(0, Math.min(1, targetVolume));
      const startVol = Number.isFinite(el.volume) ? el.volume : 0;

      if (durationMs <= 0) {
        try {
          el.volume = safeTarget;
        } catch {
          // Ignore read-only volume
        }
        onDone?.();
        return;
      }

      const startTime = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - progress, 3);
        const nextVol = startVol + (safeTarget - startVol) * eased;
        try {
          el.volume = Math.max(0, Math.min(1, nextVol));
        } catch {
          // Ignore read-only volume
        }

        if (progress < 1) {
          fadeRafRef.current = window.requestAnimationFrame(step);
        } else {
          fadeRafRef.current = null;
          onDone?.();
        }
      };

      fadeRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelFade]
  );

  const resolveBgmSource = useCallback(async (): Promise<string | null> => {
    if (resolvedUrlRef.current !== undefined) {
      return resolvedUrlRef.current;
    }

    for (const candidate of BGM_CANDIDATES) {
      if (await probeBgmUrl(candidate)) {
        resolvedUrlRef.current = candidate;
        setBgmResolvedUrl(candidate);
        setBgmMissing(false);
        return candidate;
      }
    }

    resolvedUrlRef.current = null;
    setBgmResolvedUrl(null);
    setBgmMissing(true);
    return null;
  }, []);

  const startPlayback = useCallback(async () => {
    const el = ensureAudio();
    if (!el) return;

    const seq = ++requestSeqRef.current;
    setBgmLoading(true);

    const url = await resolveBgmSource();
    if (seq !== requestSeqRef.current || !enabledRef.current) {
      setBgmLoading(false);
      return;
    }

    if (!url) {
      setBgmLoading(false);
      setBgmPlaying(false);
      setBgmNeedsInteraction(false);
      return;
    }

    const absoluteUrl = new URL(url, window.location.origin).href;
    if (el.src !== absoluteUrl) {
      el.src = url;
      el.loop = true;
      el.load();
    }

    try {
      await el.play();
      if (seq !== requestSeqRef.current || !enabledRef.current) {
        el.pause();
        setBgmLoading(false);
        return;
      }
      setBgmLoading(false);
      setBgmPlaying(true);
      setBgmNeedsInteraction(false);
      const targetVol = duckedRef.current ? DUCKED_VOLUME : NORMAL_VOLUME;
      fadeVolumeTo(targetVol, 520);
    } catch {
      if (seq !== requestSeqRef.current) return;
      setBgmLoading(false);
      setBgmPlaying(false);
      setBgmNeedsInteraction(true);
    }
  }, [ensureAudio, fadeVolumeTo, resolveBgmSource]);

  const pausePlayback = useCallback(() => {
    requestSeqRef.current++;
    const el = audioRef.current;
    setBgmLoading(false);
    setBgmNeedsInteraction(false);

    if (!el || el.paused) {
      setBgmPlaying(false);
      return;
    }

    fadeVolumeTo(0, 280, () => {
      el.pause();
      setBgmPlaying(false);
    });
  }, [fadeVolumeTo]);

  // Unlock BGM audio element synchronously inside a user gesture (e.g. Welcome CTA)
  const primeBgm = useCallback(() => {
    const el = ensureAudio();
    if (!el) return;

    if (!el.src && resolvedUrlRef.current) {
      el.src = resolvedUrlRef.current;
      el.loop = true;
    } else if (!el.src) {
      el.src = SILENT_WAV_DATA_URI;
      try {
        el.volume = 0;
      } catch {
        // Ignore
      }
      const p = el.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          if (el.src.startsWith("data:")) {
            el.pause();
            el.currentTime = 0;
          }
        }).catch(() => {
          // Browser still requires explicit toggle
        });
      }
    }

    if (enabledRef.current && el.paused) {
      void startPlayback();
    }
  }, [ensureAudio, startPlayback]);

  // React to enabled flag changes safely via microtask (React 19 ESLint clean)
  useEffect(() => {
    if (lastHandledEnabledRef.current === enabled) return;
    lastHandledEnabledRef.current = enabled;

    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      if (enabled) {
        void startPlayback();
      } else {
        pausePlayback();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, startPlayback, pausePlayback]);

  // Keep playing state synced with native media events + cleanup on unmount
  useEffect(() => {
    const el = ensureAudio();
    if (!el) return;

    const handlePlay = () => setBgmPlaying(true);
    const handlePause = () => setBgmPlaying(false);
    const handleError = () => {
      setBgmLoading(false);
      setBgmPlaying(false);
    };

    el.addEventListener("play", handlePlay);
    el.addEventListener("pause", handlePause);
    el.addEventListener("error", handleError);

    return () => {
      el.removeEventListener("play", handlePlay);
      el.removeEventListener("pause", handlePause);
      el.removeEventListener("error", handleError);
      cancelFade();
      el.pause();
      el.removeAttribute("src");
      el.load();
    };
  }, [cancelFade, ensureAudio]);

  // If browser autoplay policy blocked BGM on initial page load, auto-start on the
  // user's very first tap/click/keypress (unless they clicked the BGM off button).
  useEffect(() => {
    if (!enabled || !bgmNeedsInteraction || bgmPlaying || bgmMissing) {
      return;
    }

    const handleFirstGesture = (event: Event) => {
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.closest("#header-bgm-toggle-btn, #menu-bgm-toggle-row")) {
        return;
      }
      primeBgm();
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
  }, [bgmMissing, bgmNeedsInteraction, bgmPlaying, enabled, primeBgm]);

  const setBgmDucked = useCallback(
    (ducked: boolean) => {
      duckedRef.current = ducked;
      const el = audioRef.current;
      if (!el || el.paused || !enabledRef.current) return;
      fadeVolumeTo(ducked ? DUCKED_VOLUME : NORMAL_VOLUME, 320);
    },
    [fadeVolumeTo]
  );

  const toggleBgm = useCallback(() => {
    // If BGM is enabled but blocked by mobile autoplay, tapping acts as immediate play
    if (enabledRef.current && bgmNeedsInteraction && !bgmPlaying) {
      primeBgm();
      return;
    }

    // If previously missing, clear cache on click so newly added /audio/bgm.mp3 can be detected
    if (!enabledRef.current && resolvedUrlRef.current === null) {
      resolvedUrlRef.current = undefined;
      setBgmMissing(false);
    }

    const nextEnabled = !enabledRef.current;
    enabledRef.current = nextEnabled;
    lastHandledEnabledRef.current = nextEnabled;
    onSetEnabled(nextEnabled);

    if (nextEnabled) {
      primeBgm();
    } else {
      pausePlayback();
    }
  }, [bgmNeedsInteraction, bgmPlaying, onSetEnabled, pausePlayback, primeBgm]);

  return {
    bgmEnabled: enabled,
    bgmPlaying,
    bgmLoading,
    bgmMissing,
    bgmNeedsInteraction,
    bgmResolvedUrl,
    toggleBgm,
    primeBgm,
    setBgmDucked,
  };
}
