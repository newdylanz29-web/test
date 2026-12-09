"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createSeededRandom, DioramaPlinth } from "@/components/scenes/shared";

const PINE_TREE_COUNT = 280;

function getYenMinhHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const edgeFade = Math.max(0, 1 - Math.pow(r / 4.25, 3.4));

  // Rolling highland ridges ("Đà Lạt thu nhỏ")
  const ridgeA = Math.exp(-((x + 1.35) ** 2 + (z + 0.85) ** 2) / 3.4) * 1.48;
  const ridgeB = Math.exp(-((x - 1.45) ** 2 + (z - 0.55) ** 2) / 3.2) * 1.32;
  const ridgeC = Math.exp(-((x - 0.2) ** 2 + (z + 1.9) ** 2) / 2.8) * 1.38;
  const ridgeD = Math.exp(-((x + 0.55) ** 2 + (z - 1.55) ** 2) / 2.6) * 0.88;
  const gentleWave =
    0.26 + Math.sin(x * 0.85) * Math.cos(z * 0.78) * 0.16;

  // Slightly depress a winding scenic road through the pine hills
  const roadZ = Math.sin(x * 0.65) * 0.85;
  const distToRoad = Math.abs(z - roadZ);
  const roadCarve = distToRoad < 0.42 ? (1 - distToRoad / 0.42) * 0.22 : 0;

  return Math.max(0.08, gentleWave + ridgeA + ridgeB + ridgeC + ridgeD - roadCarve) * edgeFade;
}

