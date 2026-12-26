// camera.js - Ma Ville 3D
// Caméra qui tourne dans chaque plan, jamais fixe longtemps

import * as THREE from 'three';

export function regarderPersonnage(camera, cible, temps, options = {}) {
  const {
    distance = 9,
    hauteur = 3.5,
    vitesseRotation = 0.25,
    angleDepart = 0
  } = options;

  const angle = angleDepart + temps * vitesseRotation;
  const x = cible.position.x + Math.sin(angle) * distance;
  const z = cible.position.z + Math.cos(angle) * distance;

  camera.position.set(x, cible.position.y + hauteur, z);
  camera.lookAt(cible.position.x, cible.position.y + 1.8, cible.position.z);
}

export function planLarge(camera, centre, temps) {
  const angle = temps * 0.12;
  camera.position.set(
    centre.x + Math.sin(angle) * 22,
    12,
    centre.z + Math.cos(angle) * 22
  );
  camera.lookAt(centre.x, 2, centre.z);
}

export function planSerre(camera, cible, temps) {
  regarderPersonnage(camera, cible, temps, {
    distance: 5.5,
    hauteur: 2.4,
    vitesseRotation: 0.35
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
