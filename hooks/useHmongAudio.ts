"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { HmongPhraseId } from "@/data/hmongPhrases";

export interface HmongAudioPlayerState {
  playingId: HmongPhraseId | null;
  loadingId: HmongPhraseId | null;
  missingId: HmongPhraseId | null;
  needsInteractionId: HmongPhraseId | null;
  playPhrase: (id: HmongPhraseId) => void;
  stop: () => void;
}

async function probeAudioFile(url: string): Promise<boolean> {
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

/**
 * Plays authentic human-recorded Hmong pronunciation audio strictly from:
 *   1. /audio/hmong-basic/[id].mp3
 *   2. /audio/hmong-basic/[id].m4a (automatic fallback when .mp3 returns 404)
 * Never uses AI Text-to-Speech.
 */
export function useHmongAudio(): HmongAudioPlayerState {
  const [playingId, setPlayingId] = useState<HmongPhraseId | null>(null);
  const [loadingId, setLoadingId] = useState<HmongPhraseId | null>(null);
  const [missingId, setMissingId] = useState<HmongPhraseId | null>(null);
  const [needsInteractionId, setNeedsInteractionId] =
    useState<HmongPhraseId | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlCacheRef = useRef<Map<HmongPhraseId, string | null>>(new Map());
  const requestSeqRef = useRef(0);

  const ensureAudio = useCallback((): HTMLAudioElement | null => {
    if (typeof window === "undefined") return null;
    if (!audioRef.current) {
      const el = new Audio();
      el.preload = "auto";
      el.setAttribute("playsinline", "true");
      audioRef.current = el;
    }
    return audioRef.current;
  }, []);

  useEffect(() => {
    const el = ensureAudio();
    if (!el) return;

    const handleEnded = () => setPlayingId(null);
    const handlePause = () => setPlayingId(null);
    const handleError = () => {
      setLoadingId(null);
      setPlayingId(null);
    };

    el.addEventListener("ended", handleEnded);
    el.addEventListener("pause", handlePause);
    el.addEventListener("error", handleError);

    return () => {
      el.removeEventListener("ended", handleEnded);
      el.removeEventListener("pause", handlePause);
      el.removeEventListener("error", handleError);
      el.pause();
      el.removeAttribute("src");
      el.load();
    };
  }, [ensureAudio]);

  const resolveAudioUrl = useCallback(
    async (id: HmongPhraseId): Promise<string | null> => {
      if (urlCacheRef.current.has(id)) {
        return urlCacheRef.current.get(id) ?? null;
      }

      const mp3Url = `/audio/hmong-basic/${id}.mp3`;
      if (await probeAudioFile(mp3Url)) {
        urlCacheRef.current.set(id, mp3Url);
        return mp3Url;
      }

      const m4aUrl = `/audio/hmong-basic/${id}.m4a`;
      if (await probeAudioFile(m4aUrl)) {
        urlCacheRef.current.set(id, m4aUrl);
        return m4aUrl;
      }

      urlCacheRef.current.set(id, null);
      return null;
    },
    []
  );

  const stop = useCallback(() => {
    requestSeqRef.current++;
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
    setLoadingId(null);
    setPlayingId(null);
    setNeedsInteractionId(null);
  }, []);

  const playPhrase = useCallback(
    (id: HmongPhraseId) => {
      const el = ensureAudio();
      if (!el) return;

      const seq = ++requestSeqRef.current;
      el.pause();
      setPlayingId(null);
      setMissingId(null);
      setNeedsInteractionId(null);
      setLoadingId(id);

      const startWithUrl = (url: string | null) => {
        if (seq !== requestSeqRef.current) return;

        if (!url) {
          setLoadingId(null);
          setMissingId(id);
          return;
        }

        const absoluteUrl = new URL(url, window.location.origin).href;
        if (el.src !== absoluteUrl) {
          el.src = url;
        }
        el.currentTime = 0;

        const playPromise = el.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise
            .then(() => {
              if (seq !== requestSeqRef.current) {
                el.pause();
                return;
              }
              setLoadingId(null);
              setPlayingId(id);
              setNeedsInteractionId(null);
            })
            .catch(() => {
              if (seq !== requestSeqRef.current) return;
              setLoadingId(null);
              setPlayingId(null);
              setNeedsInteractionId(id);
            });
        }
      };

      // When URL is already cached, invoke el.play() synchronously inside user tap gesture (iOS Safari safe)
      if (urlCacheRef.current.has(id)) {
        startWithUrl(urlCacheRef.current.get(id) ?? null);
        return;
      }

      void resolveAudioUrl(id).then((url) => {
        startWithUrl(url);
      });
    },
    [ensureAudio, resolveAudioUrl]
  );

  return {
    playingId,
    loadingId,
    missingId,
    needsInteractionId,
    playPhrase,
    stop,
  };
}
