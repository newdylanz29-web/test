"use client";

import React from "react";
import { Environment, Lightformer } from "@react-three/drei";

/**
 * Deterministic PRNG (Mulberry32) so procedural foliage, rocks, and terraces
 * stay pure across renders without calling Math.random() inside React render.
 */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface HighlandAtmosphereProps {
  skyColor?: string;
  fogColor?: string;
  fogNear?: number;
  fogFar?: number;
  sunPosition?: [number, number, number];
  sunColor?: string;
  sunIntensity?: number;
}

/**
 * Northeast Vietnam highland lighting + mist atmosphere.
 * Uses procedural Lightformers inside <Environment> so warm sunset reflections
 * render reliably even in offline/school networks without external HDR fetches.
 */
export function HighlandAtmosphere({
  skyColor = "#ece4d4",
  fogColor = "#ebe3d3",
  fogNear = 13,
  fogFar = 28,
  sunPosition = [9, 12, 8],
  sunColor = "#ffe7bd",
  sunIntensity = 1.9,
}: HighlandAtmosphereProps) {
  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[fogColor, fogNear, fogFar]} />

      <Environment resolution={256} frames={1}>
        {/* Warm golden sunset sun disc */}
        <Lightformer
          form="circle"
          intensity={3.2}
          color="#ffd79a"
          scale={7}
          position={[12, 8, 10]}
          target={[0, 0, 0]}
        />
        {/* Soft horizon sunset band */}
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#f8dec0"
          scale={[24, 6, 1]}
          position={[0, 3, -14]}
          target={[0, 1, 0]}
        />
        {/* Crisp highland sky zenith */}
        <Lightformer
          form="ring"
          intensity={1.1}
          color="#cbe0eb"
          scale={18}
          position={[0, 14, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Forest floor bounce */}
        <Lightformer
          form="rect"
          intensity={0.7}
          color="#3b523d"
          scale={[26, 26, 1]}
          position={[0, -8, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>

      <hemisphereLight args={["#fff6e3", "#364b3b", 0.92]} />

      <directionalLight
        position={sunPosition}
        intensity={sunIntensity}
        color={sunColor}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-camera-near={1}
        shadow-camera-far={34}
        shadow-camera-left={-7.5}
        shadow-camera-right={7.5}
        shadow-camera-top={7.5}
        shadow-camera-bottom={-7.5}
      />

      <directionalLight
        position={[-9, 5, -7]}
        intensity={0.48}
        color="#c9dfd9"
      />
    </>
  );
}

interface DioramaPlinthProps {
  radius?: number;
  y?: number;
  soilColor?: string;
}

/**
 * Clean circular museum diorama pedestal grounding every landscape maquette.
 */
export function DioramaPlinth({
  radius = 4.35,
  y = -0.35,
  soilColor = "#5a4b38",
}: DioramaPlinthProps) {
  return (
    <group position={[0, y, 0]}>
      {/* Deep dark hardwood base */}
      <mesh position={[0, -0.26, 0]} receiveShadow>
        <cylinderGeometry args={[radius, radius + 0.22, 0.44, 56]} />
        <meshStandardMaterial color="#232d27" roughness={0.74} metalness={0.08} />
      </mesh>
      {/* Subtle antique bronze rim */}
      <mesh position={[0, -0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius + 0.015, 0.036, 12, 72]} />
        <meshStandardMaterial color="#c49345" roughness={0.36} metalness={0.58} />
      </mesh>
      {/* Earth cross-section collar */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <cylinderGeometry args={[radius - 0.05, radius - 0.01, 0.16, 56]} />
        <meshStandardMaterial color={soilColor} roughness={0.95} />
      </mesh>
    </group>
  );
}
