import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function Wheel({ position, isRear = false }) {
  const radius = isRear ? 0.37 : 0.34
  const width = isRear ? 0.32 : 0.25

  return (
    <group position={position}>
      {/* Tire */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, width, 36]} />
        <meshStandardMaterial color="#141416" roughness={0.85} metalness={0.1} />
      </mesh>

      {/* Outer Rim Lip */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius * 0.72, radius * 0.72, width + 0.01, 32]} />
        <meshStandardMaterial color="#2a2a2e" roughness={0.25} metalness={0.9} />
      </mesh>

      {/* Inner Rim Barrel */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius * 0.66, radius * 0.66, width + 0.015, 32]} />
        <meshStandardMaterial color="#0e0e10" roughness={0.5} metalness={0.6} />
      </mesh>

      {/* 5-Spoke Star Alloy */}
      {[0, 1, 2, 3, 4].map((i) => {
        const angle = (i * Math.PI * 2) / 5
        const sideOffset = position[0] > 0 ? width / 2 + 0.005 : -(width / 2 + 0.005)
        return (
          <mesh
            key={i}
            position={[
              sideOffset,
              Math.cos(angle) * (radius * 0.33),
              Math.sin(angle) * (radius * 0.33),
            ]}
            rotation={[angle, 0, 0]}
          >
            <boxGeometry args={[0.025, radius * 0.64, 0.045]} />
            <meshStandardMaterial color="#c8cdd4" roughness={0.2} metalness={0.95} />
          </mesh>
        )
      })}

      {/* Center Cap (Ferrari Yellow) */}
      <mesh
        position={[position[0] > 0 ? width / 2 + 0.012 : -(width / 2 + 0.012), 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.055, 0.055, 0.02, 20]} />
        <meshStandardMaterial color="#f5c518" roughness={0.3} metalness={0.6} />
      </mesh>

      {/* Brake Disc */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius * 0.56, radius * 0.56, width * 0.4, 28]} />
        <meshStandardMaterial color="#6e737b" roughness={0.4} metalness={0.85} />
      </mesh>

      {/* Red Brembo Brake Caliper */}
      <mesh position={[position[0] > 0 ? 0.04 : -0.04, 0.08, -0.11]}>
        <boxGeometry args={[0.09, 0.14, 0.09]} />
        <meshStandardMaterial color="#d40000" roughness={0.3} metalness={0.5} />
      </mesh>
    </group>
  )
}

