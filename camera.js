// camera.js v10 - Ma Ville 3D
// Caméra douce devant les visages, assez reculée pour voir les
// personnages en entier et la ville derrière.

export function regarderPersonnage(camera, cible, temps, options = {}) {
  const {
    distance = 15.2,
    hauteur = 4.9,
    vitesseRotation = 0.32,
    angleDepart = 0,
    amplitude = 0.22,
    hauteurRegard = 2.05,
  } = options;

  // Balancement gauche-droite doux, on reste face aux personnages
  const angle = angleDepart + Math.sin(temps * vitesseRotation) * amplitude;
  const x = cible.position.x + Math.sin(angle) * distance;
  const z = cible.position.z + Math.cos(angle) * distance;
  // Léger souffle vertical, jamais de saut d'image
  const y = cible.position.y + hauteur + Math.sin(temps * 0.45) * 0.28;

  camera.position.set(x, y, z);
  camera.lookAt(cible.position.x, cible.position.y + hauteurRegard, cible.position.z);
}

export function planLarge(camera, centre, temps) {
  const angle = Math.sin(temps * 0.18) * 0.42;
  camera.position.set(
    centre.x + Math.sin(angle) * 27,
    14.5 + Math.sin(temps * 0.3) * 0.8,
    centre.z + Math.cos(angle) * 27
  );
  camera.lookAt(centre.x, 2.4, centre.z);
}

export function planSerre(camera, cible, temps) {
  regarderPersonnage(camera, cible, temps, {
    distance: 8.2,
    hauteur: 3.6,
    vitesseRotation: 0.42,
    amplitude: 0.26,
    hauteurRegard: 2.5,
  });
}

// Suivi latéral : la caméra accompagne un personnage qui marche
export function planSuivi(camera, cible, temps, cote = 1) {
  const angle = cote * 0.62 + Math.sin(temps * 0.4) * 0.12;
  const distance = 11.5;
  camera.position.set(
    cible.position.x + Math.sin(angle) * distance,
    cible.position.y + 4.1,
    cible.position.z + Math.cos(angle) * distance
  );
  camera.lookAt(cible.position.x, cible.position.y + 2.1, cible.position.z);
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
