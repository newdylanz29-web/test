"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DioramaPlinth } from "@/components/scenes/shared";

interface TerraceSpec {
  id: number;
  isWaterFilled: boolean;
  topGeo: THREE.BufferGeometry;
  bundGeo: THREE.BufferGeometry;
  riceColor: string;
  y: number;
  offsetX: number;
  offsetZ: number;
}

/**
 * Generates an organically contoured terrace tier (top paddy plane + outer earth bund)
 * curving gracefully along mountain contour lines.
 */
function createContourTerrace(
  tierIndex: number,
  totalTiers: number
): TerraceSpec {
  const ratio = tierIndex / (totalTiers - 1); // 0 = broad base -> 1 = steep ridge top
  const radius = 3.85 - ratio * 2.85;
  const tierHeight = 0.21;
  const y = 0.12 + tierIndex * 0.185;
  const offsetX = Math.sin(tierIndex * 0.28) * 0.26;
  const offsetZ = -0.22 - ratio * 0.52;

  const warpVertex = (x: number, z: number) => {
    const angle = Math.atan2(z, x);
    // Flowing organic contour wave characteristic of Hoang Su Phi slopes
    const wave =
      1 +
      Math.sin(angle * 2 + tierIndex * 0.26) * 0.16 +
      Math.cos(angle * 3 - tierIndex * 0.19) * 0.08 +
      Math.sin(angle * 5 + tierIndex * 0.12) * 0.03;
    return { wx: x * wave, wz: z * wave };
  };

  // Outer sloped earthen embankment bund
  const bund = new THREE.CylinderGeometry(
    radius - 0.05,
    radius + 0.04,
    tierHeight,
    56,
    1,
    false
  );
  const bPos = bund.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const { wx, wz } = warpVertex(bPos.getX(i), bPos.getZ(i));
    bPos.setX(i, wx);
    bPos.setZ(i, wz);
  }
  bund.computeVertexNormals();

  // Slightly inset flat terrace surface (either golden ripening rice or mirror-like water)
  const top = new THREE.CylinderGeometry(
    radius - 0.11,
    radius - 0.09,
    0.03,
    56,
    1,
    false
  );
  const tPos = top.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    const { wx, wz } = warpVertex(tPos.getX(i), tPos.getZ(i));
    tPos.setX(i, wx);
    tPos.setZ(i, wz);
  }
  top.computeVertexNormals();

  // Alternate golden harvest terraces, lush emerald tiers, and flooded sunset-mirroring water tiers
  const isWaterFilled = tierIndex % 3 === 1;
  const goldenPalette = [
    "#d4a438",
    "#c29b35",
    "#dfb141",
    "#8da03c",
    "#caa03a",
    "#6d8e3b",
  ];

  return {
    id: tierIndex,
    isWaterFilled,
    topGeo: top,
    bundGeo: bund,
    riceColor: goldenPalette[tierIndex % goldenPalette.length],
    y,
    offsetX,
    offsetZ,
  };
}

