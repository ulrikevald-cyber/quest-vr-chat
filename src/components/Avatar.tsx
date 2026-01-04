import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Html } from '@react-three/drei';
import * as THREE from 'three';
import { User } from '../store/useStore';

interface AvatarProps {
  user: User;
  isLocalUser: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({ user, isLocalUser }) => {
  const groupRef = useRef<THREE.Group>(null);
  const mouthRef = useRef<THREE.Mesh>(null);
  
  const color = useMemo(() => new THREE.Color(user.color), [user.color]);
  
  useFrame(() => {
    if (groupRef.current) {
      const pos = user.position;
      const rot = user.rotation;
      groupRef.current.position.set(pos[0], pos[1], pos[2]);
      groupRef.current.rotation.set(rot[0], rot[1], rot[2]);
    }
    
    if (mouthRef.current && user.isSpeaking) {
      const scale = 1 + Math.sin(Date.now() * 0.01) * 0.1;
      mouthRef.current.scale.set(scale, 1, 1);
    }
  });

  const bodyParts = useMemo(() => {
    return {
      head: { position: [0, 1.6, 0] as [number, number, number], scale: [0.2, 0.2, 0.2] as [number, number, number] },
      body: { position: [0, 1.0, 0] as [number, number, number], scale: [0.3, 0.5, 0.2] as [number, number, number] },
      leftArm: { position: [-0.35, 1.1, 0] as [number, number, number], scale: [0.08, 0.35, 0.08] as [number, number, number] },
      rightArm: { position: [0.35, 1.1, 0] as [number, number, number], scale: [0.08, 0.35, 0.08] as [number, number, number] },
    };
  }, []);

  return (
    <group ref={groupRef}>
      <mesh position={bodyParts.head.position} scale={bodyParts.head.scale}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
      </mesh>
      
      <mesh position={bodyParts.body.position} scale={bodyParts.body.scale}>
        <capsuleGeometry args={[1, 1, 4, 8]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      
      <mesh position={bodyParts.leftArm.position} scale={bodyParts.leftArm.scale}>
        <capsuleGeometry args={[1, 1, 4, 8]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      
      <mesh position={bodyParts.rightArm.position} scale={bodyParts.rightArm.scale}>
        <capsuleGeometry args={[1, 1, 4, 8]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      
      <mesh ref={mouthRef} position={[0, 1.55, 0.15]} scale={[0.03, 0.01, 0.02]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ff6b6b" />
      </mesh>
      
      {user.isSpeaking && (
        <Html position={[0, 2.0, 0]} center>
          <div style={{
            background: 'rgba(0, 212, 255, 0.8)',
            padding: '4px 8px',
            borderRadius: '10px',
            color: 'white',
            fontSize: '12px',
            whiteSpace: 'nowrap',
            animation: 'pulse 1s infinite',
          }}>
            💬 Tale
          </div>
        </Html>
      )}
      
      <Text
        position={[0, 2.2, 0]}
        fontSize={0.15}
        color="white"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#000000"
      >
        {user.name}
      </Text>
      
      {isLocalUser && (
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.02, 32]} />
          <meshStandardMaterial color="#00ff00" emissive="#00ff00" emissiveIntensity={0.5} />
        </mesh>
      )}
    </group>
  );
};

interface AvatarsProps {
  users: User[];
  localUserId: string;
}

export const Avatars: React.FC<AvatarsProps> = ({ users, localUserId }) => {
  return (
    <group>
      {users.map((user) => (
        <Avatar
          key={user.id}
          user={user}
          isLocalUser={user.id === localUserId}
        />
      ))}
    </group>
  );
};
