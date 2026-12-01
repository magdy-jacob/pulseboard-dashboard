'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls, RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';

const DAY_LABELS = ['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'];

function Bar({ x, height, label, value }: { x: number; height: number; label: string; value: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const target = Math.max(height, 0.08);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.scale.y = THREE.MathUtils.damp(ref.current.scale.y, target, 4, delta);
    ref.current.position.y = (ref.current.scale.y - 1) / 2;
  });
  return (
    <group position={[x, 0, 0]}>
      <Float speed={2} rotationIntensity={0} floatIntensity={0.12}>
        <RoundedBox ref={ref} args={[0.62, 1, 0.62]} radius={0.08} smoothness={4} scale={[1, 0.01, 1]}>
          <meshStandardMaterial color="#f97316" metalness={0.35} roughness={0.3} />
        </RoundedBox>
      </Float>
      <Text position={[0, -0.75, 0]} fontSize={0.22} color="#a1a1aa" anchorX="center">
        {label}
      </Text>
      {value > 0 && (
        <Text position={[0, target + 0.35, 0]} fontSize={0.2} color="#f97316" anchorX="center">
          {`$${value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value}`}
        </Text>
      )}
    </group>
  );
}

export default function WeeklyScene({ values }: { values: number[] }) {
  const max = Math.max(...values, 1);
  return (
    <Canvas camera={{ position: [0, 2.6, 5.4], fov: 42 }} dpr={[1, 1.5]}>
      <ambientLight intensity={0.7} />
      <spotLight position={[5, 8, 5]} angle={0.5} intensity={1.6} color="#fdba74" />
      <pointLight position={[-5, 3, -3]} intensity={0.6} color="#f97316" />
      <group rotation={[0, 0.35, 0]}>
        {values.map((v, i) => (
          <Bar
            key={i}
            x={(i - 3) * 0.85}
            height={(v / max) * 2.2}
            label={DAY_LABELS[i] ?? ''}
            value={v}
          />
        ))}
      </group>
      <ContactShadows position={[0, -0.55, 0]} opacity={0.45} blur={2.4} color="#c2410c" />
      <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={0.6} maxPolarAngle={1.35} />
    </Canvas>
  );
}
