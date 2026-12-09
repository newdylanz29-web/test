"use client";

import React, { Component, useEffect, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { LandmarkSlug } from "@/data/landmarks";
import { HighlandAtmosphere } from "@/components/scenes/shared";
import { TanTraoScene } from "@/components/scenes/TanTraoScene";
import { QuanBaScene } from "@/components/scenes/QuanBaScene";
import { YenMinhScene } from "@/components/scenes/YenMinhScene";
import { LungCuScene } from "@/components/scenes/LungCuScene";
import { NhaVuongScene } from "@/components/scenes/NhaVuongScene";
import { HoangSuPhiScene } from "@/components/scenes/HoangSuPhiScene";

interface StageCameraPreset {
  position: [number, number, number];
  target: [number, number, number];
  minDistance: number;
  maxDistance: number;
  skyColor: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  sunPosition: [number, number, number];
  sunColor: string;
}

const STAGE_PRESETS: Record<LandmarkSlug, StageCameraPreset> = {
  "tan-trao": {
    position: [5.4, 4.1, 6.2],
    target: [0, 0.35, 0],
    minDistance: 4.5,
    maxDistance: 13.5,
    skyColor: "#ede6d6",
    fogColor: "#ece5d5",
    fogNear: 12,
    fogFar: 26,
    sunPosition: [8, 12, 7],
    sunColor: "#ffebc4",
  },
  "quan-ba": {
    position: [4.8, 4.4, 6.8],
    target: [0, 0.3, 0],
    minDistance: 4.8,
    maxDistance: 14,
    skyColor: "#e8ece8",
    fogColor: "#e6ebe6",
    fogNear: 12,
    fogFar: 27,
    sunPosition: [10, 12, 8],
    sunColor: "#ffe9c2",
  },
  "yen-minh": {
    position: [5.5, 4.2, 6.4],
    target: [0, 0.35, 0],
    minDistance: 4.8,
    maxDistance: 14,
    skyColor: "#e5ece9",
    fogColor: "#e2ebe7",
    fogNear: 11,
    fogFar: 25,
    sunPosition: [9, 11, 7],
    sunColor: "#ffecc8",
  },
  "lung-cu": {
    position: [6.4, 4.3, 7.6],
    target: [0, 1.35, 0],
    minDistance: 5.8,
    maxDistance: 16.5,
    skyColor: "#e5ecf0",
    fogColor: "#e4ebf0",
    fogNear: 14,
    fogFar: 32,
    sunPosition: [9, 14, 9],
    sunColor: "#ffefd0",
  },
  "nha-vuong": {
    position: [5.4, 4.6, 6.5],
    target: [0, 0.45, 0],
    minDistance: 4.8,
    maxDistance: 14.5,
    skyColor: "#ece5d9",
    fogColor: "#ebe4d8",
    fogNear: 12,
    fogFar: 27,
    sunPosition: [10, 11, 8],
    sunColor: "#ffe4b5",
  },
  "hoang-su-phi": {
    position: [5.6, 4.7, 6.7],
    target: [0, 0.55, -0.2],
    minDistance: 5.0,
    maxDistance: 15,
    skyColor: "#f2e5d2",
    fogColor: "#f1e4d0",
    fogNear: 12,
    fogFar: 27,
    sunPosition: [11, 8, 9],
    sunColor: "#ffd694",
  },
};

function LandmarkSceneRouter({ slug }: { slug: LandmarkSlug }) {
  switch (slug) {
    case "tan-trao":
      return <TanTraoScene />;
    case "quan-ba":
      return <QuanBaScene />;
    case "yen-minh":
      return <YenMinhScene />;
    case "lung-cu":
      return <LungCuScene />;
    case "nha-vuong":
      return <NhaVuongScene />;
    case "hoang-su-phi":
      return <HoangSuPhiScene />;
  }
}

function StageOrbitControls({
  preset,
  resetToken,
}: {
  preset: StageCameraPreset;
  resetToken: number;
}) {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);

  useEffect(() => {
    if (resetToken === 0) return;
    controlsRef.current?.reset();
  }, [resetToken]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={preset.target}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      enableZoom
      minDistance={preset.minDistance}
      maxDistance={preset.maxDistance}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI / 2 - 0.08}
      autoRotate
      autoRotateSpeed={0.8}
    />
  );
}

interface ErrorBoundaryProps {
  onError: () => void;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

interface LandmarkStageCanvasProps {
  slug: LandmarkSlug;
  resetToken: number;
  onWebglError?: () => void;
}

export function LandmarkStageCanvas({
  slug,
  resetToken,
  onWebglError,
}: LandmarkStageCanvasProps) {
  const preset = STAGE_PRESETS[slug];

  return (
    <CanvasErrorBoundary onError={() => onWebglError?.()}>
      <Canvas
        dpr={[1, 1.5]}
        shadows
        camera={{
          position: preset.position,
          fov: 40,
          near: 0.1,
          far: 60,
        }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }}
        className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
      >
        <HighlandAtmosphere
          skyColor={preset.skyColor}
          fogColor={preset.fogColor}
          fogNear={preset.fogNear}
          fogFar={preset.fogFar}
          sunPosition={preset.sunPosition}
          sunColor={preset.sunColor}
        />

        <LandmarkSceneRouter slug={slug} />
        <StageOrbitControls preset={preset} resetToken={resetToken} />
      </Canvas>
    </CanvasErrorBoundary>
  );
}
