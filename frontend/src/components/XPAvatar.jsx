import { useRef, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  OrbitControls,
  Sphere,
  Float,
  Text3D,
  Ring,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";

const getXPLevel = (xp) => {
  if (xp >= 2000) return "legend";
  if (xp >= 1000) return "advanced";
  if (xp >= 500) return "intermediate";
  if (xp >= 100) return "beginner";
  return "rookie";
};

const getColor = (xp) => {
  const level = getXPLevel(xp);
  switch (level) {
    case "rookie":
      return "#9ca3af"; // grey
    case "beginner":
      return "#3b82f6"; // blue
    case "intermediate":
      return "#8b5cf6"; // purple
    case "advanced":
      return "#f59e0b"; // orange
    case "legend":
      return "#fbbf24"; // gold
    default:
      return "#3b82f6";
  }
};

const getScale = (xp) => {
  return 0.8 + xp / 3000; // max 1.5 at 3000 XP
};

const Crown = () => (
  <group position={[0, 0.8, 0]}>
    <Sphere args={[0.25, 16, 16]} position={[0, 0.2, 0]}>
      <meshStandardMaterial
        color="#fbbf24"
        emissive="#f59e0b"
        emissiveIntensity={0.5}
      />
    </Sphere>
    {[-0.2, 0, 0.2].map((x, i) => (
      <mesh key={i} position={[x, 0.5, 0]}>
        <coneGeometry args={[0.1, 0.3, 8]} />
        <meshStandardMaterial color="#fbbf24" />
      </mesh>
    ))}
  </group>
);

const OrbitingParticle = ({ radius, speed, color }) => {
  const ref = useRef();
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * speed;
    ref.current.position.x = Math.cos(t) * radius;
    ref.current.position.z = Math.sin(t) * radius;
    ref.current.position.y = Math.sin(t * 1.5) * 0.3;
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.08, 8, 8]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.4}
      />
    </mesh>
  );
};

export default function XPAvatar({ xp = 0, size = "medium" }) {
  const [scaleVal, setScaleVal] = useState(1);
  const color = getColor(xp);
  const scale = getScale(xp);
  const level = getXPLevel(xp);
  const showCrown = level === "legend";
  const showParticles =
    level === "intermediate" || level === "advanced" || level === "legend";

  useEffect(() => {
    setScaleVal(scale);
  }, [scale]);

  const avatarSize = size === "large" ? 250 : size === "small" ? 150 : 200;

  return (
    <div style={{ height: avatarSize, width: avatarSize, margin: "0 auto" }}>
      <Canvas camera={{ position: [0, 1, 3], fov: 40 }}>
        <ambientLight intensity={0.6} />
        <pointLight position={[2, 3, 4]} intensity={1} />
        <pointLight position={[-2, 1, -1]} color={color} intensity={0.5} />
        <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.8}>
          <group scale={[scaleVal, scaleVal, scaleVal]}>
            {/* Core shape */}
            <mesh>
              <dodecahedronGeometry args={[0.6, 0]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={0.3}
                metalness={0.7}
                roughness={0.2}
              />
            </mesh>
            {/* Glow ring */}
            <Ring
              position={[0, -0.2, 0]}
              args={[0.8, 0.95, 32]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <meshStandardMaterial
                color={color}
                emissive={color}
                transparent
                opacity={0.5}
                side={THREE.DoubleSide}
              />
            </Ring>
          </group>
        </Float>
        {showCrown && <Crown />}
        {showParticles && (
          <>
            <OrbitingParticle radius={1.2} speed={0.8} color="#60a5fa" />
            <OrbitingParticle radius={1.4} speed={0.5} color="#fbbf24" />
            <OrbitingParticle radius={1.0} speed={1.2} color="#c084fc" />
          </>
        )}
        <Sparkles
          count={showParticles ? 50 : 20}
          scale={2}
          size={0.1}
          color={color}
          opacity={0.4}
        />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={1}
        />
      </Canvas>
      {size !== "small" && (
        <div
          className="text-center mt-2 text-sm font-semibold"
          style={{ color }}
        >
          {level.toUpperCase()} • {xp} XP
        </div>
      )}
    </div>
  );
}
