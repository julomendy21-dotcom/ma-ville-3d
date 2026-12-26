// moteur.js v26 - Ma Ville 3D
// Vrai moteur three.js, vertical 1080x1920, lumière soleil chaude,
// ombres douces, couleurs jouet saturées.
// v26 : même qualité visible, rendu plus rapide. Carte d'ombres 1024
// (au lieu de 2048) : les ombres restent douces et lisibles, le calcul
// est beaucoup plus léger. Options pour le rendu vidéo local :
// creerMoteur(canvas, { largeur, hauteur, antialias, ombres }) permet de
// dessiner en résolution interne réduite puis d'agrandir proprement
// vers 1080x1920 à l'encodage, sans changer le look.

import * as THREE from 'three';

export function creerMoteur(canvas, options = {}) {
  const largeur = options.largeur ?? 1080;
  const hauteur = options.hauteur ?? 1920;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: options.antialias ?? true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(largeur, hauteur, false);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = (options.ombres ?? 1024) > 0;
  // Ombres recalculées 1 image sur 2 : invisible à l'œil (30 fois/s en
  // vidéo, 30 fois/s aussi sur téléphone 60 i/s), calcul presque divisé.
  renderer.shadowMap.autoUpdate = false;
  renderer._mv3d_ombresChaque = options.ombresChaque ?? 2;
  renderer._mv3d_compteurImages = 0;
  renderer.shadowMap.type = options.typeOmbres === 'pcf' ? THREE.PCFShadowMap
    : options.typeOmbres === 'basique' ? THREE.BasicShadowMap
    : THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xa8dcf7, 78, 190);

  // Ciel en dégradé (dôme shader simple, rapide)
  const ciel = new THREE.Mesh(
    new THREE.SphereGeometry(260, 24, 14),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        haut: { value: new THREE.Color(0x2f9df0) },
        milieu: { value: new THREE.Color(0x7cccf7) },
        bas: { value: new THREE.Color(0xd8f3ff) },
      },
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform vec3 haut; uniform vec3 milieu; uniform vec3 bas;
        varying vec3 vPos;
        void main() {
          float t = clamp(normalize(vPos).y, -0.12, 1.0);
          vec3 c = t < 0.22 ? mix(bas, milieu, smoothstep(-0.12, 0.22, t))
                            : mix(milieu, haut, smoothstep(0.22, 0.85, t));
          gl_FragColor = vec4(c, 1.0);
        }`,
    })
  );
  scene.add(ciel);

  // Soleil dessiné dans le ciel (disque lumineux + halo)
  const soleilDisque = new THREE.Mesh(
    new THREE.CircleGeometry(11, 36),
    new THREE.MeshBasicMaterial({ color: 0xfff6c8, fog: false })
  );
  soleilDisque.position.set(72, 96, -190);
  soleilDisque.lookAt(0, 4, 0);
  const halo = new THREE.Mesh(
    new THREE.CircleGeometry(20, 36),
    new THREE.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: 0.32, fog: false })
  );
  halo.position.copy(soleilDisque.position).multiplyScalar(0.995);
  halo.lookAt(0, 4, 0);
  scene.add(halo, soleilDisque);

  const camera = new THREE.PerspectiveCamera(55, largeur / hauteur, 0.1, 420);
  camera.position.set(0, 5.2, 15);

  // Soleil chaud + ciel/sol + appoint doux côté caméra
  const soleil = new THREE.DirectionalLight(0xfff1d6, 2.75);
  soleil.position.set(28, 42, 20);
  soleil.castShadow = true;
  const tailleOmbres = Math.max(options.ombres ?? 1024, 256);
  soleil.shadow.mapSize.set(tailleOmbres, tailleOmbres);
  soleil.shadow.camera.left = -46;
  soleil.shadow.camera.right = 46;
  soleil.shadow.camera.top = 46;
  soleil.shadow.camera.bottom = -46;
  soleil.shadow.camera.near = 5;
  soleil.shadow.camera.far = 130;
  soleil.shadow.bias = -0.0004;
  soleil.shadow.normalBias = 0.03;
  scene.add(soleil);
  scene.add(soleil.target);

  scene.add(new THREE.HemisphereLight(0xbfe6ff, 0x8fae6a, 1.05));
  const appoint = new THREE.DirectionalLight(0xffffff, 0.42);
  appoint.position.set(-14, 12, 34);
  scene.add(appoint);

  return { renderer, scene, camera, soleil };
}

export function rendre(renderer, scene, camera) {
  const chaque = renderer._mv3d_ombresChaque ?? 1;
  if (renderer.shadowMap.enabled &&
      (renderer._mv3d_compteurImages++ % chaque === 0)) {
    renderer.shadowMap.needsUpdate = true;
  }
  renderer.render(scene, camera);
}
