"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

interface Panorama360CanvasProps {
  imageUrl: string;
  isFreeRotate: boolean;
  resetSignal: number;
  onReady?: () => void;
  onError?: () => void;
}

function PanoramaSphere({
  imageUrl,
  onReady,
  onError,
}: {
  imageUrl: string;
  onReady?: () => void;
  onError?: () => void;
}) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let disposed = false;
    let loadedTexture: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();

    loader.load(
      imageUrl,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        // Invert horizontal UVs so the panorama reads naturally from inside THREE.BackSide
        tex.repeat.set(-1, 1);
        tex.offset.set(1, 0);
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        tex.needsUpdate = true;
        loadedTexture = tex;
        setTexture(tex);
        onReady?.();
      },
      undefined,
      () => {
        if (!disposed) {
          setTexture(null);
          onError?.();
        }
      }
    );

    return () => {
      disposed = true;
      if (loadedTexture) {
        loadedTexture.dispose();
      }
    };
  }, [imageUrl, onReady, onError]);

  if (!texture) return null;

  return (
    <mesh>
      <sphereGeometry args={[50, 64, 40]} />
      <meshBasicMaterial
        map={texture}
        side={THREE.BackSide}
        toneMapped={false}
      />
    </mesh>
  );
}

function CenterOrbitRig({
  isFreeRotate,
  resetSignal,
}: {
  isFreeRotate: boolean;
  resetSignal: number;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const [isInteracting, setIsInteracting] = useState(false);

  // Reset camera orientation & center target on button click
  useEffect(() => {
    if (resetSignal <= 0) return;
    camera.position.set(0, 0, 0.1);
    camera.rotation.set(0, 0, 0);
    const controls = controlsRef.current;
    if (controls) {
      controls.target.set(0, 0, 0);
      controls.update();
    }
  }, [resetSignal, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      target={[0, 0, 0]}
      enablePan={false}
      enableZoom={isFreeRotate}
      enableDamping
      dampingFactor={0.07}
      rotateSpeed={-0.55}
      zoomSpeed={0.8}
      minDistance={0.05}
      maxDistance={12}
      autoRotate={!isInteracting}
      autoRotateSpeed={0.35}
      onStart={() => setIsInteracting(true)}
      onEnd={() => setIsInteracting(false)}
    />
  );
}

export default function Panorama360Canvas({
  imageUrl,
  isFreeRotate,
  resetSignal,
  onReady,
  onError,
}: Panorama360CanvasProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  // Keep canvas inline touch-action aligned with scroll-safe (pan-y) vs unlocked free-rotate (none)
  useEffect(() => {
    const syncCanvasTouchAction = () => {
      const canvas = wrapperRef.current?.querySelector("canvas");
      if (canvas) {
        canvas.style.setProperty(
          "touch-action",
          isFreeRotate ? "none" : "pan-y",
          "important"
        );
      }
    };
    syncCanvasTouchAction();
    const raf = window.requestAnimationFrame(syncCanvasTouchAction);
    return () => window.cancelAnimationFrame(raf);
  }, [isFreeRotate]);

  return (
    <div
      ref={wrapperRef}
      className={`h-full w-full ${
        isFreeRotate ? "[&_canvas]:!touch-none" : "[&_canvas]:!touch-pan-y"
      }`}
      style={{ touchAction: isFreeRotate ? "none" : "pan-y" }}
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 0.1], fov: 75, near: 0.01, far: 200 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        style={{
          width: "100%",
          height: "100%",
          touchAction: isFreeRotate ? "none" : "pan-y",
        }}
      >
        <PanoramaSphere
          imageUrl={imageUrl}
          onReady={onReady}
          onError={onError}
        />
        <CenterOrbitRig isFreeRotate={isFreeRotate} resetSignal={resetSignal} />
      </Canvas>
    </div>
  );
}
