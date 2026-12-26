// personnages.js - Ma Ville 3D
// Style blocs 3D type Roblox

import * as THREE from 'three';

function bloc(largeur, hauteur, profondeur, couleur, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(largeur, hauteur, profondeur),
    new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.7 })
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function creerPersonnage({ peau = 0xf2c79b, haut = 0xff2222, bas = 0x222244, cheveux = 0x1a1a1a } = {}) {
  const perso = new THREE.Group();

  const tete = bloc(0.9, 0.9, 0.9, peau, 0, 2.55, 0);
  const cheveuxMesh = bloc(0.95, 0.3, 0.95, cheveux, 0, 3.05, 0);
  const torse = bloc(1.1, 1.1, 0.6, haut, 0, 1.55, 0);

  const brasG = new THREE.Group();
  brasG.position.set(-0.75, 2.0, 0);
  brasG.add(bloc(0.4, 1.1, 0.4, haut, 0, -0.45, 0));

  const brasD = new THREE.Group();
  brasD.position.set(0.75, 2.0, 0);
  brasD.add(bloc(0.4, 1.1, 0.4, haut, 0, -0.45, 0));

  const jambeG = new THREE.Group();
  jambeG.position.set(-0.3, 1.0, 0);
  jambeG.add(bloc(0.45, 1.0, 0.45, bas, 0, -0.5, 0));

  const jambeD = new THREE.Group();
  jambeD.position.set(0.3, 1.0, 0);
  jambeD.add(bloc(0.45, 1.0, 0.45, bas, 0, -0.5, 0));

  // Yeux
  const oeilG = bloc(0.12, 0.18, 0.02, 0x111111, -0.2, 2.6, 0.46);
  const oeilD = bloc(0.12, 0.18, 0.02, 0x111111, 0.2, 2.6, 0.46);
  const bouche = bloc(0.3, 0.06, 0.02, 0x111111, 0, 2.32, 0.46);

  perso.add(tete, cheveuxMesh, torse, brasG, brasD, jambeG, jambeD, oeilG, oeilD, bouche);
  perso.userData = { brasG, brasD, jambeG, jambeD, tete };
  return perso;
}

// Les 3 personnages principaux
export const principal = () => creerPersonnage({ haut: 0xe02020, bas: 0x222222 }); // hoodie rouge
export const heros = () => creerPersonnage({ haut: 0x2266ff, bas: 0x113377 });     // tenue bleue
export const maire = () => creerPersonnage({ haut: 0x111111, bas: 0x111111 });     // costume noir

export function animerMarche(perso, temps, vitesse = 8) {
  const s = Math.sin(temps * vitesse) * 0.7;
  perso.userData.brasG.rotation.x = s;
  perso.userData.brasD.rotation.x = -s;
  perso.userData.jambeG.rotation.x = -s;
  perso.userData.jambeD.rotation.x = s;
  perso.position.y = Math.abs(Math.sin(temps * vitesse)) * 0.08;
}

export function animerParole(perso, temps) {
  perso.userData.tete.rotation.z = Math.sin(temps * 3) * 0.05;
  perso.userData.brasD.rotation.x = -0.6 + Math.sin(temps * 4) * 0.3;
}
