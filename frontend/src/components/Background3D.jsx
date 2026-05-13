import { useRef, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sphere, Float, Stars } from "@react-three/drei";
import * as THREE from "three";
import { useTheme } from "../context/ThemeContext";

function NetworkScene() {
  const groupRef = useRef();
  const { darkMode } = useTheme();
  const mouseX = useRef(0);
  const mouseY = useRef(0);
  const targetRotY = useRef(0);
  const targetRotX = useRef(0);

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouseX.current = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY.current = (e.clientY / window.innerHeight) * 2 - 1;
      targetRotY.current = mouseX.current * 0.3;
      targetRotX.current = mouseY.current * 0.2;
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y +=
        (targetRotY.current - groupRef.current.rotation.y) * 0.05;
      groupRef.current.rotation.x +=
        (targetRotX.current - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.y += 0.0005;
    }
  });

  const ambientIntensity = darkMode ? 0.3 : 0.6;
  const mainLightColor = darkMode ? "#3b82f6" : "#fbbf24";
  const mainLightIntensity = darkMode ? 0.8 : 1.0;
  const backLightColor = darkMode ? "#8b5cf6" : "#60a5fa";
  const backLightIntensity = darkMode ? 0.5 : 0.6;
  const nodeEmissiveIntensity = darkMode ? 0.3 : 0.1;
  const lineColor = darkMode ? "#3b82f6" : "#c084fc";
  const lineOpacity = darkMode ? 0.4 : 0.5;
  const starCount = darkMode ? 1200 : 600;

  const nodes = useRef([]);
  if (nodes.current.length === 0) {
    for (let i = 0; i < 35; i++) {
      nodes.current.push({
        position: [
          (Math.random() - 0.5) * 18,
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 16 - 8,
        ],
        color: `hsl(${210 + Math.random() * 60}, 70%, 60%)`,
      });
    }
  }

  const lines = useRef([]);
  if (lines.current.length === 0) {
    for (let i = 0; i < 25; i++) {
      const a = nodes.current[i % nodes.current.length];
      const b = nodes.current[(i + 7) % nodes.current.length];
      lines.current.push({ start: a.position, end: b.position });
    }
  }

  return (
    <group ref={groupRef}>
      <ambientLight intensity={ambientIntensity} />
      <pointLight
        position={[10, 10, 10]}
        color={mainLightColor}
        intensity={mainLightIntensity}
      />
      <pointLight
        position={[-8, -4, 6]}
        color={backLightColor}
        intensity={backLightIntensity}
      />
      <pointLight position={[5, 5, -8]} color="#f472b6" intensity={0.2} />

      {nodes.current.map((node, idx) => (
        <Float
          key={idx}
          speed={0.4}
          rotationIntensity={0.2}
          floatIntensity={0.3}
        >
          <Sphere args={[0.18, 16, 16]} position={node.position}>
            <meshStandardMaterial
              color={node.color}
              emissive={mainLightColor}
              emissiveIntensity={nodeEmissiveIntensity}
              metalness={0.6}
              roughness={0.3}
            />
          </Sphere>
        </Float>
      ))}

      {lines.current.map((line, idx) => {
        const points = [
          new THREE.Vector3(...line.start),
          new THREE.Vector3(...line.end),
        ];
        return (
          <line key={`line-${idx}`}>
            <bufferGeometry attach="geometry" setFromPoints={points} />
            <lineBasicMaterial
              attach="material"
              color={lineColor}
              transparent
              opacity={lineOpacity}
            />
          </line>
        );
      })}

      <Stars
        radius={60}
        depth={50}
        count={starCount}
        factor={4}
        saturation={0}
        fade
        speed={0.6}
      />
    </group>
  );
}

export default function Background3D() {
  const [hasGl, setHasGl] = useState(true);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl");
    if (!gl) setHasGl(false);
  }, []);

  // Recover from context loss by remounting the canvas
  useEffect(() => {
    const handleContextLost = (e) => {
      e.preventDefault();
      console.warn("WebGL context lost – remounting canvas");
      setKey((prev) => prev + 1);
    };
    const canvas = document.querySelector("canvas");
    if (canvas) {
      canvas.addEventListener("webglcontextlost", handleContextLost);
    }
    return () => {
      if (canvas)
        canvas.removeEventListener("webglcontextlost", handleContextLost);
    };
  }, []);

  if (!hasGl) return null;

  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <Canvas
        key={key}
        camera={{ position: [0, 2, 14], fov: 50 }}
        dpr={[1, 1.5]}
      >
        <NetworkScene />
      </Canvas>
    </div>
  );
}
