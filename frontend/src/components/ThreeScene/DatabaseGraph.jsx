import { Canvas } from "@react-three/fiber";
import { OrbitControls, Text, Box, Line, Sphere } from "@react-three/drei";
import { useState, useEffect } from "react";
import * as THREE from "three";

const TableNode = ({ name, position, color, onClick }) => {
  return (
    <group position={position} onClick={onClick}>
      <Box args={[2.5, 1.2, 2.5]} castShadow receiveShadow>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.4}
          metalness={0.7}
          roughness={0.3}
        />
      </Box>
      <Text
        position={[0, 0.9, 0]}
        fontSize={0.3}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {name}
      </Text>
    </group>
  );
};

const GlowingLine = ({ start, end }) => {
  const points = [
    new THREE.Vector3(start.x, start.y, start.z),
    new THREE.Vector3(end.x, end.y, end.z),
  ];
  return <Line points={points} color="#00ffff" lineWidth={2} dashed={false} />;
};

export default function DatabaseGraph({ tables, relationships, onTableClick }) {
  const [hovered, setHovered] = useState(null);

  const positions = {};
  tables.forEach((table, idx) => {
    const angle = (idx / tables.length) * Math.PI * 2;
    positions[table.name] = {
      x: Math.cos(angle) * 4,
      y: 0,
      z: Math.sin(angle) * 4,
    };
  });

  return (
    <Canvas camera={{ position: [0, 5, 12], fov: 50 }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 5]} intensity={1} />
      <pointLight position={[-5, 2, 3]} color="#ff00ff" intensity={0.5} />
      <OrbitControls enablePan enableZoom enableRotate />
      {tables.map((table) => (
        <TableNode
          key={table.name}
          name={table.name}
          position={[
            positions[table.name].x,
            positions[table.name].y,
            positions[table.name].z,
          ]}
          color="#6a4eff"
          onClick={() => onTableClick(table)}
        />
      ))}
      {relationships.map((rel, idx) => (
        <GlowingLine
          key={idx}
          start={positions[rel.from]}
          end={positions[rel.to]}
        />
      ))}
    </Canvas>
  );
}
