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

interface ArmyGuideCommander3DProps {
  initialStance?: CommanderStance;
  initialHeadgear?: HeadgearType;
  showControls?: boolean;
  compact?: boolean;
  heightClass?: string;
  onSaluteComplete?: () => void;
  interactiveTracking?: boolean;
}

export const ArmyGuideCommander3D: React.FC<ArmyGuideCommander3DProps> = ({
  initialStance = 'at-ease',
  initialHeadgear = 'beret',
  showControls = true,
  compact = false,
  heightClass = 'h-[460px]',
  onSaluteComplete,
  interactiveTracking = true,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [stance, setStance] = useState<CommanderStance>(initialStance);
  const [headgear, setHeadgear] = useState<HeadgearType>(initialHeadgear);
  const [eyewear, setEyewear] = useState<boolean>(true);
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(!soundEngine.enabled);
  const [isSaluting, setIsSaluting] = useState<boolean>(false);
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
    baseGroupRotY: 0,
    targetGroupRotY: 0,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragStartRotY: 0,
  });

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

  // Trigger Salute
  const triggerSalute = useCallback(() => {
    if (animRef.current.isSaluting) return;
    animRef.current.isSaluting = true;
    animRef.current.saluteTimer = 0;
    setIsSaluting(true);
    setActiveGestureNote('Saluting in official Bangladesh Army protocol');
    soundEngine.playSaluteAcknowledge();

    setTimeout(() => {
      if (onSaluteComplete) onSaluteComplete();
    }, 2000);
  }, [onSaluteComplete]);

  // Helper to generate procedural BD woodland camo texture
  const createCamoTexture = (): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Vector 3 Army: Base MSU Green #18453B
      ctx.fillStyle = '#18453B';
      ctx.fillRect(0, 0, 256, 256);

      // Vector 3 Army swatches: Camouflage Green #78866B, Davy Grey #555555, Onyx #0F0F0F, Platinum #E5E4E2
      const colors = ['#78866B', '#18453B', '#555555', '#0F0F0F', '#E5E4E2'];
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = colors[i % colors.length];
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const w = 20 + Math.random() * 55;
        const h = 15 + Math.random() * 45;
        ctx.beginPath();
        ctx.ellipse(x, y, w / 2, h / 2, Math.random() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }

      // Digital pixel block camouflage details
      for (let j = 0; j < 120; j++) {
        ctx.fillStyle = colors[(j * 3) % colors.length];
        const px = Math.floor(Math.random() * 32) * 8;
        const py = Math.floor(Math.random() * 32) * 8;
        ctx.fillRect(px, py, 8, 8);
      }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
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

    // Camera
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 50);
    camera.position.set(0, 1.45, 3.4);

    // WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Environment Lighting
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Lights
    const ambientLight = new THREE.AmbientLight(0x1a2e22, 1.2);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfffaed, 2.2);
    keyLight.position.set(2.5, 4.0, 3.0);
    keyLight.castShadow = !isSoftwareGl;
    if (keyLight.castShadow) {
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.bias = -0.001;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.8);
    fillLight.position.set(-2.5, 2.0, 1.5);
    scene.add(fillLight);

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

    const skinMat = new THREE.MeshStandardMaterial({
      color: 0x9e6c4e,
      roughness: 0.65,
      metalness: 0.05,
    });

    const camoUniformMat = new THREE.MeshStandardMaterial({
      map: camoTexture,
      roughness: 0.8,
      metalness: 0.1,
    });

    const tacticalVestMat = new THREE.MeshStandardMaterial({
      color: 0x0f0f0f, // Vector 3 Onyx
      roughness: 0.75,
      metalness: 0.2,
    });

    const beretMat = new THREE.MeshStandardMaterial({
      color: 0x18453b, // Vector 3 MSU Green
      roughness: 0.85,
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
    const lowerBodyGroup = new THREE.Group();

    // Boots
    const bootGeo = new THREE.BoxGeometry(0.18, 0.22, 0.32);
    const leftBoot = new THREE.Mesh(bootGeo, blackGearMat);
    leftBoot.position.set(-0.2, 0.11, 0.04);
    leftBoot.castShadow = true;
    lowerBodyGroup.add(leftBoot);

    const rightBoot = new THREE.Mesh(bootGeo, blackGearMat);
    rightBoot.position.set(0.2, 0.11, 0.04);
    rightBoot.castShadow = true;
    lowerBodyGroup.add(rightBoot);

    // Combat Trousers
    const legGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.72, 16);
    const leftLeg = new THREE.Mesh(legGeo, camoUniformMat);
    leftLeg.position.set(-0.2, 0.56, 0);
    leftLeg.castShadow = true;
    lowerBodyGroup.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, camoUniformMat);
    rightLeg.position.set(0.2, 0.56, 0);
    rightLeg.castShadow = true;
    lowerBodyGroup.add(rightLeg);

    // Knee pads
    const padGeo = new THREE.BoxGeometry(0.14, 0.15, 0.08);
    const leftPad = new THREE.Mesh(padGeo, blackGearMat);
    leftPad.position.set(-0.2, 0.52, 0.11);
    lowerBodyGroup.add(leftPad);

    const rightPad = new THREE.Mesh(padGeo, blackGearMat);
    rightPad.position.set(0.2, 0.52, 0.11);
    lowerBodyGroup.add(rightPad);

    commanderRoot.add(lowerBodyGroup);

    // 2. Torso & Upper Body Group
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 0.96, 0);

    // Duty Belt & Holster
    const beltGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.1, 24);
    const belt = new THREE.Mesh(beltGeo, blackGearMat);
    belt.position.y = 0.02;
    torsoGroup.add(belt);

    const holsterGeo = new THREE.BoxGeometry(0.1, 0.18, 0.14);
    const holster = new THREE.Mesh(holsterGeo, blackGearMat);
    holster.position.set(0.31, -0.04, 0.02);
    torsoGroup.add(holster);

    // Main Torso / Combat Shirt
    const shirtGeo = new THREE.CylinderGeometry(0.34, 0.29, 0.62, 20);
    const shirt = new THREE.Mesh(shirtGeo, camoUniformMat);
    shirt.position.y = 0.34;
    shirt.castShadow = true;
    torsoGroup.add(shirt);

    // Tactical Plate Carrier (Vest)
    const vestFrontGeo = new THREE.BoxGeometry(0.48, 0.44, 0.32);
    const vestFront = new THREE.Mesh(vestFrontGeo, tacticalVestMat);
    vestFront.position.set(0, 0.36, 0.02);
    vestFront.castShadow = true;
    torsoGroup.add(vestFront);

    // MOLLE Ammo Mag Pouches (Triple pouch on front chest)
    for (let p = -1; p <= 1; p++) {
      const magGeo = new THREE.BoxGeometry(0.11, 0.18, 0.08);
      const mag = new THREE.Mesh(magGeo, blackGearMat);
      mag.position.set(p * 0.14, 0.28, 0.19);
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
    rankTab.position.set(0, 0.48, 0.19);
    torsoGroup.add(rankTab);

    const rankPipGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.01, 8);
    const rankPip = new THREE.Mesh(rankPipGeo, goldAccentMat);
    rankPip.rotation.x = Math.PI / 2;
    rankPip.position.set(0, 0.48, 0.205);
    torsoGroup.add(rankPip);

    commanderRoot.add(torsoGroup);

    // 3. Left Arm Group (Bangladesh Flag Shoulder Patch + Tactical Watch)
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-0.41, 1.48, 0);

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
    rightArmGroup.position.set(0.41, 1.48, 0);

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

    // Right Forearm Group (Rotates during salute)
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
    headGroup.position.set(0, 1.62, 0);

    // Neck
    const neckGeo = new THREE.CylinderGeometry(0.1, 0.12, 0.16, 16);
    const neck = new THREE.Mesh(neckGeo, skinMat);
    neck.position.y = 0.05;
    headGroup.add(neck);

    // Head / Face
    const headMeshGroup = new THREE.Group();
    headMeshGroup.position.y = 0.22;

    const faceGeo = new THREE.SphereGeometry(0.16, 24, 20);
    faceGeo.scale(1.0, 1.18, 1.05);
    const face = new THREE.Mesh(faceGeo, skinMat);
    face.castShadow = true;
    headMeshGroup.add(face);

    // Jaw / Chin
    const jawGeo = new THREE.BoxGeometry(0.18, 0.12, 0.16);
    const jaw = new THREE.Mesh(jawGeo, skinMat);
    jaw.position.set(0, -0.09, 0.08);
    headMeshGroup.add(jaw);

    // Nose bridge
    const noseGeo = new THREE.ConeGeometry(0.03, 0.07, 8);
    const nose = new THREE.Mesh(noseGeo, skinMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 0.01, 0.18);
    headMeshGroup.add(nose);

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
    beretCrownGeo.scale(1.15, 0.45, 1.15);
    const beretCrown = new THREE.Mesh(beretCrownGeo, beretMat);
    beretCrown.rotation.z = -0.18; // Classic military beret tilt
    beretCrown.position.set(0.02, 0.05, 0);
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
        animRef.current.dragStartX = e.touches[0].clientX;
        animRef.current.dragStartY = e.touches[0].clientY;
        animRef.current.dragStartRotY = animRef.current.targetGroupRotY;
      }
    };

    container.addEventListener('touchmove', handleTouchMove, { passive: true });
    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handlePointerUp);

    // Resize Handler
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 400;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Visibility of headgear based on current state
      beretGroup.visible = animRef.current.headgear === 'beret';
      helmetGroup.visible = animRef.current.headgear === 'commando-helmet';
      sunglassesGroup.visible = animRef.current.eyewear;

      // 1. Natural Idle Breathing Animation (Sinusoidal chest expansion)
      const breath = Math.sin(time * 1.8) * 0.015;
      torsoGroup.position.y = 0.96 + breath;
      shirt.scale.set(1 + breath * 0.8, 1, 1 + breath * 1.2);
      vestFront.scale.set(1 + breath * 0.6, 1, 1 + breath * 0.8);
      headGroup.position.y = 1.62 + breath * 0.6;

      // 2. Smooth Head Tracking Lerp
      animRef.current.currentHeadRotY = THREE.MathUtils.lerp(
        animRef.current.currentHeadRotY,
        animRef.current.targetHeadRotY,
        0.08
      );
      animRef.current.currentHeadRotX = THREE.MathUtils.lerp(
        animRef.current.currentHeadRotX,
        animRef.current.targetHeadRotX,
        0.08
      );
      headMeshGroup.rotation.y = animRef.current.currentHeadRotY;
      headMeshGroup.rotation.x = animRef.current.currentHeadRotX;

      // Base Y rotation lerp from dragging
      animRef.current.baseGroupRotY = THREE.MathUtils.lerp(
        animRef.current.baseGroupRotY,
        animRef.current.targetGroupRotY,
        0.1
      );
      commanderRoot.rotation.y = animRef.current.baseGroupRotY;

      // 3. Stance & Salute Kinematics
      if (animRef.current.isSaluting) {
        animRef.current.saluteTimer += delta;

        // Sequence: 0.0 - 0.5s snap up; 0.5s - 1.8s hold salute; 1.8s - 2.3s snap down
        if (animRef.current.saluteTimer < 0.45) {
          const t = animRef.current.saluteTimer / 0.45;
          // Smooth snap up
          animRef.current.saluteProgress = THREE.MathUtils.lerp(animRef.current.saluteProgress, 1.0, 0.25);
        } else if (animRef.current.saluteTimer < 1.8) {
          animRef.current.saluteProgress = 1.0;
        } else if (animRef.current.saluteTimer < 2.3) {
          animRef.current.saluteProgress = THREE.MathUtils.lerp(animRef.current.saluteProgress, 0.0, 0.2);
        } else {
          animRef.current.isSaluting = false;
          animRef.current.saluteProgress = 0;
          setIsSaluting(false);
          setActiveGestureNote('Salute complete. Standing at attention.');
        }
      } else {
        animRef.current.saluteProgress = THREE.MathUtils.lerp(animRef.current.saluteProgress, 0.0, 0.15);
      }

      // Arm positions driven by salute progress and stance
      const sp = animRef.current.saluteProgress;

      if (sp > 0.02) {
        // Right shoulder swings up and slightly inward
        rightArmGroup.rotation.x = THREE.MathUtils.lerp(0.05, 0.35, sp);
        rightArmGroup.rotation.z = THREE.MathUtils.lerp(0.1, -1.35, sp);
        rightArmGroup.rotation.y = THREE.MathUtils.lerp(0, -0.4, sp);

        // Right elbow articulates sharply to bring hand to brow
        rightForearmGroup.rotation.z = THREE.MathUtils.lerp(0, -1.6, sp);
        rightForearmGroup.rotation.x = THREE.MathUtils.lerp(0, 0.95, sp);
        rightForearmGroup.rotation.y = THREE.MathUtils.lerp(0, 1.25, sp);
      } else {
        // Stance specific resting positions
        if (animRef.current.stance === 'at-ease') {
          // Hands relaxed slightly back
          leftArmGroup.rotation.x = THREE.MathUtils.lerp(leftArmGroup.rotation.x, -0.18, 0.1);
          leftArmGroup.rotation.z = THREE.MathUtils.lerp(leftArmGroup.rotation.z, -0.12, 0.1);
          leftForearmGroup.rotation.x = THREE.MathUtils.lerp(leftForearmGroup.rotation.x, 0.25, 0.1);

          rightArmGroup.rotation.x = THREE.MathUtils.lerp(rightArmGroup.rotation.x, -0.18, 0.1);
          rightArmGroup.rotation.z = THREE.MathUtils.lerp(rightArmGroup.rotation.z, 0.12, 0.1);
          rightForearmGroup.rotation.x = THREE.MathUtils.lerp(rightForearmGroup.rotation.x, 0.25, 0.1);
          rightForearmGroup.rotation.z = THREE.MathUtils.lerp(rightForearmGroup.rotation.z, 0, 0.1);
        } else if (animRef.current.stance === 'attention') {
          // Hands tight to sides
          leftArmGroup.rotation.x = THREE.MathUtils.lerp(leftArmGroup.rotation.x, 0.02, 0.1);
          leftArmGroup.rotation.z = THREE.MathUtils.lerp(leftArmGroup.rotation.z, -0.06, 0.1);
          leftForearmGroup.rotation.x = THREE.MathUtils.lerp(leftForearmGroup.rotation.x, 0.05, 0.1);

          rightArmGroup.rotation.x = THREE.MathUtils.lerp(rightArmGroup.rotation.x, 0.02, 0.1);
          rightArmGroup.rotation.z = THREE.MathUtils.lerp(rightArmGroup.rotation.z, 0.06, 0.1);
          rightForearmGroup.rotation.x = THREE.MathUtils.lerp(rightForearmGroup.rotation.x, 0.05, 0.1);
          rightForearmGroup.rotation.z = THREE.MathUtils.lerp(rightForearmGroup.rotation.z, 0, 0.1);
        } else if (animRef.current.stance === 'briefing') {
          // Hand gesture explaining
          const gesture = Math.sin(time * 2.2) * 0.1;
          rightArmGroup.rotation.x = THREE.MathUtils.lerp(rightArmGroup.rotation.x, 0.5 + gesture, 0.1);
          rightArmGroup.rotation.z = THREE.MathUtils.lerp(rightArmGroup.rotation.z, -0.3, 0.1);
          rightForearmGroup.rotation.x = THREE.MathUtils.lerp(rightForearmGroup.rotation.x, 0.8 + gesture * 1.5, 0.1);
        }
      }

      // Render
      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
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
      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [interactiveTracking]);

  // Reset 360 rotation to front
  const handleResetRotation = () => {
    animRef.current.targetGroupRotY = 0;
    animRef.current.targetHeadRotX = 0;
    animRef.current.targetHeadRotY = 0;
    soundEngine.playClick();
  };

  return (
    <div className={`relative w-full ${heightClass} flex flex-col rounded-2xl bg-[#090f0c] border border-stone-800 overflow-hidden shadow-2xl`}>
      {/* 3D Canvas Mount Point */}
      <div
        ref={mountRef}
        className="w-full flex-1 cursor-grab active:cursor-grabbing select-none"
        title="Click and drag to rotate Commander 360°"
      />

      {/* Top Tactical Status HUD */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#070b09]/90 border border-emerald-900/60 backdrop-blur-md">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <div className="text-[11px] font-mono tracking-wider text-stone-200">
            <span className="text-[#c5a059] font-bold">ARMY GUIDE</span> // COMMANDER
          </div>
          <span className="text-[10px] text-stone-500 font-mono hidden sm:inline">
            · BANGLADESH ARMY
          </span>
        </div>

        {/* Audio Mute & Reset View triggers */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            onClick={toggleAudio}
            className={`p-1.5 rounded-lg border backdrop-blur-md transition-colors cursor-pointer ${
              isAudioMuted
                ? 'bg-rose-950/80 border-rose-800 text-rose-300'
                : 'bg-[#070b09]/80 border-stone-800 text-stone-300 hover:text-white'
            }`}
            title={isAudioMuted ? 'Unmute Audio' : 'Mute Tactical Audio'}
          >
            {isAudioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={handleResetRotation}
            className="p-1.5 rounded-lg bg-[#070b09]/80 hover:bg-stone-800 border border-stone-800 text-stone-300 hover:text-white backdrop-blur-md transition-colors cursor-pointer"
            title="Reset to Front View"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Active Gesture Prompt Badge */}
      <div className="absolute bottom-16 sm:bottom-14 left-3 right-3 pointer-events-none flex justify-center">
        <div className="px-3 py-1 rounded-full bg-black/75 border border-stone-800/80 backdrop-blur-md text-[11px] font-mono text-stone-300 flex items-center gap-2">
          <Radio className="w-3.5 h-3.5 text-[#c5a059]" />
          <span>{activeGestureNote}</span>
        </div>
      </div>

      {/* Interactive Stance & Gear Control Bar */}
      {showControls && (
        <div className="p-2 sm:p-2.5 bg-[#060a08]/95 border-t border-stone-800/80 flex flex-wrap items-center justify-between gap-2 z-10">
          {/* Stances */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                setStance('at-ease');
                soundEngine.playClick();
                setActiveGestureNote('Commander standing at ease');
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                stance === 'at-ease' && !isSaluting
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60 font-semibold'
                  : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'
              }`}
            >
              At Ease
            </button>

            <button
              onClick={() => {
                setStance('attention');
                soundEngine.playClick();
                setActiveGestureNote('Commander standing at attention');
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                stance === 'attention' && !isSaluting
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60 font-semibold'
                  : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'
              }`}
            >
              Attention
            </button>

            <button
              onClick={() => {
                setStance('briefing');
                soundEngine.playRadioChirp();
                setActiveGestureNote('Tactical briefing in progress');
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                stance === 'briefing' && !isSaluting
                  ? 'bg-[#c5a059]/20 text-[#c5a059] border border-[#c5a059]/60 font-semibold'
                  : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'
              }`}
            >
              Briefing
            </button>

            <button
              onClick={triggerSalute}
              disabled={isSaluting}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer font-bold ${
                isSaluting
                  ? 'bg-[#c5a059] text-stone-950 shadow-md shadow-[#c5a059]/30'
                  : 'bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 border border-emerald-700/60'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>{isSaluting ? 'Saluting...' : 'Salute'}</span>
            </button>
          </div>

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
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 hover:text-white transition-colors cursor-pointer"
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
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                eyewear
                  ? 'bg-[#c5a059]/20 border-[#c5a059]/60 text-[#c5a059]'
                  : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
              }`}
              title={eyewear ? 'Remove Ballistic Eyewear' : 'Equip Ballistic Eyewear'}
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
