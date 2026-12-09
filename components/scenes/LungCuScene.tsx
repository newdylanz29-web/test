"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createSeededRandom, DioramaPlinth } from "@/components/scenes/shared";

function createVietnamFlagTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Rich crimson flag field
    const grad = ctx.createLinearGradient(0, 0, 512, 340);
    grad.addColorStop(0, "#cf1e18");
    grad.addColorStop(0.5, "#c51b15");
    grad.addColorStop(1, "#b41712");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 340);

    // Subtle woven fabric texture lines
    ctx.fillStyle = "rgba(255,255,255,0.03)";
    for (let y = 0; y < 340; y += 6) {
      ctx.fillRect(0, y, 512, 1);
    }

    // Crisp 5-pointed golden star
    ctx.fillStyle = "#fcd835";
    ctx.beginPath();
    const cx = 256;
    const cy = 170;
    const outerR = 92;
    const innerR = 35.5;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / 5 - Math.PI / 2;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createDongSonReliefTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#8a6227";
    ctx.fillRect(0, 0, 256, 256);

    const cx = 128;
    const cy = 128;

    // Concentric bronze drum bands
    const rings = [116, 102, 82, 62, 36];
    rings.forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = idx % 2 === 0 ? "#d9a954" : "#5e4118";
      ctx.lineWidth = idx === 0 ? 7 : 4;
      ctx.stroke();
    });

    // 14-ray Dong Son central sun star
    ctx.fillStyle = "#e3b861";
    ctx.beginPath();
    const rays = 14;
    for (let i = 0; i < rays * 2; i++) {
      const r = i % 2 === 0 ? 54 : 22;
      const angle = (i * Math.PI) / rays;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    // Stylized radial notches mimicking Lac bird frieze
    ctx.strokeStyle = "#cfa04d";
    ctx.lineWidth = 3;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 86, cy + Math.sin(a) * 86);
      ctx.lineTo(cx + Math.cos(a) * 98, cy + Math.sin(a) * 98);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function LungCuScene() {
  const flagGeoRef = useRef<THREE.PlaneGeometry | null>(null);

  const { flagGeo, basePositions, flagTexture, reliefTexture, rockyOutcrops, stairs } =
    useMemo(() => {
      const rand = createSeededRandom(1470);

      // Subdivided plane anchored cleanly at x = 0 (hoist edge attached to flagpole mast)
      const plane = new THREE.PlaneGeometry(1.85, 1.22, 28, 16);
      plane.translate(0.925, 0, 0);
      const original = new Float32Array(plane.attributes.position.array);

      // Rugged Dragon Mountain karst rock boulders around summit base
      const rocks: Array<{
        pos: [number, number, number];
        scale: [number, number, number];
        rot: [number, number, number];
        color: string;
      }> = [];
      const rockColors = ["#5b665f", "#68726b", "#4e5952", "#757e78"];
      for (let i = 0; i < 22; i++) {
        const angle = (i / 22) * Math.PI * 2 + (rand() - 0.5) * 0.2;
        // Leave stairway ascent path clear on front-right face (around angle ~ 1.45 rad)
        if (Math.abs(angle - 1.5) < 0.34) continue;
        const dist = 2.05 + rand() * 1.45;
        const y = 0.25 + (3.6 - dist) * 0.32;
        rocks.push({
          pos: [Math.cos(angle) * dist, y, Math.sin(angle) * dist],
          scale: [0.32 + rand() * 0.36, 0.28 + rand() * 0.42, 0.3 + rand() * 0.34],
          rot: [rand() * 0.5, rand() * Math.PI, rand() * 0.5],
          color: rockColors[i % rockColors.length],
        });
      }

      // Stepped stone staircase climbing Dragon Mountain up to the observation plaza
      const steps: Array<{ y: number; z: number }> = [];
      const stepCount = 14;
      for (let i = 0; i < stepCount; i++) {
        const t = i / (stepCount - 1);
        steps.push({
          y: 0.12 + t * 1.38,
          z: 3.35 - t * 1.62,
        });
      }

      return {
        flagGeo: plane,
        basePositions: original,
        flagTexture: createVietnamFlagTexture(),
        reliefTexture: createDongSonReliefTexture(),
        rockyOutcrops: rocks,
        stairs: steps,
      };
    }, []);

  useEffect(() => {
    flagGeoRef.current = flagGeo;
    return () => {
      flagGeo.dispose();
      flagTexture.dispose();
      reliefTexture.dispose();
    };
  }, [flagGeo, flagTexture, reliefTexture]);

  // Continuous vertex-wave animation for the 54 m² national flag rippling in highland wind
  useFrame(({ clock }) => {
    const geo = flagGeoRef.current;
    if (!geo) return;
    const elapsed = clock.getElapsedTime();
    const posAttr = geo.attributes.position;

    for (let i = 0; i < posAttr.count; i++) {
      const bx = basePositions[i * 3];
      const by = basePositions[i * 3 + 1];
      const ratio = bx / 1.85; // 0 at mast -> 1 at fluttering tip
      const primaryWave = Math.sin(bx * 3.8 - elapsed * 4.6) * 0.14 * Math.pow(ratio, 1.15);
      const secondaryRipple =
        Math.sin(bx * 7.2 + by * 3.6 - elapsed * 6.8) * 0.036 * ratio;
      const verticalFlutter =
        Math.cos(bx * 3.2 - elapsed * 4.0) * 0.028 * Math.pow(ratio, 1.35);

      posAttr.setZ(i, primaryWave + secondaryRipple);
      posAttr.setY(i, by + verticalFlutter);
    }

    posAttr.needsUpdate = true;
    geo.computeVertexNormals();
  });

  // 8 octagonal facets for bronze drum reliefs & observation deck balustrades
  const octagonAngles = useMemo(
    () => Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2 + Math.PI / 8),
    []
  );

  return (
    <group position={[0, -2.15, 0]}>
      <DioramaPlinth radius={4.35} y={-0.12} soilColor="#4e5852" />

      {/* Dragon Mountain (Núi Rồng) layered karst summit */}
      <mesh position={[0, 0.56, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.08, 3.85, 1.25, 12]} />
        <meshStandardMaterial color="#4e6351" roughness={0.94} flatShading />
      </mesh>
      <mesh position={[0, 1.18, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.92, 2.28, 0.55, 8]} />
        <meshStandardMaterial color="#676f6a" roughness={0.9} flatShading />
      </mesh>

      {/* Rugged karst outcrops ringing Dragon Mountain */}
      {rockyOutcrops.map((rock, idx) => (
        <mesh
          key={idx}
          position={rock.pos}
          scale={rock.scale}
          rotation={rock.rot}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={rock.color} roughness={0.93} flatShading />
        </mesh>
      ))}

      {/* Stepped stone staircase climbing up to the observation deck */}
      <group>
        {stairs.map((step, idx) => (
          <mesh
            key={idx}
            position={[0, step.y, step.z]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.88, 0.14, 0.24]} />
            <meshStandardMaterial color="#c9c3b7" roughness={0.86} />
          </mesh>
        ))}
        {/* Stone stairway side balustrades */}
        {[-0.48, 0.48].map((sideX) => (
          <mesh
            key={sideX}
            position={[sideX, 0.92, 2.52]}
            rotation={[0.69, 0, 0]}
            castShadow
          >
            <boxGeometry args={[0.1, 0.24, 2.25]} />
            <meshStandardMaterial color="#b3ada0" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Octagonal Observation Terrace (Đài quan sát) */}
      <mesh position={[0, 1.54, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.78, 1.88, 0.24, 8]} />
        <meshStandardMaterial color="#cfc9bc" roughness={0.84} />
      </mesh>

      {/* Perimeter stone railings around observation deck (leaving stair entry open at front) */}
      {octagonAngles.map((angle, idx) => {
        const x = Math.sin(angle) * 1.66;
        const z = Math.cos(angle) * 1.66;
        // Skip front stair entrance side
        if (z > 1.45 && Math.abs(x) < 0.72) return null;
        return (
          <mesh
            key={idx}
            position={[x, 1.76, z]}
            rotation={[0, angle, 0]}
            castShadow
          >
            <boxGeometry args={[1.25, 0.24, 0.1]} />
            <meshStandardMaterial color="#b8b2a4" roughness={0.84} />
          </mesh>
        );
      })}

      {/* Octagonal Tapered Pedestal with 8 Đông Sơn Bronze Drum Reliefs (Phù điêu chân đế) */}
      <mesh position={[0, 2.08, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.56, 1.18, 0.92, 8]} />
        <meshStandardMaterial color="#979287" roughness={0.8} />
      </mesh>

      {octagonAngles.map((angle, idx) => {
        const radius = 0.88;
        const x = Math.sin(angle) * radius;
        const z = Math.cos(angle) * radius;
        return (
          <group
            key={idx}
            position={[x, 2.06, z]}
            rotation={[0, angle, 0]}
          >
            <mesh rotation={[-0.56, 0, 0]} castShadow>
              <cylinderGeometry args={[0.25, 0.25, 0.05, 24]} />
              <meshStandardMaterial
                map={reliefTexture}
                roughness={0.38}
                metalness={0.62}
              />
            </mesh>
          </group>
        );
      })}

      {/* Sculpted Đông Sơn Bronze Collar Band */}
      <mesh position={[0, 2.6, 0]} castShadow>
        <cylinderGeometry args={[0.58, 0.6, 0.26, 8]} />
        <meshStandardMaterial color="#b98638" roughness={0.38} metalness={0.58} />
      </mesh>

      {/* Sturdy Octagonal Limestone Flagpole Tower Shaft */}
      <mesh position={[0, 3.68, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.5, 1.96, 8]} />
        <meshStandardMaterial color="#dad4c8" roughness={0.76} />
      </mesh>

      {/* Vertical recessed architectural ribs around octagonal shaft */}
      {octagonAngles.map((angle, idx) => (
        <mesh
          key={idx}
          position={[Math.sin(angle) * 0.45, 3.68, Math.cos(angle) * 0.45]}
          rotation={[0, angle, 0]}
        >
          <boxGeometry args={[0.14, 1.62, 0.05]} />
          <meshStandardMaterial color="#6e6a61" roughness={0.88} />
        </mesh>
      ))}

      {/* Upper Viewing Crown & Railings */}
      <mesh position={[0, 4.74, 0]} castShadow>
        <cylinderGeometry args={[0.68, 0.52, 0.2, 16]} />
        <meshStandardMaterial color="#bab4a7" roughness={0.78} />
      </mesh>
      <mesh position={[0, 4.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.64, 0.032, 8, 28]} />
        <meshStandardMaterial color="#6f6a61" roughness={0.6} metalness={0.35} />
      </mesh>

      {/* Stainless Steel Flagpole Mast */}
      <mesh position={[0, 5.75, 0]} castShadow>
        <cylinderGeometry args={[0.038, 0.052, 1.9, 12]} />
        <meshStandardMaterial color="#e5e8eb" roughness={0.28} metalness={0.78} />
      </mesh>
      {/* Golden finial sphere atop mast */}
      <mesh position={[0, 6.72, 0]}>
        <sphereGeometry args={[0.075, 14, 14]} />
        <meshStandardMaterial color="#e6bc55" roughness={0.28} metalness={0.75} />
      </mesh>

      {/* Animated Waving 54 m² Vietnamese National Flag */}
      <mesh
        geometry={flagGeo}
        position={[0.04, 6.02, 0]}
        castShadow
      >
        <meshStandardMaterial
          map={flagTexture}
          roughness={0.62}
          metalness={0.04}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
