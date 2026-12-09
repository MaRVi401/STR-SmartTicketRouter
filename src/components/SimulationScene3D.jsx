import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

export default function SimulationScene3D({ operators }) {
  const mountRef = useRef(null);
  const barsRef = useRef({});

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0f172a');

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 11, 16);
    camera.lookAt(0, 1, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    // Pencahayaan
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(8, 15, 10);
    scene.add(dirLight);

    // Lantai Grid
    const gridHelper = new THREE.GridHelper(18, 18, 0x334155, 0x1e293b);
    scene.add(gridHelper);

    // Node Ingress (Pintu Masuk Tiket)
    const ingressGeo = new THREE.CylinderGeometry(0.9, 0.9, 0.5, 32);
    const ingressMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8 });
    const ingressMesh = new THREE.Mesh(ingressGeo, ingressMat);
    ingressMesh.position.set(0, 0.25, 5);
    scene.add(ingressMesh);

    // Buat pilar 3D untuk 6 Staf Operator
    const spacing = 2.6;
    const startX = -((operators.length - 1) * spacing) / 2;

    operators.forEach((op, idx) => {
      const x = startX + idx * spacing;

      // Base meja kerja staf
      const baseGeo = new THREE.BoxGeometry(1.6, 0.2, 1.6);
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x475569 });
      const baseMesh = new THREE.Mesh(baseGeo, baseMat);
      baseMesh.position.set(x, 0.1, -2);
      scene.add(baseMesh);

      // Pilar indikator beban kerja
      const barGeo = new THREE.BoxGeometry(1.1, 1, 1.1);
      const barMat = new THREE.MeshStandardMaterial({ color: 0x10b981 });
      const barMesh = new THREE.Mesh(barGeo, barMat);
      barMesh.position.set(x, 0.7, -2);
      scene.add(barMesh);

      // Garis penghubung Ingress -> Staf
      const points = [
        new THREE.Vector3(0, 0.3, 5),
        new THREE.Vector3(x, 0.3, -2),
      ];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
      const lineMat = new THREE.LineBasicMaterial({ color: 0x334155 });
      const line = new THREE.Line(lineGeo, lineMat);
      scene.add(line);

      barsRef.current[op.id] = barMesh;
    });

    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, []);

  // Update tinggi dan warna pilar 3D setiap kali beban operator berubah
  useEffect(() => {
    operators.forEach((op) => {
      const mesh = barsRef.current[op.id];
      if (!mesh) return;

      if (!op.online) {
        mesh.scale.y = 0.3;
        mesh.position.y = 0.35;
        mesh.material.color.setHex(0x64748b); // Abu-abu (Offline)
        return;
      }

      const normalizedHeight = Math.max(0.3, (op.activeLoad / 300) * 6);
      mesh.scale.y = normalizedHeight;
      mesh.position.y = normalizedHeight / 2 + 0.2;

      if (op.activeLoad > 240) {
        mesh.material.color.setHex(0xef4444); // Merah (Overload)
      } else if (op.activeLoad > 140) {
        mesh.material.color.setHex(0xf59e0b); // Kuning/Oranye (Sibuk)
      } else {
        mesh.material.color.setHex(0x10b981); // Hijau (Optimal)
      }
    });
  }, [operators]);

  return (
    <div className="relative w-full h-80 rounded-xl overflow-hidden border border-slate-700 bg-slate-900">
      <div ref={mountRef} className="w-full h-full" />
      <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300">
        Visualisasi 3D Workdesk Staf (Putar/Zoom dengan Mouse)
      </div>
    </div>
  );
}