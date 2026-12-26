// personnages.js v3 - Ma Ville 3D
// Proportions Roblox Brookhaven : torse large, bras épais, visage simple

import * as THREE from 'three';

function bloc(l, h, p, couleur, x, y, z) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(l, h, p),
    new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.55 })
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
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = '#111111';
  // Yeux simples, comme Roblox
  for (const x of [88, 168]) {
    g.beginPath(); g.ellipse(x, 108, 11, 20, 0, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = '#111111'; g.lineCap = 'round';
  // Sourcils seulement si émotion forte
  if (emotion === 'colere' || emotion === 'peur' || emotion === 'triste') {
    g.lineWidth = 10; g.beginPath();
    if (emotion === 'colere') { g.moveTo(62, 62); g.lineTo(110, 84); g.moveTo(194, 62); g.lineTo(146, 84); }
    if (emotion === 'peur') { g.moveTo(62, 72); g.lineTo(110, 58); g.moveTo(194, 72); g.lineTo(146, 58); }
    if (emotion === 'triste') { g.moveTo(62, 84); g.lineTo(110, 64); g.moveTo(194, 84); g.lineTo(146, 64); }
    g.stroke();
  }
  // Bouche simple
  g.lineWidth = 11; g.beginPath();
  if (emotion === 'content' || emotion === 'neutre') g.arc(128, 150, 34, 0.2 * Math.PI, 0.8 * Math.PI);
  else if (emotion === 'triste') g.arc(128, 205, 30, 1.15 * Math.PI, 1.85 * Math.PI);
  else if (emotion === 'peur' || emotion === 'choque') { g.ellipse(128, 182, 17, 24, 0, 0, Math.PI * 2); g.fill(); }
  else if (emotion === 'colere') { g.moveTo(98, 190); g.lineTo(158, 180); }
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function creerPersonnage(o = {}) {
  const { peau = 0xf2c79b, haut = 0xe02020, bas = 0x222244,
          cheveux = 0x2a1a0f, emotion = 'neutre',
          accessoire = null, coiffure = 'court' } = o;
  const perso = new THREE.Group();

  // Tête
  const matPeau = new THREE.MeshStandardMaterial({ color: peau, roughness: 0.55 });
  const matVisage = new THREE.MeshStandardMaterial({
    color: peau, map: visage(emotion), transparent: true, roughness: 0.55
  });
  const tete = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 1.15, 1.15),
    [matPeau, matPeau, matPeau, matPeau, matVisage, matPeau]
  );
  tete.position.y = 3.05; tete.castShadow = true;
  perso.add(tete);

  // Cheveux
  if (coiffure === 'long') {
    perso.add(bloc(1.28, 0.4, 1.28, cheveux, 0, 3.72, 0));
    perso.add(bloc(1.28, 1.9, 0.35, cheveux, 0, 2.85, -0.5));
    perso.add(bloc(0.32, 1.5, 0.9, cheveux, -0.62, 2.95, 0.1));
    perso.add(bloc(0.32, 1.5, 0.9, cheveux, 0.62, 2.95, 0.1));
    perso.add(bloc(1.28, 0.35, 0.3, cheveux, 0, 3.45, 0.5));
  } else if (coiffure === 'chignon') {
    perso.add(bloc(1.28, 0.4, 1.28, cheveux, 0, 3.72, 0));
    perso.add(bloc(0.6, 0.55, 0.6, cheveux, 0, 4.05, -0.2));
  } else {
    perso.add(bloc(1.28, 0.42, 1.28, cheveux, 0, 3.72, 0));
    perso.add(bloc(1.28, 0.5, 0.3, cheveux, 0, 3.45, -0.5));
    perso.add(bloc(0.6, 0.3, 0.3, cheveux, -0.3, 3.5, 0.52));
  }

  // Torse large, comme Roblox
  perso.add(bloc(1.65, 1.45, 0.85, haut, 0, 1.78, 0));
  perso.add(bloc(1.65, 0.22, 0.87, bas, 0, 1.12, 0)); // ceinture

  // Bras épais
  const brasG = new THREE.Group(); brasG.position.set(-1.12, 2.42, 0);
  brasG.add(bloc(0.58, 1.05, 0.58, haut, 0, -0.45, 0));
  brasG.add(bloc(0.58, 0.45, 0.58, peau, 0, -1.18, 0));
  const brasD = new THREE.Group(); brasD.position.set(1.12, 2.42, 0);
  brasD.add(bloc(0.58, 1.05, 0.58, haut, 0, -0.45, 0));
  brasD.add(bloc(0.58, 0.45, 0.58, peau, 0, -1.18, 0));

  // Jambes épaisses
  const jambeG = new THREE.Group(); jambeG.position.set(-0.42, 1.02, 0);
  jambeG.add(bloc(0.72, 0.95, 0.72, bas, 0, -0.45, 0));
  jambeG.add(bloc(0.74, 0.2, 0.9, 0xffffff, 0, -0.95, 0.08));
  const jambeD = new THREE.Group(); jambeD.position.set(0.42, 1.02, 0);
  jambeD.add(bloc(0.72, 0.95, 0.72, bas, 0, -0.45, 0));
  jambeD.add(bloc(0.74, 0.2, 0.9, 0xffffff, 0, -0.95, 0.08));

  perso.add(brasG, brasD, jambeG, jambeD);

  // Accessoires
  if (accessoire === 'capuche') {
    perso.add(bloc(1.35, 1.0, 0.35, haut, 0, 3.15, -0.68));
    perso.add(bloc(0.85, 0.4, 0.1, 0xb81515, 0, 1.4, 0.46));
    perso.add(bloc(0.09, 0.5, 0.06, 0xffffff, -0.2, 2.1, 0.46));
    perso.add(bloc(0.09, 0.5, 0.06, 0xffffff, 0.2, 2.1, 0.46));
  }
  if (accessoire === 'casquette') {
    perso.add(bloc(1.3, 0.35, 1.3, 0x1144cc, 0, 3.85, 0));
    perso.add(bloc(1.0, 0.12, 0.65, 0x1144cc, 0, 3.7, 0.85));
  }
  if (accessoire === 'maire') {
    perso.add(bloc(0.65, 1.25, 0.08, 0xffffff, 0, 1.85, 0.45));
    perso.add(bloc(0.24, 1.0, 0.1, 0xe02020, 0, 1.8, 0.48));
    perso.add(bloc(0.34, 0.34, 0.11, 0xe02020, 0, 2.38, 0.48));
  }
  if (accessoire === 'policier') {
    perso.add(bloc(1.3, 0.38, 1.3, 0x0a1e5e, 0, 3.85, 0));
    perso.add(bloc(1.0, 0.12, 0.6, 0x0a1e5e, 0, 3.68, 0.82));
    perso.add(bloc(0.34, 0.34, 0.08, 0xffcc00, -0.45, 2.15, 0.46));
  }
  if (accessoire === 'docteur') {
    perso.add(bloc(0.2, 0.8, 0.08, 0xe02020, 0, 1.95, 0.46));
    perso.add(bloc(0.6, 0.2, 0.08, 0xe02020, 0, 1.95, 0.46));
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
    creerPersonnage({ haut: 0x8a4dff, bas: 0x5a2d99, cheveux: 0xdddddd, coiffure: 'chignon' }),
    creerPersonnage({ haut: 0x0a2a8a, bas: 0x0a1e5e, accessoire: 'policier' }),
    creerPersonnage({ haut: 0xffffff, bas: 0x99ccdd, accessoire: 'docteur', coiffure: 'long', cheveux: 0x663300 }),
    creerPersonnage({ haut: 0xff8c1a, bas: 0x226644, cheveux: 0x663300 }),
    creerPersonnage({ haut: 0xff4da6, bas: 0xffffff, cheveux: 0x111111, coiffure: 'long' }),
    creerPersonnage({ haut: 0x22aa55, bas: 0x664422, cheveux: 0xcc7722, coiffure: 'long' }),
    creerPersonnage({ haut: 0xffcc00, bas: 0x333333, peau: 0x8a5a33 }),
    creerPersonnage({ haut: 0x00b8c8, bas: 0x224466, peau: 0x6b4423, cheveux: 0x000000 }),
  ];
}

export function animerMarche(perso, temps, vitesse = 8) {
  const s = Math.sin(temps * vitesse) * 0.65;
  perso.userData.brasG.rotation.x = s;
  perso.userData.brasD.rotation.x = -s;
  perso.userData.jambeG.rotation.x = -s;
  perso.userData.jambeD.rotation.x = s;
  perso.position.y = Math.abs(Math.sin(temps * vitesse)) * 0.07;
}

export function animerParole(perso, temps) {
  perso.userData.tete.rotation.z = Math.sin(temps * 3) * 0.05;
  perso.userData.brasD.rotation.x = -0.6 + Math.sin(temps * 4) * 0.3;
}
