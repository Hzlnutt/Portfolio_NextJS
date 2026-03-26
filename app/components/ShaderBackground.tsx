'use client';

import React, { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/* ═══════════════════════════════════════════════════════════
   Cosmic Smoke / Liquid Shader — slow-motion, organic feel
   ═══════════════════════════════════════════════════════════ */

const vertexShader = `
  uniform float uTime;
  uniform vec2  uMouse;
  varying vec2  vUv;
  varying float vDistortion;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float wave1 = sin(pos.x * 2.0 + uTime * 0.15) * 0.08;
    float wave2 = cos(pos.y * 2.5 + uTime * 0.12) * 0.06;

    float mouseInfluence = smoothstep(2.0, 0.0, distance(uMouse, pos.xy));
    pos.z += mouseInfluence * 0.2;
    pos.x += wave1 * (0.3 + mouseInfluence);
    pos.y += wave2 * (0.3 + mouseInfluence);

    vDistortion = wave1 + wave2 + mouseInfluence * 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform vec3  uColor1;
  uniform vec3  uColor2;
  uniform vec3  uAccent1;
  uniform vec3  uAccent2;
  varying vec2  vUv;
  varying float vDistortion;

  float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
  }

  float noise(vec2 st) {
    vec2 i = floor(st);
    vec2 f = fract(st);
    float a = random(i);
    float b = random(i + vec2(1.0, 0.0));
    float c = random(i + vec2(0.0, 1.0));
    float d = random(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }

  void main() {
    vec2 uv = vUv;

    /* Layered noise for organic movement */
    float n  = noise(uv * 2.5 + uTime * 0.04);
    n       += noise(uv * 5.0 - uTime * 0.06) * 0.5;
    n       += noise(uv * 10.0 + uTime * 0.08) * 0.25;

    /* Deep-space base */
    vec3 color = mix(uColor1, uColor2, n);

    /* Indigo nebula bloom */
    float bloom1 = smoothstep(0.55, 0.8, n + vDistortion * 0.3);
    color = mix(color, uAccent1, bloom1 * 0.2);

    /* Cyan highlight wisps */
    float bloom2 = smoothstep(0.65, 0.9, n * 1.2);
    color = mix(color, uAccent2, bloom2 * 0.12);

    /* Film grain */
    float grain = random(uv + uTime) * 0.03;
    color += grain;

    /* Wide vignette */
    float vignette = 1.0 - smoothstep(0.35, 1.1, length(uv - 0.5));
    color *= vignette * 0.35 + 0.65;

    gl_FragColor = vec4(color, 1.0);
  }
`;

function ShaderMesh() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { viewport, pointer } = useThree();

  const uniforms = useMemo(
    () => ({
      uTime:    { value: 0 },
      uMouse:   { value: new THREE.Vector2(0, 0) },
      uColor1:  { value: new THREE.Color('#08090d') },
      uColor2:  { value: new THREE.Color('#0e1018') },
      uAccent1: { value: new THREE.Color('#7c6ef0') },
      uAccent2: { value: new THREE.Color('#38bdf8') },
    }),
    [],
  );

  useFrame((state) => {
    if (meshRef.current) {
      const mat = meshRef.current.material as THREE.ShaderMaterial;
      mat.uniforms.uTime.value = state.clock.elapsedTime;
      mat.uniforms.uMouse.value.set(
        pointer.x * viewport.width * 0.5,
        pointer.y * viewport.height * 0.5,
      );
    }
  });

  return (
    <mesh ref={meshRef} scale={[viewport.width, viewport.height, 1]}>
      <planeGeometry args={[1, 1, 48, 48]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  );
}

function FallbackBackground() {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#08090d] via-[#0e1018] to-[#08090d]">
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl animate-pulse"
             style={{ background: 'radial-gradient(circle, rgba(124,110,240,0.12), transparent)' }} />
        <div className="absolute bottom-1/3 right-1/4 w-72 h-72 rounded-full blur-3xl animate-pulse"
             style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.08), transparent)', animationDelay: '2s' }} />
      </div>
    </div>
  );
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() { return this.state.hasError ? this.props.fallback : this.props.children; }
}

export default function ShaderBackground() {
  return (
    <div className="webgl-container">
      <Suspense fallback={<FallbackBackground />}>
        <ErrorBoundary fallback={<FallbackBackground />}>
          <Canvas
            camera={{ position: [0, 0, 1], fov: 75 }}
            style={{ background: '#08090d' }}
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true }}
          >
            <ShaderMesh />
          </Canvas>
        </ErrorBoundary>
      </Suspense>
    </div>
  );
}
