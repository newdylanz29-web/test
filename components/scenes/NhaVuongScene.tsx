"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createSeededRandom, DioramaPlinth } from "@/components/scenes/shared";

function createYinYangTileTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#3f403f";
    ctx.fillRect(0, 0, 256, 256);

    // Repeating ribbed yin-yang clay roof channels
    for (let x = 0; x < 256; x += 16) {
      ctx.fillStyle = "#52514e";
      ctx.fillRect(x, 0, 7, 256);
      ctx.fillStyle = "#2d2e2e";
      ctx.fillRect(x + 7, 0, 5, 256);
    }

    // Horizontal overlapping tile courses
    ctx.fillStyle = "rgba(22, 22, 20, 0.35)";
    for (let y = 0; y < 256; y += 24) {
      ctx.fillRect(0, y, 256, 3);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

interface TimberWingProps {
  position: [number, number, number];
  rotationY?: number;
  width: number;
  depth: number;
  height?: number;
  roofTexture: THREE.CanvasTexture;
}

/**
 * Traditional two-story wooden hall (nhà gỗ 2 tầng) with blue-stone lower base,
 * carved pinewood upper gallery balcony, and layered yin-yang clay pitched roof.
 */
function TimberWing({
  position,
  rotationY = 0,
  width,
  depth,
  height = 1.24,
  roofTexture,
}: TimberWingProps) {
  const lowerH = height * 0.46;
  const upperH = height * 0.54;
  const roofSlopeAngle = 0.46;
  const slopeDepth = depth * 0.66;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Blue-grey stone foundation wall */}
      <mesh position={[0, lowerH * 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, lowerH, depth]} />
        <meshStandardMaterial color="#737d82" roughness={0.9} />
      </mesh>

      {/* Upper timber story */}
      <mesh position={[0, lowerH + upperH * 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[width - 0.08, upperH, depth - 0.08]} />
        <meshStandardMaterial color="#5d3f28" roughness={0.85} />
      </mesh>

      {/* Courtyard-facing wooden balcony railing & timber columns */}
      <mesh
        position={[0, lowerH + 0.14, depth * 0.5 + 0.03]}
        castShadow
      >
        <boxGeometry args={[width - 0.12, 0.2, 0.05]} />
        <meshStandardMaterial color="#734f33" roughness={0.85} />
      </mesh>
      {[-0.38, -0.13, 0.13, 0.38].map((frac, idx) => (
        <mesh
          key={idx}
          position={[frac * width, lowerH + upperH * 0.5, depth * 0.5 + 0.02]}
          castShadow
        >
          <cylinderGeometry args={[0.024, 0.028, upperH, 6]} />
          <meshStandardMaterial color="#4b301d" roughness={0.88} />
        </mesh>
      ))}

      {/* Lower eave skirt (mái hiên tầng 1) */}
      <mesh
        position={[0, lowerH + 0.04, depth * 0.5 + 0.14]}
        rotation={[0.35, 0, 0]}
        castShadow
      >
        <boxGeometry args={[width + 0.16, 0.05, 0.34]} />
        <meshStandardMaterial map={roofTexture} roughness={0.84} />
      </mesh>

      {/* Layered upper yin-yang tiled pitched roof */}
      <group position={[0, height + 0.12, 0]}>
        <mesh
          position={[0, 0.05, depth * 0.28]}
          rotation={[roofSlopeAngle, 0, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width + 0.3, 0.07, slopeDepth]} />
          <meshStandardMaterial map={roofTexture} roughness={0.84} />
        </mesh>
        <mesh
          position={[0, 0.05, -depth * 0.28]}
          rotation={[-roofSlopeAngle, 0, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width + 0.3, 0.07, slopeDepth]} />
          <meshStandardMaterial map={roofTexture} roughness={0.84} />
        </mesh>
        {/* Curved roof ridge beam */}
        <mesh position={[0, 0.22, 0]} castShadow>
          <boxGeometry args={[width + 0.34, 0.08, 0.09]} />
          <meshStandardMaterial color="#303231" roughness={0.82} />
        </mesh>
      </group>
    </group>
  );
}

