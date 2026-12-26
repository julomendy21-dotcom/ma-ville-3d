// ville.js - Ma Ville 3D
// Ville éclairée, bâtiments, route, foule

import * as THREE from 'three';

function bloc(l, h, p, couleur, x, y, z) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(l, h, p),
    new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.8 })
  );
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function creerVille(scene) {
  const ville = new THREE.Group();

  // Sol et route
  const sol = bloc(120, 0.2, 120, 0x5da85d, 0, -0.1, 0);
  const route = bloc(10, 0.22, 120, 0x333333, 0, 0, 0);
  ville.add(sol, route);

  // Ligne blanche au milieu de la route
  for (let z = -55; z < 60; z += 6) {
    ville.add(bloc(0.4, 0.24, 3, 0xffffff, 0, 0.02, z));
  }

  // Bâtiments des deux côtés
  const couleurs = [0xffb84d, 0xff6b6b, 0x4dc3ff, 0xb84dff, 0x4dff88, 0xffe14d];
  let c = 0;
  for (let z = -50; z <= 50; z += 12) {
    for (const cote of [-1, 1]) {
      const hauteur = 8 + ((z * 7 + cote * 3) % 5 + 5) % 5 * 2;
      const x = cote * 13;
      const batiment = bloc(9, hauteur, 9, couleurs[c++ % couleurs.length], x, hauteur / 2, z);
      ville.add(batiment);

      // Fenêtres éclairées
      for (let y = 2; y < hauteur - 1; y += 2.5) {
        for (let dx = -2.5; dx <= 2.5; dx += 2.5) {
          const fenetre = bloc(1.2, 1.4, 0.1, 0xfff2a8, x + dx, y, z + (cote === -1 ? 4.55 : -4.55));
          fenetre.material.emissive = new THREE.Color(0xffdd66);
          fenetre.material.emissiveIntensity = 0.6;
          ville.add(fenetre);
        }
      }
    }
  }

  // Lampadaires
  for (let z = -48; z <= 48; z += 16) {
    for (const cote of [-1, 1]) {
      ville.add(bloc(0.25, 5, 0.25, 0x222222, cote * 6, 2.5, z));
      const lampe = bloc(0.7, 0.7, 0.7, 0xfff2a8, cote * 6, 5.2, z);
      lampe.material.emissive = new THREE.Color(0xffcc44);
      lampe.material.emissiveIntensity = 1;
      ville.add(lampe);
    }
  }

  // Arbres
  for (let z = -44; z <= 44; z += 11) {
    for (const cote of [-1, 1]) {
      ville.add(bloc(0.5, 2, 0.5, 0x7a4a21, cote * 7.5, 1, z + 3));
      ville.add(bloc(2.2, 2.2, 2.2, 0x2e8b3a, cote * 7.5, 3.2, z + 3));
    }
  }

  scene.add(ville);
  return ville;
}
