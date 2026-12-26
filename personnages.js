// personnages.js v2 - Ma Ville 3D
// Visages imprimés, émotions, accessoires, voisins

import * as THREE from 'three';

function bloc(l, h, p, couleur, x, y, z) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(l, h, p),
    new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.65 })
  );
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function visage(emotion = 'neutre') {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#f2c79b'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#111111';
  // Yeux ovales
  for (const x of [82, 174]) {
    g.beginPath(); g.ellipse(x, 105, 15, 26, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.ellipse(x + 5, 95, 5, 8, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#111111';
  }
  // Sourcils
  g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = '#111111';
  g.beginPath();
  if (emotion === 'colere') { g.moveTo(55, 58); g.lineTo(105, 78); g.moveTo(201, 58); g.lineTo(151, 78); }
  else if (emotion === 'peur' || emotion === 'choque') { g.moveTo(58, 62); g.lineTo(106, 52); g.moveTo(198, 62); g.lineTo(150, 52); }
  else if (emotion === 'triste') { g.moveTo(58, 74); g.lineTo(106, 56); g.moveTo(198, 74); g.lineTo(150, 56); }
  else { g.moveTo(58, 64); g.lineTo(106, 60); g.moveTo(198, 64); g.lineTo(150, 60); }
  g.stroke();
  // Bouche
  g.lineWidth = 10;
  g.beginPath();
  if (emotion === 'content') g.arc(128, 155, 38, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (emotion === 'triste') g.arc(128, 205, 34, 1.15 * Math.PI, 1.85 * Math.PI);
  else if (emotion === 'peur' || emotion === 'choque') { g.ellipse(128, 185, 20, 28, 0, 0, Math.PI * 2); g.fill(); }
  else if (emotion === 'colere') { g.moveTo(95, 192); g.lineTo(161, 182); }
  else g.arc(128, 160, 30, 0.2 * Math.PI, 0.8 * Math.PI);
  g.stroke();
  // Joues
  g.fillStyle = 'rgba(255,120,120,0.45)';
  for (const x of [48, 208]) { g.beginPath(); g.ellipse(x, 155, 22, 13, 0, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function creerPersonnage(o = {}) {
  const { peau = 0xf2c79b, haut = 0xe02020, bas = 0x222244,
          cheveux = 0x2a1a0f, emotion = 'neutre', accessoire = null } = o;
  const perso = new THREE.Group();

  const matPeau = new THREE.MeshStandardMaterial({ color: peau, roughness: 0.65 });
  const matVisage = new THREE.MeshStandardMaterial({ map: visage(emotion), roughness: 0.65 });
  const tete = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.95, 0.95),
    [matPeau, matPeau, matPeau, matPeau, matVisage, matPeau]
  );
  tete.position.y = 2.6; tete.castShadow = true;

  const coiffure = new THREE.Group();
  coiffure.add(bloc(1.02, 0.32, 1.02, cheveux, 0, 3.12, 0));
  coiffure.add(bloc(1.02, 0.45, 0.25, cheveux, 0, 2.95, -0.4));
  coiffure.add(bloc(0.45, 0.28, 0.3, cheveux, -0.28, 3.0, 0.42));

  const torse = bloc(1.15, 1.15, 0.62, haut, 0, 1.55, 0);

  const brasG = new THREE.Group(); brasG.position.set(-0.78, 2.05, 0);
  brasG.add(bloc(0.42, 0.85, 0.42, haut, 0, -0.35, 0));
  brasG.add(bloc(0.42, 0.35, 0.42, peau, 0, -0.92, 0));

  const brasD = new THREE.Group(); brasD.position.set(0.78, 2.05, 0);
  brasD.add(bloc(0.42, 0.85, 0.42, haut, 0, -0.35, 0));
  brasD.add(bloc(0.42, 0.35, 0.42, peau, 0, -0.92, 0));

  const jambeG = new THREE.Group(); jambeG.position.set(-0.3, 0.98, 0);
  jambeG.add(bloc(0.48, 0.85, 0.48, bas, 0, -0.42, 0));
  jambeG.add(bloc(0.5, 0.18, 0.65, 0xffffff, 0, -0.9, 0.08));

  const jambeD = new THREE.Group(); jambeD.position.set(0.3, 0.98, 0);
  jambeD.add(bloc(0.48, 0.85, 0.48, bas, 0, -0.42, 0));
  jambeD.add(bloc(0.5, 0.18, 0.65, 0xffffff, 0, -0.9, 0.08));

  perso.add(tete, coiffure, torse, brasG, brasD, jambeG, jambeD);

  if (accessoire === 'capuche') {
    perso.add(bloc(1.15, 0.9, 0.3, haut, 0, 2.75, -0.55));
    perso.add(bloc(0.7, 0.35, 0.08, 0xb81515, 0, 1.25, 0.34)); // poche hoodie
    perso.add(bloc(0.08, 0.45, 0.05, 0xffffff, -0.18, 1.82, 0.34));
    perso.add(bloc(0.08, 0.45, 0.05, 0xffffff, 0.18, 1.82, 0.34));
  }
  if (accessoire === 'casquette') {
    perso.add(bloc(1.05, 0.3, 1.05, 0x1144cc, 0, 3.25, 0));
    perso.add(bloc(0.85, 0.1, 0.55, 0x1144cc, 0, 3.12, 0.72));
    perso.add(bloc(1.17, 0.18, 0.64, 0xffcc00, 0, 1.05, 0)); // ceinture
  }
  if (accessoire === 'maire') {
    perso.add(bloc(0.55, 1.0, 0.06, 0xffffff, 0, 1.58, 0.32)); // chemise
    perso.add(bloc(0.2, 0.85, 0.08, 0xe02020, 0, 1.55, 0.36)); // cravate rouge
    perso.add(bloc(0.28, 0.28, 0.09, 0xe02020, 0, 2.02, 0.36));
  }
  if (accessoire === 'policier') {
    perso.add(bloc(1.05, 0.32, 1.05, 0x0a1e5e, 0, 3.25, 0));
    perso.add(bloc(0.3, 0.3, 0.06, 0xffcc00, -0.32, 1.8, 0.34)); // badge
  }
  if (accessoire === 'docteur') {
    perso.add(bloc(0.16, 0.7, 0.06, 0xe02020, 0, 1.65, 0.34));
    perso.add(bloc(0.5, 0.16, 0.06, 0xe02020, 0, 1.65, 0.34));
  }
  if (accessoire === 'mamie') {
    perso.add(bloc(0.55, 0.5, 0.55, 0xdddddd, 0, 3.35, -0.15)); // chignon
  }

  perso.userData = { brasG, brasD, jambeG, jambeD, tete };
  return perso;
}

export const principal = (emotion = 'neutre') =>
  creerPersonnage({ haut: 0xe02020, bas: 0x222222, accessoire: 'capuche', emotion });
export const heros = (emotion = 'content') =>
  creerPersonnage({ haut: 0x2266ff, bas: 0x113377, accessoire: 'casquette', emotion });
export const maire = (emotion = 'colere') =>
  creerPersonnage({ haut: 0x111111, bas: 0x111111, cheveux: 0x999999, accessoire: 'maire', emotion });

export function voisins() {
  return [
    creerPersonnage({ haut: 0x8a4dff, bas: 0x5a2d99, cheveux: 0xdddddd, accessoire: 'mamie' }),
    creerPersonnage({ haut: 0x0a2a8a, bas: 0x0a1e5e, accessoire: 'policier' }),
    creerPersonnage({ haut: 0xffffff, bas: 0x99ccdd, accessoire: 'docteur' }),
    creerPersonnage({ haut: 0xff8c1a, bas: 0x226644, cheveux: 0x663300 }),
    creerPersonnage({ haut: 0xff4da6, bas: 0xffffff, cheveux: 0x111111 }),
    creerPersonnage({ haut: 0x22aa55, bas: 0x664422, cheveux: 0xcc7722 }),
    creerPersonnage({ haut: 0xffcc00, bas: 0x333333, peau: 0x8a5a33 }),
    creerPersonnage({ haut: 0x00b8c8, bas: 0x224466, peau: 0x6b4423, cheveux: 0x000000 }),
  ];
}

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
