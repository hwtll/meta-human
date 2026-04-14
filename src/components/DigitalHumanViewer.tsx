import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Float, Sparkles, ContactShadows } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as THREE from 'three';
import { VRMLoaderPlugin, type VRM } from '@pixiv/three-vrm';
import { useDigitalHumanStore } from '../store/digitalHumanStore';
import { usePrefersReducedMotion } from '../hooks';
import { getViewerSceneLayout, type ViewerSceneLayout } from '../core/viewer/viewerFraming';
import { applyVrmUpperBodyFraming } from '../core/viewer/vrmUpperBodyCamera';
import { applyRelaxedArmsPose } from '../core/viewer/vrmRelaxedArmsPose';
import { computeDriveFrame } from '../core/driver';
import { applyDriveFrameToVRM } from '../core/viewer/vrmDriveMapper';

interface DigitalHumanViewerProps {
  modelUrl?: string;
  autoRotate?: boolean;
  showControls?: boolean;
  onModelLoad?: (model: unknown) => void;
}

/** 同步布局里的曝光；HDR 环境主导亮度时仅靠灯光不够，需压 renderer 曝光 */
function RendererExposureSync({ exposure }: { exposure: number }) {
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure;
  }, [gl, exposure]);
  return null;
}

// --- Procedural Cyber Avatar Component（可单独引用；当前场景以 VRM/GLTF 为主）---
export function CyberAvatar({ prefersReducedMotion }: { prefersReducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Mesh>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const ringsRef = useRef<THREE.Group>(null);
  
  const {
    currentExpression,
    isSpeaking,
    currentAnimation,
    expressionIntensity
  } = useDigitalHumanStore();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const intensity = Math.max(0, Math.min(1, expressionIntensity ?? 1));

    // Idle Floating Logic is handled by <Float>, we handle specific animations here
    
    if (group.current) {
      // Subtle breathing/idle motion for the whole group if not handled by Float
    }

    // Head movement based on animation state
    if (group.current) {
      if (currentAnimation === 'nod') {
        group.current.rotation.x = Math.sin(t * 5) * 0.2;
      } else if (currentAnimation === 'shakeHead') {
        group.current.rotation.y = Math.sin(t * 5) * 0.3;
      }
    }

    // Speaking Animation (Jaw/Head Bob)
    if (!prefersReducedMotion && isSpeaking && headRef.current) {
      headRef.current.rotation.x = Math.sin(t * 15) * 0.05;
    }

    // Expressions
    if (leftEyeRef.current?.scale && rightEyeRef.current?.scale) {
      const baseScaleY = 1;
      let targetScaleY = baseScaleY;

      // Blink Logic
      const blink = Math.sin(t * 3);
      const isBlinking = blink > 0.98 || currentExpression === 'blink';

      // Emotional Logic
      if (currentExpression === 'smile') {
        targetScaleY = 0.5; // Happy eyes (squint)
      } else if (currentExpression === 'surprise') {
        targetScaleY = 1.3; // Wide eyes
      }

      const scaleY = isBlinking ? 0.1 : THREE.MathUtils.lerp(baseScaleY, targetScaleY, intensity);

      leftEyeRef.current.scale.y = THREE.MathUtils.lerp(leftEyeRef.current.scale.y, scaleY, 0.2);
      rightEyeRef.current.scale.y = THREE.MathUtils.lerp(rightEyeRef.current.scale.y, scaleY, 0.2);
    }

    // Rings Animation (Enhanced for Motion)
    if (!prefersReducedMotion && ringsRef.current?.rotation) {
      let ringSpeed = 0.2;
      let ringTilt = 0;
      let ringWobble = 0;

      if (currentAnimation === 'waveHand') {
        ringSpeed = 2.0;
        ringWobble = 0.5;
      } else if (currentAnimation === 'raiseHand') {
        ringTilt = Math.PI / 6;
        ringSpeed = 0.5;
      } else if (currentAnimation === 'excited') {
        ringSpeed = 3.0;
      }

      ringsRef.current.rotation.y += ringSpeed * 0.05; // Accumulate rotation
      ringsRef.current.rotation.z = Math.sin(t * 0.5 + ringSpeed) * 0.1 + Math.sin(t * 10) * ringWobble;
      ringsRef.current.rotation.x = THREE.MathUtils.lerp(ringsRef.current.rotation.x, ringTilt, 0.1);
    }
  });

  return (
    <group ref={group}>
      {/* Floating Container */}
      <Float speed={prefersReducedMotion ? 0 : 2} rotationIntensity={0.2} floatIntensity={prefersReducedMotion ? 0 : 0.5}>
        
        {/* --- HEAD --- */}
        <mesh ref={headRef} position={[0, 0, 0]} castShadow receiveShadow>
          {/* Main Head Shape - A smooth capsule/sphere hybrid */}
          <sphereGeometry args={[0.8, 64, 64]} />
          <meshPhysicalMaterial
            color="#e2e8f0"
            metalness={0.6}
            roughness={0.2}
            clearcoat={1}
            clearcoatRoughness={0.1}
          />
        </mesh>

        {/* --- EYES --- */}
        <group position={[0, 0.1, 0.75]}>
          <mesh ref={leftEyeRef} position={[-0.25, 0, 0]}>
            <capsuleGeometry args={[0.08, 0.2, 4, 8]} />
            <meshStandardMaterial
              color="#0ea5e9"
              emissive="#0ea5e9"
              emissiveIntensity={2}
              toneMapped={false}
            />
            <meshBasicMaterial color="#000" /> {/* Black backing */}
          </mesh>
          <mesh ref={rightEyeRef} position={[0.25, 0, 0]}>
            <capsuleGeometry args={[0.08, 0.2, 4, 8]} />
            <meshStandardMaterial
              color="#0ea5e9"
              emissive="#0ea5e9"
              emissiveIntensity={2}
              toneMapped={false}
            />
          </mesh>
          {/* Eye Glow Spheres (Pupils) */}
          <mesh position={[-0.25, 0, 0.05]} scale={[1, 0.1, 1]}>
             <sphereGeometry args={[0.09, 16, 16]} />
             <meshStandardMaterial color="#0ea5e9" emissive="#0ea5e9" emissiveIntensity={4} />
          </mesh>
          <mesh position={[0.25, 0, 0.05]} scale={[1, 0.1, 1]}>
             <sphereGeometry args={[0.09, 16, 16]} />
             <meshStandardMaterial color="#0ea5e9" emissive="#0ea5e9" emissiveIntensity={4} />
          </mesh>
        </group>

        {/* --- NECK / BASE --- */}
        <mesh position={[0, -1, 0]}>
          <cylinderGeometry args={[0.3, 0.4, 0.8, 32]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* --- HOLO RINGS --- */}
        <group ref={ringsRef}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.2, 0.02, 16, 100]} />
            <meshBasicMaterial
              color="#38bdf8"
              transparent
              opacity={0.3}
              side={THREE.DoubleSide}
              wireframe
            />
          </mesh>
          <mesh rotation={[Math.PI / 2.2, 0, 0]}>
            <torusGeometry args={[1.4, 0.01, 16, 100]} />
            <meshBasicMaterial
              color="#38bdf8"
              transparent
              opacity={0.3}
              side={THREE.DoubleSide}
              wireframe
            />
          </mesh>
        </group>

        {/* --- EARS / HEADPHONES --- */}
        <mesh position={[0.8, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.2, 0.2, 0.3, 32]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <mesh position={[-0.8, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.2, 0.2, 0.3, 32]} />
          <meshStandardMaterial color="#475569" />
        </mesh>

      </Float>
    </group>
  );
}

