import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera, Sparkles, Float, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';

interface PerfumeBottleProps {
  bottleColor?: string;
  isZoomed?: boolean;
  onBottleClick?: () => void;
  isSpraying?: boolean;
  brandNameAr?: string;
}

// Custom Procedural Canvas Texture for 70% Front Label with Embossed Gold "باهية"
function useLabelTexture(text = 'باهية') {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      // Dark Luxurious Matte Background
      ctx.fillStyle = '#0c0c10';
      ctx.fillRect(0, 0, 1024, 1024);

      // Gold Filigree Border
      ctx.strokeStyle = '#D4AF37';
      ctx.lineWidth = 16;
      ctx.strokeRect(32, 32, 960, 960);

      ctx.strokeStyle = '#F3E5AB';
      ctx.lineWidth = 4;
      ctx.strokeRect(52, 52, 920, 920);

      // Corner Ornaments
      const drawCorner = (x: number, y: number) => {
        ctx.fillStyle = '#D4AF37';
        ctx.beginPath();
        ctx.arc(x, y, 20, 0, Math.PI * 2);
        ctx.fill();
      };
      drawCorner(70, 70);
      drawCorner(954, 70);
      drawCorner(70, 954);
      drawCorner(954, 954);

      // Calligraphic Arabic Text "باهية"
      ctx.shadowColor = '#D4AF37';
      ctx.shadowBlur = 25;
      ctx.fillStyle = '#F3E5AB';
      ctx.font = 'bold 220px "Amiri", "Tajawal", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 512, 420);

      // Subtitle "دار العطور الفاخرة"
      ctx.shadowBlur = 10;
      ctx.font = 'bold 64px "Cairo", sans-serif';
      ctx.fillStyle = '#D4AF37';
      ctx.fillText('دار العطور الفاخرة', 512, 620);

      // Subtitle English
      ctx.font = 'letter-spacing 4px 38px "Cairo", sans-serif';
      ctx.fillStyle = '#E5C158';
      ctx.fillText('PARFUM DE LUXE - SEHNAYA', 512, 740);

      // Bottom Gold Accent Line
      ctx.fillStyle = '#D4AF37';
      ctx.fillRect(312, 830, 400, 8);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 16;
    texture.needsUpdate = true;
    return texture;
  }, [text]);
}

