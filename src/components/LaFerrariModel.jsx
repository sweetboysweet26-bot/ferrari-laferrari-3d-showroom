import React, { useEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const DRACO_URL = 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/'

export default function LaFerrariModel({
  paintColor = '#d40000',
  lightsOn = true,
  wheelsSpinning = false,
}) {
  const { scene } = useGLTF('/models/ferrari.glb', DRACO_URL)

  const clonedScene = useMemo(() => scene.clone(true), [scene])

  const bodyMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: paintColor,
        metalness: 0.65,
        roughness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
      }),
    [paintColor]
  )

  const glassMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        metalness: 0.25,
        roughness: 0,
        transmission: 0.9,
        transparent: true,
        opacity: 0.35,
      }),
    []
  )

  useEffect(() => {
    clonedScene.traverse((child) => {
      if (!child.isMesh) return
      child.castShadow = true
      child.receiveShadow = true

      const name = (child.name || '').toLowerCase()
      const matName = (child.material?.name || '').toLowerCase()

      if (name.includes('body') || matName.includes('body')) {
        child.material = bodyMaterial
      } else if (name.includes('glass') || matName.includes('glass')) {
        child.material = glassMaterial
      } else if (
        (name.includes('light') || matName.includes('light')) &&
        child.material
      ) {
        child.material = child.material.clone()
        child.material.emissiveIntensity = lightsOn ? 2.5 : 0.1
      }
    })
  }, [clonedScene, bodyMaterial, glassMaterial, lightsOn])

  useFrame((_, delta) => {
    if (!wheelsSpinning) return
    const wheelNames = ['wheel_fl', 'wheel_fr', 'wheel_rl', 'wheel_rr']
    wheelNames.forEach((wName) => {
      const wheel = clonedScene.getObjectByName(wName)
      if (wheel) wheel.rotation.x -= delta * 4
    })
  })

  return (
    <primitive
      object={clonedScene}
      scale={1}
      position={[0, 0, 0]}
      rotation={[0, 0, 0]}
    />
  )
}

useGLTF.preload('/models/ferrari.glb', DRACO_URL)
