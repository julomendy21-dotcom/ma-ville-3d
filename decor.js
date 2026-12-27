// decor.js — skill « ville-vivante-3d » de Julo, adaptée au site actuel :
// module ES (three 0.160), aucun doublon héros/maire (ceux du site restent),
// foule en habits colorés variés sur les trottoirs, maisons et arbres
// ajoutés AUTOUR de la ville existante, structures simples et pas trop grandes.
import * as THREE from 'three';

const HABITANTS_EN_BLEU = false;
const geos = {}, mats = {}, marcheurs = [], feuillages = [];
let graine = 20261227;
const rand = () => (graine = (graine * 1103515245 + 12345) % 2147483648) / 2147483648;
const hasard = t => t[Math.floor(rand() * t.length)];
const WAX = [['#e63946', '#ffd23f', '#1d3557'], ['#f77f00', '#2a9d8f', '#ffffff'],
  ['#8338ec', '#ffbe0b', '#06d6a0'], ['#d00070', '#00a6a6', '#ffe066'], ['#006d32', '#ffb703', '#7f1d1d'],
  ['#118ab2', '#ffd166', '#073b4c'], ['#ef476f', '#06d6a0', '#fff3b0']];
const BLEUS = [['#1d4ed8', '#93c5fd', '#ffffff'], ['#1e3a8a', '#38bdf8', '#fbbf24']];
const PEAUX = ['#4a2c1d', '#6b3f26', '#8d5a37', '#a9744f', '#f2c79b'];

function mat(c) { return mats[c] || (mats[c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })); }

function wax(p) {
  const cle = 'wax' + p.join();
  if (mats[cle]) return mats[cle];
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = p[0]; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const cx = i * 32 + 16, cy = j * 32 + 16;
    [[14, p[1]], [9, p[2]], [4, p[0]]].forEach(([r, col]) => {
      x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
    });
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return mats[cle] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
}

function forme(cle, creer) { return geos[cle] || (geos[cle] = creer()); }
function ajout(parent, geo, matiere, x, y, z) {
  const m = new THREE.Mesh(geo, matiere);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
const bloc = (p, w, h, d, m, x, y, z) =>
  ajout(p, forme(['b', w, h, d].join(), () => new THREE.BoxGeometry(w, h, d)), m, x, y, z);
const cone = (p, r1, r2, h, m, x, y, z, n = 12) =>
  ajout(p, forme(['c', r1, r2, h, n].join(), () => new THREE.CylinderGeometry(r1, r2, h, n)), m, x, y, z);
const boule = (p, r, m, x, y, z) =>
  ajout(p, forme('s' + r, () => new THREE.SphereGeometry(r, 10, 8)), m, x, y, z);

function membre(g, x, y, h, l, matiere, bout) {
  const pivot = new THREE.Group(); pivot.position.set(x, y, 0); g.add(pivot);
  bloc(pivot, l, h, l, matiere, 0, -h / 2, 0);
  bloc(pivot, l, 0.14, l + 0.06, bout, 0, -h - 0.05, 0.02);
  return pivot;
}

// Types : boubou, robe, taillebasse, kaftan, maillot, jean, ecolier
// (pas de héros ni de maire ici : ceux du site, validés, restent seuls)
export function personnageDecor(type) {
  const g = new THREE.Group(), p = hasard(HABITANTS_EN_BLEU ? BLEUS : WAX);
  const peau = mat(hasard(PEAUX)), or = mat('#e9b949'), noir = mat('#15100d');
  let haut = mat(p[0]), bas = mat(p[2]);
  if (type === 'robe' || type === 'boubou') haut = bas = wax(p);
  if (type === 'taillebasse') bas = wax(p);
  if (type === 'kaftan') bas = haut;
  if (type === 'jean') bas = mat('#2b4c7e');
  if (type === 'ecolier') { haut = mat(HABITANTS_EN_BLEU ? p[1] : '#f4f1e8'); bas = mat('#1d3557'); }

  const jambes = [-0.17, 0.17].map(x => membre(g, x, 0.85, 0.75, 0.28, bas, noir));
  bloc(g, 0.7, 0.8, 0.4, haut, 0, 1.25, 0);
  const bras = [-0.47, 0.47].map(x => membre(g, x, 1.6, 0.65, 0.22, haut, peau));
  bloc(g, 0.55, 0.55, 0.5, peau, 0, 1.95, 0);
  [-0.12, 0.12].forEach(x => bloc(g, 0.07, 0.08, 0.02, noir, x, 2.02, 0.26));
  bloc(g, 0.22, 0.05, 0.02, mat('#ffffff'), 0, 1.82, 0.26);

  if (type === 'boubou') {
    cone(g, 0.4, 0.68, 1.45, haut, 0, 0.92, 0);
    bras.forEach(b => bloc(b, 0.4, 0.45, 0.36, haut, 0, -0.22, 0));
    bloc(g, 0.26, 0.4, 0.03, or, 0, 1.45, 0.45);
    cone(g, 0.27, 0.3, 0.22, mat(p[1]), 0, 2.33, 0);
  } else if (type === 'robe' || type === 'taillebasse') {
    cone(g, 0.37, 0.52, 0.95, bas, 0, 0.6, 0);
    boule(g, 0.33, wax(p), 0, 2.32, -0.04).scale.y = 0.7;
    boule(g, 0.14, wax(p), 0.14, 2.52, 0);
    if (rand() < 0.35) cone(g, 0.3, 0.2, 0.18, mat('#c0c8d0'), 0, 2.62, 0); // bassine sur la tête
  } else {
    if (type === 'kaftan') { cone(g, 0.37, 0.44, 0.7, haut, 0, 0.75, 0); bloc(g, 0.12, 0.6, 0.02, or, 0, 1.3, 0.21); }
    if (type === 'maillot') [-0.2, 0, 0.2].forEach(x => bloc(g, 0.09, 0.8, 0.01, mat(p[1]), x, 1.25, 0.207));
    if (type === 'jean') bloc(g, 0.72, 0.1, 0.42, noir, 0, 0.88, 0);
    if (type === 'ecolier') bloc(g, 0.5, 0.55, 0.24, mat(p[1]), 0, 1.25, -0.33);
    bloc(g, 0.58, 0.14, 0.53, noir, 0, 2.28, 0);
  }
  g.userData = { jambes, bras, phase: rand() * 6 };
  return g;
}

function baobab(s, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); s.add(g);
  cone(g, 0.7, 1.2, 4.2, mat('#8d6e58'), 0, 2.1, 0);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    feuillages.push(boule(g, 1.05, mat('#4c8c2b'), Math.cos(a) * 1.55, 4.8, Math.sin(a) * 1.55));
  }
}
function palmier(s, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); s.add(g);
  cone(g, 0.18, 0.3, 5.2, mat('#9c7a4f'), 0, 2.6, 0, 8);
  const tete = new THREE.Group(); tete.position.y = 5.2; g.add(tete); feuillages.push(tete);
  for (let i = 0; i < 7; i++) {
    const f = new THREE.Group(); f.rotation.y = i * Math.PI * 2 / 7; tete.add(f);
    bloc(f, 0.55, 0.08, 2.4, mat('#2f9e44'), 0, -0.25, 1.1).rotation.x = 0.3;
  }
}
function maisonDecor(s, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); s.add(g);
  g.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2;
  const mur = mat(hasard(['#f4a261', '#e9c46a', '#f1faee', '#a8dadc', '#e5989b', '#ffd6a5', '#caffbf']));
  const h = hasard([3.6, 4.6, 5.6]), bois = mat(hasard(['#1d6f8a', '#7f4f24', '#2a9d8f', '#bc4749']));
  bloc(g, 5.6, h, 4.6, mur, 0, h / 2, 0);
  bloc(g, 6.0, 0.28, 5.0, mat('#b5651d'), 0, h + 0.14, 0); // toit plat terrasse
  bloc(g, 1.1, 2.0, 0.1, bois, 0, 1.0, 2.35); // porte peinte
  for (let y = 2.6; y < h; y += 1.9) [-1.7, 1.7].forEach(a => {
    bloc(g, 1.0, 0.95, 0.1, bois, a, y, 2.35);
    bloc(g, 1.4, 0.12, 0.45, mur, a, y - 0.55, 2.55); // balcon
  });
  // linge qui sèche sur la terrasse
  if (rand() < 0.7) [-1.6, -0.5, 0.6, 1.7].forEach(a =>
    bloc(g, 0.7, 0.8, 0.04, mat(hasard(['#ffffff', '#ffd23f', '#ef476f', '#118ab2'])), a, h + 0.75, 1.9));
}

