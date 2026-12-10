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

const STORAGE_KEY_NAME = "playerName";
const STORAGE_KEY_LANG = "lang";

interface PersistedSnapshot {
  hydrated: boolean;
  playerName: string;
  lang: Language;
}

const SERVER_SNAPSHOT: PersistedSnapshot = {
  hydrated: false,
  playerName: "",
  lang: "vi",
};

const listeners = new Set<() => void>();
let cachedClientSnapshot: PersistedSnapshot | null = null;

function readStorageSnapshot(): PersistedSnapshot {
  let playerName = "";
  let lang: Language = "vi";

  try {
    const rawName = window.localStorage.getItem(STORAGE_KEY_NAME) ?? "";
    const rawLang = window.localStorage.getItem(STORAGE_KEY_LANG);
    playerName = rawName.trim();
    if (isValidLanguage(rawLang)) {
      lang = rawLang;
    }
  } catch {
    // localStorage may be restricted in private/embedded browsing modes
  }

  if (
    cachedClientSnapshot &&
    cachedClientSnapshot.hydrated === true &&
    cachedClientSnapshot.playerName === playerName &&
    cachedClientSnapshot.lang === lang
  ) {
    return cachedClientSnapshot;
  }

  cachedClientSnapshot = { hydrated: true, playerName, lang };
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
      event.key === STORAGE_KEY_LANG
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
  setLang: (nextLang: Language) => void;
  setPlayerName: (nextName: string) => void;
  completeWelcome: (name: string, selectedLang: Language) => void;
  unlockAudio: () => void;
  openEditName: () => void;
  closeEditName: () => void;
  registerAudioPrimer: (primer: () => void) => () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { hydrated, playerName, lang } = useSyncExternalStore(
    subscribeStorage,
    readStorageSnapshot,
    getServerSnapshot
  );

  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(false);
  const [isEditNameOpen, setIsEditNameOpen] = useState<boolean>(false);
  const audioPrimersRef = useRef<Set<() => void>>(new Set());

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
    },
    [runAudioPrimers]
  );

  const unlockAudio = useCallback(() => {
    runAudioPrimers();
    setAudioUnlocked(true);
  }, [runAudioPrimers]);

  const openEditName = useCallback(() => setIsEditNameOpen(true), []);
  const closeEditName = useCallback(() => setIsEditNameOpen(false), []);

  const value = useMemo<AppContextValue>(
    () => ({
      playerName,
      lang,
      hydrated,
      hasCompletedWelcome: hydrated && playerName.trim().length > 0,
      audioUnlocked,
      isEditNameOpen,
      setLang,
      setPlayerName,
      completeWelcome,
      unlockAudio,
      openEditName,
      closeEditName,
      registerAudioPrimer,
    }),
    [
      playerName,
      lang,
      hydrated,
      audioUnlocked,
      isEditNameOpen,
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
