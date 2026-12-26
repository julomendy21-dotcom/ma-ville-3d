// camera.js v2 - Ma Ville 3D
// Caméra toujours devant les visages, jamais derrière

import * as THREE from 'three';

export function regarderPersonnage(camera, cible, temps, options = {}) {
  const {
    distance = 10.5,
    hauteur = 3.4,
    vitesseRotation = 0.35,
    angleDepart = 0
  } = options;

  // Balancement gauche-droite, on reste face aux personnages
  const angle = angleDepart + Math.sin(temps * vitesseRotation) * 0.55;
  const x = cible.position.x + Math.sin(angle) * distance;
  const z = cible.position.z + Math.cos(angle) * distance;

  camera.position.set(x, cible.position.y + hauteur, z);
  camera.lookAt(cible.position.x, cible.position.y + 1.7, cible.position.z);
}

export function planLarge(camera, centre, temps) {
  const angle = Math.sin(temps * 0.2) * 0.5;
  camera.position.set(
    centre.x + Math.sin(angle) * 24,
    13,
    centre.z + Math.cos(angle) * 24
  );
  camera.lookAt(centre.x, 2, centre.z);
}

export function planSerre(camera, cible, temps) {
  regarderPersonnage(camera, cible, temps, {
    distance: 6.5,
    hauteur: 2.6,
    vitesseRotation: 0.4
  });
}

export function transition(camera, depart, arrivee, progression) {
  const t = Math.min(Math.max(progression, 0), 1);
  const doux = t * t * (3 - 2 * t);
  camera.position.lerpVectors(depart, arrivee, doux);
}

export function tremblement(camera, temps, force = 0.05) {
  camera.position.x += Math.sin(temps * 40) * force;
  camera.position.y += Math.cos(temps * 47) * force;
}
