"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createSeededRandom, DioramaPlinth } from "@/components/scenes/shared";

function getTanTraoHillHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const edgeFade = Math.max(0, 1 - Math.pow(r / 4.25, 3.2));

  // Gentle verdant hillside sloping higher toward the back-left (Na Nua slope)
  let h =
    0.25 +
    (-x * 0.14 - z * 0.16 + 0.48) * 0.65 +
    Math.sin(x * 0.72 + 0.4) * Math.cos(z * 0.68) * 0.14;

  // Flatten a subtle terrace pad for Na Nua bamboo shack around (-1.15, 0.15)
  const dHut = Math.hypot(x + 1.15, z - 0.15);
  if (dHut < 1.35) {
    const blend = Math.cos((dHut / 1.35) * Math.PI * 0.5);
    h = THREE.MathUtils.lerp(h, 0.72, blend * 0.78);
  }

  // Carve a small winding stream bed curving around front-center to right-front
  const streamCenterZ = 0.88 + Math.sin(x * 0.85 + 0.5) * 0.55;
  const dStream = Math.abs(z - streamCenterZ);
  if (dStream < 0.68) {
    const trough = Math.cos((dStream / 0.68) * Math.PI * 0.5);
    h -= trough * 0.34;
  }

  return Math.max(0.06, h) * edgeFade;
}