function Scene({
  autoRotate,
  modelScene,
  layout,
}: {
  autoRotate?: boolean;
  modelScene?: THREE.Group | null;
  layout: ViewerSceneLayout;
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const orbitRef = useRef<OrbitControlsImpl>(null);
  const camera = useThree((s) => s.camera);

  const [orbitClamp, setOrbitClamp] = useState(() => ({
    minD: layout.orbitMinDistance,
    maxD: layout.orbitMaxDistance,
    minP: layout.minPolarAngle,
    maxP: layout.maxPolarAngle,
  }));

  useLayoutEffect(() => {
    const oc = orbitRef.current;
    if (!oc || !(camera instanceof THREE.PerspectiveCamera)) return;

    if (layout.useBoundingBoxFit && modelScene) {
      applyVrmUpperBodyFraming(modelScene, camera, oc, layout.compositionTargetDropRatio);
      setOrbitClamp({
        minD: oc.minDistance,
        maxD: oc.maxDistance,
        minP: oc.minPolarAngle,
        maxP: oc.maxPolarAngle,
      });
      return;
    }

    camera.position.set(layout.cameraPosition[0], layout.cameraPosition[1], layout.cameraPosition[2]);
    oc.target.set(layout.orbitTarget[0], layout.orbitTarget[1], layout.orbitTarget[2]);
    oc.minDistance = layout.orbitMinDistance;
    oc.maxDistance = layout.orbitMaxDistance;
    oc.minPolarAngle = layout.minPolarAngle;
    oc.maxPolarAngle = layout.maxPolarAngle;
    oc.update();
    setOrbitClamp({
      minD: layout.orbitMinDistance,
      maxD: layout.orbitMaxDistance,
      minP: layout.minPolarAngle,
      maxP: layout.maxPolarAngle,
    });
  }, [layout, modelScene, camera]);

  const { lights } = layout;

  useFrame((_, delta) => {
    const vrm = modelScene?.userData?.vrm as VRM | undefined;
    if (!vrm) {
      return;
    }
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const driveFrame = computeDriveFrame(nowMs);
    applyDriveFrameToVRM(vrm, driveFrame);
    vrm.update(delta);
  });

  return (
    <>
      <RendererExposureSync exposure={layout.rendererToneMappingExposure} />

      {/* 位置仅在 useLayoutEffect 中设置，避免与 OrbitControls 冲突或被每帧 props 覆盖 */}
      <PerspectiveCamera makeDefault fov={layout.cameraFov} />

      <ambientLight intensity={lights.ambient} color="#ffffff" />
      <spotLight position={[5, 5, 5]} angle={0.2} penumbra={1} intensity={lights.spot} castShadow />
      <pointLight position={[-5, -5, -5]} intensity={lights.point} color="#f9a8d4" />

      <Environment preset={layout.environmentPreset} />

      {modelScene && (
        <primitive
          object={modelScene}
          position={layout.modelPosition}
          scale={layout.modelScale}
          rotation={layout.modelRotation}
        />
      )}

      <Sparkles
        count={prefersReducedMotion ? 0 : 100}
        scale={8}
        size={2}
        speed={0.4}
        opacity={layout.sparklesOpacity}
        color="#bae6fd"
      />

      <ContactShadows resolution={1024} scale={10} blur={2} opacity={0.5} far={10} color="#000000" />

      <OrbitControls
        ref={orbitRef}
        enablePan={false}
        minPolarAngle={orbitClamp.minP}
        maxPolarAngle={orbitClamp.maxP}
        enableZoom
        minDistance={orbitClamp.minD}
        maxDistance={orbitClamp.maxD}
        autoRotate={autoRotate}
        autoRotateSpeed={0.5}
      />
    </>
  );
}

export default function DigitalHumanViewer({
  modelUrl,
  autoRotate = false,
  showControls = true,
  onModelLoad
}: DigitalHumanViewerProps) {
  const [modelScene, setModelScene] = useState<THREE.Group | null>(null);
  const [loadStatus, setLoadStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>(modelUrl ? 'loading' : 'ready');
  const [loadError, setLoadError] = useState<string | null>(null);
  const sceneLayout = useMemo(() => getViewerSceneLayout(modelUrl), [modelUrl]);

  useEffect(() => {
    if (!modelUrl) {
      setModelScene(null);
      setLoadStatus('ready');
      onModelLoad?.({ type: 'procedural-cyber-avatar' });
      return;
    }

    let cancelled = false;
    const loader = new GLTFLoader();
    if (modelUrl.toLowerCase().endsWith('.vrm')) {
      loader.register((parser) => new VRMLoaderPlugin(parser));
    }

    setLoadError(null);

    loader.load(
      modelUrl,
      (gltf: GLTF) => {
        if (cancelled) return;
        const vrm = gltf.userData.vrm as VRM | undefined;
        if (vrm?.humanoid) {
          applyRelaxedArmsPose(vrm.humanoid, modelUrl);
        }
        gltf.scene.userData.vrm = vrm;
        setModelScene(gltf.scene);
        setLoadStatus('ready');
        onModelLoad?.(gltf.scene);
      },
      undefined,
      (error) => {
        if (cancelled) return;
        console.error('模型加载失败', error);
        const message =
          error instanceof Error
            ? error.message
            : typeof error === 'object' && error && 'message' in error
              ? String((error as { message: unknown }).message)
              : '未知错误';
        setModelScene(null);
        setLoadStatus('error');
        setLoadError(message);
        onModelLoad?.({ type: 'procedural-fallback', error: message });
      }
    );

    return () => {
      cancelled = true;
    };
  }, [modelUrl, onModelLoad]);

  return (
    <div className="w-full h-full bg-transparent space-y-4" role="img" aria-label="3D数字人模型">
      <Canvas shadows dpr={[1, 2]}>
        <Scene autoRotate={autoRotate} modelScene={modelScene} layout={sceneLayout} />
      </Canvas>

      {showControls && (
        <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-4 space-y-3 text-white">
          <h2 className="text-lg font-semibold">数字人控制</h2>
          <div className="grid grid-cols-1 gap-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-white/70">模型状态:</span>
              <span className={loadStatus === 'ready' ? 'text-green-400' : 'text-yellow-300'}>
                {loadStatus === 'ready' ? '已加载' : loadStatus === 'loading' ? '加载中' : '使用内置模型'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-white/70">渲染引擎:</span>
              <span className="text-blue-300">Three.js</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-white/70">自动旋转:</span>
              <span className="text-white">{autoRotate ? '开启' : '关闭'}</span>
            </div>
            {loadError && (
              <div className="text-xs text-red-200 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
                {loadError}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}