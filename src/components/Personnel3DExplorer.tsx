import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import { PersonnelCharacter } from '../data/personnelData';
import { useLang, t } from '../utils/i18n';
import { createGestureMachine, dampFactor } from './characterAnimation';
import type { GuideAnimation } from './guideAnimations';

/**
 * Personnel Explorer 2.0 — circular-annotation 3D character inspection.
 *
 * There is no licensed GLB/VRM model in this project, so the three
 * service characters are built procedurally in the existing Three.js
 * system (same approach as Commander Tanvir, who is untouched).
 * Uniforms follow the documented catalogue entries only: woodland BDU
 * with chest tapes/flag patch, navy working rig with helmet + life
 * vest, sage-green Nomex flying coverall with shoulder rank bands.
 * No rank badge or equipment model is invented — small details are
 * plain/schematic and the info card carries the evidence label.
 * When a properly licensed GLB arrives, swap buildCharacter() for a
 * GLTFLoader and keep the anchor map (ids match personnelData).
 */

interface Props {
  character: PersonnelCharacter;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** Character Studio gesture driver (shared state machine). */
  gesture?: { name: GuideAnimation; nonce: number } | null;
  /** Zoom step signal from studio controls (+1 in, -1 out). */
  zoomSignal?: { step: number; nonce: number } | null;
  /** Camera preset signal (Operator Loadout Front/Back/Hero buttons). */
  viewSignal?: { rotY: number; dist?: number; nonce: number } | null;
}

/** 3D anchor per hotspot id, in character-local units (height ≈ 3.7). */
const ANCHORS: Record<string, [number, number, number]> = {
  'army-uniform': [0.42, 2.15, 0.34], 'army-rank': [0.55, 2.72, 0.22],
  'army-helmet': [0, 3.62, 0.3], 'army-vest': [-0.45, 2.3, 0.42],
  'army-belt': [0.3, 1.78, 0.4], 'army-boots': [0.28, 0.22, 0.42],
  'army-backpack': [-0.72, 2.35, -0.45], 'army-personal': [-0.85, 1.7, 0.25],
  'navy-uniform': [0.42, 2.1, 0.34], 'navy-headgear': [0, 3.58, 0.3],
  'navy-lifejacket': [-0.45, 2.35, 0.45], 'navy-badges': [0.58, 2.66, 0.24],
  'navy-comms': [0.62, 3.3, 0.2], 'navy-footwear': [0.28, 0.22, 0.42],
  'baf-flightsuit': [0.42, 2.05, 0.34], 'baf-rank-wings': [-0.42, 2.62, 0.4],
  'baf-helmet': [0, 3.66, 0.3], 'baf-oxygen': [-0.4, 2.95, 0.45],
  'baf-headset': [0.55, 3.38, 0.22], 'baf-gloves': [-0.88, 1.55, 0.3],
  'baf-boots': [0.28, 0.22, 0.42],
};

