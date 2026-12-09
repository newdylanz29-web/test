"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Loader2 } from "lucide-react";
import * as THREE from "three";

interface Panorama360SceneProps {
  imageSrc: string;
  resetToken: number;
  onImageError: () => void;
  onImageLoaded?: () => void;
}

function InsideSphereMesh({
  texture,
  resetToken,
}: {
  texture: THREE.Texture;
  resetToken: number;
}) {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);

  useEffect(() => {
    if (resetToken === 0) return;
    controlsRef.current?.reset();
  }, [resetToken]);

  return (
    <>
      {/* Inside-out SphereGeometry wrapped with /images/[slug].png for omnidirectional 360° swipe */}
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[12, 64, 48]} />
        <meshBasicMaterial map={texture} side={THREE.BackSide} />
      </mesh>

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        enableZoom
        minDistance={0.05}
        maxDistance={4.2}
        rotateSpeed={-0.55}
        autoRotate
        autoRotateSpeed={0.5}
      />
    </>
  );
}

/**
 * Loads a same-origin image via fetch -> Blob -> HTMLImageElement -> THREE.Texture
 * so it avoids Chromium crossOrigin="anonymous" cache conflicts with standard <img> tags
 * and accurately detects missing files (including HTML 404 fallbacks on static hosts).
 */
async function loadPanoramaTexture(
  url: string,
  signal: AbortSignal
): Promise<THREE.Texture> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const contentType = (response.headers.get("content-type") ?? "").toLowerCase();
  if (contentType.includes("text/html") || contentType.includes("application/xhtml")) {
    throw new Error("Received HTML fallback instead of image");
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Image decode failed"));
      el.src = objectUrl;
    });

    const texture = new THREE.Texture(img);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.needsUpdate = true;
    return texture;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function Panorama360Scene({
  imageSrc,
  resetToken,
  onImageError,
  onImageLoaded,
}: Panorama360SceneProps) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    let createdTexture: THREE.Texture | null = null;

    loadPanoramaTexture(imageSrc, controller.signal)
      .then((tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        createdTexture = tex;
        setTexture(tex);
        onImageLoaded?.();
      })
      .catch(() => {
        if (!active || controller.signal.aborted) return;
        setTexture(null);
        onImageError();
      });

    return () => {
      active = false;
      controller.abort();
      if (createdTexture) {
        createdTexture.dispose();
      }
    };
  }, [imageSrc, onImageError, onImageLoaded]);

  if (!texture) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#ebe4d7]/90 text-[#1d4d3d]">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 0.15], fov: 72, near: 0.05, far: 40 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
    >
      <InsideSphereMesh texture={texture} resetToken={resetToken} />
    </Canvas>
  );
}
