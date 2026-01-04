import React, { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Sky, Grid, Text } from '@react-three/drei';
import * as THREE from 'three';

interface VRSceneProps {
  onUserPositionChange: (position: [number, number, number], rotation: [number, number, number]) => void;
}

export const VRScene: React.FC<VRSceneProps> = ({ onUserPositionChange }) => {
  const { camera } = useThree();
  const lastPosition = useRef<[number, number, number]>([0, 0, 0]);
  const lastRotation = useRef<[number, number, number]>([0, 0, 0]);

  useEffect(() => {
    lastPosition.current = [camera.position.x, camera.position.y, camera.position.z];
    
    const euler = new THREE.Euler().setFromQuaternion(camera.quaternion);
    lastRotation.current = [euler.x, euler.y, euler.z];
  }, [camera]);

  useFrame(() => {
    const currentPosition: [number, number, number] = [
      Math.round(camera.position.x * 100) / 100,
      Math.round(camera.position.y * 100) / 100,
      Math.round(camera.position.z * 100) / 100,
    ];

    const euler = new THREE.Euler().setFromQuaternion(camera.quaternion);
    const currentRotation: [number, number, number] = [
      Math.round(euler.x * 100) / 100,
      Math.round(euler.y * 100) / 100,
      Math.round(euler.z * 100) / 100,
    ];

    const positionChanged = 
      Math.abs(currentPosition[0] - lastPosition.current[0]) > 0.01 ||
      Math.abs(currentPosition[1] - lastPosition.current[1]) > 0.01 ||
      Math.abs(currentPosition[2] - lastPosition.current[2]) > 0.01;

    const rotationChanged = 
      Math.abs(currentRotation[0] - lastRotation.current[0]) > 0.001 ||
      Math.abs(currentRotation[1] - lastRotation.current[1]) > 0.001 ||
      Math.abs(currentRotation[2] - lastRotation.current[2]) > 0.001;

    if (positionChanged || rotationChanged) {
      lastPosition.current = currentPosition;
      lastRotation.current = currentRotation;
      onUserPositionChange(currentPosition, currentRotation);
    }
  });

  return (
    <>
      <Sky sunPosition={[100, 20, 100]} />
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[10, 10, 5]}
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[0, 5, 0]} intensity={0.5} color="#00d4ff" />
      
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#1a1a2e" roughness={0.8} metalness={0.2} />
      </mesh>
      
      <Grid
        position={[0, 0.01, 0]}
        args={[50, 50]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#2a2a4e"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#3a3a5e"
        fadeDistance={30}
        fadeStrength={1}
        followCamera={false}
        infiniteGrid={true}
      />
      
      <mesh position={[0, 1.5, -3]}>
        <boxGeometry args={[4, 3, 0.2]} />
        <meshStandardMaterial color="#1f2937" transparent opacity={0.8} />
      </mesh>
      
      <Text
        position={[0, 2.5, -3]}
        fontSize={0.3}
        color="#00d4ff"
        anchorX="center"
        anchorY="middle"
      >
        QuestConnect VR
      </Text>
      
      <Text
        position={[0, 2.1, -3]}
        fontSize={0.15}
        color="#a0a0a0"
        anchorX="center"
        anchorY="middle"
      >
        Multiplayer Chat Platform
      </Text>
      
      {[...Array(8)].map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        const x = Math.cos(angle) * 5;
        const z = Math.sin(angle) * 5;
        return (
          <mesh key={i} position={[x, 0.5, z]}>
            <cylinderGeometry args={[0.3, 0.3, 1, 16]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#00d4ff' : '#0099cc'}
              emissive={i % 2 === 0 ? '#00d4ff' : '#0099cc'}
              emissiveIntensity={0.3}
            />
          </mesh>
        );
      })}
    </>
  );
};
