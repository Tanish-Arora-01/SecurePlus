import React, { useEffect, useRef } from 'react';

// Lightweight Three.js scene component
export default function ThreeScene() {
  const mountRef = useRef(null);

  useEffect(() => {
    if (!window.THREE) return; // ensure script loaded
    const THREE = window.THREE;
    const width = mountRef.current.clientWidth;
    const height = 300;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 4;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio ? window.devicePixelRatio : 1);
    mountRef.current.appendChild(renderer.domElement);

    // add lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);
    const dir = new THREE.DirectionalLight(0xffffff, 0.8);
    dir.position.set(5, 5, 5);
    scene.add(dir);

    // geometry
    const geometry = new THREE.TorusKnotGeometry(0.6, 0.2, 128, 32);
    const material = new THREE.MeshStandardMaterial({ color: 0x3182ce, metalness: 0.6, roughness: 0.2 });
    const knot = new THREE.Mesh(geometry, material);
    scene.add(knot);

    // animate
    let frameId;
    const animate = () => {
      knot.rotation.x += 0.01;
      knot.rotation.y += 0.012;
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    // handle resize
    const handleResize = () => {
      const w = mountRef.current.clientWidth;
      renderer.setSize(w, height);
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      mountRef.current.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} style={{ width: '100%', height: 300 }} />;
}
