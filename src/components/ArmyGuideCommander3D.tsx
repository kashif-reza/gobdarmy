import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Shield,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Eye,
  Maximize2,
  Minimize2,
  Radio,
  Crosshair,
  UserCheck
} from 'lucide-react';
import { soundEngine } from '../utils/audio';

export type CommanderStance = 'at-ease' | 'attention' | 'salute' | 'briefing';
export type HeadgearType = 'beret' | 'commando-helmet';

// Animation definitions live in ./guideAnimations (no Three.js import)
// so the guide panel can list them without breaking lazy-loading.
// Re-exported here for callers that import from this component.
export type { GuideAnimation } from './guideAnimations';
export { GUIDE_ANIMATIONS, GUIDE_ANIMATION_DURATIONS } from './guideAnimations';
import type { GuideAnimation } from './guideAnimations';
import { GUIDE_ANIMATIONS, GUIDE_ANIMATION_DURATIONS } from './guideAnimations';

interface ArmyGuideCommander3DProps {
  initialStance?: CommanderStance;
  initialHeadgear?: HeadgearType;
  showControls?: boolean;
  compact?: boolean;
  heightClass?: string;
  onSaluteComplete?: () => void;
  interactiveTracking?: boolean;
  /** Driven by the guide panel: changing `nonce` re-triggers the animation. */
  externalAnimation?: { name: GuideAnimation; nonce: number };
  /** Pause the render loop (e.g. panel minimised). */
  paused?: boolean;
  /** Compact (floating-panel) instance: let the panel grow when expanded. */
  onExpandChange?: (expanded: boolean) => void;
}