// The 3D Glass Bottle Assembly
function BottleMesh({ bottleColor = '#4a2a0c', isZoomed = false, onBottleClick, isSpraying = false }: PerfumeBottleProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const bottleRef = useRef<THREE.Mesh>(null!);
  const capRef = useRef<THREE.Mesh>(null!);
  const liquidRef = useRef<THREE.Mesh>(null!);
  const spritzRef = useRef<THREE.Group>(null!);

  const labelTexture = useLabelTexture('باهية');

  // GSAP Mouse and Scroll Inertia
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!groupRef.current) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 0.4;
      const y = (e.clientY / window.innerHeight - 0.5) * 0.4;
      gsap.to(groupRef.current.rotation, {
        y: x,
        x: -y,
        duration: 1.2,
        ease: 'power2.out',
      });
    };

    const handleScroll = () => {
      if (!groupRef.current) return;
      const scrollY = window.scrollY;
      const rotationY = (scrollY * 0.002) % (Math.PI * 2);
      const floatY = Math.sin(scrollY * 0.005) * 0.2;

      gsap.to(groupRef.current.rotation, {
        y: rotationY,
        duration: 0.8,
        ease: 'power1.out',
      });
      gsap.to(groupRef.current.position, {
        y: floatY,
        duration: 0.8,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Smooth Idle Floating Motion
  useFrame((state) => {
    if (groupRef.current && !isZoomed) {
      groupRef.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.5) * 0.08;
      groupRef.current.rotation.y += 0.003;
    }
  });

  // Zoom-in Camera Transition on Click
  useEffect(() => {
    if (groupRef.current) {
      gsap.to(groupRef.current.scale, {
        x: isZoomed ? 1.25 : 1,
        y: isZoomed ? 1.25 : 1,
        z: isZoomed ? 1.25 : 1,
        duration: 1,
        ease: 'expo.out',
      });
    }
  }, [isZoomed]);

  // Liquid Amber Glass Material
  const glassMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffffff'),
      metalness: 0.05,
      roughness: 0.08,
      transmission: 0.92, // High clarity glass
      ior: 1.52, // Refraction index of crystal glass
      thickness: 1.2,
      specularIntensity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.95,
      envMapIntensity: 2.5,
    });
  }, []);

  // Liquid Inner Content Material
  const liquidMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(bottleColor),
      metalness: 0.1,
      roughness: 0.2,
      transmission: 0.6,
      ior: 1.33,
      thickness: 0.8,
      transparent: true,
      opacity: 0.85,
    });
  }, [bottleColor]);

  // Matte Black Magnetic Cap Material
  const capMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0a0a0d'),
      roughness: 0.35,
      metalness: 0.85,
      envMapIntensity: 1.5,
    });
  }, []);

  // Gold Ring Accents Material
  const goldMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color('#D4AF37'),
      metalness: 0.95,
      roughness: 0.15,
      envMapIntensity: 3.0,
    });
  }, []);

  // Label Material (70% Rectangular Front Coverage)
  const labelMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      map: labelTexture,
      roughness: 0.2,
      metalness: 0.6,
      bumpScale: 0.05,
      envMapIntensity: 2.0,
    });
  }, [labelTexture]);

  return (
    <group ref={groupRef} onClick={onBottleClick} position={[0, -0.2, 0]}>
      {/* 1. Main Outer Rectangular Glass Body */}
      <mesh ref={bottleRef} material={glassMaterial} castShadow receiveShadow>
        {/* Width: 2.2, Height: 3.4, Depth: 1.2 with rounded bevels */}
        <boxGeometry args={[2.2, 3.4, 1.2]} />
      </mesh>

      {/* 2. Inner Golden Amber Liquid Core */}
      <mesh ref={liquidRef} material={liquidMaterial} position={[0, -0.2, 0]}>
        <boxGeometry args={[1.9, 2.8, 0.9]} />
      </mesh>

      {/* 3. 70% Front Label (Embossed Gold "باهية") */}
      <mesh material={labelMaterial} position={[0, 0, 0.61]}>
        <planeGeometry args={[1.7, 2.5]} />
      </mesh>

      {/* Back Label Mirror Detail */}
      <mesh material={labelMaterial} position={[0, 0, -0.61]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.7, 2.5]} />
      </mesh>

      {/* 4. Bottle Neck Cylinder */}
      <mesh material={glassMaterial} position={[0, 1.9, 0]}>
        <cylinderGeometry args={[0.35, 0.45, 0.4, 32]} />
      </mesh>

      {/* Metallic Gold Collar Ring */}
      <mesh material={goldMaterial} position={[0, 2.0, 0]}>
        <cylinderGeometry args={[0.37, 0.37, 0.15, 32]} />
      </mesh>

      {/* Gold Spray Nozzle */}
      <mesh material={goldMaterial} position={[0, 2.2, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.25, 32]} />
      </mesh>

      {/* 5. Matte Black Magnetic Cap */}
      <group ref={capRef} position={[0, 2.7, 0]}>
        {/* Cap Cylinder */}
        <mesh material={capMaterial} castShadow>
          <cylinderGeometry args={[0.55, 0.55, 0.85, 32]} />
        </mesh>
        {/* Cap Gold Crown Ring */}
        <mesh material={goldMaterial} position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.56, 0.56, 0.06, 32]} />
        </mesh>
        {/* Top Cap Engraving Plate */}
        <mesh material={goldMaterial} position={[0, 0.43, 0]}>
          <cylinderGeometry args={[0.5, 0.5, 0.02, 32]} />
        </mesh>
      </group>

      {/* 6. Gold Spritz Fragrance Mist Particles (Emitted when testing spray) */}
      {isSpraying && (
        <group ref={spritzRef} position={[0, 2.3, 0.3]}>
          <Sparkles count={120} scale={[1.8, 2.5, 1.8]} size={4} speed={2} color="#F3E5AB" />
        </group>
      )}
    </group>
  );
}

export function PerfumeCanvas({
  bottleColor = '#4a2a0c',
  isZoomed = false,
  onBottleClick,
  isSpraying = false,
}: PerfumeBottleProps) {
  return (
    <div className="w-full h-full relative cursor-grab active:cursor-grabbing select-none">
      <Canvas shadows dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
        <PerspectiveCamera makeDefault position={[0, 0, 7.5]} fov={42} />

        {/* Cinematic Studio Lighting */}
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 8, 5]} intensity={2.2} color="#FFF1B0" castShadow />
        <directionalLight position={[-5, 5, -5]} intensity={1.5} color="#D4AF37" />
        <pointLight position={[0, -2, 3]} intensity={1.2} color="#E5C158" />

        {/* HDRI Reflections */}
        <Environment preset="city" />

        {/* Ambient Gold Dust Floating Particles */}
        <Sparkles count={40} scale={8} size={2.5} speed={0.4} color="#D4AF37" />

        {/* Bottle Component */}
        <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.3}>
          <BottleMesh
            bottleColor={bottleColor}
            isZoomed={isZoomed}
            onBottleClick={onBottleClick}
            isSpraying={isSpraying}
          />
        </Float>

        {/* Contact Shadow under Bottle */}
        <ContactShadows position={[0, -2.4, 0]} opacity={0.65} scale={6} blur={2.5} far={4} color="#D4AF37" />

        {/* Orbit Controls for Drag Rotation */}
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.8}
          rotateSpeed={0.6}
        />
      </Canvas>
    </div>
  );
}
