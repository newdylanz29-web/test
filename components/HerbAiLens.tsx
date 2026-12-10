"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CameraOff,
  CheckCircle2,
  FlaskConical,
  Leaf,
  Loader2,
  ScanLine,
  Sparkles,
  SwitchCamera,
  Volume2,
  VolumeX,
} from "lucide-react";
import { BrocadeDivider } from "@/components/BrocadeDivider";
import { EditNameModal } from "@/components/EditNameModal";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/SiteFooter";
import { useAppContext } from "@/context/AppContext";
import {
  getHerbFriendlyName,
  HERB_BACKGROUND_CLASS,
  HERB_CLEAR_MS,
  HERB_CONF_THRESHOLD,
  HERB_DATABASE,
  HERB_HOLD_MS,
  HERB_LIST,
  HERB_MODEL_URL,
  type HerbProfile,
} from "@/data/herbDatabase";

const TFJS_SCRIPT_URL =
  "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@1.3.1/dist/tf.min.js";
const TM_IMAGE_SCRIPT_URL =
  "https://cdn.jsdelivr.net/npm/@teachablemachine/image@0.8/dist/teachablemachine-image.min.js";

interface TmPrediction {
  className: string;
  probability: number;
}

interface TmModel {
  getTotalClasses: () => number;
  getClassLabels: () => string[];
  predict: (input: HTMLCanvasElement) => Promise<TmPrediction[]>;
}

interface TmWebcam {
  canvas: HTMLCanvasElement;
  setup: (options?: MediaTrackConstraints) => Promise<void>;
  play: () => Promise<void>;
  update: () => void;
  stop: () => void;
}

interface TmImageGlobal {
  load: (modelUrl: string, metadataUrl: string) => Promise<TmModel>;
  Webcam: new (width: number, height: number, flip?: boolean) => TmWebcam;
}

declare global {
  interface Window {
    tf?: unknown;
    tmImage?: TmImageGlobal;
  }
}

function loadExternalScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${src}"]`
    );
    if (existing) {
      if (existing.dataset.loaded === "true") {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error(`Failed to load ${src}`)),
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.addEventListener(
      "load",
      () => {
        script.dataset.loaded = "true";
        resolve();
      },
      { once: true }
    );
    script.addEventListener(
      "error",
      () => reject(new Error(`Failed to load ${src}`)),
      { once: true }
    );
    document.head.appendChild(script);
  });
}

interface PredictionRow {
  className: string;
  label: string;
  percent: number;
}

