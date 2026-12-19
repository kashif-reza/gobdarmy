import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RADAR_SWEEP_PERIOD_SECONDS } from './radarSweep';

/**
 * Educational 3D radar box behind the infrastructure spots.
 *
 * The rotating sweep continuously covers a schematic Bangladesh panel.
 * It is a visual learning aid only: no live tracking, no precise facility
 * locations, no readiness or operational data. Institution spots are HTML
 * buttons rendered by the parent over this canvas, clustered by broad
 * division/area, so every spot stays clickable and keyboard accessible
 * even if WebGL is unavailable.
 */
export const InfrastructureRadarCanvas: React.FC<{
  paused: boolean;
  speed: number;
  resetSignal: number;
}> = ({ paused, speed, resetSignal }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  const speedRef = useRef(speed);
  const resetRef = useRef(resetSignal);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);
  useEffect(() => {
    resetRef.current = resetSignal;
  }, [resetSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      // Parent spots/cards remain fully usable without WebGL.
      return;
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060907, 0.055);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);

    let azimuth = -0.32;
    let polar = 0.98;
    let targetAzimuth = azimuth;
    let targetPolar = polar;
    let lastReset = resetRef.current;

    const placeCamera = () => {
      const distance = camera.aspect < 0.9 ? 8.4 : camera.aspect < 1.25 ? 7.2 : 6.4;
      camera.position.set(
        Math.sin(polar) * Math.sin(azimuth) * distance,
        Math.cos(polar) * distance,
        Math.sin(polar) * Math.cos(azimuth) * distance
      );
      camera.lookAt(0, 0, 0);
    };

    const resize = () => {
      const width = Math.max(1, container.clientWidth);
      const height = Math.max(1, container.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 640 ? 1.5 : 2));
      renderer.setSize(width, height);
      placeCamera();
    };

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const radar = new THREE.Group();
    scene.add(radar);

    // Dark radar disc / box floor.
    const disc = new THREE.Mesh(
      track(new THREE.CircleGeometry(3.25, 72)),
      track(new THREE.MeshBasicMaterial({ color: 0x07130c, transparent: true, opacity: 0.92, side: THREE.DoubleSide }))
    );
    disc.rotation.x = -Math.PI / 2;
    radar.add(disc);

    // Concentric range rings.
    [0.8, 1.6, 2.4, 3.2].forEach((radius, index) => {
      const ring = new THREE.Mesh(
        track(new THREE.RingGeometry(radius - 0.012, radius, 80)),
        track(
          new THREE.MeshBasicMaterial({
            color: index === 3 ? 0xc5a059 : 0x22c55e,
            transparent: true,
            opacity: index === 3 ? 0.55 : 0.3,
            side: THREE.DoubleSide,
          })
        )
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.012 + index * 0.004;
      radar.add(ring);
    });

    // Azimuth spokes.
    const spokeMaterial = track(new THREE.LineBasicMaterial({ color: 0x166534, transparent: true, opacity: 0.42 }));
    for (let i = 0; i < 12; i += 1) {
      const angle = (i / 12) * Math.PI * 2;
      const geometry = track(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0.025, 0),
          new THREE.Vector3(Math.cos(angle) * 3.2, 0.025, Math.sin(angle) * 3.2),
        ])
      );
      radar.add(new THREE.Line(geometry, spokeMaterial));
    }

    // Wire box + dome: the previous radar "box covering the area" feel.
    const box = new THREE.LineSegments(
      track(new THREE.EdgesGeometry(new THREE.BoxGeometry(6.7, 2.5, 6.7))),
      track(new THREE.LineBasicMaterial({ color: 0x14532d, transparent: true, opacity: 0.38 }))
    );
    box.position.y = 1.25;
    radar.add(box);

    const dome = new THREE.Mesh(
      track(new THREE.SphereGeometry(3.25, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0x166534,
          wireframe: true,
          transparent: true,
          opacity: 0.16,
        })
      )
    );
    dome.position.y = 0.02;
    radar.add(dome);

    // Schematic Bangladesh outline on the radar floor (broad shape only).
    const outlinePoints: [number, number][] = [
      [22, 8], [38, 4], [46, 14], [58, 10], [72, 16], [88, 20], [92, 32],
      [84, 40], [86, 54], [96, 72], [90, 92], [78, 104], [66, 96], [58, 108],
      [46, 100], [34, 106], [24, 92], [14, 84], [18, 64], [10, 48], [16, 30],
    ];
    const outline = new THREE.LineLoop(
      track(
        new THREE.BufferGeometry().setFromPoints(
          outlinePoints.map(([x, y]) => new THREE.Vector3(((x - 50) / 50) * 2.65, 0.045, ((y - 56) / 56) * 2.65))
        )
      ),
      track(new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.62 }))
    );
    radar.add(outline);

    // Continuously rotating sweep sector + bright leading edge.
    const sweep = new THREE.Group();
    const sector = new THREE.Mesh(
      track(new THREE.CircleGeometry(3.2, 48, 0, 0.68)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0x22c55e,
          transparent: true,
          opacity: 0.42,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )
    );
    sector.rotation.x = -Math.PI / 2;
    sector.position.y = 0.055;
    sweep.add(sector);

    const edge = new THREE.Line(
      track(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0.07, 0),
          new THREE.Vector3(3.2, 0.07, 0),
        ])
      ),
      track(new THREE.LineBasicMaterial({ color: 0x86efac, transparent: true, opacity: 0.95 }))
    );
    sweep.add(edge);
    radar.add(sweep);

    const hub = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.13, 24, 16)),
      track(new THREE.MeshBasicMaterial({ color: 0xc5a059 }))
    );
    hub.position.y = 0.1;
    radar.add(hub);

    // Drag to rotate the box; vertical page scroll stays available on touch.
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const onPointerDown = (event: PointerEvent) => {
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
      renderer.domElement.setPointerCapture?.(event.pointerId);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      targetAzimuth -= (event.clientX - lastX) * 0.006;
      targetPolar = THREE.MathUtils.clamp(targetPolar - (event.clientY - lastY) * 0.004, 0.62, 1.22);
      lastX = event.clientX;
      lastY = event.clientY;
    };
    const endDrag = () => {
      dragging = false;
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', endDrag);
    renderer.domElement.addEventListener('pointercancel', endDrag);

    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(container);
    window.addEventListener('resize', resize);
    resize();

    let frame = 0;
    let lastTime = performance.now();
    const animate = (now: number) => {
      frame = requestAnimationFrame(animate);
      const delta = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      if (resetRef.current !== lastReset) {
        lastReset = resetRef.current;
        targetAzimuth = -0.32;
        targetPolar = 0.98;
      }

      // Pause off-screen, in a hidden tab, or when the owner pauses the
      // sweep. The static box/spots remain visible and clickable.
      if (pausedRef.current || document.hidden) return;

      sweep.rotation.y -= delta * speedRef.current * ((Math.PI * 2) / RADAR_SWEEP_PERIOD_SECONDS);
      const damping = 1 - Math.exp(-delta * 7);
      azimuth += (targetAzimuth - azimuth) * damping;
      polar += (targetPolar - polar) * damping;
      placeCamera();
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(animate);
    // Paint one static frame even when starting paused / reduced-motion.
    renderer.render(scene, camera);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', resize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', endDrag);
      renderer.domElement.removeEventListener('pointercancel', endDrag);
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0" aria-hidden="true" />;
};

export default InfrastructureRadarCanvas;