export function HoangSuPhiScene() {
  const cloudDriftRef = useRef<THREE.Group | null>(null);
  const waterMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const { terraces, waterMaterial } = useMemo(() => {
    const count = 16;
    const list = Array.from({ length: count }, (_, i) =>
      createContourTerrace(i, count)
    );
    // Shared glossy afternoon-sun water material for flooded rice terraces
    const mat = new THREE.MeshStandardMaterial({
      color: "#b98f57",
      emissive: "#f2b866",
      emissiveIntensity: 0.24,
      roughness: 0.06,
      metalness: 0.58,
      envMapIntensity: 1.7,
    });
    return { terraces: list, waterMaterial: mat };
  }, []);

  useEffect(() => {
    waterMaterialRef.current = waterMaterial;
    return () => {
      waterMaterialRef.current = null;
      terraces.forEach((tier) => {
        tier.topGeo.dispose();
        tier.bundGeo.dispose();
      });
      waterMaterial.dispose();
    };
  }, [terraces, waterMaterial]);

  // Subtle golden afternoon sunlight shimmer across flooded water terraces + drifting valley cloud
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (waterMaterialRef.current) {
      waterMaterialRef.current.emissiveIntensity = 0.22 + Math.sin(t * 1.9) * 0.065;
    }
    if (cloudDriftRef.current) {
      cloudDriftRef.current.rotation.y = t * 0.05;
      cloudDriftRef.current.position.y = 0.55 + Math.sin(t * 0.75) * 0.06;
    }
  });

  return (
    <group position={[0, -1.15, 0]}>
      <DioramaPlinth radius={4.35} y={-0.12} soilColor="#5a4732" />

      {/* 16 Sculpted Flowing Contour Terraces */}
      {terraces.map((tier) => (
        <group key={tier.id} position={[tier.offsetX, tier.y, tier.offsetZ]}>
          {/* Earthen grass-covered terrace embankment wall */}
          <mesh geometry={tier.bundGeo} castShadow receiveShadow>
            <meshStandardMaterial
              color={tier.id % 2 === 0 ? "#4d6b38" : "#5a743b"}
              roughness={0.92}
              flatShading
            />
          </mesh>

          {/* Top terrace paddy: alternating flooded water mirror & golden harvest rice */}
          {tier.isWaterFilled ? (
            <mesh
              geometry={tier.topGeo}
              material={waterMaterial}
              position={[0, 0.105, 0]}
              receiveShadow
            />
          ) : (
            <mesh
              geometry={tier.topGeo}
              position={[0, 0.105, 0]}
              receiveShadow
            >
              <meshStandardMaterial
                color={tier.riceColor}
                roughness={0.84}
                metalness={0.02}
              />
            </mesh>
          )}
        </group>
      ))}

      {/* Mountain peak forest crest crowning the upper terraces */}
      <group position={[0.1, 3.05, -0.78]}>
        {[
          { pos: [-0.45, 0.18, -0.25] as [number, number, number], r: 0.42 },
          { pos: [0.35, 0.2, -0.35] as [number, number, number], r: 0.46 },
          { pos: [-0.05, 0.34, -0.45] as [number, number, number], r: 0.5 },
        ].map((bush, idx) => (
          <mesh key={idx} position={bush.pos} castShadow>
            <icosahedronGeometry args={[bush.r, 1]} />
            <meshStandardMaterial color="#316137" roughness={0.88} flatShading />
          </mesh>
        ))}
      </group>

      {/* Traditional highland wooden stilt huts perched gracefully on upper ridge */}
      {[
        { pos: [-0.45, 3.08, -0.32] as [number, number, number], rotY: 0.38 },
        { pos: [0.68, 2.54, 0.14] as [number, number, number], rotY: -0.42 },
      ].map((hut, idx) => (
        <group key={idx} position={hut.pos} rotation={[0, hut.rotY, 0]}>
          <mesh position={[0, 0.18, 0]} castShadow>
            <boxGeometry args={[0.48, 0.28, 0.36]} />
            <meshStandardMaterial color="#6d4b31" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.44, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.44, 0.28, 4]} />
            <meshStandardMaterial color="#503a24" roughness={0.94} flatShading />
          </mesh>
        </group>
      ))}

      {/* Soft wisps of evening mist drifting around the lower valley slope */}
      <group ref={cloudDriftRef} position={[0, 0.55, 0]}>
        {[0.4, 2.4, 4.3].map((angle, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(angle) * 3.3, idx * 0.25, Math.sin(angle) * 3.3]}
            scale={[1.4, 0.16, 0.65]}
            rotation={[0, -angle, 0]}
          >
            <sphereGeometry args={[0.72, 12, 10]} />
            <meshStandardMaterial
              color="#fff6e6"
              transparent
              opacity={0.26}
              roughness={1}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
