import React, { useEffect, ref, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { Zone } from '../types';

interface ThreeBackgroundProps {
  zone: Zone;
  isFever: boolean;
  combo: number;
  heightScore: number;
}

export const ThreeBackground: React.FC<ThreeBackgroundProps> = ({ zone, isFever, combo, heightScore }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const monolithsRef = useRef<THREE.Mesh[]>([]);
  const particlesRef = useRef<THREE.Points | null>(null);
  const lightRef = useRef<THREE.PointLight | null>(null);
  const ambientLightRef = useRef<THREE.AmbientLight | null>(null);

  // Initialize Three.js Scene
  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(zone.bgGradient[0], 0.0035);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.z = 30;
    camera.position.y = 5;
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    ambientLightRef.current = ambientLight;

    const pointLight = new THREE.PointLight(new THREE.Color(zone.themeColor), 3.5, 100);
    pointLight.position.set(0, 10, 15);
    scene.add(pointLight);
    lightRef.current = pointLight;

    // Cyber Monoliths / Crystals
    const monolithGeo = new THREE.OctahedronGeometry(2.5, 0);
    const monolithMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(zone.themeColor),
      wireframe: true,
      roughness: 0.1,
      metalness: 0.9,
      emissive: new THREE.Color(zone.themeColor),
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.85
    });

    const monoliths: THREE.Mesh[] = [];
    for (let i = 0; i < 18; i++) {
      const mesh = new THREE.Mesh(monolithGeo, monolithMat.clone());
      const angle = (i / 18) * Math.PI * 2;
      const radius = 22 + (i % 3) * 6;
      mesh.position.set(
        Math.cos(angle) * radius,
        (Math.random() - 0.5) * 40,
        Math.sin(angle) * radius - 10
      );
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      const scale = 0.6 + Math.random() * 1.4;
      mesh.scale.set(scale, scale * 2, scale);
      scene.add(mesh);
      monoliths.push(mesh);
    }
    monolithsRef.current = monoliths;

    // Nebula / Star Particles
    const particleCount = 600;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const baseColor = new THREE.Color(zone.themeColor);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 120;
      positions[i + 1] = (Math.random() - 0.5) * 120;
      positions[i + 2] = (Math.random() - 0.5) * 100 - 10;

      const c = baseColor.clone().lerp(new THREE.Color(0xffffff), Math.random() * 0.5);
      colors[i] = c.r;
      colors[i + 1] = c.g;
      colors[i + 2] = c.b;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 1.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);
    particlesRef.current = particles;

    // Animation Loop
    let frameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Rotate monoliths
      monoliths.forEach((m, idx) => {
        m.rotation.y += 0.004 * (idx % 2 === 0 ? 1 : -1);
        m.rotation.x += 0.002;
        m.position.y += Math.sin(elapsedTime * 1.5 + idx) * 0.03;
      });

      // Rotate particle cloud
      if (particles) {
        particles.rotation.y = elapsedTime * 0.03;
        particles.rotation.z = elapsedTime * 0.01;
      }

      renderer.render(scene, camera);
    };
    animate();

    // Resize Handler
    const handleResize = () => {
      if (!containerRef.current || !renderer || !camera) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      if (rendererRef.current && rendererRef.current.domElement) {
        rendererRef.current.domElement.remove();
        rendererRef.current.dispose();
      }
    };
  }, []); // Run once on mount

  // React to Zone changes & Fever mode with GSAP transitions
  useEffect(() => {
    if (!sceneRef.current || !lightRef.current) return;

    const targetColor = new THREE.Color(isFever ? '#FFCC00' : zone.themeColor);
    const fogColor = new THREE.Color(zone.bgGradient[0]);

    // Animate point light color and intensity
    gsap.to(lightRef.current.color, {
      r: targetColor.r,
      g: targetColor.g,
      b: targetColor.b,
      duration: 1.5,
      ease: 'power2.out'
    });
    gsap.to(lightRef.current, {
      intensity: isFever ? 6.0 : 3.5,
      duration: 1.0
    });

    // Animate monolith material emissive and color
    monolithsRef.current.forEach((mesh) => {
      const mat = mesh.material as THREE.MeshPhysicalMaterial;
      if (mat) {
        gsap.to(mat.color, { r: targetColor.r, g: targetColor.g, b: targetColor.b, duration: 1.5 });
        gsap.to(mat.emissive, { r: targetColor.r, g: targetColor.g, b: targetColor.b, duration: 1.5 });
      }
    });

    // Animate fog
    if (sceneRef.current.fog) {
      gsap.to(sceneRef.current.fog.color, {
        r: fogColor.r,
        g: fogColor.g,
        b: fogColor.b,
        duration: 2.0
      });
    }

    // GSAP Camera surge on Fever
    if (cameraRef.current) {
      gsap.to(cameraRef.current.position, {
        z: isFever ? 24 : 30,
        y: isFever ? 7 : 5 + Math.min(10, heightScore * 0.1),
        duration: 1.2,
        ease: 'elastic.out(1, 0.7)'
      });
    }
  }, [zone, isFever, heightScore]);

  // GSAP pulse on combo milestone
  useEffect(() => {
    if (combo > 0 && combo % 5 === 0 && lightRef.current) {
      gsap.fromTo(lightRef.current, 
        { intensity: 10 }, 
        { intensity: isFever ? 6.0 : 3.5, duration: 0.6, ease: 'power3.out' }
      );
    }
  }, [combo, isFever]);

  return (
    <div 
      ref={containerRef} 
      className="absolute inset-0 pointer-events-none z-0 overflow-hidden select-none"
      style={{
        background: `linear-gradient(180deg, ${zone.bgGradient[0]} 0%, ${zone.bgGradient[1]} 100%)`,
        transition: 'background 1.5s ease'
      }}
    />
  );
};
