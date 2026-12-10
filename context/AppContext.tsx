"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { isValidLanguage, type Language } from "@/data/landmarks";
import { useBackgroundMusic } from "@/hooks/useBackgroundMusic";

const STORAGE_KEY_NAME = "playerName";
const STORAGE_KEY_LANG = "lang";
const STORAGE_KEY_BGM = "bgmEnabled";
const STORAGE_KEY_SNOW = "snowEnabled";

interface PersistedSnapshot {
  hydrated: boolean;
  playerName: string;
  lang: Language;
  bgmEnabled: boolean;
  snowEnabled: boolean;
}

const SERVER_SNAPSHOT: PersistedSnapshot = {
  hydrated: false,
  playerName: "",
  lang: "vi",
  bgmEnabled: true,
  snowEnabled: true,
};

const listeners = new Set<() => void>();
let cachedClientSnapshot: PersistedSnapshot | null = null;

function readStorageSnapshot(): PersistedSnapshot {
  let playerName = "";
  let lang: Language = "vi";
  let bgmEnabled = true;
  let snowEnabled = true;

  try {
    const rawName = window.localStorage.getItem(STORAGE_KEY_NAME) ?? "";
    const rawLang = window.localStorage.getItem(STORAGE_KEY_LANG);
    const rawBgm = window.localStorage.getItem(STORAGE_KEY_BGM);
    const rawSnow = window.localStorage.getItem(STORAGE_KEY_SNOW);
    playerName = rawName.trim();
    if (isValidLanguage(rawLang)) {
      lang = rawLang;
    }
    if (rawBgm === "false") {
      bgmEnabled = false;
    } else if (rawBgm === "true") {
      bgmEnabled = true;
    }
    if (rawSnow === "false") {
      snowEnabled = false;
    } else if (rawSnow === "true") {
      snowEnabled = true;
    }
  } catch {
    // localStorage may be restricted in private/embedded browsing modes
  }

  if (
    cachedClientSnapshot &&
    cachedClientSnapshot.hydrated === true &&
    cachedClientSnapshot.playerName === playerName &&
    cachedClientSnapshot.lang === lang &&
    cachedClientSnapshot.bgmEnabled === bgmEnabled &&
    cachedClientSnapshot.snowEnabled === snowEnabled
  ) {
    return cachedClientSnapshot;
  }

  cachedClientSnapshot = {
    hydrated: true,
    playerName,
    lang,
    bgmEnabled,
    snowEnabled,
  };
  return cachedClientSnapshot;
}

function emitStorageChange() {
  cachedClientSnapshot = null;
  listeners.forEach((listener) => listener());
}

function subscribeStorage(listener: () => void) {
  listeners.add(listener);
  const handleWindowStorage = (event: StorageEvent) => {
    if (
      event.key === null ||
      event.key === STORAGE_KEY_NAME ||
      event.key === STORAGE_KEY_LANG ||
      event.key === STORAGE_KEY_BGM ||
      event.key === STORAGE_KEY_SNOW
    ) {
      cachedClientSnapshot = null;
      listener();
    }
  };
  window.addEventListener("storage", handleWindowStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleWindowStorage);
  };
}

function getServerSnapshot(): PersistedSnapshot {
  return SERVER_SNAPSHOT;
}

interface AppContextValue {
  playerName: string;
  lang: Language;
  hydrated: boolean;
  hasCompletedWelcome: boolean;
  audioUnlocked: boolean;
  isEditNameOpen: boolean;
  bgmEnabled: boolean;
  bgmPlaying: boolean;
  bgmLoading: boolean;
  bgmMissing: boolean;
  bgmNeedsInteraction: boolean;
  snowEnabled: boolean;
  setLang: (nextLang: Language) => void;
  setPlayerName: (nextName: string) => void;
  completeWelcome: (name: string, selectedLang: Language) => void;
  unlockAudio: () => void;
  openEditName: () => void;
  closeEditName: () => void;
  toggleBgm: () => void;
  toggleSnow: () => void;
  setBgmDucked: (ducked: boolean) => void;
  registerAudioPrimer: (primer: () => void) => () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { hydrated, playerName, lang, bgmEnabled, snowEnabled } =
    useSyncExternalStore(
      subscribeStorage,
      readStorageSnapshot,
      getServerSnapshot
    );

  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(false);
  const [isEditNameOpen, setIsEditNameOpen] = useState<boolean>(false);
  const audioPrimersRef = useRef<Set<() => void>>(new Set());

