import React, { useState, useRef, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import {
  RotateCw,
  Lightbulb,
  DoorOpen,
  Wind,
  Eye,
  Palette,
} from 'lucide-react'
import LaFerrariModel from './components/LaFerrariModel'

const CAMERA_PRESETS = {
  exterior: { label: '360° Hero', position: [4.2, 1.8, 4.5], target: [0, 0.55, 0] },
  front: { label: 'Front', position: [0, 1.15, 5.2], target: [0, 0.5, 0.5] },
  side: { label: 'Side', position: [5.4, 1.15, 0], target: [0, 0.55, 0] },
  rear: { label: 'Rear', position: [0, 1.35, -5.2], target: [0, 0.55, -0.5] },
  top: { label: 'Top', position: [0, 6.2, 0.01], target: [0, 0.4, 0] },
  interior: { label: 'Interior', position: [-0.36, 0.88, -0.15], target: [-0.36, 0.68, 1.0] },
}

const PAINT_COLORS = [
  { name: 'Rosso Corsa', hex: '#d40000' },
  { name: 'Giallo Modena', hex: '#f5c518' },
  { name: 'Nero Daytona', hex: '#141418' },
  { name: 'Bianco Avus', hex: '#eef0f3' },
  { name: 'Blu Tour de France', hex: '#123c8c' },
]

function CameraRig({ presetKey, autoRotate }) {
  const controlsRef = useRef()
  const { camera } = useThree()
  const transitioning = useRef(false)
  const desiredPos = useRef(new THREE.Vector3(4.2, 1.8, 4.5))
  const desiredTarget = useRef(new THREE.Vector3(0, 0.55, 0))

  useEffect(() => {
    const preset = CAMERA_PRESETS[presetKey] || CAMERA_PRESETS.exterior
    desiredPos.current.set(...preset.position)
    desiredTarget.current.set(...preset.target)
    transitioning.current = true
  }, [presetKey])

  useFrame((_, delta) => {
    if (transitioning.current && controlsRef.current) {
      camera.position.lerp(desiredPos.current, delta * 4.5)
      controlsRef.current.target.lerp(desiredTarget.current, delta * 4.5)
      controlsRef.current.update()

      if (camera.position.distanceTo(desiredPos.current) < 0.04) {
        transitioning.current = false
      }
    }
  })

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      autoRotate={autoRotate && presetKey !== 'interior'}
      autoRotateSpeed={1.1}
      minDistance={0.6}
      maxDistance={12}
      maxPolarAngle={Math.PI / 2 - 0.03}
      onStart={() => {
        transitioning.current = false
      }}
    />
  )
}