export function YenMinhScene() {
  const trunkInstRef = useRef<THREE.InstancedMesh | null>(null);
  const lowerCrownInstRef = useRef<THREE.InstancedMesh | null>(null);
  const midCrownInstRef = useRef<THREE.InstancedMesh | null>(null);
  const topCrownInstRef = useRef<THREE.InstancedMesh | null>(null);
  const mistGroupRef = useRef<THREE.Group | null>(null);

  // Rolling terrain surface mesh + scenic winding highland pass
  const { terrainGeo, roadGeo } = useMemo(() => {
    const radialSegs = 64;
    const rings = 34;
    const radius = 4.22;
    const positions: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];

    const lowGrass = new THREE.Color("#496d44");
    const highSlope = new THREE.Color("#3b5f3d");
    const roadDust = new THREE.Color("#b4a890");

    positions.push(0, getYenMinhHeight(0, 0), 0);
    colors.push(lowGrass.r, lowGrass.g, lowGrass.b);

    for (let ring = 1; ring <= rings; ring++) {
      const rr = (ring / rings) * radius;
      for (let seg = 0; seg < radialSegs; seg++) {
        const angle = (seg / radialSegs) * Math.PI * 2;
        const x = Math.cos(angle) * rr;
        const z = Math.sin(angle) * rr;
        const y = getYenMinhHeight(x, z);
        positions.push(x, y, z);

        const roadZ = Math.sin(x * 0.65) * 0.85;
        const distToRoad = Math.abs(z - roadZ);
        const c = new THREE.Color();
        if (distToRoad < 0.24) {
          c.copy(roadDust);
        } else {
          c.copy(lowGrass).lerp(highSlope, THREE.MathUtils.clamp(y / 1.8, 0, 1));
        }
        colors.push(c.r, c.g, c.b);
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

    const customTerrain = new THREE.BufferGeometry();
    customTerrain.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    customTerrain.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    customTerrain.setIndex(indices);
    customTerrain.computeVertexNormals();

    // Winding highland pass ribbon
    const roadPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 28; i++) {
      const x = -3.45 + (i / 28) * 6.9;
      const z = Math.sin(x * 0.65) * 0.85;
      if (Math.hypot(x, z) <= 3.92) {
        roadPts.push(new THREE.Vector3(x, getYenMinhHeight(x, z) + 0.04, z));
      }
    }
    const curve = new THREE.CatmullRomCurve3(roadPts);
    const roadTube = new THREE.TubeGeometry(curve, 52, 0.12, 6, false);
    roadTube.scale(1, 0.16, 1);

    return { terrainGeo: customTerrain, roadGeo: roadTube };
  }, []);

  // Deterministic placement of 280 towering pine trees across the undulating hills
  const treeTransforms = useMemo(() => {
    const rand = createSeededRandom(32026);
    const list: Array<{
      x: number;
      y: number;
      z: number;
      scaleH: number;
      scaleR: number;
      rotY: number;
      colorHex: string;
    }> = [];
    const foliagePalette = [
      "#1b4c39",
      "#215841",
      "#184231",
      "#296448",
      "#1e513c",
      "#2f6c4f",
    ];

    let guard = 0;
    while (list.length < PINE_TREE_COUNT && guard < 4000) {
      guard++;
      const angle = rand() * Math.PI * 2;
      const radius = Math.sqrt(rand()) * 3.88;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      // Leave clear scenic highway corridor through the pine valley
      const roadZ = Math.sin(x * 0.65) * 0.85;
      if (Math.abs(z - roadZ) < 0.38) continue;

      const y = getYenMinhHeight(x, z);
      const scaleH = 0.72 + rand() * 0.82;
      const scaleR = 0.75 + rand() * 0.45;
      list.push({
        x,
        y,
        z,
        scaleH,
        scaleR,
        rotY: rand() * Math.PI * 2,
        colorHex: foliagePalette[Math.floor(rand() * foliagePalette.length)],
      });
    }
    return list;
  }, []);

  // Populate all 4 InstancedMesh buffers once (keeps mobile rendering at ~4 draw calls!)
  useEffect(() => {
    const trunkMesh = trunkInstRef.current;
    const lowerMesh = lowerCrownInstRef.current;
    const midMesh = midCrownInstRef.current;
    const topMesh = topCrownInstRef.current;
    if (!trunkMesh || !lowerMesh || !midMesh || !topMesh) return;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    treeTransforms.forEach((tree, idx) => {
      // Trunk
      const trunkH = 0.44 * tree.scaleH;
      dummy.position.set(tree.x, tree.y + trunkH * 0.5 - 0.04, tree.z);
      dummy.rotation.set(0, tree.rotY, 0);
      dummy.scale.set(tree.scaleR, tree.scaleH, tree.scaleR);
      dummy.updateMatrix();
      trunkMesh.setMatrixAt(idx, dummy.matrix);

      // Lower pine tier
      dummy.position.set(tree.x, tree.y + 0.48 * tree.scaleH, tree.z);
      dummy.scale.set(tree.scaleR, tree.scaleH, tree.scaleR);
      dummy.updateMatrix();
      lowerMesh.setMatrixAt(idx, dummy.matrix);

      // Mid pine tier
      dummy.position.set(tree.x, tree.y + 0.76 * tree.scaleH, tree.z);
      dummy.scale.set(tree.scaleR * 0.8, tree.scaleH * 0.92, tree.scaleR * 0.8);
      dummy.updateMatrix();
      midMesh.setMatrixAt(idx, dummy.matrix);

      // Top spire tier
      dummy.position.set(tree.x, tree.y + 1.03 * tree.scaleH, tree.z);
      dummy.scale.set(tree.scaleR * 0.56, tree.scaleH * 0.82, tree.scaleR * 0.56);
      dummy.updateMatrix();
      topMesh.setMatrixAt(idx, dummy.matrix);

      color.set(tree.colorHex);
      lowerMesh.setColorAt(idx, color);
      midMesh.setColorAt(idx, color.clone().offsetHSL(0, 0.02, 0.03));
      topMesh.setColorAt(idx, color.clone().offsetHSL(0, 0.03, 0.06));
    });

    [trunkMesh, lowerMesh, midMesh, topMesh].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
  }, [treeTransforms]);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      roadGeo.dispose();
    };
  }, [terrainGeo, roadGeo]);

  // Gently drift early-morning highland mist across the pine canopy
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (mistGroupRef.current) {
      mistGroupRef.current.rotation.y = t * 0.055;
      mistGroupRef.current.position.y = 0.85 + Math.sin(t * 0.7) * 0.08;
    }
  });

  return (
    <group position={[0, -0.7, 0]}>
      <DioramaPlinth radius={4.35} y={-0.12} soilColor="#4d4436" />

      {/* Undulating highland hills */}
      <mesh geometry={terrainGeo} receiveShadow castShadow>
        <meshStandardMaterial vertexColors roughness={0.94} flatShading />
      </mesh>

      {/* Scenic mountain pass road */}
      <mesh geometry={roadGeo} receiveShadow>
        <meshStandardMaterial color="#bfb49e" roughness={0.94} />
      </mesh>

      {/* 280 High-FPS Instanced Pine Trees (Trunks + 3 Evergreen Tiers) */}
      <instancedMesh
        ref={trunkInstRef}
        args={[undefined, undefined, treeTransforms.length]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.02, 0.034, 0.44, 5]} />
        <meshStandardMaterial color="#5c402c" roughness={0.94} />
      </instancedMesh>

      <instancedMesh
        ref={lowerCrownInstRef}
        args={[undefined, undefined, treeTransforms.length]}
        castShadow
        receiveShadow
      >
        <coneGeometry args={[0.24, 0.56, 6]} />
        <meshStandardMaterial roughness={0.86} flatShading />
      </instancedMesh>

      <instancedMesh
        ref={midCrownInstRef}
        args={[undefined, undefined, treeTransforms.length]}
        castShadow
        receiveShadow
      >
        <coneGeometry args={[0.22, 0.52, 6]} />
        <meshStandardMaterial roughness={0.85} flatShading />
      </instancedMesh>

      <instancedMesh
        ref={topCrownInstRef}
        args={[undefined, undefined, treeTransforms.length]}
        castShadow
      >
        <coneGeometry args={[0.18, 0.48, 6]} />
        <meshStandardMaterial roughness={0.84} flatShading />
      </instancedMesh>

      {/* Drifting morning pine-forest mist ribbons */}
      <group ref={mistGroupRef} position={[0, 0.85, 0]}>
        {[
          { pos: [-1.7, 0.15, 0.65] as [number, number, number], scale: [1.5, 0.18, 0.72] as [number, number, number] },
          { pos: [1.55, 0.22, -0.75] as [number, number, number], scale: [1.65, 0.18, 0.78] as [number, number, number] },
          { pos: [0.1, -0.05, 1.55] as [number, number, number], scale: [1.45, 0.16, 0.65] as [number, number, number] },
          { pos: [-0.45, 0.32, -1.6] as [number, number, number], scale: [1.5, 0.2, 0.7] as [number, number, number] },
        ].map((cloud, idx) => (
          <mesh key={idx} position={cloud.pos} scale={cloud.scale}>
            <sphereGeometry args={[0.78, 14, 10]} />
            <meshStandardMaterial
              color="#faf7f0"
              transparent
              opacity={0.27}
              roughness={1}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