export function HerbAiLens() {
  const { setBgmDucked } = useAppContext();

  const [isStarting, setIsStarting] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [facingMode, setFacingMode] = useState<"environment" | "user">(
    "environment"
  );
  const [scanStatus, setScanStatus] = useState("Đang chờ mẫu vật...");
  const [isDetected, setIsDetected] = useState(false);
  const [activeHerb, setActiveHerb] = useState<HerbProfile | null>(null);
  const [predictions, setPredictions] = useState<PredictionRow[]>([]);
  const [autoVoice, setAutoVoice] = useState(true);
  const [missingViVoice, setMissingViVoice] = useState(false);

  const webcamMountRef = useRef<HTMLDivElement | null>(null);
  const modelRef = useRef<TmModel | null>(null);
  const webcamRef = useRef<TmWebcam | null>(null);
  const rafRef = useRef<number | null>(null);
  const runningRef = useRef(false);
  const autoVoiceRef = useRef(true);
  const viVoiceRef = useRef<SpeechSynthesisVoice | null>(null);

  const candidateRef = useRef("");
  const candidateSinceRef = useRef(0);
  const shownKeyRef = useRef("");
  const lastSeenAtRef = useRef(0);

  useEffect(() => {
    autoVoiceRef.current = autoVoice;
  }, [autoVoice]);

  // Pick Vietnamese voice if available on device
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }

    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      viVoiceRef.current =
        voices.find(
          (v) => v.lang && v.lang.toLowerCase().startsWith("vi")
        ) ?? null;
    };

    pickVoice();
    window.speechSynthesis.addEventListener?.("voiceschanged", pickVoice);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", pickVoice);
    };
  }, []);

  const speakHerb = useCallback(
    (herb: HerbProfile | null) => {
      if (
        typeof window === "undefined" ||
        !("speechSynthesis" in window) ||
        !herb
      ) {
        return;
      }

      window.speechSynthesis.cancel();
      const text = `Đây là ${herb.name}. ${herb.ethnic}. Về bài thuốc bản địa: ${herb.folk} Lưu ý: ${herb.warn}`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "vi-VN";
      if (viVoiceRef.current) {
        utterance.voice = viVoiceRef.current;
      }
      utterance.rate = 0.95;

      utterance.onstart = () => setBgmDucked(true);
      utterance.onend = () => setBgmDucked(false);
      utterance.onerror = () => setBgmDucked(false);

      setMissingViVoice(!viVoiceRef.current);
      window.speechSynthesis.speak(utterance);
    },
    [setBgmDucked]
  );

  const stopCamera = useCallback(() => {
    runningRef.current = false;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (webcamRef.current) {
      try {
        webcamRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      webcamRef.current = null;
    }
    if (webcamMountRef.current) {
      webcamMountRef.current.innerHTML = "";
    }
    setIsRunning(false);
    setIsStarting(false);
  }, []);

  // Clean up camera & speech synthesis on unmount
  useEffect(() => {
    return () => {
      stopCamera();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setBgmDucked(false);
    };
  }, [setBgmDucked, stopCamera]);

  const startCamera = useCallback(
    async (targetFacing: "environment" | "user") => {
      if (isStarting) return;
      stopCamera();
      setIsStarting(true);

      try {
        setScanStatus("Đang tải thư viện AI...");
        if (!window.tf) {
          await loadExternalScript(TFJS_SCRIPT_URL);
        }
        if (!window.tmImage) {
          await loadExternalScript(TM_IMAGE_SCRIPT_URL);
        }
        if (!window.tmImage) {
          throw new Error("Teachable Machine failed to initialize.");
        }

        if (!modelRef.current) {
          setScanStatus("Đang tải mô hình AI...");
          modelRef.current = await window.tmImage.load(
            `${HERB_MODEL_URL}model.json`,
            `${HERB_MODEL_URL}metadata.json`
          );
        }

        const model = modelRef.current;
        const labels = model.getClassLabels();

        setScanStatus("Đang mở camera...");
        const flip = targetFacing === "user";
        const webcam = new window.tmImage.Webcam(320, 320, flip);

        try {
          await webcam.setup({ facingMode: targetFacing });
        } catch {
          // Fallback to default device camera (e.g. desktop webcam without facingMode)
          await webcam.setup();
        }
        await webcam.play();

        webcamRef.current = webcam;
        if (webcamMountRef.current) {
          webcamMountRef.current.innerHTML = "";
          webcam.canvas.className = "h-full w-full object-cover";
          webcamMountRef.current.appendChild(webcam.canvas);
        }

        setPredictions(
          labels.map((cls) => ({
            className: cls,
            label: getHerbFriendlyName(cls),
            percent: 0,
          }))
        );

        candidateRef.current = "";
        candidateSinceRef.current = 0;
        shownKeyRef.current = "";
        lastSeenAtRef.current = 0;

        runningRef.current = true;
        setIsRunning(true);
        setIsStarting(false);
        setIsDetected(false);
        setScanStatus("Ống kính AI đã sẵn sàng!");

        const predictLoop = async () => {
          if (!runningRef.current || !webcamRef.current || !modelRef.current) {
            return;
          }

          webcamRef.current.update();

          try {
            const rawPreds = await modelRef.current.predict(
              webcamRef.current.canvas
            );

            let topClass = "";
            let topProb = 0;
            const rows: PredictionRow[] = rawPreds.map((p) => {
              if (p.probability > topProb) {
                topProb = p.probability;
                topClass = p.className;
              }
              return {
                className: p.className,
                label: getHerbFriendlyName(p.className),
                percent: Math.round(p.probability * 100),
              };
            });

            setPredictions(rows);

            const now = performance.now();
            const matchedHerb =
              topProb > HERB_CONF_THRESHOLD &&
              topClass !== HERB_BACKGROUND_CLASS
                ? HERB_DATABASE[topClass]
                : undefined;

            if (matchedHerb) {
              lastSeenAtRef.current = now;
              if (topClass !== candidateRef.current) {
                candidateRef.current = topClass;
                candidateSinceRef.current = now;
              } else if (
                topClass !== shownKeyRef.current &&
                now - candidateSinceRef.current >= HERB_HOLD_MS
              ) {
                shownKeyRef.current = topClass;
                const confidence = Math.round(topProb * 100);
                setActiveHerb(matchedHerb);
                setIsDetected(true);
                setScanStatus(`✓ Đã nhận diện (${confidence}%)`);
                if (autoVoiceRef.current) {
                  speakHerb(matchedHerb);
                }
              }
            } else {
              candidateRef.current = "";
              if (
                shownKeyRef.current &&
                now - lastSeenAtRef.current > HERB_CLEAR_MS
              ) {
                shownKeyRef.current = "";
                setIsDetected(false);
                setScanStatus("Đang chờ mẫu vật...");
              }
            }
          } catch {
            // Skip single frame prediction glitch cleanly
          }

          if (runningRef.current) {
            rafRef.current = window.requestAnimationFrame(() => {
              void predictLoop();
            });
          }
        };

        rafRef.current = window.requestAnimationFrame(() => {
          void predictLoop();
        });
      } catch (err) {
        stopCamera();
        let msg = "Không khởi động được. ";
        if (err instanceof Error && err.name === "NotAllowedError") {
          msg += "Hãy cho phép trình duyệt dùng camera.";
        } else if (err instanceof Error && err.name === "NotFoundError") {
          msg += "Không tìm thấy camera trên thiết bị.";
        } else if (typeof window !== "undefined" && !window.isSecureContext) {
          msg += "Cần mở trang qua https:// hoặc localhost để dùng camera.";
        } else {
          msg += "Kiểm tra kết nối mạng và thử lại.";
        }
        setScanStatus(msg);
      }
    },
    [isStarting, speakHerb, stopCamera]
  );

  const handleSwitchCamera = () => {
    const nextFacing = facingMode === "environment" ? "user" : "environment";
    setFacingMode(nextFacing);
    if (isRunning) {
      void startCamera(nextFacing);
    }
  };

  const handleToggleAutoVoice = () => {
    setAutoVoice((prev) => {
      const next = !prev;
      if (!next && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        setBgmDucked(false);
      }
      return next;
    });
  };

  const handleQuickSelectHerb = (herb: HerbProfile) => {
    shownKeyRef.current = herb.key;
    setActiveHerb(herb);
    setIsDetected(true);
    setScanStatus(`Đang xem hồ sơ: ${herb.name}`);
  };

  return (
    <div className="relative isolate flex min-h-screen flex-col text-[#F5F3EE]">
      {/* Deep Highland Botanical Glass Backdrop */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-[#0F241B]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 75% 55% at 15% 10%, rgba(52, 211, 153, 0.16) 0%, transparent 65%), radial-gradient(ellipse 65% 50% at 88% 82%, rgba(234, 179, 8, 0.13) 0%, transparent 65%)",
        }}
      />

      <Header accentColor="#34D399" />
      <EditNameModal />

      <main className="mx-auto w-full max-w-6xl flex-1 px-3.5 py-6 sm:px-6 sm:py-9 lg:px-8">
        {/* Hero Banner */}
        <section className="overflow-hidden rounded-3xl border border-white/15 bg-white/10 shadow-2xl backdrop-blur-md">
          <BrocadeDivider variant="dark" height={14} />

          <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-9 sm:py-8">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.15em] text-[#34D399]">
                <ScanLine className="h-4 w-4" />
                <span>Khối 12 · Trường THCS &amp; THPT Yên Minh · AI STEM</span>
              </p>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#F5F3EE] sm:text-3xl lg:text-[34px]">
                ỐNG KÍNH AI NHẬN DIỆN DƯỢC LIỆU &amp; TRI THỨC BẢN ĐỊA
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#F5F3EE]/80 sm:text-base">
                Đưa mẫu lá, quả hoặc vỏ cây thuốc trước camera giữ ổn định 1,5
                giây để AI tự động nhận diện hoạt chất hóa học, bài thuốc dân
                gian Yên Minh và lưu ý an toàn.
              </p>
            </div>

            <Link
              href="/"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/18 bg-white/[0.08] px-5 text-sm font-semibold text-[#F5F3EE] transition-colors hover:bg-white/[0.16]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Về hành trình Sa bàn</span>
            </Link>
          </div>
        </section>

        {/* Main 2-Column AI Scanner + Herb Profile Grid */}
        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[0.95fr_1.25fr]">
          {/* LEFT COLUMN: AI WEBCAM SCANNER */}
          <section className="overflow-hidden rounded-3xl border border-white/15 bg-white/10 shadow-2xl backdrop-blur-md">
            <BrocadeDivider variant="dark" height={12} />

            <div className="flex flex-col items-center p-5 sm:p-6">
              {/* 1:1 Camera Viewport */}
              <div className="relative flex aspect-square w-full max-w-[330px] items-center justify-center overflow-hidden rounded-2xl border-2 border-[#34D399]/55 bg-[#08130F] shadow-inner">
                <div
                  ref={webcamMountRef}
                  id="webcam-container"
                  className="h-full w-full"
                />

                {!isRunning && (
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#34D399]/40 bg-[#34D399]/14 text-[#34D399]">
                      <Camera className="h-7 w-7" />
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#F5F3EE]/78">
                      Nhấn <strong className="text-[#34D399]">“Bật Ống Kính AI”</strong>{" "}
                      và đưa mẫu dược liệu vào vùng quét
                    </p>
                  </div>
                )}

                {/* Scanning frame corner brackets */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-3 h-6 w-6 rounded-tl-lg border-l-2 border-t-2 border-[#34D399]/80"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-3 h-6 w-6 rounded-tr-lg border-r-2 border-t-2 border-[#34D399]/80"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 left-3 h-6 w-6 rounded-bl-lg border-b-2 border-l-2 border-[#34D399]/80"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 right-3 h-6 w-6 rounded-br-lg border-b-2 border-r-2 border-[#34D399]/80"
                />
              </div>

              {/* Camera & Voice Controls (all >= 48px touch targets) */}
              <div className="mt-4 flex w-full flex-wrap items-center justify-center gap-2">
                {!isRunning ? (
                  <button
                    type="button"
                    id="btn-start"
                    disabled={isStarting}
                    onClick={() => void startCamera(facingMode)}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#34D399] px-4 text-sm font-bold text-[#092017] shadow-md transition-all hover:bg-[#4ade80] active:scale-[0.98] disabled:cursor-wait disabled:opacity-65 sm:flex-initial sm:px-5"
                  >
                    {isStarting ? (
                      <Loader2 className="h-4.5 w-4.5 animate-spin" />
                    ) : (
                      <Camera className="h-4.5 w-4.5" />
                    )}
                    <span>
                      {isStarting ? "Đang khởi động..." : "Bật Ống Kính AI"}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    id="btn-stop"
                    onClick={() => {
                      stopCamera();
                      setScanStatus("Đã tắt camera.");
                    }}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-red-400/45 bg-red-500/20 px-4 text-sm font-bold text-red-100 transition-colors hover:bg-red-500/30"
                  >
                    <CameraOff className="h-4 w-4" />
                    <span>Tắt Camera</span>
                  </button>
                )}

                <button
                  type="button"
                  id="btn-switch-cam"
                  onClick={handleSwitchCamera}
                  title="Đổi camera trước/sau"
                  className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border border-white/18 bg-white/[0.08] px-3.5 text-xs font-semibold text-[#F5F3EE] transition-colors hover:bg-white/[0.15]"
                >
                  <SwitchCamera className="h-4 w-4 text-[#34D399]" />
                  <span>
                    {facingMode === "environment" ? "Cam sau" : "Cam trước"}
                  </span>
                </button>

                <button
                  type="button"
                  id="btn-speak"
                  disabled={!activeHerb}
                  onClick={() => speakHerb(activeHerb)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#EAB308] px-4 text-sm font-bold text-[#111815] shadow-sm transition-colors hover:bg-[#facc15] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Đọc thuyết minh</span>
                </button>

                <button
                  type="button"
                  id="btn-auto-voice"
                  onClick={handleToggleAutoVoice}
                  aria-pressed={autoVoice}
                  className={`inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border px-3.5 text-xs font-bold transition-colors ${
                    autoVoice
                      ? "border-[#34D399]/55 bg-[#34D399]/18 text-[#A7F3D0]"
                      : "border-white/16 bg-white/[0.06] text-[#F5F3EE]/65"
                  }`}
                >
                  {autoVoice ? (
                    <Volume2 className="h-3.5 w-3.5" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
                  <span>Tự động đọc: {autoVoice ? "BẬT" : "TẮT"}</span>
                </button>
              </div>

              {missingViVoice && (
                <p className="mt-3 w-full rounded-xl border border-[#EAB308]/35 bg-[#EAB308]/14 px-3.5 py-2 text-xs leading-relaxed text-[#FDE68A]">
                  Thiết bị chưa có giọng đọc tiếng Việt. Hãy cài giọng
                  &ldquo;Vietnamese&rdquo; trong cài đặt hệ thống hoặc dùng
                  Chrome/Edge.
                </p>
              )}

              {/* Live Probability Bars */}
              {predictions.length > 0 && (
                <div
                  id="label-container"
                  className="mt-5 w-full space-y-2 border-t border-white/12 pt-4"
                >
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#F5F3EE]/60">
                    Độ tin cậy nhận diện AI (Ngưỡng 85%)
                  </p>
                  {predictions.map((row) => {
                    const isHigh =
                      row.percent >= 85 &&
                      row.className !== HERB_BACKGROUND_CLASS;
                    return (
                      <div key={row.className} className="space-y-1 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`truncate font-semibold ${
                              isHigh ? "text-[#4ADE80]" : "text-[#F5F3EE]/82"
                            }`}
                          >
                            {row.label}
                          </span>
                          <span className="shrink-0 font-mono font-bold text-[#F5F3EE]">
                            {row.percent}%
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-white/12">
                          <div
                            style={{ width: `${row.percent}%` }}
                            className={`h-full rounded-full transition-all duration-150 ${
                              isHigh ? "bg-[#34D399]" : "bg-[#EAB308]/75"
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* RIGHT COLUMN: HERB PROFILE & INDIGENOUS KNOWLEDGE */}
          <section className="overflow-hidden rounded-3xl border border-white/15 bg-white/10 shadow-2xl backdrop-blur-md">
            <BrocadeDivider variant="dark" height={12} />

            <div className="p-5 sm:p-7">
              {/* Scan Status Pill */}
              <div
                id="scan-status"
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold ${
                  isDetected
                    ? "border-[#34D399]/60 bg-[#34D399]/20 text-[#6EE7B7]"
                    : "border-white/16 bg-white/[0.08] text-[#F5F3EE]/78"
                }`}
              >
                {isDetected ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#34D399]" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-[#EAB308]" />
                )}
                <span>{scanStatus}</span>
              </div>

              <h2
                id="herb-name"
                className="mt-3 border-b border-white/14 pb-3 text-2xl font-extrabold tracking-tight text-[#F5F3EE] sm:text-3xl"
              >
                {activeHerb ? activeHerb.name : "Chưa nhận diện mẫu vật"}
              </h2>

              <p
                id="herb-ethnic"
                className="mt-2.5 text-sm font-semibold italic text-[#FACC15] sm:text-[15px]"
              >
                {activeHerb
                  ? activeHerb.ethnic
                  : "Đưa lá, quả hoặc vỏ cây thuốc vào trước camera để tra cứu"}
              </p>

              <div className="mt-5 space-y-3.5">
                {/* 1. Chemistry & Pharmacology */}
                <div className="rounded-2xl border border-[#34D399]/30 border-l-4 border-l-[#34D399] bg-[#34D399]/10 p-4">
                  <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.1em] text-[#6EE7B7]">
                    <FlaskConical className="h-4 w-4 shrink-0" />
                    <span>Thành phần hóa học &amp; Dược tính</span>
                  </p>
                  <p
                    id="herb-chem"
                    className="mt-1.5 text-sm leading-relaxed text-[#F5F3EE]/92 sm:text-[15px]"
                  >
                    {activeHerb
                      ? activeHerb.chem
                      : "Hệ thống sẽ hiển thị hoạt chất chính và cơ chế tác dụng khoa học tại đây."}
                  </p>
                </div>

                {/* 2. Folk Remedies & Indigenous Knowledge */}
                <div className="rounded-2xl border border-[#EAB308]/30 border-l-4 border-l-[#EAB308] bg-[#EAB308]/10 p-4">
                  <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.1em] text-[#FDE68A]">
                    <Leaf className="h-4 w-4 shrink-0" />
                    <span>Bài thuốc &amp; Tri thức bản địa Yên Minh</span>
                  </p>
                  <p
                    id="herb-folk"
                    className="mt-1.5 text-sm leading-relaxed text-[#F5F3EE]/92 sm:text-[15px]"
                  >
                    {activeHerb
                      ? activeHerb.folk
                      : "Kinh nghiệm thu hái, sơ chế và sử dụng của đồng bào Mông, Dao, Tày tại Yên Minh."}
                  </p>
                </div>

                {/* 3. Safety Warning */}
                <div className="rounded-2xl border border-red-400/35 border-l-4 border-l-red-500 bg-red-500/12 p-4">
                  <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.1em] text-red-300">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>Lưu ý sử dụng an toàn</span>
                  </p>
                  <p
                    id="herb-warn"
                    className="mt-1.5 text-sm leading-relaxed text-red-100/95 sm:text-[15px]"
                  >
                    {activeHerb
                      ? activeHerb.warn
                      : "Chỉ dùng ngoài da hoặc theo hướng dẫn của thầy thuốc có chuyên môn."}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Quick Reference Chips for All 12 Medicinal Herbs */}
        <section className="mt-6 overflow-hidden rounded-3xl border border-white/15 bg-white/10 shadow-2xl backdrop-blur-md">
          <BrocadeDivider variant="dark" height={10} />
          <div className="p-5 sm:p-6">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#34D399]">
              Kho dữ liệu 12 dược liệu bản địa Yên Minh (chạm để xem nhanh)
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2">
              {HERB_LIST.map((herb) => {
                const selected = activeHerb?.key === herb.key;
                return (
                  <button
                    key={herb.key}
                    type="button"
                    onClick={() => handleQuickSelectHerb(herb)}
                    className={`min-h-[42px] rounded-full border px-4 text-xs font-semibold transition-all sm:text-sm ${
                      selected
                        ? "border-[#34D399] bg-[#34D399]/24 text-white shadow-sm"
                        : "border-white/15 bg-white/[0.06] text-[#F5F3EE]/82 hover:border-[#34D399]/50 hover:bg-white/[0.12] hover:text-white"
                    }`}
                  >
                    {herb.name}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <SiteFooter variant="dark" accentColor="#34D399" />
      </main>
    </div>
  );
}