export function TanTraoScene() {
  const canopyGroupRef = useRef<THREE.Group | null>(null);
  const streamMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null);

  // Build sculpted verdant hillside terrain geometry
  const terrainGeo = useMemo(() => {
    const geo = new THREE.CylinderGeometry(4.2, 4.28, 0.2, 72, 1, false);
    // Replace top surface with a high-detail circular grid for organic slope + stream channel
    geo.dispose();

    const radialSegs = 64;
    const rings = 32;
    const radius = 4.22;
    const positions: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];

    const lushGreen = new THREE.Color("#4f7942");
    const sunlitGrass = new THREE.Color("#6b9049");
    const mossyBank = new THREE.Color("#4d6941");
    const streamBed = new THREE.Color("#7f6c4f");

    // Center vertex
    const cH = getTanTraoHillHeight(0, 0);
    positions.push(0, cH, 0);
    colors.push(lushGreen.r, lushGreen.g, lushGreen.b);

    for (let ring = 1; ring <= rings; ring++) {
      const rr = (ring / rings) * radius;
      for (let seg = 0; seg < radialSegs; seg++) {
        const angle = (seg / radialSegs) * Math.PI * 2;
        const x = Math.cos(angle) * rr;
        const z = Math.sin(angle) * rr;
        const y = getTanTraoHillHeight(x, z);
        positions.push(x, y, z);

        const streamCenterZ = 0.88 + Math.sin(x * 0.85 + 0.5) * 0.55;
        const dStream = Math.abs(z - streamCenterZ);
        const col = new THREE.Color();
        if (dStream < 0.36) {
          col.copy(streamBed).lerp(mossyBank, dStream / 0.36);
        } else {
          const factor = THREE.MathUtils.clamp((y - 0.25) / 0.9, 0, 1);
          col.copy(lushGreen).lerp(sunlitGrass, factor);
        }
        colors.push(col.r, col.g, col.b);
      }
    }

    for (let seg = 0; seg < radialSegs; seg++) {
      const next = (seg + 1) % radialSegs;
      indices.push(0, 1 + next, 1 + seg);
    }

    for (let ring = 1; ring < rings; ring++) {
      const rowA = 1 + (ring - 1) * radialSegs;
      const rowB = 1 + ring * radialSegs;
      for (let seg = 0; seg < radialSegs; seg++) {
        const next = (seg + 1) % radialSegs;
        indices.push(rowA + seg, rowA + next, rowB + seg);
        indices.push(rowA + next, rowB + next, rowB + seg);
      }
    }

    const custom = new THREE.BufferGeometry();
    custom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    custom.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    custom.setIndex(indices);
    custom.computeVertexNormals();
    return custom;
  }, []);

  // Winding stream ribbon mesh + pebbles
  const { streamGeo, pebbles, bambooStalks } = useMemo(() => {
    const rand = createSeededRandom(1945);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const x = -3.35 + t * 6.7;
      const z = 0.88 + Math.sin(x * 0.85 + 0.5) * 0.55;
      if (Math.hypot(x, z) <= 3.92) {
        const y = getTanTraoHillHeight(x, z) + 0.14;
        pts.push(new THREE.Vector3(x, y, z));
      }
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.TubeGeometry(curve, 52, 0.24, 8, false);
    tube.scale(1, 0.16, 1);

    // Smooth stream rocks lining both banks
    const rocks: Array<{ pos: [number, number, number]; scale: [number, number, number]; rot: number }> = [];
    for (let i = 0; i < 24; i++) {
      const t = 0.06 + (i / 24) * 0.88;
      const p = curve.getPoint(t);
      const side = i % 2 === 0 ? 1 : -1;
      const rx = p.x + (rand() - 0.5) * 0.2;
      const rz = p.z + side * (0.26 + rand() * 0.2);
      if (Math.hypot(rx, rz) < 3.85) {
        const ry = getTanTraoHillHeight(rx, rz) + 0.03;
        rocks.push({
          pos: [rx, ry, rz],
          scale: [0.11 + rand() * 0.12, 0.07 + rand() * 0.06, 0.1 + rand() * 0.11],
          rot: rand() * Math.PI,
        });
      }
    }

    // Forest bamboo grove clusters behind Na Nua shack
    const stalks: Array<{ pos: [number, number, number]; height: number; leanX: number; leanZ: number }> = [];
    const clusters: Array<[number, number]> = [
      [-2.65, -1.2],
      [-2.1, -2.05],
      [-0.75, -2.35],
      [2.6, -1.45],
    ];
    clusters.forEach(([cx, cz]) => {
      for (let i = 0; i < 6; i++) {
        const bx = cx + (rand() - 0.5) * 0.85;
        const bz = cz + (rand() - 0.5) * 0.85;
        if (Math.hypot(bx, bz) < 3.8) {
          stalks.push({
            pos: [bx, getTanTraoHillHeight(bx, bz), bz],
            height: 1.4 + rand() * 1.15,
            leanX: (rand() - 0.5) * 0.16,
            leanZ: (rand() - 0.5) * 0.16,
          });
        }
      }
    });

    return { streamGeo: tube, pebbles: rocks, bambooStalks: stalks };
  }, []);

  // Aerial roots & sprawling canopy puffs for Cây đa Tân Trào
  const { banyanRoots, banyanPuffs } = useMemo(() => {
    const rand = createSeededRandom(81945);
    const roots: Array<{ pos: [number, number, number]; height: number; radius: number; leanZ: number; leanX: number }> = [];
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2 + (rand() - 0.5) * 0.25;
      const dist = 0.28 + rand() * 0.72;
      const h = 1.2 + rand() * 0.55;
      roots.push({
        pos: [Math.cos(angle) * dist, h * 0.5, Math.sin(angle) * dist],
        height: h,
        radius: 0.018 + rand() * 0.022,
        leanX: Math.sin(angle) * 0.07,
        leanZ: -Math.cos(angle) * 0.07,
      });
    }

    const puffs: Array<{ pos: [number, number, number]; r: number; scaleY: number; color: string }> = [
      { pos: [0, 2.25, 0], r: 1.05, scaleY: 0.68, color: "#2c6638" },
      { pos: [-0.88, 1.98, 0.32], r: 0.82, scaleY: 0.64, color: "#367843" },
      { pos: [0.86, 2.02, -0.25], r: 0.85, scaleY: 0.66, color: "#295f34" },
      { pos: [0.22, 2.52, 0.36], r: 0.74, scaleY: 0.65, color: "#43874c" },
      { pos: [-0.45, 2.15, -0.68], r: 0.78, scaleY: 0.64, color: "#2f6c3c" },
      { pos: [0.58, 1.96, 0.66], r: 0.72, scaleY: 0.62, color: "#3d8048" },
      { pos: [-0.12, 2.05, 0.85], r: 0.68, scaleY: 0.62, color: "#347240" },
    ];
    return { banyanRoots: roots, banyanPuffs: puffs };
  }, []);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      streamGeo.dispose();
    };
  }, [terrainGeo, streamGeo]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (canopyGroupRef.current) {
      canopyGroupRef.current.rotation.z = Math.sin(t * 0.9) * 0.018;
      canopyGroupRef.current.rotation.x = Math.cos(t * 0.7) * 0.012;
    }
    if (streamMaterialRef.current) {
      streamMaterialRef.current.emissiveIntensity = 0.14 + Math.sin(t * 2.4) * 0.05;
    }
  });

  const hutBaseY = getTanTraoHillHeight(-1.15, 0.05);
  const banyanBaseY = getTanTraoHillHeight(1.38, -0.45);

  return (
    <group position={[0, -0.55, 0]}>
      <DioramaPlinth radius={4.35} y={-0.12} soilColor="#584936" />

      {/* Sculpted green hillside */}
      <mesh geometry={terrainGeo} receiveShadow castShadow>
        <meshStandardMaterial vertexColors roughness={0.92} flatShading />
      </mesh>

      {/* Small sparkling forest stream beside Na Nua Shack */}
      <mesh geometry={streamGeo} receiveShadow>
        <meshStandardMaterial
          ref={streamMaterialRef}
          color="#4d8f96"
          emissive="#86c6cc"
          emissiveIntensity={0.14}
          roughness={0.12}
          metalness={0.35}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Mossy river rocks */}
      {pebbles.map((rock, idx) => (
        <mesh
          key={idx}
          position={rock.pos}
          scale={rock.scale}
          rotation={[0, rock.rot, 0]}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#83827a" roughness={0.92} flatShading />
        </mesh>
      ))}

      {/* LÁN NÀ NƯA: Bamboo stilts, woven walls, ladder & sloping palm-leaf roof */}
      <group position={[-1.15, hutBaseY, 0.05]} rotation={[0, 0.34, 0]}>
        {/* 8 bamboo stilt pillars */}
        {[-0.74, -0.25, 0.25, 0.74].map((sx) =>
          [-0.48, 0.48].map((sz) => (
            <mesh
              key={`${sx}-${sz}`}
              position={[sx, 0.32, sz]}
              castShadow
              receiveShadow
            >
              <cylinderGeometry args={[0.04, 0.046, 0.68, 7]} />
              <meshStandardMaterial color="#8f6d3d" roughness={0.86} />
            </mesh>
          ))
        )}

        {/* Raised bamboo slat floor & veranda */}
        <mesh position={[0, 0.66, 0.1]} castShadow receiveShadow>
          <boxGeometry args={[1.76, 0.08, 1.38]} />
          <meshStandardMaterial color="#a6814c" roughness={0.88} />
        </mesh>

        {/* Woven bamboo hut cabin walls */}
        <mesh position={[0, 1.04, -0.08]} castShadow receiveShadow>
          <boxGeometry args={[1.48, 0.72, 0.96]} />
          <meshStandardMaterial color="#be9d66" roughness={0.9} />
        </mesh>

        {/* Warm recessed doorway */}
        <mesh position={[0.18, 0.96, 0.41]}>
          <boxGeometry args={[0.38, 0.56, 0.04]} />
          <meshStandardMaterial color="#3c2b1d" roughness={0.95} />
        </mesh>

        {/* Bamboo veranda posts supporting the front eaves */}
        {[-0.72, 0.72].map((vx) => (
          <mesh key={vx} position={[vx, 1.05, 0.62]} castShadow>
            <cylinderGeometry args={[0.035, 0.04, 0.76, 6]} />
            <meshStandardMaterial color="#8f6d3d" roughness={0.86} />
          </mesh>
        ))}

        {/* Bamboo ladder descending toward stream bank */}
        <group position={[0.18, 0.34, 0.88]} rotation={[0.42, 0, 0]}>
          {[-0.14, 0.14].map((rx) => (
            <mesh key={rx} position={[rx, 0, 0]} castShadow>
              <cylinderGeometry args={[0.022, 0.025, 0.78, 6]} />
              <meshStandardMaterial color="#876335" roughness={0.88} />
            </mesh>
          ))}
          {[-0.24, -0.08, 0.08, 0.24].map((ry) => (
            <mesh key={ry} position={[0, ry, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.018, 0.018, 0.3, 6]} />
              <meshStandardMaterial color="#a6824d" roughness={0.88} />
            </mesh>
          ))}
        </group>

        {/* Sloping palm-leaf thatched roof (mái lá cọ nghiêng hai mái lệch truyền thống) */}
        <group position={[0, 1.48, 0.06]}>
          {/* Front overhanging sloping palm-leaf plane */}
          <mesh position={[0, 0.02, 0.46]} rotation={[0.44, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.16, 0.11, 1.24]} />
            <meshStandardMaterial color="#6e5633" roughness={0.96} flatShading />
          </mesh>
          {/* Back sloping palm-leaf plane */}
          <mesh position={[0, 0.08, -0.44]} rotation={[-0.46, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.16, 0.11, 1.12]} />
            <meshStandardMaterial color="#5e4829" roughness={0.96} flatShading />
          </mesh>
          {/* Woven palm ridge beam */}
          <mesh position={[0, 0.33, 0.01]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.075, 0.075, 2.2, 8]} />
            <meshStandardMaterial color="#543e21" roughness={0.94} />
          </mesh>
        </group>
      </group>

      {/* CÂY ĐA TÂN TRÀO: Massive ancient banyan trunk, hanging aerial roots & wide canopy */}
      <group position={[1.38, banyanBaseY - 0.06, -0.45]}>
        {/* Broad gnarled main trunk */}
        <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.24, 0.48, 1.72, 10]} />
          <meshStandardMaterial color="#573f2a" roughness={0.94} flatShading />
        </mesh>

        {/* Spreading primary banyan boughs */}
        {[
          { pos: [-0.46, 1.42, 0.18] as [number, number, number], rot: [0.15, 0, 0.65] as [number, number, number] },
          { pos: [0.48, 1.46, -0.15] as [number, number, number], rot: [-0.12, 0, -0.62] as [number, number, number] },
          { pos: [0.06, 1.45, 0.42] as [number, number, number], rot: [0.58, 0, -0.08] as [number, number, number] },
          { pos: [-0.14, 1.42, -0.42] as [number, number, number], rot: [-0.55, 0, 0.14] as [number, number, number] },
        ].map((branch, idx) => (
          <mesh key={idx} position={branch.pos} rotation={branch.rot} castShadow>
            <cylinderGeometry args={[0.08, 0.14, 1.05, 7]} />
            <meshStandardMaterial color="#5a422d" roughness={0.94} />
          </mesh>
        ))}

        {/* Hanging aerial roots (rễ phụ buông rủ) */}
        {banyanRoots.map((root, idx) => (
          <mesh
            key={idx}
            position={root.pos}
            rotation={[root.leanX, 0, root.leanZ]}
            castShadow
          >
            <cylinderGeometry args={[root.radius * 0.7, root.radius * 1.15, root.height, 6]} />
            <meshStandardMaterial color="#684e35" roughness={0.95} />
          </mesh>
        ))}

        {/* Wide swaying emerald banyan canopy */}
        <group ref={canopyGroupRef}>
          {banyanPuffs.map((puff, idx) => (
            <mesh
              key={idx}
              position={puff.pos}
              scale={[1, puff.scaleY, 1]}
              castShadow
              receiveShadow
            >
              <icosahedronGeometry args={[puff.r, 1]} />
              <meshStandardMaterial color={puff.color} roughness={0.86} flatShading />
            </mesh>
          ))}
        </group>
      </group>

      {/* Background Viet Bac forest bamboo clusters */}
      {bambooStalks.map((stalk, idx) => (
        <group
          key={idx}
          position={stalk.pos}
          rotation={[stalk.leanX, 0, stalk.leanZ]}
        >
          <mesh position={[0, stalk.height * 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.024, 0.036, stalk.height, 6]} />
            <meshStandardMaterial color="#587b3c" roughness={0.8} />
          </mesh>
          <mesh position={[0, stalk.height * 0.92, 0]} castShadow>
            <coneGeometry args={[0.22, 0.48, 6]} />
            <meshStandardMaterial color="#3c6f3a" roughness={0.88} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
}