function fabricTexture(base: string, flecks: string[], camo = false): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  let seed = 42; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  if (camo) {
    for (const col of flecks) {
      g.fillStyle = col;
      for (let i = 0; i < 90; i++) {
        g.beginPath();
        const x = rnd() * 512, y = rnd() * 512, r = 18 + rnd() * 46;
        g.ellipse(x, y, r, r * (0.45 + rnd() * 0.5), rnd() * Math.PI, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  // Fabric weave + wear noise so cloth does not read as flat plastic.
  g.globalAlpha = 0.07;
  for (let i = 0; i < 512; i += 3) { g.fillStyle = i % 6 ? '#000' : '#fff'; g.fillRect(i, 0, 1, 512); g.fillRect(0, i, 512, 1); }
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function tapeTexture(text: string): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 256; c.height = 48;
  const g = c.getContext('2d')!;
  g.fillStyle = '#2e4a2a'; g.fillRect(0, 0, 256, 48);
  g.fillStyle = '#e8e4d8'; g.font = 'bold 26px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 128, 26);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function skinTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#b07a52'; g.fillRect(0, 0, 256, 256);
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(140,90,55,0.16)' : 'rgba(205,155,110,0.14)';
    g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 0.6 + rnd() * 1.8, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const mat = (color: string, rough = 0.85, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.04, ...extra });

function mesh(geo: THREE.BufferGeometry, material: THREE.Material,
  pos: [number, number, number], rot: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] = [1, 1, 1]): THREE.Mesh {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...scale);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

/** Procedural service character, ~7.5-head proportions, museum pose. */
function buildCharacter(service: PersonnelCharacter['service']): THREE.Group {
  const root = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ map: skinTexture(), roughness: 0.58 });
  const dark = mat('#171a17', 0.7);
  const bootMat = mat('#101210', 0.45);
  const uniformTex = service === 'Bangladesh Army'
    ? fabricTexture('#3a4d2c', ['#2e4a2a', '#55663a', '#4a3728', '#1c241a'], true)
    : service === 'Bangladesh Navy'
      ? fabricTexture('#1d2c42', [])
      : fabricTexture('#6b7a5e', []); // sage green, DGDP-confirmed
  const uniform = new THREE.MeshStandardMaterial({ map: uniformTex, roughness: 0.92 });
  const trousers = service === 'Bangladesh Navy' ? mat('#16233a', 0.92) : uniform;

  // Legs + boots
  for (const s of [-1, 1]) {
    root.add(mesh(new THREE.CapsuleGeometry(0.21, 0.95, 6, 14), trousers, [0.26 * s, 1.02, 0]));
    root.add(mesh(new THREE.BoxGeometry(0.3, 0.22, 0.62), bootMat, [0.26 * s, 0.14, 0.12]));
    root.add(mesh(new THREE.SphereGeometry(0.16, 16, 12), bootMat, [0.26 * s, 0.15, 0.42], [0, 0, 0], [0.95, 0.72, 1])); // toe cap
    root.add(mesh(new THREE.BoxGeometry(0.32, 0.09, 0.66), dark, [0.26 * s, 0.045, 0.12])); // sole
    for (let i = 0; i < 5; i++) root.add(mesh(new THREE.BoxGeometry(0.34, 0.045, 0.07), dark, [0.26 * s, 0.022, -0.12 + i * 0.14])); // tread
    root.add(mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.34, 16), bootMat, [0.26 * s, 0.38, 0.02])); // boot shaft
    for (let i = 0; i < 4; i++) { // crossed laces + eyelets
      const y = 0.3 + i * 0.09;
      root.add(mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 6), mat('#2c2c2c', 0.9), [0.26 * s, y, 0.21], [0, 0, Math.PI / 2.6]));
      root.add(mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 6), mat('#2c2c2c', 0.9), [0.26 * s, y, 0.21], [0, 0, -Math.PI / 2.6]));
    }
  }
  // Torso (tapered) + pelvis
  root.add(mesh(new THREE.CylinderGeometry(0.52, 0.42, 1.15, 24), uniform, [0, 2.32, 0], [0, 0, 0], [1.18, 1, 0.78]));
  root.add(mesh(new THREE.SphereGeometry(0.46, 24, 16), trousers, [0, 1.78, 0], [0, 0, 0], [1.12, 0.62, 0.8]));
  // Arms on shoulder pivots (Character Studio gestures). Pivot at the
  // shoulder joint; children keep their original world offsets, so the
  // rest pose is unchanged and rotation animates the whole arm.
  const armPivots: Record<'right' | 'left', THREE.Group> = {} as never;
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(0.62 * s, 2.78, 0);
    const rel = (x: number, y: number, z: number): [number, number, number] =>
      [x - 0.62 * s, y - 2.78, z];
    const arm = mesh(new THREE.CapsuleGeometry(0.16, 0.95, 6, 14), uniform, rel(0.78 * s, 2.28, 0.02), [0, 0, 0.16 * s]);
    pivot.add(arm);
    const handMat = service === 'Bangladesh Air Force' ? mat('#3c4438', 0.9) : skin;
    pivot.add(mesh(new THREE.SphereGeometry(0.15, 16, 12), handMat, rel(0.92 * s, 1.62, 0.06), [0, 0, 0], [0.85, 1.05, 0.9]));
    for (let f = 0; f < 4; f++) // fingers
      pivot.add(mesh(new THREE.CapsuleGeometry(0.032, 0.13, 4, 8), handMat, rel(0.92 * s + (f - 1.5) * 0.055, 1.42, 0.08), [0.15, 0, 0.05 * s]));
    pivot.add(mesh(new THREE.CapsuleGeometry(0.036, 0.11, 4, 8), handMat, rel(0.82 * s, 1.5, 0.14), [0.4, 0, 0.7 * s])); // thumb
    pivot.add(mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.14, 14), uniform, rel(0.86 * s, 1.82, 0.04), [0, 0, 0.16 * s])); // cuff
    root.add(pivot);
    // s=-1 is the character's RIGHT arm (viewer's left).
    armPivots[s === -1 ? 'right' : 'left'] = pivot;
    // Shoulder slide / board — plain, no invented rank device
    root.add(mesh(new THREE.BoxGeometry(0.34, 0.06, 0.2),
      service === 'Bangladesh Air Force' ? mat('#101418', 0.8) : uniform, [0.56 * s, 2.86, 0], [0, 0, -0.18 * s]));
    if (service === 'Bangladesh Air Force') {
      // Documented: light-blue-on-black rank stripes (plain bands only)
      root.add(mesh(new THREE.BoxGeometry(0.3, 0.025, 0.16), mat('#8fc7e8', 0.7), [0.56 * s, 2.9, 0], [0, 0, -0.18 * s]));
    }
  }
  // Collar, chest pockets with flaps/buttons, centre seam, belt + buckle
  root.add(mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.22, 20), uniform, [0, 2.92, 0], [0, 0, 0], [1.1, 1, 0.85]));
  for (const s of [-1, 1]) {
    root.add(mesh(new THREE.BoxGeometry(0.3, 0.34, 0.06), uniform, [0.3 * s, 2.42, 0.42]));
    root.add(mesh(new THREE.BoxGeometry(0.32, 0.1, 0.07), uniform, [0.3 * s, 2.62, 0.43]));
    root.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 10), dark, [0.3 * s, 2.62, 0.48], [Math.PI / 2, 0, 0]));
    root.add(mesh(new THREE.BoxGeometry(0.34, 0.4, 0.06), trousers, [0.3 * s, 1.32, 0.3])); // cargo pocket
  }
  root.add(mesh(new THREE.BoxGeometry(0.035, 1.05, 0.03), dark, [0, 2.35, 0.46])); // zip/seam line
  root.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.13, 24), mat('#22261f', 0.85), [0, 1.84, 0], [0, 0, 0], [1.14, 1, 0.8]));
  root.add(mesh(new THREE.BoxGeometry(0.2, 0.13, 0.05), mat('#8a8d90', 0.35, { metalness: 0.65 }), [0, 1.84, 0.44]));

  // Neck + head + face
  root.add(mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.3, 16), skin, [0, 3.02, 0]));
  const head = mesh(new THREE.SphereGeometry(0.34, 32, 24), skin, [0, 3.36, 0], [0, 0, 0], [0.88, 1.08, 0.94]);
  root.add(head);
  root.add(mesh(new THREE.ConeGeometry(0.055, 0.16, 10), skin, [0, 3.32, 0.33], [Math.PI / 2.4, 0, 0])); // nose
  for (const s of [-1, 1]) {
    root.add(mesh(new THREE.SphereGeometry(0.045, 12, 10), mat('#1a120c', 0.35), [0.12 * s, 3.42, 0.29]));
    root.add(mesh(new THREE.BoxGeometry(0.13, 0.03, 0.03), mat('#241a12', 0.9), [0.12 * s, 3.52, 0.3], [0, 0, -0.12 * s])); // brow
    root.add(mesh(new THREE.SphereGeometry(0.07, 10, 8), skin, [0.31 * s, 3.36, 0], [0, 0, 0], [0.5, 1, 0.7])); // ear
  }
  root.add(mesh(new THREE.TorusGeometry(0.09, 0.016, 8, 20, Math.PI), mat('#7a4a38', 0.7), [0, 3.18, 0.3], [0, 0, Math.PI])); // mouth
  root.add(mesh(new THREE.SphereGeometry(0.2, 18, 12), skin, [0, 3.14, 0.1], [0, 0, 0], [1.05, 0.8, 0.95])); // jaw/chin
  const hair = mesh(new THREE.SphereGeometry(0.35, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2.1), mat('#171310', 0.92), [0, 3.42, -0.03], [0.12, 0, 0], [0.9, 1, 0.96]);
  root.add(hair);
  const eyes: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const white = mesh(new THREE.SphereGeometry(0.052, 14, 10), mat('#f4efe8', 0.3), [0.12 * s, 3.42, 0.285], [0, 0, 0], [1, 0.82, 0.55]);
    const iris = mesh(new THREE.SphereGeometry(0.026, 12, 8), mat('#2a1a10', 0.25), [0.12 * s, 3.42, 0.315]);
    root.add(white, iris); eyes.push(white, iris);
  }
  root.userData.eyes = eyes;
  root.userData.armPivots = armPivots;

  if (service === 'Bangladesh Army') {
    const helmetMat = new THREE.MeshStandardMaterial({ map: uniformTex, roughness: 0.75 });
    root.add(mesh(new THREE.SphereGeometry(0.42, 28, 16, 0, Math.PI * 2, 0, Math.PI / 1.9), helmetMat, [0, 3.44, 0], [0, 0, 0], [0.95, 0.92, 1.02]));
    root.add(mesh(new THREE.CylinderGeometry(0.44, 0.46, 0.07, 28), helmetMat, [0, 3.5, 0], [0, 0, 0], [0.95, 1, 1.02]));
    // Tactical vest + pouches
    const vest = mat('#33402a', 0.95);
    root.add(mesh(new THREE.BoxGeometry(0.95, 0.85, 0.22), vest, [0, 2.38, 0.34]));
    root.add(mesh(new THREE.BoxGeometry(0.95, 0.85, 0.18), vest, [0, 2.38, -0.34]));
    for (let i = -1; i <= 1; i++) root.add(mesh(new THREE.BoxGeometry(0.24, 0.3, 0.14), mat('#2a3622', 0.95), [0.3 * i, 2.18, 0.48]));
    // Chest tapes (documented) + flag patch (national colours, plain)
    const tape = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.1),
      new THREE.MeshStandardMaterial({ map: tapeTexture('BANGLADESH ARMY'), roughness: 0.9 }));
    tape.position.set(0.24, 2.72, 0.47); root.add(tape);
    root.add(mesh(new THREE.BoxGeometry(0.2, 0.13, 0.02), mat('#006a4e', 0.85), [-0.86, 2.62, 0.16], [0, -0.5, 0.16]));
    root.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.025, 16), mat('#c8102e', 0.85), [-0.88, 2.62, 0.19], [Math.PI / 2, 0, 0]));
    // Belt + backpack
    root.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.14, 24), mat('#26301f', 0.9), [0, 1.82, 0], [0, 0, 0], [1.14, 1, 0.8]));
    root.add(mesh(new THREE.BoxGeometry(0.78, 1.0, 0.42), mat('#31402a', 0.95), [0, 2.4, -0.62]));
    root.add(mesh(new THREE.BoxGeometry(0.6, 0.34, 0.16), mat('#28361f', 0.95), [0, 1.98, -0.86]));
    for (let r = 0; r < 4; r++) root.add(mesh(new THREE.BoxGeometry(0.9, 0.055, 0.04), mat('#26331f', 0.95), [0, 2.08 + r * 0.19, 0.47])); // MOLLE webbing rows
    for (const sd of [-1, 1]) {
      root.add(mesh(new THREE.BoxGeometry(0.07, 0.42, 0.03), mat('#2a2f26', 0.9), [0.3 * sd, 3.3, 0.22], [0.25, 0, 0.15 * sd])); // helmet chin strap
      root.add(mesh(new THREE.SphereGeometry(0.2, 16, 12), mat('#2e3a28', 0.9), [0.26 * sd, 1.06, 0.24], [0, 0, 0], [1, 1.15, 0.55])); // knee pad
      root.add(mesh(new THREE.BoxGeometry(0.09, 0.9, 0.04), mat('#26331f', 0.95), [0.34 * sd, 2.45, -0.86])); // pack compression strap
    }
    root.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.72, 16), mat('#3d4c30', 0.95), [0, 3.02, -0.62], [0, 0, Math.PI / 2])); // bedroll
  }

  if (service === 'Bangladesh Navy') {
    // Deck helmet + life vest (plain safety vest, no claimed model)
    root.add(mesh(new THREE.SphereGeometry(0.41, 28, 16, 0, Math.PI * 2, 0, Math.PI / 1.9), mat('#24344d', 0.6), [0, 3.44, 0], [0, 0, 0], [0.95, 0.92, 1.02]));
    root.add(mesh(new THREE.CylinderGeometry(0.43, 0.45, 0.07, 28), mat('#24344d', 0.6), [0, 3.5, 0], [0, 0, 0], [0.95, 1, 1.02]));
    const vest = mat('#4a5560', 0.9);
    root.add(mesh(new THREE.BoxGeometry(0.98, 0.9, 0.24), vest, [0, 2.4, 0.34]));
    root.add(mesh(new THREE.BoxGeometry(0.98, 0.9, 0.2), vest, [0, 2.4, -0.34]));
    for (const y of [2.62, 2.2]) root.add(mesh(new THREE.BoxGeometry(1.0, 0.09, 0.26), mat('#c8ccd0', 0.35), [0, y, 0.35])); // reflective bands
    root.add(mesh(new THREE.BoxGeometry(0.16, 0.5, 0.05), mat('#2c343c', 0.85), [0, 2.4, 0.48])); // front strap
    root.add(mesh(new THREE.TorusGeometry(0.34, 0.11, 10, 24, Math.PI), vest, [0, 2.86, 0.08], [Math.PI / 2.4, 0, Math.PI])); // life-vest collar
    for (const y of [2.62, 2.2]) root.add(mesh(new THREE.BoxGeometry(0.18, 0.13, 0.06), mat('#1e242b', 0.6), [0, y, 0.5])); // buckles
    root.add(mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.1, 24), mat('#2c343c', 0.85), [0, 1.98, 0], [0, 0, 0], [1.14, 1, 0.82])); // waist strap
  }

  if (service === 'Bangladesh Air Force') {
    // Flight helmet with raised visor + mask at chest (illustrative kit)
    const helmetMat = mat('#d8d5cc', 0.35);
    root.add(mesh(new THREE.SphereGeometry(0.43, 28, 20, 0, Math.PI * 2, 0, Math.PI / 1.55), helmetMat, [0, 3.42, -0.02], [0, 0, 0], [0.96, 1, 1.02]));
    root.add(mesh(new THREE.SphereGeometry(0.4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.6),
      new THREE.MeshStandardMaterial({ color: '#2a3138', roughness: 0.15, metalness: 0.3, transparent: true, opacity: 0.85 }),
      [0, 3.56, 0.1], [-0.7, 0, 0])); // visor, raised
    root.add(mesh(new THREE.ConeGeometry(0.17, 0.3, 16), mat('#39413a', 0.8), [-0.3, 2.86, 0.42], [Math.PI / 2.2, 0, 0.3])); // oxygen mask
    // Harness straps + plain aviator-wing silhouette (schematic)
    for (const s of [-1, 1]) root.add(mesh(new THREE.BoxGeometry(0.14, 0.95, 0.05), mat('#2f362c', 0.9), [0.3 * s, 2.35, 0.42], [0, 0, 0.1 * s]));
    root.add(mesh(new THREE.BoxGeometry(0.42, 0.07, 0.03), mat('#c5a059', 0.4, { metalness: 0.55 }), [-0.3, 2.66, 0.44]));
    root.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 16), mat('#c5a059', 0.4, { metalness: 0.55 }), [-0.3, 2.66, 0.46], [Math.PI / 2, 0, 0]));
    const hoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.3, 2.82, 0.5), new THREE.Vector3(-0.52, 2.55, 0.55),
      new THREE.Vector3(-0.45, 2.25, 0.5), new THREE.Vector3(-0.18, 2.08, 0.46),
    ]);
    root.add(mesh(new THREE.TubeGeometry(hoseCurve, 24, 0.045, 10), mat('#2e332c', 0.85), [0, 0, 0])); // oxygen hose
    for (const sd of [-1, 1]) {
      root.add(mesh(new THREE.SphereGeometry(0.14, 14, 10), mat('#c9c5ba', 0.45), [0.4 * sd, 3.38, 0], [0, 0, 0], [0.55, 1, 1])); // helmet ear cup
      root.add(mesh(new THREE.BoxGeometry(0.3, 0.42, 0.06), uniform, [0.28 * sd, 1.28, 0.3])); // leg pocket
      root.add(mesh(new THREE.BoxGeometry(0.2, 0.26, 0.04), mat('#5d6b52', 0.92), [0.34 * sd, 2.5, 0.44])); // plain velcro panel
    }
  }
  return root;
}

