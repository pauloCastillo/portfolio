"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type PointerState = { x: number; y: number };

type SceneContentProps = {
  pointer: React.RefObject<PointerState>;
  scroll: React.RefObject<number>;
};

export default function SceneContent({ pointer, scroll }: SceneContentProps) {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const { gl, scene } = useThree();

  const environment = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
    pmrem.dispose();
    return env;
  }, [gl]);

  useEffect(() => {
    scene.environment = environment.texture;
    return () => {
      scene.environment = null;
      environment.dispose();
    };
  }, [environment, scene]);

  useFrame((state, delta) => {
    const node = group.current;
    if (!node) return;

    const normalizedDelta = Math.min(delta, 0.1);
    const el = state.clock.elapsedTime;
    const { x, y } = pointer.current;

    // Pointer tilts the object (bounded) + slow idle spin + scroll rotation.
    const targetX = y * 0.28 + scroll.current * 0.6;
    const targetY = x * 0.4 + el * 0.08 + scroll.current * 1.4;

    node.rotation.x = THREE.MathUtils.damp(node.rotation.x, targetX, 3, normalizedDelta);
    node.rotation.y = THREE.MathUtils.damp(node.rotation.y, targetY, 2.5, normalizedDelta);

    if (core.current) {
      core.current.position.y = Math.sin(el * 0.6) * 0.06;
    }
  });

  return (
    <group ref={group}>
      <ambientLight intensity={0.3} />
      <directionalLight position={[4, 4, 6]} intensity={1.5} color="#8de8ff" />
      <pointLight position={[-5, -2, 3]} intensity={12} distance={14} color="#6366f1" />
      <pointLight position={[3, 3, -4]} intensity={9} distance={14} color="#22d3ee" />

      <mesh ref={core}>
        <icosahedronGeometry args={[1, 1]} />
        <meshPhysicalMaterial
          color="#7fe3f5"
          transmission={0.88}
          thickness={1.34}
          roughness={0.16}
          metalness={0.08}
          ior={1.45}
          clearcoat={1}
          clearcoatRoughness={0.1}
          iridescence={0.9}
          iridescenceIOR={1.3}
          iridescenceThicknessMinimum={120}
          iridescenceThicknessMaximum={680}
          attenuationColor="#22d3ee"
          attenuationDistance={3}
        />
      </mesh>

      <mesh scale={1.4}>
        <icosahedronGeometry args={[1, 1]} />
        <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.08} />
      </mesh>
    </group>
  );
}