export default function App() {
  const [preset, setPreset] = useState('exterior')
  const [paintColor, setPaintColor] = useState(PAINT_COLORS[0].hex)
  const [doorsOpen, setDoorsOpen] = useState(false)
  const [spoilerUp, setSpoilerUp] = useState(false)
  const [lightsOn, setLightsOn] = useState(true)
  const [autoRotate, setAutoRotate] = useState(true)

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', background: '#070709' }}>
      {/* Top Header */}
      <div
        className="glass-panel"
        style={{
          position: 'absolute',
          top: 16,
          left: 16,
          zIndex: 10,
          padding: '12px 18px',
          borderRadius: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: '#d40000',
              display: 'inline-block',
            }}
          />
          <h1 style={{ fontSize: 16, fontWeight: 700, letterSpacing: '0.02em' }}>
            FERRARI LaFERRARI
          </h1>
        </div>
        <p style={{ fontSize: 12, color: '#9ca3af' }}>
          Drag to orbit • Scroll to zoom • Right-click to pan
        </p>
      </div>

      {/* Paint Selector */}
      <div
        className="glass-panel"
        style={{
          position: 'absolute',
          top: 16,
          right: 16,
          zIndex: 10,
          padding: '10px 14px',
          borderRadius: 14,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <Palette size={16} color="#9ca3af" />
        <div style={{ display: 'flex', gap: 8 }}>
          {PAINT_COLORS.map((c) => (
            <button
              key={c.hex}
              title={c.name}
              onClick={() => setPaintColor(c.hex)}
              style={{
                width: 22,
                height: 22,
                borderRadius: '50%',
                background: c.hex,
                border:
                  paintColor === c.hex ? '2px solid #ffffff' : '1px solid rgba(255,255,255,0.25)',
                cursor: 'pointer',
                transform: paintColor === c.hex ? 'scale(1.15)' : 'scale(1)',
                transition: 'transform 0.15s ease',
              }}
            />
          ))}
        </div>
      </div>

      {/* Bottom Controls Bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          width: '94%',
          maxWidth: 760,
        }}
      >
        {/* Camera Views */}
        <div
          className="glass-panel"
          style={{
            padding: '6px 8px',
            borderRadius: 14,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 12,
              color: '#9ca3af',
              padding: '0 8px',
            }}
          >
            <Eye size={14} /> View:
          </span>
          {Object.entries(CAMERA_PRESETS).map(([key, val]) => (
            <button
              key={key}
              onClick={() => setPreset(key)}
              style={{
                padding: '6px 12px',
                borderRadius: 10,
                border: 'none',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                background: preset === key ? '#d40000' : 'rgba(255,255,255,0.06)',
                color: '#ffffff',
                transition: 'background 0.15s ease',
              }}
            >
              {val.label}
            </button>
          ))}
        </div>

        {/* Interactive Toggles */}
        <div
          className="glass-panel"
          style={{
            padding: '6px 10px',
            borderRadius: 14,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <ToggleBtn
            active={doorsOpen}
            onClick={() => setDoorsOpen((v) => !v)}
            icon={<DoorOpen size={14} />}
            label="Butterfly Doors"
          />
          <ToggleBtn
            active={spoilerUp}
            onClick={() => setSpoilerUp((v) => !v)}
            icon={<Wind size={14} />}
            label="Active Spoiler"
          />
          <ToggleBtn
            active={lightsOn}
            onClick={() => setLightsOn((v) => !v)}
            icon={<Lightbulb size={14} />}
            label="LED Lights"
          />
          <ToggleBtn
            active={autoRotate}
            onClick={() => setAutoRotate((v) => !v)}
            icon={<RotateCw size={14} />}
            label="Auto-Rotate"
          />
        </div>
      </div>

      {/* 3D Canvas */}
      <Canvas shadows camera={{ position: [4.2, 1.8, 4.5], fov: 42 }}>
        <color attach="background" args={['#070709']} />
        <fog attach="fog" args={['#070709', 10, 24]} />

        <ambientLight intensity={0.45} />
        <spotLight
          position={[6, 8, 6]}
          angle={0.45}
          penumbra={0.8}
          intensity={2.4}
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        <spotLight position={[-6, 6, -5]} angle={0.5} penumbra={1} intensity={1.4} color="#cbd5e1" />
        <pointLight position={[0, 3, 0]} intensity={0.6} />

        <LaFerrariModel
          paintColor={paintColor}
          doorsOpen={doorsOpen}
          spoilerUp={spoilerUp}
          lightsOn={lightsOn}
        />

        <ContactShadows position={[0, 0.01, 0]} opacity={0.65} scale={12} blur={2.2} far={4} />
        <Environment preset="city" />
        <CameraRig presetKey={preset} autoRotate={autoRotate} />
      </Canvas>
    </div>
  )
}

function ToggleBtn({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '6px 12px',
        borderRadius: 10,
        border: active ? '1px solid rgba(212,0,0,0.8)' : '1px solid rgba(255,255,255,0.1)',
        background: active ? 'rgba(212,0,0,0.22)' : 'rgba(255,255,255,0.04)',
        color: '#ffffff',
        fontSize: 12,
        fontWeight: 500,
        cursor: 'pointer',
      }}
    >
      {icon}
      {label}
    </button>
  )
}