// Ajoute autour de la ville existante : quartiers derrière, arbres, foule.
// Renvoie les marcheurs (pour la collision voitures si besoin).
export function peupler(scene, nombre = 48) {
  // Maisons derrière les maisons actuelles (x ±15,5), jamais dessus
  for (let z = -72; z <= 78; z += 11) {
    maisonDecor(scene, -27 - (Math.abs(z) % 3), z + 3);
    maisonDecor(scene, 27 + (Math.abs(z) % 3), z - 2);
  }
  for (let z = -66; z <= 72; z += 13) {
    (rand() < 0.5 ? baobab : palmier)(scene, -21.5, z + 5);
    (rand() < 0.5 ? palmier : baobab)(scene, 21.5, z - 4);
  }
  const types = ['boubou', 'robe', 'taillebasse', 'kaftan', 'maillot', 'jean', 'ecolier'];
  const voies = [-8.05, -6.55, 6.55, 8.05]; // trottoirs, hors route et hors voies des voisins
  for (let i = 0; i < nombre; i++) {
    const o = personnageDecor(types[i % types.length]); // jamais deux tenues identiques côte à côte
    const x = voies[i % voies.length];
    const sens = (i % voies.length) % 2 ? 1 : -1;
    o.scale.setScalar(1.28 + (i % 3) * 0.06); // taille proche des personnages du site
    o.position.set(x, 0.22, -78 + (i * 3.35) % 156);
    o.rotation.y = sens > 0 ? 0 : Math.PI;
    o.userData.vitesse = sens * (0.9 + rand() * 0.7);
    o.userData.rayonCollisionX = 0.85; o.userData.rayonCollisionZ = 0.55;
    scene.add(o); marcheurs.push(o);
  }
  return marcheurs;
}

let avant = null;
export function animerDecor(temps) {
  const dt = avant === null ? 0 : Math.min(temps - avant, 0.05);
  avant = temps;
  for (const o of marcheurs) {
    const u = o.userData, a = Math.sin(temps * 6 + u.phase) * 0.5;
    o.position.z += u.vitesse * dt;
    if (o.position.z > 82) o.position.z = -82;
    if (o.position.z < -82) o.position.z = 82;
    u.jambes[0].rotation.x = a; u.jambes[1].rotation.x = -a;
    u.bras[0].rotation.x = -a * 0.7; u.bras[1].rotation.x = a * 0.7;
  }
  feuillages.forEach((f, i) => { f.rotation.z = Math.sin(temps * 1.3 + i) * 0.05; });
}
