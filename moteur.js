// moteur.js - Ma Ville 3D
// Vrai moteur three.js, vertical 1080x1920

import * as THREE from 'three';

export function creerMoteur(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(1080, 1920, false);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog = new THREE.Fog(0x87ceeb, 60, 160);

  const camera = new THREE.PerspectiveCamera(55, 1080 / 1920, 0.1, 300);
  camera.position.set(0, 6, 14);

  const soleil = new THREE.DirectionalLight(0xffffff, 2.4);
  soleil.position.set(20, 30, 15);
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(2048, 2048);
  soleil.shadow.camera.left = -40;
  soleil.shadow.camera.right = 40;
  soleil.shadow.camera.top = 40;
  soleil.shadow.camera.bottom = -40;
  scene.add(soleil);

  scene.add(new THREE.HemisphereLight(0xbfe3ff, 0x8a7a5f, 1.1));

  return { renderer, scene, camera };
}

export function rendre(renderer, scene, camera) {
  renderer.render(scene, camera);
}