export const ArmyGuideCommander3D: React.FC<ArmyGuideCommander3DProps> = ({
  initialStance = 'at-ease',
  initialHeadgear = 'beret',
  showControls = true,
  compact = false,
  heightClass = 'h-[460px]',
  onSaluteComplete,
  interactiveTracking = true,
  externalAnimation,
  paused = false,
  onExpandChange,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  // Camera framing (verified by projecting the figure into NDC with the
  // project's own Three.js): the old framing (z 3.15, lookAt y 1.05) put
  // the top of the beret at NDC y ≈ 1.05 — above the frame — so the head
  // was clipped in every instance and hidden behind the HUD pill in the
  // narrow floating panel. These values leave the beret ~8–10% below the
  // top edge and the boots ~17–20% above the bottom edge.
  const framingFor = (isCompact: boolean): { pos: [number, number, number]; lookY: number } =>
    isCompact
      ? { pos: [0, 1.5, 5.05], lookY: 0.98 }
      : { pos: [0, 1.5, 4.8], lookY: 1.0 };
  const [stance, setStance] = useState<CommanderStance>(initialStance);
  const [headgear, setHeadgear] = useState<HeadgearType>(initialHeadgear);
  const [eyewear, setEyewear] = useState<boolean>(true);
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(!soundEngine.enabled);
  const [isSaluting, setIsSaluting] = useState<boolean>(false);
  const [animation, setAnimation] = useState<GuideAnimation>('idle');
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [activeGestureNote, setActiveGestureNote] = useState<string>('Commander standing at ease');

  // Mutable animation state references
  const animRef = useRef({
    stance: initialStance,
    headgear: initialHeadgear,
    eyewear: true,
    targetHeadRotX: 0,
    targetHeadRotY: 0,
    currentHeadRotX: 0,
    currentHeadRotY: 0,
    saluteProgress: 0, // 0 = idle, 1 = full salute
    isSaluting: false,
    saluteTimer: 0,
    // Dedicated salute latch. ROOT CAUSE of the rendered failure: the
    // salute used to live only in the shared animation channel
    // (animRef.animation + animTime). That channel is overwritten by
    // ANY later contextual animation — VirtualGuidePanel fires
    // playGuideAnimation(animationForView(activeView)) on every view /
    // panel-open change — and by the panel's paused/mount lifecycle
    // (lazy chunk, conditional render). The React state (button
    // "Saluting…", note, counter) only proved triggerAnimation ran;
    // it proved nothing about the render loop holding the pose. The
    // pose angles themselves were verified correct in isolation with
    // the project's own Three.js — but on the WRONG side: the glove
    // landed at (0.13, 2.00, 0.15), which is the character's LEFT
    // temple (viewer's right), because the arm groups are named
    // mirrored (see SALUTE_POSE). The latch below owns the
    // character's right arm for the full hold on its own wall clock,
    // independent of that shared channel.
    saluteActive: false,
    saluteStartedAt: 0, // performance.now() ms at trigger
    saluteWeight: 0, // 0 = arm free, 1 = full salute pose
    baseGroupRotY: 0,
    targetGroupRotY: 0,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragStartRotY: 0,
    // Animation state machine (procedural — no skeleton / AnimationMixer)
    animation: 'idle' as GuideAnimation,
    animTime: 0,
    animDuration: Infinity as number,
    gesturePhase: 0,
    // Blinking (eyes are hidden behind the sunglasses when eyewear is on)
    nextBlinkAt: 2.5,
    blinkProgress: -1, // -1 = eyes open
    // Slow idle orbit — pauses for a while after the visitor drags
    lastDragAt: -10,
    orbitPhase: 0,
    firstFrameRendered: false,
  });

  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // Keep the state machine in sync with React state
  useEffect(() => {
    animRef.current.animation = animation;
  }, [animation]);

  // Keep animRef in sync with React state
  useEffect(() => {
    animRef.current.stance = stance;
  }, [stance]);

  useEffect(() => {
    animRef.current.headgear = headgear;
  }, [headgear]);

  useEffect(() => {
    animRef.current.eyewear = eyewear;
  }, [eyewear]);

  // Audio mute sync
  const toggleAudio = () => {
    const newState = !isAudioMuted;
    setIsAudioMuted(newState);
    soundEngine.enabled = !newState;
    if (!newState) {
      soundEngine.playRadioChirp();
    }
  };

  // Trigger any guide animation through the state machine. Timed
  // animations cross-fade back to idle when their duration ends.
  const triggerAnimation = useCallback((name: GuideAnimation) => {
    const meta = GUIDE_ANIMATIONS.find((a) => a.name === name);
    animRef.current.animation = name;
    animRef.current.animTime = 0;
    animRef.current.animDuration = GUIDE_ANIMATION_DURATIONS[name];
    animRef.current.gesturePhase = 0;
    setAnimation(name);
    setActiveGestureNote(meta ? meta.note : 'Commander standing at ease');
    if (name === 'salute') {
      animRef.current.isSaluting = true;
      animRef.current.saluteTimer = 0;
      // Arm the dedicated latch: the salute now owns the right arm for
      // its full 3.2s hold on its own clock. A later contextual
      // animation (welcome/explain/point/…) must NOT clear this — it
      // only changes the generic channel, and the loop's salute
      // override (below) wins while saluteWeight > 0.
      animRef.current.saluteActive = true;
      animRef.current.saluteStartedAt = performance.now();
      animRef.current.saluteWeight = 0;
      setIsSaluting(true);
      soundEngine.playSaluteAcknowledge();
      setTimeout(() => {
        if (onSaluteComplete) onSaluteComplete();
      }, 2000);
    } else {
      // Deliberately do NOT clear the salute latch here: a competing
      // gesture arriving mid-salute must not pull the arm down.
      setIsSaluting(false);
      if (name === 'welcome' || name === 'goodbye') soundEngine.playRadioChirp();
      else soundEngine.playClick();
    }
  }, [onSaluteComplete]);

  // Trigger Salute (kept for the Dashboard / footer callers)
  const triggerSalute = useCallback(() => {
    if (animRef.current.isSaluting) return;
    triggerAnimation('salute');
  }, [triggerAnimation]);

  // External driver (guide panel): a new nonce re-triggers the animation
  // even if it is the same one as before.
  const lastExternalNonce = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!externalAnimation) return;
    if (externalAnimation.nonce === lastExternalNonce.current) return;
    lastExternalNonce.current = externalAnimation.nonce;
    triggerAnimation(externalAnimation.name);
  }, [externalAnimation, triggerAnimation]);

  // Helper to generate procedural BD woodland camo texture.
  // Seeded (deterministic) so the uniform looks identical on every load
  // instead of re-rolling random blotches per visit.
  const createCamoTexture = (): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Seeded pseudo-random so the pattern is stable across renders
      let seed = 20261212;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      // Base MSU Green #18453B
      ctx.fillStyle = '#1d3a2c';
      ctx.fillRect(0, 0, 512, 512);

      // Large woodland blotches (layered, soft-edged)
      const colors = ['#55663f', '#43543a', '#1d3a2c', '#3a3a34', '#101410', '#2e4030', '#6b5a3e'];
      for (let i = 0; i < 130; i++) {
        ctx.fillStyle = colors[i % colors.length];
        ctx.globalAlpha = 0.55 + rand() * 0.4;
        const x = rand() * 512;
        const y = rand() * 512;
        const w = 26 + rand() * 78;
        const h = 20 + rand() * 62;
        ctx.beginPath();
        ctx.ellipse(x, y, w / 2, h / 2, rand() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Smaller speckle blotches for close-up detail
      for (let i = 0; i < 220; i++) {
        ctx.fillStyle = colors[(i * 5 + 2) % colors.length];
        ctx.globalAlpha = 0.5 + rand() * 0.4;
        const x = rand() * 512;
        const y = rand() * 512;
        ctx.beginPath();
        ctx.ellipse(x, y, 4 + rand() * 12, 3 + rand() * 9, rand() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Digital pixel blocks
      for (let j = 0; j < 260; j++) {
        ctx.fillStyle = colors[(j * 3) % colors.length];
        ctx.globalAlpha = 0.65;
        const px = Math.floor(rand() * 64) * 8;
        const py = Math.floor(rand() * 64) * 8;
        ctx.fillRect(px, py, 8, 8);
      }
      ctx.globalAlpha = 1;

      // Fabric weave — faint horizontal + vertical threads
      ctx.strokeStyle = 'rgba(0,0,0,0.08)';
      ctx.lineWidth = 1;
      for (let y = 0; y < 512; y += 4) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
      }
      for (let x = 0; x < 512; x += 4) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 512);
        ctx.stroke();
      }
      // Subtle shading variation so flat panels read as cloth, not plastic
      const shade = ctx.createLinearGradient(0, 0, 512, 512);
      shade.addColorStop(0, 'rgba(255,255,255,0.05)');
      shade.addColorStop(0.5, 'rgba(0,0,0,0)');
      shade.addColorStop(1, 'rgba(0,0,0,0.10)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, 512, 512);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  };

  // Helper to generate Bangladesh Flag shoulder patch texture
  const createFlagTexture = (): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 80;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Bottle green field
      ctx.fillStyle = '#006a4e';
      ctx.fillRect(0, 0, 128, 80);

      // Crimson disc offset slightly towards hoist (45% from left)
      ctx.fillStyle = '#f42a41';
      ctx.beginPath();
      ctx.arc(128 * 0.45, 40, 24, 0, Math.PI * 2);
      ctx.fill();

      // Gold border / BANGLADESH text banner
      ctx.strokeStyle = '#c5a059';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, 124, 76);

      // Header tab "BANGLADESH"
      ctx.fillStyle = '#070b09';
      ctx.fillRect(10, 6, 108, 16);
      ctx.fillStyle = '#f5e6c8';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('BANGLADESH', 64, 14);
    }
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  };

  // Helper to generate Cheetah / Commando badge texture
  const createCheetahBadgeTexture = (): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Black curved shield
      ctx.fillStyle = '#090d0b';
      ctx.fillRect(0, 0, 96, 96);

      // Gold outer ring
      ctx.strokeStyle = '#c5a059';
      ctx.lineWidth = 3;
      ctx.strokeRect(3, 3, 90, 90);

      // Cheetah leaping silhouette
      ctx.fillStyle = '#d4af37';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PARA', 48, 24);
      ctx.fillText('COMMANDO', 48, 38);

      // Red flash star
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(48, 62, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('★', 48, 66);
    }
    return new THREE.CanvasTexture(canvas);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let width = container.clientWidth || 400;
    let height = container.clientHeight || 460;

    // Detect software rendering
    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    // Scene
    const scene = new THREE.Scene();

    // Camera — pulled back from the old (0, 1.52, 3.15) framing, which
    // clipped the top of the beret out of frame. Narrower fov (36)
    // flattens the perspective a touch, which reads more like a
    // portrait lens than a wide action cam.
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    const framing = framingFor(compact);
    camera.position.set(...framing.pos);
    camera.lookAt(0, framing.lookY, 0);
    cameraRef.current = camera;

    // WebGL Renderer (guarded: no WebGL -> fallback panel, never a crash)
    let renderer: THREE.WebGLRenderer;
    let environmentTexture: THREE.Texture | null = null;
    try {
      if (!window.WebGLRenderingContext) throw new Error('WebGL is not available in this browser.');
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch (err) {
      setWebglError(
        err instanceof Error ? err.message : '3D could not start on this device.'
      );
      setIsLoading(false);
      return;
    }
    // Cap pixel ratio: 2 on desktop, 1.5 on small screens (mobile GPUs)
    const isSmallScreen = width < 640;
    renderer.setSize(width, height);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isSmallScreen ? 1.5 : 2)
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Environment Lighting
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    environmentTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = environmentTexture;
    pmremGenerator.dispose();

    // Lights — key + cool fill + gold rim as before, plus a warm face
    // fill from the camera side so the eyes and moustache are readable.
    const ambientLight = new THREE.AmbientLight(0x1a2e22, 1.2);
    scene.add(ambientLight);
    // Sky/ground hemisphere so shadowed cloth keeps a green bounce
    // instead of going flat black.
    const hemiLight = new THREE.HemisphereLight(0xbfd8c8, 0x1a241c, 0.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaed, 2.2);
    keyLight.position.set(2.5, 4.0, 3.0);
    keyLight.castShadow = !isSoftwareGl;
    if (keyLight.castShadow) {
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.bias = -0.001;
      keyLight.shadow.radius = 4;
      keyLight.shadow.camera.left = -1.6;
      keyLight.shadow.camera.right = 1.6;
      keyLight.shadow.camera.top = 2.6;
      keyLight.shadow.camera.bottom = -0.4;
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 12;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.8);
    fillLight.position.set(-2.5, 2.0, 1.5);
    scene.add(fillLight);

    const faceFillLight = new THREE.DirectionalLight(0xffe8c8, 0.65);
    faceFillLight.position.set(0.6, 1.9, 3.5);
    scene.add(faceFillLight);

    const goldRimLight = new THREE.DirectionalLight(0xd4af37, 1.6);
    goldRimLight.position.set(0, 3.0, -3.0);
    scene.add(goldRimLight);

    // Tactical Floor Pedestal
    const pedestalGroup = new THREE.Group();
    const baseDiscGeo = new THREE.CylinderGeometry(1.2, 1.35, 0.08, 48);
    const baseDiscMat = new THREE.MeshStandardMaterial({
      color: 0x0a120c,
      roughness: 0.7,
      metalness: 0.3,
    });
    const baseDisc = new THREE.Mesh(baseDiscGeo, baseDiscMat);
    baseDisc.position.y = -0.04;
    baseDisc.receiveShadow = true;
    pedestalGroup.add(baseDisc);

    // Tactical Compass Ring
    const ringGeo = new THREE.RingGeometry(1.15, 1.25, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc5a059,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
    });
    const compassRing = new THREE.Mesh(ringGeo, ringMat);
    compassRing.rotation.x = Math.PI / 2;
    compassRing.position.y = 0.005;
    pedestalGroup.add(compassRing);
    scene.add(pedestalGroup);

    // Materials Library
    const camoTexture = createCamoTexture();
    const flagTexture = createFlagTexture();
    const cheetahBadgeTexture = createCheetahBadgeTexture();

    // Skin: physical material with a soft sheen so the face reads as
    // skin under the key light instead of matte plastic. Still a
    // procedural guide figure — detailed, not a photoreal scan.
    const skinMat = new THREE.MeshPhysicalMaterial({
      color: 0x7c4f33,
      roughness: 0.58,
      metalness: 0.0,
      sheen: 0.35,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color(0xb57a52),
      envMapIntensity: 0.55,
    });
    const skinShadowMat = new THREE.MeshStandardMaterial({
      color: 0x7d5138, roughness: 0.7, metalness: 0.0, envMapIntensity: 0.4,
    });
    const lipMat = new THREE.MeshStandardMaterial({
      color: 0x6e4038, roughness: 0.55, metalness: 0.0, envMapIntensity: 0.5,
    });
    const stitchMat = new THREE.MeshStandardMaterial({
      color: 0x2c3a2e, roughness: 0.9, metalness: 0.0,
    });
    const webbingMat = new THREE.MeshStandardMaterial({
      color: 0x1d241e, roughness: 0.92, metalness: 0.05, envMapIntensity: 0.35,
    });
    const laceMat = new THREE.MeshStandardMaterial({
      color: 0x050505, roughness: 0.85, metalness: 0.0,
    });

    const camoUniformMat = new THREE.MeshStandardMaterial({
      map: camoTexture,
      // The camo canvas doubles as a bump map: its weave threads give
      // the cloth a fabric grain under raking light at zero extra cost.
      bumpMap: camoTexture,
      bumpScale: 0.6,
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.45,
    });

    const tacticalVestMat = new THREE.MeshStandardMaterial({
      color: 0x0f0f0f, // Vector 3 Onyx
      roughness: 0.75,
      metalness: 0.2,
    });

    const beretMat = new THREE.MeshStandardMaterial({
      color: 0x1f5c46, // bottle-green beret, lifted for dark-stage contrast
      roughness: 0.95,
      envMapIntensity: 0.35,
      metalness: 0.05,
    });

    const commandoHelmetMat = new THREE.MeshStandardMaterial({
      color: 0x18453b, // Vector 3 MSU Green with Onyx trim
      roughness: 0.5,
      metalness: 0.35,
    });

    const goldAccentMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.3,
      metalness: 0.85,
    });

    const blackGearMat = new THREE.MeshStandardMaterial({
      color: 0x121413,
      roughness: 0.6,
      metalness: 0.4,
    });

    // Polished combat boots — lower roughness + higher metalness so the
    // toe catches a highlight, instead of reading as flat black boxes.
    const bootMat = new THREE.MeshStandardMaterial({
      color: 0x0d0d0d,
      roughness: 0.32,
      metalness: 0.55,
    });

    const bootSoleMat = new THREE.MeshStandardMaterial({
      color: 0x1c1a17,
      roughness: 0.9,
      metalness: 0.1,
    });

    // Darker skin-tone shadow material for eyebrows / moustache
    const hairMat = new THREE.MeshStandardMaterial({
      color: 0x1a120c,
      roughness: 0.9,
      metalness: 0.0,
    });

    const eyeWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xe8e2d5,
      roughness: 0.35,
      metalness: 0.0,
    });

    const eyeIrisMat = new THREE.MeshStandardMaterial({
      color: 0x2b1d12,
      roughness: 0.25,
      metalness: 0.1,
    });

    const eyewearLensMat = new THREE.MeshStandardMaterial({
      color: 0x0f1712,
      roughness: 0.1,
      metalness: 0.9,
      transparent: true,
      opacity: 0.92,
    });

    // Root Commander Model Group
    const commanderRoot = new THREE.Group();
    commanderRoot.position.y = 0;
    scene.add(commanderRoot);

    // 1. Lower Body (Legs & Tactical Combat Boots)
    // Proportions: legs lengthened (0.72 -> 0.78) and boots polished, so
    // the figure reads ~7.5 heads tall instead of stocky ~6.5.
    const lowerBodyGroup = new THREE.Group();

    // Boots (polished leather + treaded sole + toe cap highlight)
    const bootGeo = new THREE.BoxGeometry(0.18, 0.2, 0.32);
    const soleGeo = new THREE.BoxGeometry(0.19, 0.045, 0.34);
    const toeGeo = new THREE.SphereGeometry(0.09, 12, 8);
    toeGeo.scale(1, 0.55, 1.1);
    const makeBoot = (x: number) => {
      const g = new THREE.Group();
      const boot = new THREE.Mesh(bootGeo, bootMat);
      boot.position.y = 0.12;
      boot.castShadow = true;
      g.add(boot);
      const sole = new THREE.Mesh(soleGeo, bootSoleMat);
      sole.position.set(0, 0.022, 0.01);
      g.add(sole);
      const toe = new THREE.Mesh(toeGeo, bootMat);
      toe.position.set(0, 0.09, 0.14);
      g.add(toe);
      // Lace eyelets — two small dark dots on the boot front
      const laceGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.012, 6);
      for (let i = 0; i < 3; i++) {
        const lace = new THREE.Mesh(laceGeo, bootSoleMat);
        lace.rotation.x = Math.PI / 2;
        lace.position.set(0, 0.14 + i * 0.035, 0.165);
        g.add(lace);
      }
      g.position.set(x, 0, 0.04);
      return g;
    };
    lowerBodyGroup.add(makeBoot(-0.19));
    lowerBodyGroup.add(makeBoot(0.19));

    // Combat Trousers (longer, slimmer taper)
    const legGeo = new THREE.CylinderGeometry(0.105, 0.125, 0.78, 16);
    const leftLeg = new THREE.Mesh(legGeo, camoUniformMat);
    leftLeg.position.set(-0.19, 0.6, 0);
    leftLeg.castShadow = true;
    lowerBodyGroup.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, camoUniformMat);
    rightLeg.position.set(0.19, 0.6, 0);
    rightLeg.castShadow = true;
    lowerBodyGroup.add(rightLeg);

    // Knee pads
    const padGeo = new THREE.BoxGeometry(0.14, 0.15, 0.08);
    const leftPad = new THREE.Mesh(padGeo, webbingMat);
    leftPad.position.set(-0.19, 0.56, 0.11);
    lowerBodyGroup.add(leftPad);

    const rightPad = new THREE.Mesh(padGeo, webbingMat);
    rightPad.position.set(0.19, 0.56, 0.11);
    lowerBodyGroup.add(rightPad);

    commanderRoot.add(lowerBodyGroup);

    // 2. Torso & Upper Body Group (raised 0.03 to match longer legs)
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 0.99, 0);

    // Duty Belt & Holster
    const beltGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.1, 24);
    const belt = new THREE.Mesh(beltGeo, blackGearMat);
    belt.position.y = 0.02;
    belt.scale.set(1.02, 1, 0.78);
    torsoGroup.add(belt);

    // Belt buckle (gold, front centre)
    const buckleGeo = new THREE.BoxGeometry(0.09, 0.06, 0.02);
    const buckle = new THREE.Mesh(buckleGeo, goldAccentMat);
    buckle.position.set(0, 0.02, 0.245);
    torsoGroup.add(buckle);

    // Shirt collar
    const collarGeo = new THREE.CylinderGeometry(0.14, 0.17, 0.07, 16);
    const collar = new THREE.Mesh(collarGeo, camoUniformMat);
    collar.position.y = 0.64;
    collar.scale.set(1, 1, 0.82);
    torsoGroup.add(collar);

    // Shoulder boards (epaulettes) — plain green boards with one gold
    // pip each; generic rank marking, no official insignia invented.
    const boardGeo = new THREE.BoxGeometry(0.16, 0.025, 0.1);
    const pipGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.012, 8);
    const makeBoard = (x: number) => {
      const g = new THREE.Group();
      const board = new THREE.Mesh(boardGeo, beretMat);
      g.add(board);
      const pip = new THREE.Mesh(pipGeo, goldAccentMat);
      pip.position.y = 0.02;
      g.add(pip);
      g.position.set(x, 0.63, 0);
      return g;
    };
    torsoGroup.add(makeBoard(-0.26));
    torsoGroup.add(makeBoard(0.26));

    // Chest pocket flaps under the vest line
    const pocketGeo = new THREE.BoxGeometry(0.13, 0.1, 0.02);
    for (const px of [-0.16, 0.16]) {
      const pocket = new THREE.Mesh(pocketGeo, camoUniformMat);
      pocket.position.set(px, 0.14, 0.21);
      torsoGroup.add(pocket);
    }

    const holsterGeo = new THREE.BoxGeometry(0.1, 0.18, 0.14);
    const holster = new THREE.Mesh(holsterGeo, blackGearMat);
    holster.position.set(0.31, -0.04, 0.02);
    torsoGroup.add(holster);

    // Main Torso / Combat Shirt
    const shirtGeo = new THREE.CylinderGeometry(0.34, 0.29, 0.62, 20);
    const shirt = new THREE.Mesh(shirtGeo, camoUniformMat);
    shirt.position.y = 0.34;
    // Elliptical torso (wider than deep, like a real chest) — with a
    // round cylinder the vest/webbing were buried inside the shirt.
    shirt.scale.set(1.02, 1, 0.72);
    shirt.castShadow = true;
    torsoGroup.add(shirt);

    // Tactical Plate Carrier (Vest)
    const vestFrontGeo = new THREE.BoxGeometry(0.48, 0.44, 0.2);
    const vestFront = new THREE.Mesh(vestFrontGeo, tacticalVestMat);
    vestFront.position.set(0, 0.36, 0.15);
    vestFront.castShadow = true;
    torsoGroup.add(vestFront);

    // MOLLE Ammo Mag Pouches (Triple pouch on front chest)
    for (let p = -1; p <= 1; p++) {
      const magGeo = new THREE.BoxGeometry(0.11, 0.18, 0.08);
      const mag = new THREE.Mesh(magGeo, blackGearMat);
      mag.position.set(p * 0.14, 0.28, 0.27);
      torsoGroup.add(mag);
    }

    // Comms Radio with Whip Antenna on back/shoulder
    const radioBodyGeo = new THREE.BoxGeometry(0.09, 0.16, 0.08);
    const radioBody = new THREE.Mesh(radioBodyGeo, blackGearMat);
    radioBody.position.set(-0.21, 0.45, -0.16);
    torsoGroup.add(radioBody);

    const antennaGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.35, 8);
    const antenna = new THREE.Mesh(antennaGeo, blackGearMat);
    antenna.position.set(-0.21, 0.65, -0.16);
    torsoGroup.add(antenna);

    // Rank Epaulet Insignia Tabs (Lieutenant Colonel / Major badge on chest center)
    const rankTabGeo = new THREE.BoxGeometry(0.1, 0.1, 0.02);
    const rankTab = new THREE.Mesh(rankTabGeo, blackGearMat);
    rankTab.position.set(0, 0.48, 0.26);
    torsoGroup.add(rankTab);

    const rankPipGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.01, 8);
    const rankPip = new THREE.Mesh(rankPipGeo, goldAccentMat);
    rankPip.rotation.x = Math.PI / 2;
    rankPip.position.set(0, 0.48, 0.275);
    torsoGroup.add(rankPip);

    commanderRoot.add(torsoGroup);

    // 3. Left Arm Group (Bangladesh Flag Shoulder Patch + Tactical Watch)
    // MIRROR WARNING: the face is at +Z toward the camera, so in
    // screen space -X is the viewer's left — which is the CHARACTER'S
    // RIGHT side. This group at x=-0.39 is therefore the character's
    // right arm (the saluting arm); the "rightArmGroup" at x=+0.39
    // is the character's left arm. The names are viewer-side labels
    // from the original build; do not "fix" them by swapping the
    // variables — every pose below is written against these names.
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-0.39, 1.51, 0);

    const leftShoulderGeo = new THREE.SphereGeometry(0.13, 16, 12);
    const leftShoulder = new THREE.Mesh(leftShoulderGeo, camoUniformMat);
    leftArmGroup.add(leftShoulder);

    // Bangladesh Flag Patch on Left Shoulder
    const flagPatchGeo = new THREE.PlaneGeometry(0.16, 0.1);
    const flagPatchMat = new THREE.MeshBasicMaterial({
      map: flagTexture,
      side: THREE.DoubleSide,
    });
    const flagPatch = new THREE.Mesh(flagPatchGeo, flagPatchMat);
    flagPatch.position.set(-0.135, 0, 0);
    flagPatch.rotation.y = -Math.PI / 2;
    leftArmGroup.add(flagPatch);

    // Upper Arm
    const upperArmGeo = new THREE.CylinderGeometry(0.09, 0.08, 0.34, 14);
    const leftUpperArm = new THREE.Mesh(upperArmGeo, camoUniformMat);
    leftUpperArm.position.y = -0.18;
    leftArmGroup.add(leftUpperArm);

    // Forearm & Hand
    const leftForearmGroup = new THREE.Group();
    leftForearmGroup.position.y = -0.34;

    const forearmGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.32, 14);
    const leftForearm = new THREE.Mesh(forearmGeo, camoUniformMat);
    leftForearm.position.y = -0.14;
    leftForearmGroup.add(leftForearm);

    // Tactical Watch
    const watchGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.04, 16);
    const watch = new THREE.Mesh(watchGeo, blackGearMat);
    watch.position.y = -0.24;
    leftForearmGroup.add(watch);

    // Tactical Glove
    const gloveGeo = new THREE.BoxGeometry(0.08, 0.13, 0.07);
    const leftGlove = new THREE.Mesh(gloveGeo, blackGearMat);
    leftGlove.position.y = -0.34;
    leftForearmGroup.add(leftGlove);

    leftArmGroup.add(leftForearmGroup);
    commanderRoot.add(leftArmGroup);

    // 4. Right Arm Group (Articulated for Salute & Tactical Briefing)
    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(0.39, 1.51, 0);

    const rightShoulderGeo = new THREE.SphereGeometry(0.13, 16, 12);
    const rightShoulder = new THREE.Mesh(rightShoulderGeo, camoUniformMat);
    rightArmGroup.add(rightShoulder);

    // Cheetah / Commando Brigade Patch on Right Shoulder
    const commandoPatchGeo = new THREE.PlaneGeometry(0.13, 0.13);
    const commandoPatchMat = new THREE.MeshBasicMaterial({
      map: cheetahBadgeTexture,
      side: THREE.DoubleSide,
    });
    const commandoPatch = new THREE.Mesh(commandoPatchGeo, commandoPatchMat);
    commandoPatch.position.set(0.135, 0, 0);
    commandoPatch.rotation.y = Math.PI / 2;
    rightArmGroup.add(commandoPatch);

    // Right Upper Arm
    const rightUpperArm = new THREE.Mesh(upperArmGeo, camoUniformMat);
    rightUpperArm.position.y = -0.18;
    rightArmGroup.add(rightUpperArm);

    // Right Forearm Group (character's left forearm; no longer the
    // salute arm — the salute now drives the -0.39 group, see
    // SALUTE_POSE)
    const rightForearmGroup = new THREE.Group();
    rightForearmGroup.position.y = -0.34;

    const rightForearm = new THREE.Mesh(forearmGeo, camoUniformMat);
    rightForearm.position.y = -0.14;
    rightForearmGroup.add(rightForearm);

    const rightGlove = new THREE.Mesh(gloveGeo, blackGearMat);
    rightGlove.position.y = -0.34;
    rightForearmGroup.add(rightGlove);

    rightArmGroup.add(rightForearmGroup);
    commanderRoot.add(rightArmGroup);

    // 5. Neck & Head Group (Rotates and tracks mouse)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.65, 0);

    // Neck
    const neckGeo = new THREE.CylinderGeometry(0.1, 0.12, 0.16, 16);
    const neck = new THREE.Mesh(neckGeo, skinMat);
    neck.position.y = 0.05;
    headGroup.add(neck);

    // Head / Face — slightly smaller head (0.16 -> 0.15 radius) for a
    // more realistic ~7.5-heads-tall proportion.
    const headMeshGroup = new THREE.Group();
    headMeshGroup.position.y = 0.22;

    const faceGeo = new THREE.SphereGeometry(0.15, 24, 20);
    faceGeo.scale(1.0, 1.18, 1.05);
    const face = new THREE.Mesh(faceGeo, skinMat);
    face.castShadow = true;
    headMeshGroup.add(face);

    // Jaw / Chin
    const jawGeo = new THREE.BoxGeometry(0.17, 0.11, 0.15);
    const jaw = new THREE.Mesh(jawGeo, skinMat);
    jaw.position.set(0, -0.09, 0.08);
    headMeshGroup.add(jaw);

    // Nose bridge
    const noseGeo = new THREE.ConeGeometry(0.028, 0.07, 8);
    const nose = new THREE.Mesh(noseGeo, skinMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 0.01, 0.17);
    headMeshGroup.add(nose);

    // Eyes (visible when the ballistic sunglasses are toggled off).
    // Each eye is a group so blinking can scale it vertically.
    const makeEye = (x: number) => {
      const g = new THREE.Group();
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), eyeWhiteMat);
      sclera.scale.set(1, 1, 0.5);
      g.add(sclera);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), eyeIrisMat);
      iris.position.z = 0.014;
      iris.scale.set(1, 1, 0.5);
      g.add(iris);
      g.position.set(x, 0.045, 0.135);
      return g;
    };
    const leftEyeGroup = makeEye(-0.058);
    const rightEyeGroup = makeEye(0.058);
    headMeshGroup.add(leftEyeGroup);
    headMeshGroup.add(rightEyeGroup);

    // Eyebrows
    const browGeo = new THREE.BoxGeometry(0.055, 0.012, 0.012);
    const leftBrow = new THREE.Mesh(browGeo, hairMat);
    leftBrow.position.set(-0.058, 0.085, 0.145);
    leftBrow.rotation.z = 0.08;
    headMeshGroup.add(leftBrow);
    const rightBrow = new THREE.Mesh(browGeo, hairMat);
    rightBrow.position.set(0.058, 0.085, 0.145);
    rightBrow.rotation.z = -0.08;
    headMeshGroup.add(rightBrow);

    // Moustache (thin, under the nose)
    const moustacheGeo = new THREE.BoxGeometry(0.09, 0.016, 0.02);
    const moustache = new THREE.Mesh(moustacheGeo, hairMat);
    moustache.position.set(0, -0.045, 0.15);
    headMeshGroup.add(moustache);

    // Mouth line
    const mouthGeo = new THREE.BoxGeometry(0.05, 0.008, 0.01);
    const mouth = new THREE.Mesh(mouthGeo, hairMat);
    mouth.position.set(0, -0.085, 0.145);
    headMeshGroup.add(mouth);

    // Tactical Headset Comms (Earcups + Boom mic)
    const headsetBandGeo = new THREE.TorusGeometry(0.18, 0.014, 8, 24, Math.PI);
    const headsetBand = new THREE.Mesh(headsetBandGeo, blackGearMat);
    headsetBand.rotation.x = -Math.PI / 2;
    headsetBand.position.y = 0.06;
    headMeshGroup.add(headsetBand);

    const earcupGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.04, 16);
    const leftEarcup = new THREE.Mesh(earcupGeo, blackGearMat);
    leftEarcup.rotation.z = Math.PI / 2;
    leftEarcup.position.set(-0.17, 0.01, 0);
    headMeshGroup.add(leftEarcup);

    const rightEarcup = new THREE.Mesh(earcupGeo, blackGearMat);
    rightEarcup.rotation.z = Math.PI / 2;
    rightEarcup.position.set(0.17, 0.01, 0);
    headMeshGroup.add(rightEarcup);

    // Boom mic extending to mouth
    const boomMicGeo = new THREE.CylinderGeometry(0.007, 0.007, 0.16, 8);
    const boomMic = new THREE.Mesh(boomMicGeo, blackGearMat);
    boomMic.rotation.x = Math.PI / 2.8;
    boomMic.rotation.z = -Math.PI / 4;
    boomMic.position.set(-0.11, -0.08, 0.13);
    headMeshGroup.add(boomMic);

    // Ballistic Sunglasses (Toggleable via eyewear state)
    const sunglassesGroup = new THREE.Group();
    sunglassesGroup.position.set(0, 0.04, 0.13);

    const glassesFrameGeo = new THREE.BoxGeometry(0.25, 0.06, 0.08);
    const glassesFrame = new THREE.Mesh(glassesFrameGeo, eyewearLensMat);
    sunglassesGroup.add(glassesFrame);
    headMeshGroup.add(sunglassesGroup);

    // Headgear 1: Bangladesh Army Bottle-Green Beret
    const beretGroup = new THREE.Group();
    beretGroup.position.set(0, 0.14, -0.02);

    const beretCrownGeo = new THREE.SphereGeometry(0.19, 20, 14);
    beretCrownGeo.scale(1.28, 0.58, 1.28);
    const beretCrown = new THREE.Mesh(beretCrownGeo, beretMat);
    beretCrown.rotation.z = -0.18; // Classic military beret tilt
    beretCrown.position.set(0.02, 0.065, 0);
    beretGroup.add(beretCrown);

    // Gold Army Emblem Badge on Beret Front-Left
    const badgeGeo = new THREE.ConeGeometry(0.035, 0.06, 8);
    const armyBadge = new THREE.Mesh(badgeGeo, goldAccentMat);
    armyBadge.rotation.x = Math.PI / 2;
    armyBadge.position.set(-0.1, 0.02, 0.15);
    beretGroup.add(armyBadge);

    headMeshGroup.add(beretGroup);

    // Headgear 2: Tactical Commando Ballistic Helmet
    const helmetGroup = new THREE.Group();
    helmetGroup.position.set(0, 0.13, 0);

    const helmetDomeGeo = new THREE.SphereGeometry(0.2, 24, 16);
    helmetDomeGeo.scale(1.05, 1.0, 1.1);
    const helmetDome = new THREE.Mesh(helmetDomeGeo, commandoHelmetMat);
    helmetDome.position.y = 0.02;
    helmetGroup.add(helmetDome);

    // Night vision shroud bracket on front
    const nvgMountGeo = new THREE.BoxGeometry(0.08, 0.08, 0.03);
    const nvgMount = new THREE.Mesh(nvgMountGeo, blackGearMat);
    nvgMount.position.set(0, 0.06, 0.2);
    helmetGroup.add(nvgMount);

    // Picatinny side rails
    const railGeo = new THREE.BoxGeometry(0.04, 0.02, 0.16);
    const leftRail = new THREE.Mesh(railGeo, blackGearMat);
    leftRail.position.set(-0.2, 0.01, 0);
    helmetGroup.add(leftRail);

    const rightRail = new THREE.Mesh(railGeo, blackGearMat);
    rightRail.position.set(0.2, 0.01, 0);
    helmetGroup.add(rightRail);

    headMeshGroup.add(helmetGroup);

    headGroup.add(headMeshGroup);
    commanderRoot.add(headGroup);

    // ================================================================
    // DETAIL PASS (16 Dec 2026) — realism detailing on the existing
    // procedural figure: face structure, gloved fingers, uniform
    // seams/webbing, boot laces/tread, beret drape, contact shadow.
    // Shared geometries/materials and low segment counts keep the
    // mobile cost small; still one scene, mounted only when visible.
    // Documented colours only; no invented insignia (plain badge
    // backing disc, no emblem drawn).
    // ================================================================
    const detailSphere = new THREE.SphereGeometry(1, 14, 10);
    const detailBox = new THREE.BoxGeometry(1, 1, 1);
    const detailCyl = new THREE.CylinderGeometry(1, 1, 1, 10);
    const addDetail = (
      parent: THREE.Object3D,
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      x: number, y: number, z: number,
      sx: number, sy: number, sz: number,
      rx = 0, ry = 0, rz = 0,
    ) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      m.rotation.set(rx, ry, rz);
      m.castShadow = true;
      parent.add(m);
      return m;
    };

    headMeshGroup.scale.setScalar(1.08);
    leftShoulder.scale.set(0.92, 1.05, 0.92);
    rightShoulder.scale.set(0.92, 1.05, 0.92);
    // --- Face structure over the base sphere ---
    // Cheekbones + tapered jaw/chin so the head is not a plain ball.
    for (const side of [-1, 1]) {
      addDetail(headMeshGroup, detailSphere, skinMat, side * 0.085, -0.015, 0.105, 0.055, 0.045, 0.045);
      // Ears (partly under the headset cups)
      addDetail(headMeshGroup, detailSphere, skinMat, side * 0.148, 0.005, 0.005, 0.02, 0.038, 0.028);
      addDetail(headMeshGroup, detailSphere, skinShadowMat, side * 0.16, 0.005, 0.01, 0.008, 0.02, 0.016);
      // Sideburn + short hair above the ear, under the beret line
      addDetail(headMeshGroup, detailBox, hairMat, side * 0.142, 0.075, 0.03, 0.018, 0.07, 0.05);
      // Brow ridge shadow + tapered brow segments (inner lower)
      addDetail(headMeshGroup, detailBox, skinShadowMat, side * 0.058, 0.072, 0.138, 0.06, 0.014, 0.02);
      addDetail(headMeshGroup, detailBox, hairMat, side * 0.04, 0.088, 0.15, 0.04, 0.011, 0.012, 0, 0, side * -0.1);
      addDetail(headMeshGroup, detailBox, hairMat, side * 0.078, 0.092, 0.142, 0.036, 0.01, 0.012, 0, side * 0.25, side * 0.14);
      // Upper eyelid line
      addDetail(headMeshGroup, detailBox, skinShadowMat, side * 0.058, 0.062, 0.148, 0.045, 0.007, 0.01);
      // Pupil + catchlight inside the existing iris
      addDetail(headMeshGroup, detailSphere, laceMat, side * 0.058, 0.045, 0.158, 0.006, 0.006, 0.004);
      addDetail(headMeshGroup, detailSphere, eyeWhiteMat, side * 0.052, 0.052, 0.16, 0.0028, 0.0028, 0.002);
      // Nose wing + nostril shadow
      addDetail(headMeshGroup, detailSphere, skinMat, side * 0.026, -0.018, 0.155, 0.02, 0.016, 0.02);
      addDetail(headMeshGroup, detailSphere, skinShadowMat, side * 0.014, -0.032, 0.16, 0.007, 0.005, 0.006);
      // Moustache wing sweeping from centre to corner
      addDetail(headMeshGroup, detailBox, hairMat, side * 0.032, -0.05, 0.152, 0.055, 0.014, 0.016, 0, side * 0.18, side * -0.16);
    }
    // Chin + jaw taper + philtrum + lips (upper/lower, natural tone)
    addDetail(headMeshGroup, detailSphere, skinMat, 0, -0.145, 0.085, 0.055, 0.04, 0.05);
    addDetail(headMeshGroup, detailSphere, skinMat, 0, -0.115, 0.06, 0.085, 0.055, 0.07);
    addDetail(headMeshGroup, detailBox, skinShadowMat, 0, -0.062, 0.152, 0.012, 0.018, 0.008);
    addDetail(headMeshGroup, detailSphere, lipMat, 0, -0.082, 0.148, 0.032, 0.009, 0.012);
    addDetail(headMeshGroup, detailSphere, lipMat, 0, -0.096, 0.144, 0.028, 0.011, 0.012);
    // Short hair at the back of the head (visible when rotated)
    addDetail(headMeshGroup, detailSphere, hairMat, 0, 0.045, -0.085, 0.145, 0.15, 0.09);
    // Adam's apple + trapezius slope into the collar
    addDetail(headGroup, detailSphere, skinMat, 0, 0.045, 0.095, 0.03, 0.035, 0.03);
    for (const side of [-1, 1]) {
      addDetail(headGroup, detailSphere, camoUniformMat, side * 0.12, -0.06, -0.01, 0.11, 0.04, 0.09, 0, 0, side * -0.35);
    }

    // --- Sunglasses: bridge, rims, temple arms to the ears ---
    addDetail(sunglassesGroup, detailBox, blackGearMat, 0, 0.028, 0.045, 0.05, 0.012, 0.012);
    for (const side of [-1, 1]) {
      addDetail(sunglassesGroup, detailBox, blackGearMat, side * 0.062, 0.032, 0.04, 0.105, 0.012, 0.014);
      addDetail(sunglassesGroup, detailBox, blackGearMat, side * 0.062, -0.032, 0.04, 0.105, 0.01, 0.014);
      addDetail(sunglassesGroup, detailBox, blackGearMat, side * 0.135, 0.012, -0.07, 0.012, 0.014, 0.2);
      // Lens highlight streak
      addDetail(sunglassesGroup, detailBox, eyeWhiteMat, side * 0.045, 0.012, 0.043, 0.05, 0.006, 0.002, 0, 0, side * -0.5);
    }
    // Headset cushion rings + mic foam ball
    for (const side of [-1, 1]) {
      const cushion = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.013, 8, 18), webbingMat);
      cushion.rotation.y = Math.PI / 2;
      cushion.position.set(side * 0.185, 0.01, 0);
      headMeshGroup.add(cushion);
    }
    addDetail(headMeshGroup, detailSphere, webbingMat, -0.045, -0.115, 0.155, 0.02, 0.02, 0.02);

    // --- Beret: head band, side drape fold, top stalk, plain backing ---
    const beretBand = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.17, 0.045, 24), webbingMat);
    beretBand.position.set(0, 0.005, 0);
    beretBand.rotation.z = -0.06;
    beretGroup.add(beretBand);
    addDetail(beretGroup, detailSphere, beretMat, 0.13, 0.015, -0.02, 0.11, 0.045, 0.13, 0, 0, -0.28);
    addDetail(beretGroup, detailCyl, beretMat, 0.02, 0.145, -0.02, 0.012, 0.03, 0.012);
    const badgeBacking = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.01, 16), webbingMat);
    badgeBacking.rotation.x = Math.PI / 2 - 0.25;
    badgeBacking.position.set(-0.1, 0.02, 0.145);
    beretGroup.add(badgeBacking);

    // --- Gloved hands: palm taper, four fingers, thumb, knuckles ---
    // Fingers extend along the forearm axis beyond the glove box, so
    // the salute reads as a flat hand at the temple.
    const fingerGeo = new THREE.CapsuleGeometry(0.011, 0.045, 3, 8);
    const makeHand = (forearm: THREE.Group, thumbSide: number) => {
      addDetail(forearm, detailSphere, blackGearMat, 0, -0.4, 0, 0.042, 0.035, 0.038);
      const lengths = [0.85, 1, 0.95, 0.75];
      for (let f = 0; f < 4; f++) {
        const fx = -0.03 + f * 0.02;
        const finger = new THREE.Mesh(fingerGeo, blackGearMat);
        finger.position.set(fx, -0.455 - (lengths[f] - 0.85) * 0.03, 0.004);
        finger.scale.set(1, lengths[f], 1);
        finger.castShadow = true;
        forearm.add(finger);
        addDetail(forearm, detailSphere, webbingMat, fx, -0.425, 0.012, 0.012, 0.01, 0.012);
      }
      const thumb = new THREE.Mesh(fingerGeo, blackGearMat);
      thumb.position.set(thumbSide * 0.048, -0.42, 0.018);
      thumb.rotation.z = thumbSide * -0.55;
      thumb.scale.set(1.1, 0.8, 1.1);
      thumb.castShadow = true;
      forearm.add(thumb);
      // Glove wrist strap + cuff seam
      addDetail(forearm, detailCyl, webbingMat, 0, -0.295, 0, 0.078, 0.035, 0.078);
    };
    makeHand(leftForearmGroup, 1);
    makeHand(rightForearmGroup, -1);
    // Sleeve cuffs + elbow pads
    for (const forearm of [leftForearmGroup, rightForearmGroup]) {
      addDetail(forearm, detailCyl, camoUniformMat, 0, -0.26, 0, 0.082, 0.05, 0.082);
      addDetail(forearm, detailSphere, webbingMat, 0, -0.02, -0.065, 0.06, 0.07, 0.035);
      addDetail(forearm, detailBox, stitchMat, 0, -0.14, 0.075, 0.006, 0.26, 0.006);
    }

    // --- Torso: vest webbing, pouch flaps, stitching, belt loops ---
    for (let row = 0; row < 3; row++) {
      addDetail(torsoGroup, detailBox, webbingMat, 0, 0.545 - row * 0.055, 0.255, 0.44, 0.026, 0.012);
      for (let slot = 0; slot < 6; slot++) {
        addDetail(torsoGroup, detailBox, stitchMat, -0.19 + slot * 0.076, 0.545 - row * 0.055, 0.262, 0.008, 0.028, 0.004);
      }
    }
    for (let p = -1; p <= 1; p++) {
      addDetail(torsoGroup, detailBox, webbingMat, p * 0.14, 0.385, 0.305, 0.115, 0.045, 0.02);
      addDetail(torsoGroup, detailBox, stitchMat, p * 0.14, 0.28, 0.315, 0.006, 0.16, 0.004);
      addDetail(torsoGroup, detailBox, blackGearMat, p * 0.14, 0.345, 0.32, 0.035, 0.03, 0.012);
    }
    // Vest side cummerbund straps + shoulder strap pads
    for (const side of [-1, 1]) {
      addDetail(torsoGroup, detailBox, webbingMat, side * 0.255, 0.3, 0.02, 0.03, 0.2, 0.3);
      addDetail(torsoGroup, detailBox, webbingMat, side * 0.17, 0.6, 0.02, 0.11, 0.035, 0.3);
      // Shirt pocket flap button + chest seam
      addDetail(torsoGroup, detailCyl, blackGearMat, side * 0.16, 0.16, 0.225, 0.012, 0.008, 0.012, Math.PI / 2);
      addDetail(torsoGroup, detailBox, stitchMat, side * 0.24, 0.34, 0.16, 0.006, 0.5, 0.006, 0, side * 0.5);
    }
    // Belt loops + buckle frame bars
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.2;
      addDetail(torsoGroup, detailBox, webbingMat, Math.sin(ang) * 0.31, 0.02, Math.cos(ang) * 0.24, 0.035, 0.11, 0.015, 0, ang);
    }
    addDetail(torsoGroup, detailBox, goldAccentMat, 0, 0.02, 0.26, 0.012, 0.05, 0.008);

    // --- Legs: cargo pockets, knee straps, creases, bloused cuffs ---
    for (const side of [-1, 1]) {
      addDetail(lowerBodyGroup, detailBox, camoUniformMat, side * 0.31, 0.72, 0, 0.05, 0.17, 0.16);
      addDetail(lowerBodyGroup, detailBox, webbingMat, side * 0.338, 0.79, 0, 0.012, 0.045, 0.16);
      addDetail(lowerBodyGroup, detailBox, stitchMat, side * 0.19, 0.78, 0.125, 0.007, 0.42, 0.007);
      addDetail(lowerBodyGroup, detailBox, webbingMat, side * 0.19, 0.47, 0.1, 0.17, 0.03, 0.06);
      addDetail(lowerBodyGroup, detailCyl, camoUniformMat, side * 0.19, 0.27, 0, 0.125, 0.07, 0.125);
    }

    // --- Boots: shaft, tongue, criss-cross laces, heel, tread ---
    for (const side of [-1, 1]) {
      const bx = side * 0.19;
      addDetail(lowerBodyGroup, detailCyl, bootMat, bx, 0.24, 0.02, 0.095, 0.16, 0.095);
      addDetail(lowerBodyGroup, detailBox, webbingMat, bx, 0.2, 0.13, 0.09, 0.2, 0.03, -0.18);
      addDetail(lowerBodyGroup, detailBox, bootSoleMat, bx, 0.035, -0.09, 0.17, 0.07, 0.09);
      for (let i = 0; i < 4; i++) {
        const ly = 0.13 + i * 0.045;
        const lz = 0.185 - i * 0.012;
        addDetail(lowerBodyGroup, detailCyl, laceMat, bx, ly, lz, 0.007, 0.11, 0.007, 0, 0, Math.PI / 2 - 0.5);
        addDetail(lowerBodyGroup, detailCyl, laceMat, bx, ly, lz, 0.007, 0.11, 0.007, 0, 0, Math.PI / 2 + 0.5);
        addDetail(lowerBodyGroup, detailSphere, goldAccentMat, bx - 0.045, ly, lz - 0.005, 0.009, 0.009, 0.006);
        addDetail(lowerBodyGroup, detailSphere, goldAccentMat, bx + 0.045, ly, lz - 0.005, 0.009, 0.009, 0.006);
      }
      // Toe-cap seam + sole tread blocks
      addDetail(lowerBodyGroup, detailBox, stitchMat, bx, 0.115, 0.2, 0.15, 0.008, 0.01, 0.3);
      for (let t = 0; t < 5; t++) {
        addDetail(lowerBodyGroup, detailBox, bootSoleMat, bx, 0.008, -0.1 + t * 0.07, 0.18, 0.018, 0.04);
      }
    }

    // --- Soft contact shadow so the boots sit on the pedestal ---
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sctx = shadowCanvas.getContext('2d');
    if (sctx) {
      const grad = sctx.createRadialGradient(128, 128, 10, 128, 128, 126);
      grad.addColorStop(0, 'rgba(0,0,0,0.55)');
      grad.addColorStop(0.6, 'rgba(0,0,0,0.28)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 256, 256);
    }
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 1.5),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(shadowCanvas),
        transparent: true,
        depthWrite: false,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.012;
    scene.add(contactShadow);

    // Shadow-casting for the whole figure (patches stay unlit planes)
    commanderRoot.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).castShadow = true;
      }
    });

    // Mouse Tracking Event Listener
    const handlePointerMove = (e: MouseEvent) => {
      if (!interactiveTracking) return;
      const rect = container.getBoundingClientRect();
      const mouseX = (e.clientX - rect.left) / rect.width - 0.5;
      const mouseY = (e.clientY - rect.top) / rect.height - 0.5;

      // Clamp angles
      animRef.current.targetHeadRotY = THREE.MathUtils.clamp(mouseX * 1.2, -0.65, 0.65);
      animRef.current.targetHeadRotX = THREE.MathUtils.clamp(mouseY * 0.8, -0.35, 0.35);

      // If dragging, rotate base
      if (animRef.current.isDragging) {
        const deltaX = e.clientX - animRef.current.dragStartX;
        animRef.current.targetGroupRotY = animRef.current.dragStartRotY + deltaX * 0.008;
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      animRef.current.isDragging = true;
      animRef.current.lastDragAt = Date.now() / 1000;
      animRef.current.dragStartX = e.clientX;
      animRef.current.dragStartY = e.clientY;
      animRef.current.dragStartRotY = animRef.current.targetGroupRotY;
    };

    const handlePointerUp = () => {
      animRef.current.isDragging = false;
    };

    container.addEventListener('mousemove', handlePointerMove);
    container.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('mouseup', handlePointerUp);

    // Touch support for mobile devices
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0 && interactiveTracking) {
        const touch = e.touches[0];
        const rect = container.getBoundingClientRect();
        const mouseX = (touch.clientX - rect.left) / rect.width - 0.5;
        const mouseY = (touch.clientY - rect.top) / rect.height - 0.5;
        animRef.current.targetHeadRotY = THREE.MathUtils.clamp(mouseX * 1.2, -0.6, 0.6);
        animRef.current.targetHeadRotX = THREE.MathUtils.clamp(mouseY * 0.8, -0.3, 0.3);

        if (animRef.current.isDragging) {
          const deltaX = touch.clientX - animRef.current.dragStartX;
          animRef.current.targetGroupRotY = animRef.current.dragStartRotY + deltaX * 0.008;
        }
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        animRef.current.isDragging = true;
        animRef.current.lastDragAt = Date.now() / 1000;
        animRef.current.dragStartX = e.touches[0].clientX;
        animRef.current.dragStartY = e.touches[0].clientY;
        animRef.current.dragStartRotY = animRef.current.targetGroupRotY;
      }
    };

    container.addEventListener('touchmove', handleTouchMove, { passive: true });
    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handlePointerUp);

    // Resize Handler — window resize alone is NOT enough: toggling the
    // Expand control changes the container height with no window resize,
    // so the WebGL canvas kept its old pixel size and the view never
    // visibly grew. A ResizeObserver catches container size changes too.
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 400;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);

    // Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();
    let firstFrame = true;

    // Pause rendering when the tab is hidden (saves battery + CPU)
    let tabHidden = document.hidden;
    const handleVisibility = () => {
      tabHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibility);

    // --- Animation state machine -------------------------------------
    // Base poses (radians). Idle uses the stance pose; timed animations
    // blend in/out with a smoothstep envelope so nothing snaps.
    interface Pose {
      rArmX: number; rArmZ: number; rArmY: number;
      rForeX: number; rForeZ: number; rForeY: number;
      lArmX: number; lArmZ: number; lArmY: number;
      lForeX: number; lForeZ: number; lForeY: number;
      headX: number; headY: number; torsoLean: number;
    }
    const IDLE_POSE: Pose = {
      rArmX: -0.18, rArmZ: 0.12, rArmY: 0, rForeX: 0.25, rForeZ: 0, rForeY: 0,
      lArmX: -0.18, lArmZ: -0.12, lArmY: 0, lForeX: 0.25, lForeZ: 0, lForeY: 0,
      headX: 0, headY: 0, torsoLean: 0,
    };
    const ATTENTION_POSE: Pose = {
      rArmX: 0.02, rArmZ: 0.06, rArmY: 0, rForeX: 0.05, rForeZ: 0, rForeY: 0,
      lArmX: 0.02, lArmZ: -0.06, lArmY: 0, lForeX: 0.05, lForeZ: 0, lForeY: 0,
      headX: 0, headY: 0, torsoLean: 0,
    };
    // Pose angles were verified numerically against the arm hierarchy
    // (shoulder ±0.39, 1.51; upper arm 0.34; forearm 0.34) by projecting
    // the glove position for each pose. The old poses were wrong: their
    // negative rArmZ swung the RIGHT arm across the torso (salute hand
    // ended at (-0.24, 1.50) — chest height, far side, hidden behind the
    // vest), which is why screenshots showed "arms at sides" even though
    // the state machine was running. The new poses put the hand where
    // the gesture reads from the front camera:
    // wave hand (0.91, 1.92) raised out to the side, point hand
    // (1.07, 1.56) straight out, think hand (0.13, 1.71) at the chin,
    // explain hands (±0.52, 1.34) forward at chest height. (The
    // salute hand is NOT in this list: it lives in SALUTE_POSE and
    // the latch, at the character's RIGHT temple (-0.21, 2.00) —
    // the old (0.13, 2.00) salute was the LEFT temple. Note the arm
    // groups are named mirrored: rArm fields drive the +0.39 group,
    // the character's left arm, so welcome/point/think wave with the
    // left hand; that renders fine and is left as-is.)
    const ANIMATION_POSES: Record<Exclude<GuideAnimation, 'idle' | 'salute'>, Pose> = {
      welcome: {
        rArmX: -0.92, rArmZ: 1.75, rArmY: -0.48, rForeX: 0.28, rForeZ: 0.63, rForeY: -1.32,
        lArmX: -0.15, lArmZ: -0.1, lArmY: 0, lForeX: 0.25, lForeZ: 0, lForeY: 0,
        headX: -0.05, headY: 0.12, torsoLean: 0,
      },
      explain: {
        rArmX: -0.48, rArmZ: 0.3, rArmY: 0.67, rForeX: -1.36, rForeZ: -0.62, rForeY: 0.57,
        lArmX: -0.48, lArmZ: -0.3, lArmY: -0.67, lForeX: -1.36, lForeZ: 0.62, lForeY: -0.57,
        headX: 0.05, headY: 0.15, torsoLean: 0.03,
      },
      point: {
        rArmX: -0.44, rArmZ: 1.6, rArmY: -0.1, rForeX: 0.0, rForeZ: 0, rForeY: -1.2,
        lArmX: -0.12, lArmZ: -0.1, lArmY: 0, lForeX: 0.3, lForeZ: 0, lForeY: 0,
        headX: 0, headY: 0.35, torsoLean: 0.04,
      },
      think: {
        rArmX: -0.04, rArmZ: -1.14, rArmY: 0.72, rForeX: 2.36, rForeZ: -1.26, rForeY: -0.24,
        lArmX: -0.1, lArmZ: -0.15, lArmY: 0, lForeX: 0.9, lForeZ: 0, lForeY: 0,
        headX: 0.12, headY: -0.2, torsoLean: 0.04,
      },
      goodbye: {
        rArmX: -0.92, rArmZ: 1.9, rArmY: -0.48, rForeX: 0.28, rForeZ: 0.63, rForeY: -1.32,
        lArmX: -0.15, lArmZ: -0.1, lArmY: 0, lForeX: 0.25, lForeZ: 0, lForeY: 0,
        headX: 0.14, headY: 0, torsoLean: 0.1,
      },
    };
    // SALUTE — character's RIGHT arm (see the mirror note on the arm
    // groups above: the face is at +Z toward the camera, so the group
    // at x=-0.39 — named leftArmGroup — is the character's right arm,
    // on the viewer's left; the group at x=+0.39 is the left arm).
    // The previous SALUTE_POSE drove the rArm fields, i.e. the +0.39
    // group: rendered screenshots proved it — the arm raised on the
    // viewer's right, glove at (+0.13, 2.00, 0.15), the character's
    // LEFT temple. The angles below are the mirror of that pose
    // (Y/Z negated, X kept), verified numerically with the project's
    // own Three.js: glove at (-0.21, 2.00, 0.17), the character's
    // RIGHT temple. The outward offset (glove centre x -0.21, not
    // -0.13) puts the glove clear of the head/beret silhouette
    // (face half-width 0.15, beret half-width 0.22), so the glove is
    // seen flat beside the temple instead of peeking from behind the
    // beret. The other arm stays at attention during the salute.
    const SALUTE_POSE: Pose = {
      rArmX: 0.02, rArmZ: 0.06, rArmY: 0, rForeX: 0.05, rForeZ: 0, rForeY: 0,
      lArmX: 0.9, lArmZ: 1.92, lArmY: 0.65, lForeX: 1.35, lForeZ: 1.17, lForeY: -0.26,
      headX: 0, headY: 0, torsoLean: 0,
    };

    const smoothstep = (t: number) => {
      const x = THREE.MathUtils.clamp(t, 0, 1);
      return x * x * (3 - 2 * x);
    };

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Hidden tab or paused panel: keep the loop alive but skip work
      if (tabHidden || pausedRef.current) {
        // Freeze the salute clock while paused, so a salute triggered
        // just before the panel is minimised or the tab switched does
        // not expire unseen while the loop is skipped.
        const pausedDelta = clock.getDelta();
        if (animRef.current.saluteActive) {
          animRef.current.saluteStartedAt += pausedDelta * 1000;
        }
        return;
      }

      const delta = Math.min(clock.getDelta(), 0.05);
      const time = clock.getElapsedTime();

      // Visibility of headgear based on current state
      beretGroup.visible = animRef.current.headgear === 'beret';
      helmetGroup.visible = animRef.current.headgear === 'commando-helmet';
      sunglassesGroup.visible = animRef.current.eyewear;

      // 1. Natural Idle Breathing (sinusoidal chest expansion)
      const breath = Math.sin(time * 1.8) * 0.015;
      torsoGroup.position.y = 0.99 + breath;
      shirt.scale.set(1.02 + breath * 0.8, 1, 0.72 + breath * 1.2);
      vestFront.scale.set(1 + breath * 0.6, 1, 1 + breath * 0.8);
      headGroup.position.y = 1.65 + breath * 0.6;
      // Shoulders rise a touch with the breath; gentle idle weight
      // shift so the stance never looks frozen. Both stop mattering
      // during the salute, when the head comes straight to the front.
      leftArmGroup.position.y = 1.51 + breath * 0.45;
      rightArmGroup.position.y = 1.51 + breath * 0.45;
      commanderRoot.position.x =
        animRef.current.animation === 'idle' && animRef.current.saluteWeight === 0
          ? Math.sin(time * 0.4) * 0.008
          : 0;
      // Mouth moves while briefing/welcoming (speech), still otherwise
      const speaking =
        animRef.current.animation === 'explain' ||
        animRef.current.animation === 'welcome' ||
        animRef.current.stance === 'briefing';
      mouth.scale.y = speaking ? 1 + Math.abs(Math.sin(time * 9)) * 1.6 : 1;

      // 1b. Blinking — every 2–5.5s the eyelids close for ~0.14s
      if (animRef.current.blinkProgress < 0 && time >= animRef.current.nextBlinkAt) {
        animRef.current.blinkProgress = 0;
      }
      let eyeScaleY = 1;
      if (animRef.current.blinkProgress >= 0) {
        animRef.current.blinkProgress += delta / 0.14;
        if (animRef.current.blinkProgress >= 1) {
          animRef.current.blinkProgress = -1;
          animRef.current.nextBlinkAt = time + 2 + Math.random() * 3.5;
        } else {
          eyeScaleY = 1 - 0.85 * Math.sin(Math.PI * animRef.current.blinkProgress);
        }
      }
      leftEyeGroup.scale.y = eyeScaleY;
      rightEyeGroup.scale.y = eyeScaleY;

      // 2. Smooth Head Tracking Lerp (+ gentle idle sway)
      // Frame-rate independent easing: same feel at 30/60/120Hz.
      const headK = 1 - Math.exp(-delta * 6.5);
      animRef.current.currentHeadRotY = THREE.MathUtils.lerp(
        animRef.current.currentHeadRotY,
        animRef.current.targetHeadRotY,
        headK
      );
      animRef.current.currentHeadRotX = THREE.MathUtils.lerp(
        animRef.current.currentHeadRotX,
        animRef.current.targetHeadRotX,
        headK
      );
      const idleSwayY =
        animRef.current.animation === 'idle' ? Math.sin(time * 0.5) * 0.04 : 0;
      const idleSwayX =
        animRef.current.animation === 'idle' ? Math.sin(time * 0.33) * 0.02 : 0;
      const saluteDiscipline = 1 - animRef.current.saluteWeight;
      headMeshGroup.rotation.y =
        (animRef.current.currentHeadRotY + idleSwayY) * saluteDiscipline;
      headMeshGroup.rotation.x =
        (animRef.current.currentHeadRotX + idleSwayX) * saluteDiscipline;

      // Base Y rotation lerp from dragging + slow idle orbit
      animRef.current.baseGroupRotY = THREE.MathUtils.lerp(
        animRef.current.baseGroupRotY,
        animRef.current.targetGroupRotY,
        1 - Math.exp(-delta * 8)
      );
      const nowSec = Date.now() / 1000;
      const orbitTarget =
        animRef.current.animation === 'idle' && nowSec - animRef.current.lastDragAt > 4
          ? Math.sin(time * 0.22) * 0.09
          : 0;
      animRef.current.orbitPhase = THREE.MathUtils.lerp(
        animRef.current.orbitPhase,
        orbitTarget,
        1 - Math.exp(-delta * 1.8)
      );
      commanderRoot.rotation.y =
        animRef.current.baseGroupRotY + animRef.current.orbitPhase;

      // 3. Animation state machine — advance timed animations, blend
      // poses with a smoothstep envelope, then cross-fade back to idle.
      const a = animRef.current;
      let pose: Pose =
        a.stance === 'attention' ? ATTENTION_POSE : IDLE_POSE;
      let blend = 0;
      if (a.animation !== 'idle') {
        a.animTime += delta;
        const dur = a.animDuration;
        if (Number.isFinite(dur) && a.animTime >= dur) {
          // Timed animation finished — return to idle
          a.animation = 'idle';
          a.animTime = 0;
          a.isSaluting = false;
          a.saluteProgress = 0;
          setIsSaluting(false);
          setAnimation('idle');
          setActiveGestureNote('Commander standing at ease');
        } else {
          const envIn = smoothstep(a.animTime / 0.4);
          const envOut = Number.isFinite(dur)
            ? smoothstep((dur - a.animTime) / 0.4)
            : 1;
          blend = Math.min(envIn, envOut);
          if (a.animation === 'salute') {
            a.saluteProgress = blend;
            pose = SALUTE_POSE;
          } else {
            pose = ANIMATION_POSES[a.animation as Exclude<GuideAnimation, 'idle' | 'salute'>];
          }
        }
      }
      if (a.stance === 'briefing' && a.animation === 'idle') {
        pose = ANIMATION_POSES.explain;
        blend = 1;
      }

      // Dedicated salute latch (see animRef): re-arm if the generic
      // channel says 'salute' but the latch was never set — e.g. the
      // trigger fired before this scene existed (lazy chunk still
      // loading when the panel's Salute button was pressed).
      if (a.animation === 'salute' && !a.saluteActive) {
        a.saluteActive = true;
        a.saluteStartedAt = performance.now();
      }
      // Salute hold driven by wall clock, not by the shared animTime,
      // so it survives any later contextual animation. Ramp in 0.35s,
      // hold at full pose, ramp out in the last 0.4s of the 3.2s —
      // full pose is therefore held for ~2.45s.
      const SALUTE_DURATION_S = 3.2;
      if (a.saluteActive) {
        const saluteElapsed = (performance.now() - a.saluteStartedAt) / 1000;
        if (saluteElapsed >= SALUTE_DURATION_S) {
          a.saluteActive = false;
          a.saluteWeight = 0;
          a.isSaluting = false;
          setIsSaluting(false);
        } else {
          a.saluteWeight = Math.min(
            smoothstep(saluteElapsed / 0.35),
            smoothstep((SALUTE_DURATION_S - saluteElapsed) / 0.4)
          );
        }
      } else {
        a.saluteWeight = 0;
      }

      // Gesture oscillation layered on top of the pose (wave / explain).
      // Wave moves the forearm about its Z axis: measured on the new
      // wave pose, ±0.45 on rForeZ swings the hand ±0.23 sideways — the
      // largest lateral swing of the three forearm axes.
      const gesture = Math.sin(time * 2.4) * 0.12;
      const wave = Math.sin(time * 5.5) * 0.45;
      let target: Pose = pose;
      if (blend > 0 && a.animation === 'welcome') {
        target = { ...pose, rForeZ: pose.rForeZ + wave * blend };
      } else if (blend > 0 && a.animation === 'goodbye') {
        target = { ...pose, rForeZ: pose.rForeZ + wave * blend };
      } else if (blend > 0 && a.animation === 'explain') {
        target = {
          ...pose,
          rForeX: pose.rForeX + gesture * blend,
          lForeX: pose.lForeX - gesture * 0.7 * blend,
        };
      }

      // Salute override: blend the character's RIGHT arm toward the
      // salute pose by saluteWeight, AFTER the generic pose is chosen.
      // That arm is the group at x=-0.39, driven by the lArm/lFore
      // fields (see the mirror note on SALUTE_POSE); the other arm is
      // blended back to its at-attention rest pose, so no competing
      // gesture can raise the wrong arm mid-salute. At full weight
      // the arm is unambiguously at the right temple whatever else
      // the state machine is doing (welcome / explain / point
      // included) — this is what the previous fix lacked: its pose
      // was correct, but nothing protected it from being overwritten
      // before render. Latch timing/weight logic is unchanged.
      if (a.saluteWeight > 0) {
        const w = a.saluteWeight;
        target = {
          ...target,
          rArmX: THREE.MathUtils.lerp(target.rArmX, SALUTE_POSE.rArmX, w),
          rArmZ: THREE.MathUtils.lerp(target.rArmZ, SALUTE_POSE.rArmZ, w),
          rArmY: THREE.MathUtils.lerp(target.rArmY, SALUTE_POSE.rArmY, w),
          rForeX: THREE.MathUtils.lerp(target.rForeX, SALUTE_POSE.rForeX, w),
          rForeZ: THREE.MathUtils.lerp(target.rForeZ, SALUTE_POSE.rForeZ, w),
          rForeY: THREE.MathUtils.lerp(target.rForeY, SALUTE_POSE.rForeY, w),
          lArmX: THREE.MathUtils.lerp(target.lArmX, SALUTE_POSE.lArmX, w),
          lArmZ: THREE.MathUtils.lerp(target.lArmZ, SALUTE_POSE.lArmZ, w),
          lArmY: THREE.MathUtils.lerp(target.lArmY, SALUTE_POSE.lArmY, w),
          lForeX: THREE.MathUtils.lerp(target.lForeX, SALUTE_POSE.lForeX, w),
          lForeZ: THREE.MathUtils.lerp(target.lForeZ, SALUTE_POSE.lForeZ, w),
          lForeY: THREE.MathUtils.lerp(target.lForeY, SALUTE_POSE.lForeY, w),
        };
      }

      // Eased cross-fade toward the target pose (frame-rate independent)
      const k = 1 - Math.exp(-delta * 9);
      const base = a.stance === 'attention' ? ATTENTION_POSE : IDLE_POSE;
      const mix = (idleVal: number, targetVal: number) =>
        THREE.MathUtils.lerp(idleVal, targetVal, blend);
      rightArmGroup.rotation.x = THREE.MathUtils.lerp(
        rightArmGroup.rotation.x, mix(base.rArmX, target.rArmX), k
      );
      rightArmGroup.rotation.z = THREE.MathUtils.lerp(
        rightArmGroup.rotation.z, mix(base.rArmZ, target.rArmZ), k
      );
      rightArmGroup.rotation.y = THREE.MathUtils.lerp(
        rightArmGroup.rotation.y, mix(base.rArmY, target.rArmY), k
      );
      rightForearmGroup.rotation.x = THREE.MathUtils.lerp(
        rightForearmGroup.rotation.x, mix(base.rForeX, target.rForeX), k
      );
      rightForearmGroup.rotation.z = THREE.MathUtils.lerp(
        rightForearmGroup.rotation.z, mix(base.rForeZ, target.rForeZ), k
      );
      rightForearmGroup.rotation.y = THREE.MathUtils.lerp(
        rightForearmGroup.rotation.y, mix(base.rForeY, target.rForeY), k
      );
      leftArmGroup.rotation.x = THREE.MathUtils.lerp(
        leftArmGroup.rotation.x, mix(base.lArmX, target.lArmX), k
      );
      leftArmGroup.rotation.z = THREE.MathUtils.lerp(
        leftArmGroup.rotation.z, mix(base.lArmZ, target.lArmZ), k
      );
      leftArmGroup.rotation.y = THREE.MathUtils.lerp(
        leftArmGroup.rotation.y, mix(base.lArmY, target.lArmY), k
      );
      leftForearmGroup.rotation.x = THREE.MathUtils.lerp(
        leftForearmGroup.rotation.x, mix(base.lForeX, target.lForeX), k
      );
      leftForearmGroup.rotation.z = THREE.MathUtils.lerp(
        leftForearmGroup.rotation.z, mix(base.lForeZ, target.lForeZ), k
      );
      leftForearmGroup.rotation.y = THREE.MathUtils.lerp(
        leftForearmGroup.rotation.y, mix(base.lForeY, target.lForeY), k
      );
      // Head follows the pose on top of mouse tracking (set in §2 above)
      headMeshGroup.rotation.y += mix(0, target.headY);
      headMeshGroup.rotation.x += mix(0, target.headX);
      torsoGroup.rotation.x = THREE.MathUtils.lerp(
        torsoGroup.rotation.x, mix(0, target.torsoLean), k
      );

      // Render
      renderer.render(scene, camera);
      if (firstFrame) {
        firstFrame = false;
        setIsLoading(false);
      }
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      cameraRef.current = null;
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('mousemove', handlePointerMove);
      container.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('mouseup', handlePointerUp);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handlePointerUp);

      // Recursive disposal
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          if (mesh.geometry) mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else if (mesh.material) {
            mesh.material.dispose();
          }
        }
      });

      camoTexture.dispose();
      flagTexture.dispose();
      cheetahBadgeTexture.dispose();
      if (environmentTexture) environmentTexture.dispose();
      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [interactiveTracking]);

  // Re-apply camera framing if the instance switches compact/full
  // (declared after the scene effect so the camera exists already).
  useEffect(() => {
    const camera = cameraRef.current;
    if (!camera) return;
    const framing = framingFor(compact);
    camera.position.set(...framing.pos);
    camera.lookAt(0, framing.lookY, 0);
    camera.updateProjectionMatrix();
  }, [compact, isExpanded]);

  // Reset 360 rotation to front
  const handleResetRotation = () => {
    animRef.current.targetGroupRotY = 0;
    animRef.current.targetHeadRotX = 0;
    animRef.current.targetHeadRotY = 0;
    soundEngine.playClick();
  };

  // In the floating panel the component lives inside a scrollable body
  // capped at 55–70vh, so the full 560px expanded height would just
  // scroll. The compact expanded height fits the enlarged panel.
  const effectiveHeightClass = isExpanded
    ? compact
      ? 'h-[440px] sm:h-[480px]'
      : 'h-[560px] sm:h-[600px]'
    : heightClass;

  // WebGL fallback — the guide text still works; only the 3D scene is gone
  if (webglError) {
    return (
      <div className={`guide-panel relative w-full ${heightClass} flex flex-col items-center justify-center gap-3 rounded-2xl bg-[#090f0c] border border-stone-800 p-6 text-center shadow-2xl`}>
        <Shield className="w-10 h-10 text-[#c5a059]" />
        <p className="text-sm font-semibold text-stone-100">3D Army Guide unavailable on this device</p>
        <p className="text-xs text-stone-400 leading-relaxed max-w-sm">
          {webglError} The guide&apos;s written briefings still work — open the
          Intel Briefing tab. Try a desktop browser or enable hardware
          acceleration for the 3D commander.
        </p>
        <p className="text-[11px] font-mono text-stone-500">
          Commander Tanvir is a fictional guide character.
        </p>
      </div>
    );
  }

  return (
    <div className={`guide-panel relative w-full ${effectiveHeightClass} flex flex-col rounded-2xl bg-[#090f0c] border border-stone-800 overflow-hidden shadow-2xl`}>
      {/* 3D Canvas Mount Point */}
      <div
        ref={mountRef}
        className="w-full flex-1 cursor-grab active:cursor-grabbing select-none touch-pan-y [&>canvas]:touch-pan-y"
        title="Click and drag to rotate Commander 360°"
      />

      {/* Loading indicator while the Three.js scene initialises */}
      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#090f0c]/90 pointer-events-none">
          <div className="w-8 h-8 rounded-full border-2 border-stone-700 border-t-[#c5a059] animate-spin" />
          <p className="text-xs text-stone-400 font-mono">Loading 3D Army Guide…</p>
        </div>
      )}

      {/* Top Tactical Status HUD — in the narrow floating panel the full
          label pill (~280px) reached past the centre of the ~388px canvas
          and covered the character's head. In compact mode the pill is a
          short left-aligned chip ("ARMY GUIDE" only) so the centred head
          is never underneath it. */}
      <div className={`absolute ${compact ? 'top-2 left-2 right-2' : 'top-3 left-3 right-3'} flex items-center justify-between pointer-events-none`}>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#070b09]/90 border border-emerald-900/60 backdrop-blur-md">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <div className="text-[11px] font-mono tracking-wider text-stone-200">
            <span className="text-[#c5a059] font-bold">ARMY GUIDE</span>
            {!compact && ' // COMMANDER'}
          </div>
{/* Pill kept short so it never covers the beret/head. */}
        </div>

        {/* Audio Mute & Reset View triggers */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            onClick={toggleAudio}
            className={`min-h-11 min-w-11 p-1.5 rounded-lg border backdrop-blur-md transition-colors cursor-pointer ${
              isAudioMuted
                ? 'bg-rose-950/80 border-rose-800 text-rose-300'
                : 'bg-[#070b09]/80 border-stone-800 text-stone-300 hover:text-white'
            }`}
            title={isAudioMuted ? 'Unmute Audio' : 'Mute Tactical Audio'}
            aria-label={isAudioMuted ? 'Unmute audio' : 'Mute audio'} aria-pressed={isAudioMuted}
          >
            {isAudioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={handleResetRotation}
            className="min-h-11 min-w-11 p-1.5 rounded-lg bg-[#070b09]/80 hover:bg-stone-800 border border-stone-800 text-stone-300 hover:text-white backdrop-blur-md transition-colors cursor-pointer"
            title="Reset to Front View" aria-label="Reset to front view"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Active Gesture Prompt Badge */}
      <div className="absolute bottom-16 sm:bottom-14 left-3 right-3 pointer-events-none flex justify-center">
        <div className="max-w-full px-3 py-1 rounded-full bg-black/75 border border-stone-800/80 backdrop-blur-md text-[11px] font-mono text-stone-300 flex items-center gap-2">
          <Radio className="w-3.5 h-3.5 text-[#c5a059]" />
          <span className="min-w-0 break-words text-center">{activeGestureNote}</span>
        </div>
      </div>

      {/* Animation & Gear Control Bar */}
      {showControls && (
        <div className="p-2 sm:p-2.5 bg-[#060a08]/95 border-t border-stone-800/80 flex flex-col gap-2 z-10">
          {/* Animation controls — the 7 procedural guide animations */}
          <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Commander animations">
            {GUIDE_ANIMATIONS.map((a) => (
              <button
                key={a.name}
                onClick={() => {
                  if (a.name === 'idle') {
                    setStance('at-ease');
                    triggerAnimation('idle');
                  } else {
                    triggerAnimation(a.name);
                  }
                }}
                disabled={a.name === 'salute' && isSaluting}
                className={`min-h-11 px-2.5 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                  animation === a.name && !isSaluting
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60 font-semibold'
                    : a.name === 'salute' && isSaluting
                      ? 'bg-[#c5a059] text-stone-950 shadow-md shadow-[#c5a059]/30 font-bold'
                      : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'
                }`}
              >
                {a.name === 'salute' && isSaluting ? 'Saluting…' : a.label}
              </button>
            ))}
            {/* Attention stance (kept from the original controls) */}
            <button
              onClick={() => {
                setStance('attention');
                triggerAnimation('idle');
                setActiveGestureNote('Commander standing at attention');
              }}
              className={`min-h-11 px-2.5 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                stance === 'attention'
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60 font-semibold'
                  : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'
              }`}
            >
              Attention
            </button>
          </div>

          <div className="flex items-center justify-between gap-2">
          {/* Stance note */}
          <span className="text-[10px] font-mono text-stone-500 hidden sm:inline">
            Procedural 3D figure — no VRM model · drag to rotate
          </span>

          {/* Gear Toggles */}
          <div className="flex items-center gap-1.5 ml-auto">
            {/* Beret vs Tactical Helmet */}
            <button
              onClick={() => {
                const nextGear = headgear === 'beret' ? 'commando-helmet' : 'beret';
                setHeadgear(nextGear);
                soundEngine.playGearToggle();
                setActiveGestureNote(
                  nextGear === 'beret'
                    ? 'Uniform switched to Bangladesh Army Green Beret'
                    : 'Equipped 1 Para-Commando Brigade Ballistic Helmet'
                );
              }}
              className="min-h-11 flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 hover:text-white transition-colors cursor-pointer"
              title="Toggle Headgear: Service Beret / Tactical Commando Helmet"
            >
              <Shield className="w-3.5 h-3.5 text-[#c5a059]" />
              <span className="hidden sm:inline">
                {headgear === 'beret' ? 'Beret' : 'Commando Helmet'}
              </span>
              <span className="sm:hidden">Gear</span>
            </button>

            {/* Eyewear */}
            <button
              onClick={() => {
                setEyewear(!eyewear);
                soundEngine.playGearToggle();
              }}
              className={`min-h-11 min-w-11 p-1.5 rounded-lg border transition-colors cursor-pointer ${
                eyewear
                  ? 'bg-[#c5a059]/20 border-[#c5a059]/60 text-[#c5a059]'
                  : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
              }`}
              title={eyewear ? 'Remove Ballistic Eyewear' : 'Equip Ballistic Eyewear'}
              aria-label={eyewear ? 'Remove ballistic eyewear' : 'Equip ballistic eyewear'} aria-pressed={eyewear}
            >
              <Eye className="w-3.5 h-3.5" />
            </button>

            {/* Expand / shrink the 3D view — in the floating panel this
                also tells the panel to grow, otherwise the taller canvas
                just scrolls inside the capped panel body and nothing
                visibly changes. */}
            <button
              onClick={() => {
                const next = !isExpanded;
                setIsExpanded(next);
                if (compact && onExpandChange) onExpandChange(next);
                soundEngine.playClick();
              }}
              className="min-h-11 min-w-11 p-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 hover:text-white transition-colors cursor-pointer"
              title={isExpanded ? 'Shrink 3D view' : 'Expand 3D view'}
              aria-label={isExpanded ? 'Shrink 3D view' : 'Expand 3D view'} aria-pressed={isExpanded}
            >
              {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
          </div>
        </div>
      )}
    </div>
  );
};