export function NhaVuongScene() {
  const cedarTrunkRef = useRef<THREE.InstancedMesh | null>(null);
  const cedarCrown1Ref = useRef<THREE.InstancedMesh | null>(null);
  const cedarCrown2Ref = useRef<THREE.InstancedMesh | null>(null);

  const roofTexture = useMemo(() => createYinYangTileTexture(), []);

  // Tall stately Sa Mộc cedar trees encircling the mansion perimeter
  const cedars = useMemo(() => {
    const rand = createSeededRandom(51920);
    const list: Array<{ x: number; z: number; h: number; r: number }> = [];
    const total = 34;
    for (let i = 0; i < total; i++) {
      const angle = (i / total) * Math.PI * 2 + (rand() - 0.5) * 0.12;
      // Leave clear axial entrance path in front of the stone main gate (z > 0, x near 0)
      if (Math.sin(angle) > 0.72 && Math.abs(Math.cos(angle)) < 0.36) continue;
      const dist = 2.85 + rand() * 0.95;
      list.push({
        x: Math.cos(angle) * dist,
        z: Math.sin(angle) * dist,
        h: 1.55 + rand() * 1.05,
        r: 0.78 + rand() * 0.35,
      });
    }
    return list;
  }, []);

  useEffect(() => {
    return () => {
      roofTexture.dispose();
    };
  }, [roofTexture]);

  useEffect(() => {
    const tMesh = cedarTrunkRef.current;
    const c1Mesh = cedarCrown1Ref.current;
    const c2Mesh = cedarCrown2Ref.current;
    if (!tMesh || !c1Mesh || !c2Mesh) return;

    const dummy = new THREE.Object3D();
    cedars.forEach((tree, idx) => {
      dummy.position.set(tree.x, tree.h * 0.35, tree.z);
      dummy.scale.set(tree.r, tree.h, tree.r);
      dummy.updateMatrix();
      tMesh.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(tree.x, tree.h * 0.68, tree.z);
      dummy.scale.set(tree.r, tree.h * 0.7, tree.r);
      dummy.updateMatrix();
      c1Mesh.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(tree.x, tree.h * 1.02, tree.z);
      dummy.scale.set(tree.r * 0.7, tree.h * 0.62, tree.r * 0.7);
      dummy.updateMatrix();
      c2Mesh.setMatrixAt(idx, dummy.matrix);
    });
    [tMesh, c1Mesh, c2Mesh].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
    });
  }, [cedars]);

  return (
    <group position={[0, -0.58, 0]}>
      <DioramaPlinth radius={4.35} y={-0.14} soilColor="#58615b" />

      {/* Sa Phin Valley verdant floor */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <cylinderGeometry args={[4.2, 4.24, 0.14, 56]} />
        <meshStandardMaterial color="#587447" roughness={0.93} />
      </mesh>

      {/* Raised blue-stone fortified estate terrace */}
      <mesh position={[0, 0.22, -0.05]} castShadow receiveShadow>
        <boxGeometry args={[4.45, 0.3, 4.15]} />
        <meshStandardMaterial color="#878e91" roughness={0.9} />
      </mesh>

      {/* Inner stone-paved courtyards (Sân lát đá xanh) */}
      <mesh position={[0, 0.38, -0.05]} receiveShadow>
        <boxGeometry args={[3.9, 0.04, 3.6]} />
        <meshStandardMaterial color="#b4aea2" roughness={0.92} />
      </mesh>

      {/* ENCLOSED BLUE-STONE PERIMETER WALLS (Tường trình đá xanh xám) */}
      {/* Back stone wall */}
      <mesh position={[0, 0.82, -2.02]} castShadow receiveShadow>
        <boxGeometry args={[4.38, 0.92, 0.18]} />
        <meshStandardMaterial color="#707b80" roughness={0.9} />
      </mesh>
      {/* Left & right perimeter walls */}
      {[-2.12, 2.12].map((wx) => (
        <mesh key={wx} position={[wx, 0.82, -0.05]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 0.92, 4.02]} />
          <meshStandardMaterial color="#707b80" roughness={0.9} />
        </mesh>
      ))}
      {/* Front perimeter walls flanking the main stone gate */}
      {[-1.32, 1.32].map((fx) => (
        <mesh key={fx} position={[fx, 0.82, 1.92]} castShadow receiveShadow>
          <boxGeometry args={[1.68, 0.92, 0.18]} />
          <meshStandardMaterial color="#707b80" roughness={0.9} />
        </mesh>
      ))}

      {/* FOUR-SIDED ENCLOSED COURTYARD COMPLEX (Tứ hợp viện 2 tầng) */}
      {/* Rear Main Hall (Hậu dinh) */}
      <TimberWing
        position={[0, 0.38, -1.36]}
        width={3.1}
        depth={0.92}
        height={1.34}
        roofTexture={roofTexture}
      />

      {/* Central Dividing Hall (Trung dinh) */}
      <TimberWing
        position={[0, 0.38, -0.08]}
        width={2.15}
        depth={0.72}
        height={1.18}
        roofTexture={roofTexture}
      />

      {/* Left Wing Gallery */}
      <TimberWing
        position={[-1.45, 0.38, -0.05]}
        rotationY={Math.PI / 2}
        width={2.5}
        depth={0.78}
        height={1.2}
        roofTexture={roofTexture}
      />

      {/* Right Wing Gallery */}
      <TimberWing
        position={[1.45, 0.38, -0.05]}
        rotationY={-Math.PI / 2}
        width={2.5}
        depth={0.78}
        height={1.2}
        roofTexture={roofTexture}
      />

      {/* Front Wing Pavilion (Tiền dinh flanking wings) */}
      <TimberWing
        position={[-1.12, 0.38, 1.24]}
        width={1.28}
        depth={0.64}
        height={1.06}
        roofTexture={roofTexture}
      />
      <TimberWing
        position={[1.12, 0.38, 1.24]}
        width={1.28}
        depth={0.64}
        height={1.06}
        roofTexture={roofTexture}
      />

      {/* Two Rear Stone Defensive Watchtowers (Chòi canh đá 2 góc hậu dinh) */}
      {[-1.78, 1.78].map((tx) => (
        <group key={tx} position={[tx, 0.38, -1.62]}>
          <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.72, 1.9, 0.72]} />
            <meshStandardMaterial color="#6d787d" roughness={0.9} />
          </mesh>
          {/* Upper wooden lookout */}
          <mesh position={[0, 1.66, 0]} castShadow>
            <boxGeometry args={[0.64, 0.44, 0.64]} />
            <meshStandardMaterial color="#583a24" roughness={0.86} />
          </mesh>
          {/* Pyramidal yin-yang tiled watchtower cap */}
          <mesh position={[0, 2.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.66, 0.5, 4]} />
            <meshStandardMaterial map={roofTexture} roughness={0.84} />
          </mesh>
        </group>
      ))}

      {/* GRAND BLUE-STONE MAIN ENTRANCE GATE (Cổng chính bằng đá) */}
      <group position={[0, 0.38, 1.94]}>
        {/* Left & right carved stone gate pillars */}
        {[-0.44, 0.44].map((gx) => (
          <mesh key={gx} position={[gx, 0.58, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.3, 1.16, 0.38]} />
            <meshStandardMaterial color="#6a757a" roughness={0.88} />
          </mesh>
        ))}
        {/* Carved stone lintel */}
        <mesh position={[0, 1.12, 0]} castShadow>
          <boxGeometry args={[1.28, 0.24, 0.44]} />
          <meshStandardMaterial color="#7d888d" roughness={0.86} />
        </mesh>
        {/* Double wooden gate leaves */}
        <mesh position={[0, 0.46, -0.02]}>
          <boxGeometry args={[0.58, 0.9, 0.08]} />
          <meshStandardMaterial color="#4e321e" roughness={0.88} />
        </mesh>
        {/* Layered yin-yang tiled gate roof */}
        <mesh position={[0, 1.38, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.96, 0.42, 4]} />
          <meshStandardMaterial map={roofTexture} roughness={0.84} />
        </mesh>
        {/* Stone entrance steps descending to valley path */}
        {[0, 1, 2, 3].map((step) => (
          <mesh
            key={step}
            position={[0, -0.06 - step * 0.08, 0.34 + step * 0.2]}
            receiveShadow
          >
            <boxGeometry args={[1.08 + step * 0.08, 0.08, 0.22]} />
            <meshStandardMaterial color="#9c998f" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* Tall Sa Mộc Cedar Trees Surrounding the Mansion (InstancedMesh) */}
      <instancedMesh
        ref={cedarTrunkRef}
        args={[undefined, undefined, cedars.length]}
        castShadow
      >
        <cylinderGeometry args={[0.032, 0.055, 0.72, 6]} />
        <meshStandardMaterial color="#583c28" roughness={0.94} />
      </instancedMesh>
      <instancedMesh
        ref={cedarCrown1Ref}
        args={[undefined, undefined, cedars.length]}
        castShadow
      >
        <coneGeometry args={[0.32, 1.15, 7]} />
        <meshStandardMaterial color="#25523b" roughness={0.88} flatShading />
      </instancedMesh>
      <instancedMesh
        ref={cedarCrown2Ref}
        args={[undefined, undefined, cedars.length]}
        castShadow
      >
        <coneGeometry args={[0.24, 0.92, 7]} />
        <meshStandardMaterial color="#2f6146" roughness={0.86} flatShading />
      </instancedMesh>
    </group>
  );
}