export const Personnel3DExplorer: React.FC<Props> = ({ character, selectedId, onSelect, gesture, zoomSignal, viewSignal }) => {
  const lang = useLang();
  const mountRef = useRef<HTMLDivElement>(null);
  const markerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const stateRef = useRef({ rotY: 0.35, targetRotY: 0.35, dist: 7.2, targetDist: 7.2,
    look: new THREE.Vector3(0, 1.95, 0), targetLook: new THREE.Vector3(0, 1.95, 0),
    auto: true, dragging: false });
  const [showMarkers, setShowMarkers] = useState(true);
  const [failed, setFailed] = useState(false);
  const selectedRef = useRef(selectedId);
  selectedRef.current = selectedId;
  const gestureMachineRef = useRef(
    createGestureMachine({
      reducedMotion:
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    })
  );
  const lastGestureNonce = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!gesture || gesture.nonce === lastGestureNonce.current) return;
    lastGestureNonce.current = gesture.nonce;
    gestureMachineRef.current.trigger(gesture.name);
  }, [gesture]);
  const lastZoomNonce = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!zoomSignal || zoomSignal.nonce === lastZoomNonce.current) return;
    lastZoomNonce.current = zoomSignal.nonce;
    const s = stateRef.current;
    s.auto = false;
    s.targetDist = Math.min(10, Math.max(3.6, s.targetDist - zoomSignal.step * 0.9));
  }, [zoomSignal]);

  const lastViewNonce = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!viewSignal || viewSignal.nonce === lastViewNonce.current) return;
    lastViewNonce.current = viewSignal.nonce;
    const s = stateRef.current;
    s.auto = false;
    // Shortest-path rotation to the preset angle.
    const twoPi = Math.PI * 2;
    const delta = ((viewSignal.rotY - s.targetRotY) % twoPi + Math.PI * 3) % twoPi - Math.PI;
    s.targetRotY += delta;
    if (viewSignal.dist) s.targetDist = viewSignal.dist;
    s.targetLook.set(0, 1.95, 0);
  }, [viewSignal]);

  const resetView = () => {
    const s = stateRef.current;
    s.targetRotY = 0.35; s.targetDist = 7.2; s.targetLook.set(0, 1.95, 0); s.auto = true;
    onSelect(null);
  };

  // Camera focus when a hotspot is chosen (marker, chip or list).
  useEffect(() => {
    if (!selectedId) return;
    const a = ANCHORS[selectedId]; if (!a) return;
    const s = stateRef.current;
    s.auto = false;
    s.targetRotY = Math.atan2(a[0], a[2]);
    s.targetDist = 4.6;
    s.targetLook.set(0, Math.max(0.7, Math.min(3.3, a[1])), 0);
  }, [selectedId]);

  useEffect(() => {
    const mount = mountRef.current; if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch { setFailed(true); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 640 ? 1.5 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:grab';

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x050807, 12, 26);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);

    scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x1a241c, 0.95));
    const key = new THREE.DirectionalLight(0xfff1dd, 2.4);
    key.position.set(4, 7, 5); key.castShadow = true;
    const shadowSize = window.innerWidth < 640 ? 512 : 1024;
    key.shadow.mapSize.set(shadowSize, shadowSize);
    scene.add(key);
    const rim = new THREE.DirectionalLight(new THREE.Color(character.accent), 1.5);
    rim.position.set(-5, 4, -5); scene.add(rim);

    // Museum plinth: dark disc, gold + accent rings, soft contact shadow.
    const plinth = new THREE.Group();
    const disc = mesh(new THREE.CylinderGeometry(1.7, 1.85, 0.16, 48), mat('#101613', 0.55), [0, -0.08, 0]);
    disc.receiveShadow = true; plinth.add(disc);
    for (const [r, col] of [[1.68, '#c5a059'], [1.35, character.accent]] as const) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 8, 72),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.6, emissive: col, emissiveIntensity: 0.25 }));
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.012; plinth.add(ring);
    }
    const floor = mesh(new THREE.CircleGeometry(9, 48), mat('#070b09', 1), [0, -0.17, 0], [-Math.PI / 2, 0, 0]);
    floor.receiveShadow = true; plinth.add(floor);
    scene.add(plinth);

    // Museum backdrop: glowing arcs + drifting dust for depth.
    for (const [r, tube, op] of [[3.4, 0.02, 0.5], [4.1, 0.014, 0.3]] as const) {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 90, Math.PI),
        new THREE.MeshBasicMaterial({ color: character.accent, transparent: true, opacity: op }));
      arc.position.set(0, 0.4, -2.6); scene.add(arc);
    }
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(240 * 3);
    for (let i = 0; i < 240; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 9;
      dustPos[i * 3 + 1] = Math.random() * 5;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
      color: 0xd8c9a3, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false,
    }));
    scene.add(dust);

    const figure = buildCharacter(character.service);
    scene.add(figure);

    const resize = () => {
      const w = mount.clientWidth || 600, h = mount.clientHeight || 560;
      renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
      // Portrait stages (Character Studio phone) need a longer camera
      // distance or headgear/boots crop out of frame.
      const aspect = w / h;
      const minDist = aspect < 0.8 ? 10.5 : aspect < 1.1 ? 9 : 7.2;
      const st = stateRef.current;
      if (st.targetDist < minDist && !selectedRef.current) {
        st.targetDist = minDist;
        st.dist = Math.max(st.dist, minDist);
      }
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(mount);

    // Drag rotate + wheel/pinch zoom (pointer events, mobile-safe).
    const pointers = new Map<number, { x: number; y: number }>();
    let lastPinch = 0;
    const el = renderer.domElement;
    const onDown = (e: PointerEvent) => { pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); stateRef.current.dragging = true; stateRef.current.auto = false; el.setPointerCapture(e.pointerId); };
    const onMove = (e: PointerEvent) => {
      const prev = pointers.get(e.pointerId); if (!prev) return;
      const s = stateRef.current;
      if (pointers.size === 1) s.targetRotY += (e.clientX - prev.x) * 0.012;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (lastPinch) s.targetDist = THREE.MathUtils.clamp(s.targetDist * (lastPinch / d), 3.6, 12);
        lastPinch = d;
      }
    };
    const onUp = (e: PointerEvent) => { pointers.delete(e.pointerId); lastPinch = 0; stateRef.current.dragging = pointers.size > 0; };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault(); stateRef.current.auto = false;
      stateRef.current.targetDist = THREE.MathUtils.clamp(stateRef.current.targetDist + e.deltaY * 0.01, 3.6, 12);
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('wheel', onWheel, { passive: false });

    const v = new THREE.Vector3(); const world = new THREE.Vector3();
    let raf = 0; const clock = new THREE.Clock();
    let visible = true;
    const io = new IntersectionObserver(
      (entries) => { visible = entries[0]?.isIntersecting ?? true; },
      { rootMargin: '120px' }
    );
    io.observe(mount);
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05); const time = clock.elapsedTime;
      const machine = gestureMachineRef.current;
      machine.setPaused(!visible || document.hidden);
      if (!visible || document.hidden) return; // off-screen: no render work
      machine.advance(dt);
      // Simplified single-piece-arm gesture poses (schematic, fictional
      // educational figures — not drill-accurate). Salute = right arm.
      const pivots = figure.userData.armPivots as
        | Record<'right' | 'left', THREE.Group> | undefined;
      if (pivots) {
        const b = machine.state.blend;
        const osc = machine.oscillation;
        const wave = Math.sin(time * 5.5) * 0.35 * osc;
        const POSES: Record<string, { r: [number, number]; l: [number, number] }> = {
          idle: { r: [0, 0], l: [0, 0] },
          salute: { r: [-0.35, -2.8], l: [0, 0] },
          welcome: { r: [0, 0], l: [-0.3, 2.5 + wave] },
          goodbye: { r: [0, 0], l: [-0.3, 2.65 + wave] },
          explain: { r: [-0.85, -0.35], l: [-0.85, 0.35] },
          point: { r: [0, 0], l: [-0.2, 1.5] },
          think: { r: [-0.9, -0.55], l: [-0.35, 0.2] },
        };
        const pose = POSES[machine.state.active] ?? POSES.idle;
        const k = dampFactor(dt, 9);
        pivots.right.rotation.x += (pose.r[0] * b - pivots.right.rotation.x) * k;
        pivots.right.rotation.z += (pose.r[1] * b - pivots.right.rotation.z) * k;
        pivots.left.rotation.x += (pose.l[0] * b - pivots.left.rotation.x) * k;
        pivots.left.rotation.z += (pose.l[1] * b - pivots.left.rotation.z) * k;
      }
      const s = stateRef.current;
      if (s.auto && !selectedRef.current) s.targetRotY += dt * 0.22;
      const k = 1 - Math.pow(0.0018, dt); // smooth cinematic easing
      s.rotY += (s.targetRotY - s.rotY) * k;
      s.dist += (s.targetDist - s.dist) * k;
      s.look.lerp(s.targetLook, k);
      figure.rotation.y = s.rotY;
      figure.position.y = Math.sin(time * 1.4) * 0.018; // breathing idle
      figure.rotation.z = Math.sin(time * 0.7) * 0.008; // subtle sway
      dust.rotation.y = time * 0.02;
      const blink = (time % 3.7) > 3.58 ? 0.12 : 1; // eyelid blink
      for (const eye of (figure.userData.eyes ?? []) as THREE.Mesh[]) eye.scale.y = blink;
      plinth.rotation.y = s.rotY * 0.25;
      camera.position.set(0, s.look.y + 0.55, s.dist);
      camera.lookAt(s.look);
      renderer.render(scene, camera);

      // Project circular markers; fade those rotated to the back, then
      // spread overlaps apart so labels stay readable while rotating.
      const w = mount.clientWidth, h = mount.clientHeight;
      const placed: { btn: HTMLButtonElement; x: number; y: number; facing: number }[] = [];
      for (const hotspot of character.hotspots) {
        const btn = markerRefs.current.get(hotspot.id); if (!btn) continue;
        const a = ANCHORS[hotspot.id]; if (!a) { btn.style.display = 'none'; continue; }
        world.set(a[0], a[1] + figure.position.y, a[2]).applyAxisAngle(new THREE.Vector3(0, 1, 0), s.rotY);
        v.copy(world).project(camera);
        const facing = world.clone().setY(0).normalize().dot(new THREE.Vector3(0, 0, 1));
        const visible = v.z < 1 && facing > -0.25;
        btn.style.display = visible ? 'flex' : 'none';
        if (visible) placed.push({ btn, x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, facing });
      }
      for (let iter = 0; iter < 3; iter++) {
        for (let i = 0; i < placed.length; i++) for (let j = i + 1; j < placed.length; j++) {
          const dx = placed[j].x - placed[i].x, dy = placed[j].y - placed[i].y;
          const d = Math.hypot(dx, dy), min = 56;
          if (d > 0.01 && d < min) {
            const push = ((min - d) / d) * 0.5;
            placed[i].x -= dx * push; placed[i].y -= dy * push;
            placed[j].x += dx * push; placed[j].y += dy * push;
          }
        }
      }
      for (const m of placed) {
        m.btn.style.left = `${Math.max(24, Math.min(w - 24, m.x))}px`;
        m.btn.style.top = `${Math.max(24, Math.min(h - 44, m.y))}px`;
        m.btn.style.opacity = String(0.35 + 0.65 * Math.max(0, m.facing));
        m.btn.style.zIndex = String(Math.round(10 + m.facing * 10));
      }
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('wheel', onWheel);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const m = o.material as THREE.MeshStandardMaterial;
          m.map?.dispose(); m.dispose();
        }
      });
      renderer.dispose(); mount.removeChild(el);
    };
  }, [character]);

  if (failed) {
    return (
      <div className="absolute inset-0 flex items-center justify-center p-8 text-center text-sm" style={{ color: '#fff' }}>
        {t(lang, '3D is not available on this device/browser — the photo experience still works fully.',
          'এই ডিভাইস/ব্রাউজারে 3D পাওয়া যাচ্ছে না — ছবির অভিজ্ঞতা পুরোপুরি কাজ করবে।')}
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div ref={mountRef} className="absolute inset-0" aria-label={t(lang, 'Interactive 3D character — drag to rotate, scroll or pinch to zoom', 'ইন্টারঅ্যাক্টিভ 3D চরিত্র — ঘোরাতে টানুন, জুম করতে স্ক্রল/পিঞ্চ করুন')} />

      {/* Circular annotation markers, projected from 3D anchors */}
      {showMarkers && character.hotspots.map((h, i) => {
        const active = h.id === selectedId;
        return (
          <button
            key={h.id}
            ref={(node) => { if (node) markerRefs.current.set(h.id, node); else markerRefs.current.delete(h.id); }}
            onClick={() => onSelect(active ? null : h.id)}
            aria-label={`${t(lang, 'Inspect', 'পরীক্ষা করুন')}: ${t(lang, h.name, h.nameBn)}`}
            aria-pressed={active}
            title={t(lang, h.name, h.nameBn)}
            className="min-h-11 personnel-hotspot group absolute -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full cursor-pointer"
            style={{
              width: active ? 48 : 44, height: active ? 48 : 44, minWidth: 44, minHeight: 44, display: 'flex',
              background: active ? '#c5a059' : 'rgba(4,8,6,.72)',
              border: `2px solid ${active ? '#fff' : character.accent}`,
              boxShadow: `0 0 0 5px ${character.accentSoft}, 0 6px 18px rgba(0,0,0,.5)`,
              color: active ? '#161006' : '#fff', fontWeight: 800, fontSize: 13,
              transition: 'width .2s, height .2s, background .2s',
            }}
          >
            {i + 1}
            <span className={`pointer-events-none absolute left-1/2 -translate-x-1/2 top-full mt-1 max-w-28 sm:max-w-36 truncate whitespace-nowrap rounded-md px-1.5 py-0.5 text-[9px] font-bold ${active ? 'block' : 'hidden'} sm:block`}
              style={{ background: active ? '#c5a059' : 'rgba(4,8,6,.88)', color: active ? '#161006' : '#fff', border: `1px solid ${character.accent}` }}>
              {t(lang, h.name, h.nameBn)}
            </span>
          </button>
        );
      })}

      {/* Show / Hide / Reset */}
      <div className="absolute top-4 right-3 sm:right-4 flex flex-col gap-2 z-30">
        <button onClick={() => setShowMarkers((v) => !v)}
          className="min-h-11 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer hover:bg-white/15"
          style={{ background: 'rgba(4,8,6,.78)', color: '#fff', border: '1px solid rgba(255,255,255,.3)' }}>
          {showMarkers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          {showMarkers ? t(lang, 'Hide All', 'সব লুকান') : t(lang, 'Show All', 'সব দেখান')}
        </button>
        <button onClick={resetView}
          className="min-h-11 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer hover:bg-white/15"
          style={{ background: 'rgba(4,8,6,.78)', color: '#fff', border: '1px solid rgba(255,255,255,.3)' }}>
          <RotateCcw className="w-4 h-4" /> {t(lang, 'Reset View', 'ভিউ রিসেট')}
        </button>
      </div>

      <div className="absolute top-4 left-3 sm:left-4 z-30 max-w-[calc(100%-8.5rem)] px-2.5 sm:px-3 py-2 rounded-xl text-[9px] sm:text-[10px] font-mono font-bold tracking-wider sm:tracking-widest leading-snug"
        style={{ background: 'rgba(4,8,6,.78)', color: character.accent, border: `1px solid ${character.accent}` }}>
        {t(lang, '3D EXPLORER 2.0 · DRAG TO ROTATE', '3D এক্সপ্লোরার 2.0 · ঘোরাতে টানুন')}
      </div>
    </div>
  );
};
