import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import { PersonnelCharacter } from '../data/personnelData';
import { useLang, t } from '../utils/i18n';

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
  const skin = mat('#b07a52', 0.62);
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
    root.add(mesh(new THREE.BoxGeometry(0.32, 0.09, 0.66), dark, [0.26 * s, 0.045, 0.12])); // sole
  }
  // Torso (tapered) + pelvis
  root.add(mesh(new THREE.CylinderGeometry(0.52, 0.42, 1.15, 24), uniform, [0, 2.32, 0], [0, 0, 0], [1.18, 1, 0.78]));
  root.add(mesh(new THREE.SphereGeometry(0.46, 24, 16), trousers, [0, 1.78, 0], [0, 0, 0], [1.12, 0.62, 0.8]));
  // Arms, slightly away from body, hands
  for (const s of [-1, 1]) {
    const arm = mesh(new THREE.CapsuleGeometry(0.16, 0.95, 6, 14), uniform, [0.78 * s, 2.28, 0.02], [0, 0, 0.16 * s]);
    root.add(arm);
    root.add(mesh(new THREE.SphereGeometry(0.15, 16, 12),
      service === 'Bangladesh Air Force' ? mat('#3c4438', 0.9) : skin, [0.92 * s, 1.58, 0.06], [0, 0, 0], [0.85, 1.15, 0.9]));
    // Shoulder slide / board — plain, no invented rank device
    root.add(mesh(new THREE.BoxGeometry(0.34, 0.06, 0.2),
      service === 'Bangladesh Air Force' ? mat('#101418', 0.8) : uniform, [0.56 * s, 2.86, 0], [0, 0, -0.18 * s]));
    if (service === 'Bangladesh Air Force') {
      // Documented: light-blue-on-black rank stripes (plain bands only)
      root.add(mesh(new THREE.BoxGeometry(0.3, 0.025, 0.16), mat('#8fc7e8', 0.7), [0.56 * s, 2.9, 0], [0, 0, -0.18 * s]));
    }
  }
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
  }
  return root;
}

export const Personnel3DExplorer: React.FC<Props> = ({ character, selectedId, onSelect }) => {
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab';

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x050807, 12, 26);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);

    scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x1a241c, 0.95));
    const key = new THREE.DirectionalLight(0xfff1dd, 2.4);
    key.position.set(4, 7, 5); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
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

    const figure = buildCharacter(character.service);
    scene.add(figure);

    const resize = () => {
      const w = mount.clientWidth || 600, h = mount.clientHeight || 560;
      renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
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
        if (lastPinch) s.targetDist = THREE.MathUtils.clamp(s.targetDist * (lastPinch / d), 3.6, 10);
        lastPinch = d;
      }
    };
    const onUp = (e: PointerEvent) => { pointers.delete(e.pointerId); lastPinch = 0; stateRef.current.dragging = pointers.size > 0; };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault(); stateRef.current.auto = false;
      stateRef.current.targetDist = THREE.MathUtils.clamp(stateRef.current.targetDist + e.deltaY * 0.01, 3.6, 10);
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('wheel', onWheel, { passive: false });

    const v = new THREE.Vector3(); const world = new THREE.Vector3();
    let raf = 0; const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05); const time = clock.elapsedTime;
      const s = stateRef.current;
      if (s.auto && !selectedRef.current) s.targetRotY += dt * 0.22;
      const k = 1 - Math.pow(0.0018, dt); // smooth cinematic easing
      s.rotY += (s.targetRotY - s.rotY) * k;
      s.dist += (s.targetDist - s.dist) * k;
      s.look.lerp(s.targetLook, k);
      figure.rotation.y = s.rotY;
      figure.position.y = Math.sin(time * 1.4) * 0.018; // breathing idle
      plinth.rotation.y = s.rotY * 0.25;
      camera.position.set(0, s.look.y + 0.55, s.dist);
      camera.lookAt(s.look);
      renderer.render(scene, camera);

      // Project circular markers; fade those rotated to the back.
      const w = mount.clientWidth, h = mount.clientHeight;
      for (const hotspot of character.hotspots) {
        const btn = markerRefs.current.get(hotspot.id); if (!btn) continue;
        const a = ANCHORS[hotspot.id]; if (!a) { btn.style.display = 'none'; continue; }
        world.set(a[0], a[1] + figure.position.y, a[2]).applyAxisAngle(new THREE.Vector3(0, 1, 0), s.rotY);
        v.copy(world).project(camera);
        const facing = world.clone().setY(0).normalize().dot(new THREE.Vector3(0, 0, 1));
        const visible = v.z < 1 && facing > -0.25;
        btn.style.display = visible ? 'flex' : 'none';
        if (visible) {
          btn.style.left = `${(v.x * 0.5 + 0.5) * w}px`;
          btn.style.top = `${(-v.y * 0.5 + 0.5) * h}px`;
          btn.style.opacity = String(0.35 + 0.65 * Math.max(0, facing));
          btn.style.zIndex = String(Math.round(10 + facing * 10));
        }
      }
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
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
            className="group absolute -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full cursor-pointer"
            style={{
              width: active ? 46 : 38, height: active ? 46 : 38, display: 'flex',
              background: active ? '#c5a059' : 'rgba(4,8,6,.72)',
              border: `2px solid ${active ? '#fff' : character.accent}`,
              boxShadow: `0 0 0 5px ${character.accentSoft}, 0 6px 18px rgba(0,0,0,.5)`,
              color: active ? '#161006' : '#fff', fontWeight: 800, fontSize: 13,
              transition: 'width .2s, height .2s, background .2s',
            }}
          >
            {i + 1}
            <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-8 whitespace-nowrap rounded-md px-2 py-1 text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: 'rgba(4,8,6,.9)', color: '#fff', border: `1px solid ${character.accent}` }}>
              {t(lang, h.name, h.nameBn)}
            </span>
          </button>
        );
      })}

      {/* Show / Hide / Reset */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-30">
        <button onClick={() => setShowMarkers((v) => !v)}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer hover:bg-white/15"
          style={{ background: 'rgba(4,8,6,.78)', color: '#fff', border: '1px solid rgba(255,255,255,.3)' }}>
          {showMarkers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          {showMarkers ? t(lang, 'Hide All', 'সব লুকান') : t(lang, 'Show All', 'সব দেখান')}
        </button>
        <button onClick={resetView}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer hover:bg-white/15"
          style={{ background: 'rgba(4,8,6,.78)', color: '#fff', border: '1px solid rgba(255,255,255,.3)' }}>
          <RotateCcw className="w-4 h-4" /> {t(lang, 'Reset View', 'ভিউ রিসেট')}
        </button>
      </div>

      <div className="absolute top-4 left-4 z-30 px-3 py-2 rounded-xl text-[10px] font-mono font-bold tracking-widest"
        style={{ background: 'rgba(4,8,6,.78)', color: character.accent, border: `1px solid ${character.accent}` }}>
        {t(lang, '3D EXPLORER 2.0 · DRAG TO ROTATE', '3D এক্সপ্লোরার 2.0 · ঘোরাতে টানুন')}
      </div>
    </div>
  );
};