  const persistBgmEnabled = useCallback((next: boolean) => {
    try {
      window.localStorage.setItem(STORAGE_KEY_BGM, next ? "true" : "false");
    } catch {
      // Ignore storage errors
    }
    emitStorageChange();
  }, []);

  const {
    bgmPlaying,
    bgmLoading,
    bgmMissing,
    bgmNeedsInteraction,
    toggleBgm,
    primeBgm,
    setBgmDucked,
  } = useBackgroundMusic({
    enabled: hydrated && bgmEnabled,
    onSetEnabled: persistBgmEnabled,
  });

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang === "hmong" ? "hmn" : lang;
    }
  }, [lang]);

  const runAudioPrimers = useCallback(() => {
    audioPrimersRef.current.forEach((primer) => {
      try {
        primer();
      } catch {
        // Ignore browser-specific media primer rejection
      }
    });
  }, []);

  const registerAudioPrimer = useCallback((primer: () => void) => {
    audioPrimersRef.current.add(primer);
    return () => {
      audioPrimersRef.current.delete(primer);
    };
  }, []);

  const setLang = useCallback((nextLang: Language) => {
    try {
      window.localStorage.setItem(STORAGE_KEY_LANG, nextLang);
    } catch {
      // Ignore storage errors
    }
    emitStorageChange();
  }, []);

  const setPlayerName = useCallback((nextName: string) => {
    const cleaned = nextName.trim();
    if (!cleaned) return;
    try {
      window.localStorage.setItem(STORAGE_KEY_NAME, cleaned);
    } catch {
      // Ignore storage errors
    }
    emitStorageChange();
  }, []);

  const completeWelcome = useCallback(
    (name: string, selectedLang: Language) => {
      const cleaned = name.trim();
      if (!cleaned) return;
      try {
        window.localStorage.setItem(STORAGE_KEY_NAME, cleaned);
        window.localStorage.setItem(STORAGE_KEY_LANG, selectedLang);
      } catch {
        // Ignore storage errors
      }
      emitStorageChange();
      setAudioUnlocked(true);
      runAudioPrimers();
      primeBgm();
    },
    [primeBgm, runAudioPrimers]
  );

  const unlockAudio = useCallback(() => {
    runAudioPrimers();
    primeBgm();
    setAudioUnlocked(true);
  }, [primeBgm, runAudioPrimers]);

  const openEditName = useCallback(() => setIsEditNameOpen(true), []);
  const closeEditName = useCallback(() => setIsEditNameOpen(false), []);

  const toggleSnow = useCallback(() => {
    const next = !snowEnabled;
    try {
      window.localStorage.setItem(STORAGE_KEY_SNOW, next ? "true" : "false");
    } catch {
      // Ignore storage errors
    }
    emitStorageChange();
  }, [snowEnabled]);

  const value = useMemo<AppContextValue>(
    () => ({
      playerName,
      lang,
      hydrated,
      hasCompletedWelcome: hydrated && playerName.trim().length > 0,
      audioUnlocked,
      isEditNameOpen,
      bgmEnabled,
      bgmPlaying,
      bgmLoading,
      bgmMissing,
      bgmNeedsInteraction,
      snowEnabled,
      setLang,
      setPlayerName,
      completeWelcome,
      unlockAudio,
      openEditName,
      closeEditName,
      toggleBgm,
      toggleSnow,
      setBgmDucked,
      registerAudioPrimer,
    }),
    [
      playerName,
      lang,
      hydrated,
      audioUnlocked,
      isEditNameOpen,
      bgmEnabled,
      bgmPlaying,
      bgmLoading,
      bgmMissing,
      bgmNeedsInteraction,
      snowEnabled,
      toggleBgm,
      toggleSnow,
      setBgmDucked,
      setLang,
      setPlayerName,
      completeWelcome,
      unlockAudio,
      openEditName,
      closeEditName,
      registerAudioPrimer,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return ctx;
}