export default function LaFerrariModel({
  paintColor = '#d40000',
  doorsOpen = false,
  spoilerUp = false,
  lightsOn = true,
}) {
  const leftDoorRef = useRef()
  const rightDoorRef = useRef()
  const spoilerRef = useRef()

  const paintMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: paintColor,
        metalness: 0.45,
        roughness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      }),
    [paintColor]
  )

  const carbonMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#17181c',
        metalness: 0.35,
        roughness: 0.42,
      }),
    []
  )

  const glassMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#0c1218',
        metalness: 0.1,
        roughness: 0.05,
        transmission: 0.72,
        transparent: true,
        opacity: 0.55,
      }),
    []
  )

  useFrame((_, delta) => {
    const targetDoorAngle = doorsOpen ? 0.85 : 0
    if (leftDoorRef.current) {
      leftDoorRef.current.rotation.z = THREE.MathUtils.lerp(
        leftDoorRef.current.rotation.z,
        targetDoorAngle,
        delta * 5
      )
      leftDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        leftDoorRef.current.rotation.y,
        doorsOpen ? -0.35 : 0,
        delta * 5
      )
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.rotation.z = THREE.MathUtils.lerp(
        rightDoorRef.current.rotation.z,
        -targetDoorAngle,
        delta * 5
      )
      rightDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        rightDoorRef.current.rotation.y,
        doorsOpen ? 0.35 : 0,
        delta * 5
      )
    }
    if (spoilerRef.current) {
      const targetY = spoilerUp ? 0.96 : 0.83
      const targetRot = spoilerUp ? -0.22 : 0
      spoilerRef.current.position.y = THREE.MathUtils.lerp(
        spoilerRef.current.position.y,
        targetY,
        delta * 6
      )
      spoilerRef.current.rotation.x = THREE.MathUtils.lerp(
        spoilerRef.current.rotation.x,
        targetRot,
        delta * 6
      )
    }
  })

  return (
    <group position={[0, 0, 0]}>
      {/* Carbon Fiber Underbody & Splitter */}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow material={carbonMaterial}>
        <boxGeometry args={[1.94, 0.07, 4.58]} />
      </mesh>
      {/* Front F1-inspired Carbon Splitter */}
      <mesh position={[0, 0.13, 2.28]} castShadow material={carbonMaterial}>
        <boxGeometry args={[1.96, 0.05, 0.32]} />
      </mesh>
      {/* Front Central Nose Fin */}
      <mesh position={[0, 0.22, 2.26]} material={paintMaterial}>
        <boxGeometry args={[0.16, 0.14, 0.26]} />
      </mesh>

      {/* Main Lower Chassis Body */}
      <mesh position={[0, 0.38, 0.05]} castShadow receiveShadow material={paintMaterial}>
        <boxGeometry args={[1.9, 0.34, 4.35]} />
      </mesh>

      {/* Sculpted Front Hood */}
      <mesh
        position={[0, 0.52, 1.48]}
        rotation={[0.16, 0, 0]}
        castShadow
        material={paintMaterial}
      >
        <boxGeometry args={[1.76, 0.14, 1.45]} />
      </mesh>
      {/* Hood Air Vent */}
      <mesh position={[0, 0.56, 1.55]} rotation={[0.16, 0, 0]} material={carbonMaterial}>
        <boxGeometry args={[0.68, 0.04, 0.42]} />
      </mesh>

      {/* Front Wheel Arches / Fenders */}
      <mesh position={[-0.78, 0.54, 1.38]} castShadow material={paintMaterial}>
        <boxGeometry args={[0.38, 0.22, 1.05]} />
      </mesh>
      <mesh position={[0.78, 0.54, 1.38]} castShadow material={paintMaterial}>
        <boxGeometry args={[0.38, 0.22, 1.05]} />
      </mesh>

      {/* Rear Haunches / Fenders */}
      <mesh position={[-0.8, 0.62, -1.28]} castShadow material={paintMaterial}>
        <boxGeometry args={[0.42, 0.3, 1.35]} />
      </mesh>
      <mesh position={[0.8, 0.62, -1.28]} castShadow material={paintMaterial}>
        <boxGeometry args={[0.42, 0.3, 1.35]} />
      </mesh>

      {/* Side Skirts & Carbon Intakes */}
      <mesh position={[-0.96, 0.24, 0]} material={carbonMaterial}>
        <boxGeometry args={[0.08, 0.14, 2.2]} />
      </mesh>
      <mesh position={[0.96, 0.24, 0]} material={carbonMaterial}>
        <boxGeometry args={[0.08, 0.14, 2.2]} />
      </mesh>

      {/* Rear Engine Deck & Louvers */}
      <mesh
        position={[0, 0.72, -1.25]}
        rotation={[-0.1, 0, 0]}
        castShadow
        material={paintMaterial}
      >
        <boxGeometry args={[1.48, 0.14, 1.4]} />
      </mesh>
      <mesh position={[0, 0.78, -1.22]} rotation={[-0.1, 0, 0]} material={glassMaterial}>
        <boxGeometry args={[0.88, 0.04, 1.05]} />
      </mesh>

      {/* Teardrop Cabin Roof (Black Contrast Roof) */}
      <mesh position={[0, 1.04, -0.15]} castShadow material={carbonMaterial}>
        <boxGeometry args={[1.18, 0.07, 1.25]} />
      </mesh>

      {/* Windshield */}
      <mesh position={[0, 0.84, 0.68]} rotation={[0.62, 0, 0]} material={glassMaterial}>
        <boxGeometry args={[1.22, 0.04, 0.85]} />
      </mesh>
      {/* Rear Cabin Glass */}
      <mesh position={[0, 0.88, -0.78]} rotation={[-0.45, 0, 0]} material={glassMaterial}>
        <boxGeometry args={[1.1, 0.04, 0.55]} />
      </mesh>

      {/* Butterfly Doors */}
      <group ref={leftDoorRef} position={[-0.92, 0.55, 0.55]}>
        <mesh position={[0, -0.08, -0.45]} castShadow material={paintMaterial}>
          <boxGeometry args={[0.08, 0.34, 1.15]} />
        </mesh>
        <mesh position={[0.06, 0.2, -0.45]} rotation={[0, 0, -0.25]} material={glassMaterial}>
          <boxGeometry args={[0.03, 0.28, 0.95]} />
        </mesh>
        {/* Side Mirror */}
        <mesh position={[-0.14, 0.16, 0.08]} material={carbonMaterial}>
          <boxGeometry args={[0.16, 0.07, 0.1]} />
        </mesh>
      </group>

      <group ref={rightDoorRef} position={[0.92, 0.55, 0.55]}>
        <mesh position={[0, -0.08, -0.45]} castShadow material={paintMaterial}>
          <boxGeometry args={[0.08, 0.34, 1.15]} />
        </mesh>
        <mesh position={[-0.06, 0.2, -0.45]} rotation={[0, 0, 0.25]} material={glassMaterial}>
          <boxGeometry args={[0.03, 0.28, 0.95]} />
        </mesh>
        {/* Side Mirror */}
        <mesh position={[0.14, 0.16, 0.08]} material={carbonMaterial}>
          <boxGeometry args={[0.16, 0.07, 0.1]} />
        </mesh>
      </group>

      {/* Active Rear Spoiler */}
      <group ref={spoilerRef} position={[0, 0.83, -2.08]}>
        <mesh castShadow material={carbonMaterial}>
          <boxGeometry args={[1.55, 0.04, 0.28]} />
        </mesh>
      </group>

      {/* Rear Diffuser & Quad Exhausts */}
      <mesh position={[0, 0.22, -2.18]} material={carbonMaterial}>
        <boxGeometry args={[1.76, 0.2, 0.18]} />
      </mesh>
      {[-0.58, -0.44, 0.44, 0.58].map((x, idx) => (
        <mesh key={idx} position={[x, 0.25, -2.26]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.12, 16]} />
          <meshStandardMaterial color="#9aa0a6" metalness={0.95} roughness={0.2} />
        </mesh>
      ))}

      {/* Signature LED Headlights */}
      {[-0.68, 0.68].map((x, idx) => (
        <mesh key={idx} position={[x, 0.5, 2.08]} rotation={[0.2, 0, 0]}>
          <boxGeometry args={[0.26, 0.06, 0.22]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#e6f2ff"
            emissiveIntensity={lightsOn ? 3.2 : 0.1}
          />
        </mesh>
      ))}

      {/* Signature Twin Circular LED Taillights */}
      {[-0.68, 0.68].map((x, idx) => (
        <mesh key={idx} position={[x, 0.6, -2.16]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.095, 0.095, 0.05, 24]} />
          <meshStandardMaterial
            color="#ff1a1a"
            emissive="#ff0000"
            emissiveIntensity={lightsOn ? 3.5 : 0.15}
          />
        </mesh>
      ))}

      {/* === INTERIOR COCKPIT === */}
      <group position={[0, 0.32, 0.05]}>
        {/* Cockpit Floor */}
        <mesh position={[0, 0, 0]} material={carbonMaterial}>
          <boxGeometry args={[1.45, 0.04, 1.5]} />
        </mesh>
        {/* Center Console */}
        <mesh position={[0, 0.14, 0.1]} material={carbonMaterial}>
          <boxGeometry args={[0.22, 0.22, 1.1]} />
        </mesh>
        {/* Racing Bucket Seats */}
        {[-0.36, 0.36].map((x, idx) => (
          <group key={idx} position={[x, 0.16, -0.18]}>
            <mesh position={[0, 0, 0.1]}>
              <boxGeometry args={[0.42, 0.1, 0.45]} />
              <meshStandardMaterial color="#1f1f24" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.28, -0.14]} rotation={[-0.22, 0, 0]}>
              <boxGeometry args={[0.4, 0.56, 0.1]} />
              <meshStandardMaterial color="#1f1f24" roughness={0.7} />
            </mesh>
          </group>
        ))}
        {/* Dashboard */}
        <mesh position={[0, 0.32, 0.55]} material={carbonMaterial}>
          <boxGeometry args={[1.38, 0.18, 0.34]} />
        </mesh>
        {/* Digital Instrument Cluster */}
        <mesh position={[-0.36, 0.38, 0.42]}>
          <boxGeometry args={[0.28, 0.12, 0.04]} />
          <meshStandardMaterial
            color="#111"
            emissive="#f5c518"
            emissiveIntensity={lightsOn ? 1.4 : 0.2}
          />
        </mesh>
        {/* F1-Style Steering Wheel */}
        <mesh position={[-0.36, 0.36, 0.28]} rotation={[0.3, 0, 0]}>
          <boxGeometry args={[0.24, 0.16, 0.03]} />
          <meshStandardMaterial color="#18181b" roughness={0.5} metalness={0.4} />
        </mesh>
      </group>

      {/* 4 Wheels */}
      <Wheel position={[-0.86, 0.34, 1.38]} />
      <Wheel position={[0.86, 0.34, 1.38]} />
      <Wheel position={[-0.88, 0.37, -1.28]} isRear />
      <Wheel position={[0.88, 0.37, -1.28]} isRear />
    </group>
  )
}
