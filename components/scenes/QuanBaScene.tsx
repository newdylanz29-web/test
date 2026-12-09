"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createSeededRandom, DioramaPlinth } from "@/components/scenes/shared";

export function QuanBaScene() {
  const mistRingRef = useRef<THREE.Group | null>(null);

  // Sculpted symmetrical "mâm xôi" (sticky-rice dome) profile via LatheGeometry
  const twinDomeGeo = useMemo(() => {
    const profile: THREE.Vector2[] = [];
    const steps = 22;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps; // 0 = summit, 1 = broad circular skirt
      const radius = Math.sin(t * Math.PI * 0.52) * 1.18;
      // Soft rounded dome top with subtle graceful shoulder curve
      const height = Math.pow(Math.cos(t * Math.PI * 0.5), 0.78) * 1.52;
      profile.push(new THREE.Vector2(radius, height));
    }
    const geo = new THREE.LatheGeometry(profile, 36);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Winding valley road curving around the front of the twin mountains
  const roadGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.35, 0.14, 1.35),
      new THREE.Vector3(-1.8, 0.14, 1.82),
      new THREE.Vector3(0.05, 0.14, 1.52),
      new THREE.Vector3(1.85, 0.14, 1.75),
      new THREE.Vector3(3.3, 0.14, 1.18),
    ]);
    const tube = new THREE.TubeGeometry(curve, 44, 0.11, 6, false);
    tube.scale(1, 0.2, 1);
    return tube;
  }, []);

  // Surrounding ring of jagged Dong Van karst limestone peaks + patchwork valley terraces
  const { karstPeaks, fieldPatches } = useMemo(() => {
    const rand = createSeededRandom(2026);
    const peaks: Array<{
      pos: [number, number, number];
      r: number;
      h: number;
      rotY: number;
      sides: number;
      color: string;
    }> = [];

    const count = 18;
    const colors = ["#57685b", "#647266", "#4b5d50", "#6f7a70"];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.18;
      // Keep front viewing corridor slightly lower so the Twin Mountains stay clearly hero-framed
      const isFrontWindow = Math.sin(angle) > 0.45 && Math.abs(Math.cos(angle)) < 0.65;
      const dist = isFrontWindow ? 3.55 : 3.05 + rand() * 0.58;
      const h = isFrontWindow ? 0.78 + rand() * 0.42 : 1.55 + rand() * 1.15;
      const r = isFrontWindow ? 0.55 + rand() * 0.22 : 0.72 + rand() * 0.38;
      peaks.push({
        pos: [Math.cos(angle) * dist, h * 0.48, Math.sin(angle) * dist],
        r,
        h,
        rotY: rand() * Math.PI,
        sides: 6 + Math.floor(rand() * 3),
        color: colors[i % colors.length],
      });
    }

    // Lush terraced rice patches carpeting the valley floor
    const patches: Array<{
      pos: [number, number, number];
      scale: [number, number, number];
      rotY: number;
      color: string;
    }> = [];
    const patchColors = ["#6e9244", "#86a64c", "#5d823e", "#9eb053", "#779a48"];
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2 + rand() * 0.2;
      const dist = 1.65 + rand() * 1.1;
      patches.push({
        pos: [Math.cos(angle) * dist, 0.08 + (i % 3) * 0.015, Math.sin(angle) * dist],
        scale: [0.55 + rand() * 0.45, 0.06, 0.35 + rand() * 0.35],
        rotY: angle + Math.PI / 2,
        color: patchColors[i % patchColors.length],
      });
    }

    return { karstPeaks: peaks, fieldPatches: patches };
  }, []);

  useEffect(() => {
    return () => {
      twinDomeGeo.dispose();
      roadGeo.dispose();
    };
  }, [twinDomeGeo, roadGeo]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (mistRingRef.current) {
      mistRingRef.current.rotation.y = t * 0.07;
      mistRingRef.current.position.y = 0.48 + Math.sin(t * 0.85) * 0.06;
    }
  });

  return (
    <group position={[0, -0.58, 0]}>
      <DioramaPlinth radius={4.35} y={-0.14} soilColor="#58634d" />

      {/* Lush green valley floor */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <cylinderGeometry args={[4.2, 4.24, 0.14, 56]} />
        <meshStandardMaterial color="#678a43" roughness={0.92} />
      </mesh>

      {/* Valley rice field patchwork */}
      {fieldPatches.map((patch, idx) => (
        <mesh
          key={idx}
          position={patch.pos}
          scale={patch.scale}
          rotation={[0, patch.rotY, 0]}
          receiveShadow
        >
          <cylinderGeometry args={[1, 1.06, 1, 8]} />
          <meshStandardMaterial color={patch.color} roughness={0.9} flatShading />
        </mesh>
      ))}

      {/* Winding valley pass road */}
      <mesh geometry={roadGeo} receiveShadow>
        <meshStandardMaterial color="#c9bfa9" roughness={0.94} />
      </mesh>

      {/* CENTERPIECE: Núi đôi Quản Bạ — two symmetrical dome-shaped peaks side by side */}
      <group position={[0, 0.08, 0.05]}>
        <mesh
          geometry={twinDomeGeo}
          position={[-0.98, 0, 0.08]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#326c3f" roughness={0.86} />
        </mesh>
        <mesh
          geometry={twinDomeGeo}
          position={[0.98, 0, -0.06]}
          scale={[1.02, 1.03, 1.0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#377344" roughness={0.86} />
        </mesh>

        {/* Soft mossy saddle connecting their base */}
        <mesh position={[0, 0.24, 0.02]} scale={[1.15, 0.45, 0.85]} receiveShadow>
          <sphereGeometry args={[0.78, 18, 12]} />
          <meshStandardMaterial color="#3e7a48" roughness={0.9} />
        </mesh>
      </group>

      {/* Surrounding dramatic Dong Van karst limestone ridges */}
      {karstPeaks.map((peak, idx) => (
        <group key={idx} position={peak.pos} rotation={[0, peak.rotY, 0]}>
          <mesh castShadow receiveShadow>
            <coneGeometry args={[peak.r, peak.h, peak.sides]} />
            <meshStandardMaterial color={peak.color} roughness={0.93} flatShading />
          </mesh>
          {/* Mossy cap on upper limestone crag */}
          <mesh position={[0, peak.h * 0.2, 0]} castShadow>
            <coneGeometry args={[peak.r * 0.64, peak.h * 0.56, peak.sides]} />
            <meshStandardMaterial color="#406944" roughness={0.9} flatShading />
          </mesh>
        </group>
      ))}

      {/* Drifting morning valley mist wisps */}
      <group ref={mistRingRef} position={[0, 0.48, 0]}>
        {[0, 1.2, 2.5, 3.8, 5.1].map((angle, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(angle) * 2.1, (idx % 2) * 0.14, Math.sin(angle) * 2.1]}
            scale={[1.25, 0.16, 0.65]}
            rotation={[0, -angle, 0]}
          >
            <sphereGeometry args={[0.75, 14, 10]} />
            <meshStandardMaterial
              color="#fbf8f0"
              transparent
              opacity={0.28}
              roughness={1}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
