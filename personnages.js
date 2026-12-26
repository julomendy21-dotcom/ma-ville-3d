// personnages.js - CODE DE REFERENCE des personnages (Three.js)
// Code de reference de Julo, repris fidelement. Adaptations seulement :
// - mouvements actuels gardes (idle, pointer, saluer, sauter, danser)
// - compatibilite index.html : principal/heros/maire sont des fonctions
//   (fraiches a chaque appel), voisins() renvoie 8 voisins frais
import * as THREE from 'three';

const CLAIR = 0xffc9a0, MAT = 0xc98555, BRUN = 0x8d5230;
const NOIR = 0x151515, BLANC = 0xf4f4f4, CHATAIN = 0x6b3418, GRIS = 0xbbbbbb, ROUGE = 0xe8352e;

function mat(c) { return new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 }); }

function boite(parent, l, h, p, couleur, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(couleur));
  m.position.set(x, y, z);
  m.castShadow = true;
  parent.add(m);
  return m;
}

// Bloc aux coins legerement arrondis (export garde : ville.js l'importe)
export function blocArrondi(l, h, p, couleur, rayon = 0.12, rugosite = 0.5) {
  const r = Math.min(rayon * 0.42, l / 2 - 0.01, h / 2 - 0.01, p / 2 - 0.01);
  const forme = new THREE.Shape();
  const x = -l / 2 + r, y = -h / 2 + r, w = l - 2 * r, hh = h - 2 * r;
  forme.moveTo(x + r, y);
  forme.lineTo(x + w - r, y); forme.quadraticCurveTo(x + w, y, x + w, y + r);
  forme.lineTo(x + w, y + hh - r); forme.quadraticCurveTo(x + w, y + hh, x + w - r, y + hh);
  forme.lineTo(x + r, y + hh); forme.quadraticCurveTo(x, y + hh, x, y + hh - r);
  forme.lineTo(x, y + r); forme.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ExtrudeGeometry(forme, {
    depth: Math.max(p - 2 * r, 0.01), bevelEnabled: true,
    bevelThickness: r, bevelSize: r * 0.92, bevelSegments: 3, curveSegments: 6,
  });
  geo.center();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: couleur, roughness: rugosite, metalness: 0 }));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// Visage : fond peau opaque, dessine seulement pour la face avant
function textureVisage(peau, expression) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 210;
  const g = c.getContext('2d');
  g.fillStyle = '#' + peau.toString(16).padStart(6, '0');
  g.fillRect(0, 0, 256, 210);
  g.strokeStyle = g.fillStyle = '#111111';
  g.lineCap = 'round';
  const maireExpr = expression === 'maire';
  const pente = (expression === 'fache' || maireExpr) ? 13 : expression === 'triste' ? -10 : 0;
  const ys = expression === 'surpris' ? 44 : 54;
  g.lineWidth = maireExpr ? 13 : 9;
  for (const [x, sens] of [[87, 1], [169, -1]]) {
    g.beginPath();
    g.moveTo(x - (maireExpr ? 26 : 20), ys - pente * sens);
    g.lineTo(x + (maireExpr ? 26 : 20), ys + pente * sens);
    g.stroke();
  }
  for (const x of [87, 169]) {
    g.fillStyle = '#111111';
    g.beginPath();
    g.ellipse(x, 88, maireExpr ? 16 : 10, maireExpr ? 20 : 14, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(x + (maireExpr ? 5 : 3), maireExpr ? 80 : 80, maireExpr ? 5 : 3, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = '#111111';
  g.lineWidth = 7;
  if (maireExpr) {
    // Grand sourire ouvert du maire : dents blanches, langue rose
    g.fillStyle = '#7a1f1f';
    g.beginPath();
    g.moveTo(88, 132);
    g.quadraticCurveTo(128, 196, 168, 132);
    g.quadraticCurveTo(128, 150, 88, 132);
    g.closePath(); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(94, 135);
    g.quadraticCurveTo(128, 150, 162, 135);
    g.quadraticCurveTo(128, 158, 94, 135);
    g.closePath(); g.fill();
    g.fillStyle = '#f27d8c';
    g.beginPath(); g.ellipse(128, 162, 22, 10, 0, 0, Math.PI * 2); g.fill();
  }
  g.beginPath();
  if (maireExpr) { /* bouche deja dessinee ci-dessus */ }
  else if (expression === 'heros') { g.moveTo(108, 143); g.quadraticCurveTo(132, 164, 156, 136); }
  else if (expression === 'content') { g.moveTo(108, 142); g.quadraticCurveTo(128, 162, 148, 142); }
  else if (expression === 'triste') { g.moveTo(108, 156); g.quadraticCurveTo(128, 136, 148, 156); }
  else if (expression === 'surpris') { g.ellipse(128, 150, 11, 14, 0, 0, Math.PI * 2); g.fill(); }
  else { g.moveTo(110, 150); g.lineTo(146, 150); }
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function tete(peau, expression) {
  const p = mat(peau);
  const face = new THREE.MeshStandardMaterial({ map: textureVisage(peau, expression), roughness: 0.75 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(1.77, 1.5, 1.7), [p, p, p, p, face, p]);
  m.castShadow = true;
  m.userData.matVisage = face;
  return m;
}

function normaliserExpression(e) {
  if (e === 'colere' || e === 'fache') return 'fache';
  if (['heros', 'content', 'triste', 'surpris', 'maire'].includes(e)) return e;
  return 'content';
}

export function creerPersonnage(o = {}) {
  const p = new THREE.Group();
  const c = new THREE.Group();
  // v23 : mesures internes exactes de la reference (tete 1.77x1.5x1.7,
  // torse 2.7x2.85x1.4, bras 1.22x2.55 + main 0.38, jambes 1.3x2.6x1.3),
  // mais echelle interne 0.50 au lieu de 0.42 : a 0.42 les personnages
  // paraissaient trop courts/petits a l'ecran. Proportions inchangees.
  c.scale.setScalar(0.50);
  p.add(c);
  const peau = o.peau ?? CLAIR;
  const haut = o.haut ?? ROUGE;
  const pantalon = o.pantalon ?? haut;
  const cheveux = o.cheveux ?? null;
  const capuche = o.capuche ?? true;
  const expression = normaliserExpression(o.expression ?? o.emotion ?? 'content');
  const jambes = [];
  for (const s of [-1, 1]) {
    const j = new THREE.Group();
    j.position.set(0.68 * s, 2.7, 0);
    boite(j, 1.3, 2.6, 1.3, pantalon, 0, -1.3, 0);
    if (o.coutures) {
      // Coutures claires facon jean : lignes verticales + poches
      for (const dx of [-0.52, 0.52]) boite(j, 0.045, 2.3, 0.03, 0xd8c9a0, dx, -1.35, 0.66);
      boite(j, 0.7, 0.045, 0.03, 0xd8c9a0, 0, -0.42, 0.66);
    }
    boite(j, 1.26, 0.12, 1.34, o.chaussures ?? o.baskets ?? 0xe8a830, 0, -2.64, 0);
    if (o.lacets) {
      // Chaussure noire plus haute, lacets blancs devant
      boite(j, 1.28, 0.34, 1.42, o.chaussures ?? NOIR, 0, -2.5, 0.04);
      for (let i = 0; i < 3; i++) boite(j, 0.72, 0.07, 0.05, BLANC, 0, -2.42 - i * 0.11, 0.76);
      boite(j, 1.3, 0.09, 1.46, 0xd8c9a0, 0, -2.7, 0.04);
    }
    c.add(j); jambes.push(j);
  }
  const torse = boite(c, 2.7, 2.85, 1.4, haut, 0, 4.12, 0);
  if (capuche) {
    boite(c, 2.0, 0.55, 0.5, haut, 0, 5.4, -0.85);
    boite(c, 2.74, 0.28, 1.46, haut, 0, 2.84, 0);
    boite(c, 1.65, 0.7, 0.08, haut, 0, 3.4, 0.74);
    const cordon = haut === BLANC ? GRIS : BLANC;
    for (const s of [-1, 1]) boite(c, 0.08, 0.7, 0.06, cordon, 0.3 * s, 5.1, 0.74);
  }
  const bras = [];
  for (const s of [-1, 1]) {
    const b = new THREE.Group();
    b.position.set(1.98 * s, 5.2, 0);
    boite(b, 1.22, 2.55, 1.35, o.manches ?? haut, 0, -0.93, 0);
    boite(b, 1.18, 0.38, 1.3, peau, 0, -2.39, 0);
    c.add(b); bras.push(b);
  }
  const teteGroupe = new THREE.Group();
  teteGroupe.position.set(0, 6.3, 0);
  c.add(teteGroupe);
  const t = tete(peau, expression);
  teteGroupe.add(t);
  if (cheveux !== null) {
    boite(teteGroupe, 1.87, 0.4, 1.8, cheveux, 0, 0.82, 0);
    boite(teteGroupe, 1.87, 0.8, 0.16, cheveux, 0, 0.3, -0.9);
    if (o.cheveuxLongs) {
      boite(teteGroupe, 1.95, 2.5, 0.35, cheveux, 0, -0.35, -0.95);
      for (const s of [-1, 1]) boite(teteGroupe, 0.3, 2.2, 0.55, cheveux, 0.95 * s, -0.3, 0.65);
    }
    if (o.chignon) boite(teteGroupe, 0.85, 0.65, 0.85, cheveux, 0, 1.3, -0.2);
  }
  if (o.casquette) {
    const cc = o.casquette === true ? ROUGE : o.casquette;
    boite(teteGroupe, 1.92, 0.7, 1.84, cc, 0, 0.9, 0);
    if (!o.bonnet) boite(teteGroupe, 1.45, 0.14, 0.7, cc, 0, 0.65, o.casquetteEnvers ? -1.2 : 1.2);
  }
  if (o.cheveuxCotes) {
    for (const s of [-1, 1]) boite(c, 0.3, 0.9, 1.6, o.cheveuxCotes, 0.98 * s, 6.55, -0.1);
    boite(c, 1.87, 0.9, 0.2, o.cheveuxCotes, 0, 6.55, -0.92);
  }
  if (o.cheveuxMaire) {
    // Cheveux gris/blancs pleins, coiffes en arriere avec volume,
    // cotes gris qui descendent, jamais sur les sourcils/yeux
    const ch = o.cheveuxMaire;
    boite(teteGroupe, 1.95, 0.5, 1.95, ch, 0, 0.95, -0.12);
    const vague = boite(teteGroupe, 1.7, 0.42, 0.9, ch, 0, 1.12, 0.42);
    vague.rotation.x = -0.28;
    boite(teteGroupe, 1.95, 1.15, 0.3, ch, 0, 0.35, -0.92);
    for (const s of [-1, 1]) boite(teteGroupe, 0.34, 1.25, 1.7, ch, 0.98 * s, 0.28, -0.08);
  }
  if (o.barbe) {
    const cb = cheveux ?? GRIS;
    boite(teteGroupe, 1.7, 0.75, 0.3, cb, 0, -0.8, 0.9);
    boite(teteGroupe, 1.0, 0.5, 0.25, cb, 0, -1.35, 0.85);
    boite(teteGroupe, 0.9, 0.14, 0.12, cb, 0, -0.12, 0.9);
  }
  if (o.lunettes) for (const x of [-0.29, 0.29]) {
    for (const dy of [-0.2, 0.2]) boite(teteGroupe, 0.5, 0.06, 0.06, NOIR, x, 0.17 + dy, 0.9);
    for (const dx of [-0.25, 0.25]) boite(teteGroupe, 0.06, 0.46, 0.06, NOIR, x + dx, 0.17, 0.9);
  }
  if (o.police) {
    boite(teteGroupe, 2.15, 0.3, 2.05, o.casquette, 0, 1.3, 0);
    boite(teteGroupe, 0.35, 0.35, 0.08, 0xffd23f, 0, 0.95, 0.96);
    boite(c, 2.74, 0.3, 1.46, NOIR, 0, 2.9, 0);
    boite(c, 0.35, 0.35, 0.06, 0xffd23f, 0.65, 4.8, 0.73);
  }
  if (o.costume) {
    boite(c, 1.1, 1.8, 0.06, 0xffffff, 0, 4.65, 0.73);
    boite(c, 0.42, 1.65, 0.1, 0xe01b1b, 0, 4.55, 0.8);
  }
  if (o.costumeMaire) {
    // Costume bleu vif : chemise blanche, petite cravate rouge,
    // revers, boutons dores, petit pin's drapeau sur la poitrine
    boite(c, 0.95, 1.55, 0.06, 0xffffff, 0, 4.85, 0.73);
    boite(c, 0.3, 1.25, 0.1, 0xe8352e, 0, 4.8, 0.8);
    boite(c, 0.36, 0.3, 0.12, 0xc1271f, 0, 5.48, 0.8);
    for (const s of [-1, 1]) {
      const revers = boite(c, 0.55, 1.5, 0.07, 0x24409e, 0.68 * s, 4.8, 0.74);
      revers.rotation.z = -0.22 * s;
    }
    for (const y of [3.95, 3.45]) {
      const bouton = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.07, 16),
        new THREE.MeshStandardMaterial({ color: 0xf2c14e, roughness: 0.35, metalness: 0.6 })
      );
      bouton.rotation.x = Math.PI / 2;
      bouton.position.set(0, y, 0.74);
      bouton.castShadow = true;
      c.add(bouton);
    }
    // Pin's drapeau (bleu-blanc-rouge) sur sa poitrine gauche
    boite(c, 0.13, 0.2, 0.05, 0x24409e, 0.82, 5.05, 0.75);
    boite(c, 0.13, 0.2, 0.05, 0xffffff, 0.95, 5.05, 0.75);
    boite(c, 0.13, 0.2, 0.05, 0xe8352e, 1.08, 5.05, 0.75);
  }
  if (o.docteur) {
    boite(c, 0.85, 2.7, 0.06, 0x8fc3ee, 0, 4.15, 0.72);
    for (const s of [-1, 1]) {
      boite(c, 1.25, 1.4, 0.1, BLANC, 0.72 * s, 2.0, 0.68);
      boite(c, 0.1, 1.3, 0.08, 0x333333, 0.55 * s, 4.9, 0.78);
    }
    boite(c, 0.3, 0.3, 0.12, 0x777777, 0.55, 4.15, 0.8);
  }
  if (o.tablier) {
    boite(c, 1.9, 3.4, 0.08, o.tablier, 0, 3.3, 0.76);
    for (const s of [-1, 1]) boite(c, 0.16, 0.7, 0.08, o.tablier, 0.7 * s, 5.25, 0.76);
  }
  if (o.gilet) for (const s of [-1, 1]) boite(c, 1.0, 2.5, 0.08, o.gilet, 0.83 * s, 4.15, 0.73);
  if (o.robe) boite(c, 2.8, 1.5, 1.45, haut, 0, 2.1, 0);
  if (o.bebe) {
    const b = new THREE.Group();
    b.position.set(1.5, 4.0, 1.25);
    boite(b, 0.9, 1.0, 0.7, 0x9fd0f5, 0, 0, 0);
    for (const s of [-1, 1]) boite(b, 0.35, 0.6, 0.45, 0x9fd0f5, 0.25 * s, -0.75, 0.1);
    const tb = tete(CLAIR, 'content');
    tb.scale.setScalar(0.55);
    tb.position.set(0, 0.92, 0);
    b.add(tb); c.add(b);
    bras[1].rotation.x = -0.7;
  }
  if (o.canne) {
    boite(c, 0.18, 2.9, 0.18, CHATAIN, -2.0, 1.45, 0.8);
    boite(c, 0.55, 0.18, 0.18, CHATAIN, -1.82, 2.9, 0.8);
  }
  const tailles = { enfant: 0.95, jeune: 1.4, adulte: 1.4, vieux: 1.35 };
  // index.html force ensuite scale 1,4 sur les 3 principaux : compensation
  // interne uniquement si une taille speciale est demandee.
  if (o.taille) c.scale.setScalar(0.50 * o.taille / 1.4);
  p.scale.setScalar(o.taille ?? tailles[o.age ?? 'jeune']);
  p.userData.bras = bras;
  p.userData.jambes = jambes;
  p.userData.brasG = bras[0]; p.userData.brasD = bras[1];
  p.userData.jambeG = jambes[0]; p.userData.jambeD = jambes[1];
  p.userData.tete = teteGroupe;
  p.userData.torse = torse;
  p.userData.matVisage = t.userData.matVisage;
  p.userData.peau = peau;
  p.userData.expression = expression;
  p.userData.emotion = expression;
  p.userData.age = o.age ?? 'jeune';
  p.userData.baseY = 0;
  return p;
}

export const FICHES = {
  heros:    { haut: 0x1877e8, pantalon: 0x1765b5, peau: MAT, casquette: 0x1877e8, cheveux: NOIR },
  voisine:  { haut: 0xf48fc0, cheveux: CHATAIN, cheveuxLongs: true },
  ami:      { haut: 0x179a35, pantalon: 0x0f6b2c, casquette: NOIR, casquetteEnvers: true, cheveux: NOIR },
  voisin1:  { haut: 0xffcc00, pantalon: NOIR, peau: BRUN },
  enfant1:  { age: 'enfant', haut: 0xff7a0e, casquette: 0xff7a0e, cheveux: CHATAIN },
  voisin2:  { haut: 0x8b35c8, pantalon: 0x172255 },
  voisin3:  { haut: 0x999999, pantalon: 0x6d6d6d, casquette: 0x888888, cheveux: CHATAIN },
  voisine2: { haut: BLANC, pantalon: 0x9cc2ee, peau: MAT, cheveux: NOIR, cheveuxLongs: true },
  voisin4:  { haut: 0x11a8e8, pantalon: NOIR, casquette: NOIR, cheveux: NOIR },
  voisine3: { haut: 0xd4249a, pantalon: 0x4a1764, peau: BRUN, cheveux: NOIR, cheveuxLongs: true },
  voisin5:  { haut: 0xff7a0e, pantalon: CHATAIN, casquette: CHATAIN, cheveux: CHATAIN },
  voisin6:  { haut: 0x6cc81c, pantalon: 0x2b4568, peau: MAT, chaussures: BLANC },
  mechant:  { haut: 0x1c1c1c, expression: 'fache' },
  policier: { age: 'adulte', haut: 0x123c9c, casquette: 0x123c9c, police: true, capuche: false, chaussures: NOIR },
  // Principal : hoodie, pantalon et casquette rouges, peau claire, heros.
  // Pantalon rouge un peu plus fonce que le hoodie pour que les longues
  // jambes se lisent (rouge sur rouge identique les faisait paraitre courtes).
  principal:{ haut: ROUGE, pantalon: 0xc1271f, peau: CLAIR, casquette: ROUGE, expression: 'heros' },
  docteur:  { age: 'adulte', haut: BLANC, docteur: true, capuche: false },
  // Maire (reference envoyee par Julo le 2026-12-26) : cheveux gris pleins
  // coiffes en arriere, visage expressif dominant, costume bleu vif,
  // petite cravate rouge, boutons dores, pin's drapeau, pantalon bleu
  // coutures facon jean, chaussures noires lacets blancs. Meme taille 1,4.
  maire: { age: 'adulte', haut: 0x2e4fc4, pantalon: 0x2e4a9e, peau: 0xffc9a0, costumeMaire: true, coutures: true, lacets: true, capuche: false, chaussures: 0x151515, cheveuxMaire: 0xd9d9de, taille: 1.4, expression: 'maire' },
  voisine4: { haut: 0xf4606c, pantalon: BLANC, cheveux: 0xf2c14e, cheveuxLongs: true },
  maitre:   { age: 'adulte', haut: 0x8db8ea, pantalon: 0x172255, cheveux: CHATAIN, lunettes: true, capuche: false },
  commercant:{ age: 'adulte', haut: BLANC, pantalon: CHATAIN, peau: MAT, cheveux: CHATAIN, tablier: 0x238c32, capuche: false },
  maman:    { age: 'adulte', haut: 0xf5a0c8, cheveux: CHATAIN, cheveuxLongs: true, robe: true, bebe: true, capuche: false },
  enfant2:  { age: 'enfant', haut: 0xbb99e0, cheveux: 0xc0391b, cheveuxLongs: true },
  voisin7:  { haut: 0x0f9e9a, pantalon: 0xe6d2ad, peau: MAT, casquette: NOIR, bonnet: true },
  voisin8:  { haut: 0x172a52, pantalon: 0xb81f1f, casquette: BLANC, cheveux: CHATAIN },
  enfant3:  { age: 'enfant', haut: BLANC, pantalon: 0x28598f, peau: MAT, casquette: 0x1f8a3a, cheveux: NOIR },
  vieux:    { age: 'vieux', haut: BLANC, pantalon: CHATAIN, gilet: 0x7a3f20, cheveux: GRIS, barbe: true, canne: true, capuche: false },
  vieille:  { age: 'vieux', haut: 0x8a3fb8, cheveux: GRIS, chignon: true, robe: true, capuche: false, chaussures: 0x8a3fb8 },
  voisin9:  { haut: 0xc2b074, pantalon: NOIR, cheveux: CHATAIN },
  voisine5: { haut: 0x8db8ea, pantalon: BLANC, cheveux: NOIR, cheveuxLongs: true },
  voisin10: { haut: 0xb52a1c, pantalon: 0x3c3c3c, peau: MAT, cheveux: CHATAIN }
};

export const personnages = Object.fromEntries(
  Object.entries(FICHES).map(([nom, fiche]) => {
    const p = creerPersonnage(fiche);
    p.name = nom;
    return [nom, p];
  })
);

export const principal = () => creerPersonnage(FICHES.principal);
export const heros = (emotion = 'content') =>
  creerPersonnage({ ...FICHES.heros, expression: normaliserExpression(emotion) });
// Maire expressif dominant : on garde l'expression 'maire' de sa fiche
// (index.html l'appelait encore avec 'colere').
export const maire = () => creerPersonnage(FICHES.maire);

export const { policier, docteur, vieux, vieille, enfant1, voisine, mechant } = personnages;
export const enfant = enfant1;

export function voisins() {
  const noms = ['enfant1', 'vieux', 'voisine', 'ami', 'voisine2', 'enfant2', 'vieille', 'voisin6'];
  return noms.map((nom) => {
    const interieur = creerPersonnage(FICHES[nom]);
    interieur.name = nom;
    interieur.scale.setScalar(interieur.scale.x / 1.4);
    const p = new THREE.Group();
    p.name = nom;
    p.add(interieur);
    p.userData = { ...interieur.userData, baseY: 0, personnage: interieur };
    return p;
  });
}

export function definirEmotion(perso, emotion) {
  const u = perso.userData;
  const expression = normaliserExpression(emotion);
  if (!u.matVisage || u.expression === expression) return;
  const ancienne = u.matVisage.map;
  u.matVisage.map = textureVisage(u.peau, expression);
  u.matVisage.needsUpdate = true;
  if (ancienne) ancienne.dispose();
  u.expression = expression;
  u.emotion = expression;
}

const baseY = (p) => p.userData.baseY || 0;

export function animerMarche(perso, temps, vitesse = 7.5) {
  const u = perso.userData;
  const s = Math.sin(temps * vitesse);
  u.brasG.rotation.x = s * 0.65;
  u.brasD.rotation.x = -s * 0.65;
  u.brasG.rotation.z = -0.01 - Math.abs(s) * 0.02;
  u.brasD.rotation.z = 0.01 + Math.abs(s) * 0.02;
  u.jambeG.rotation.x = -s * 0.68;
  u.jambeD.rotation.x = s * 0.68;
  perso.position.y = baseY(perso) + Math.abs(Math.cos(temps * vitesse)) * 0.09;
  perso.rotation.z = s * 0.035;
  perso.rotation.x = 0.05;
  u.tete.rotation.z = -s * 0.04;
  u.tete.rotation.y = s * 0.06;
}

export function animerParole(perso, temps) {
  const u = perso.userData;
  u.jambeG.rotation.x *= 0.8; u.jambeD.rotation.x *= 0.8;
  perso.position.y = baseY(perso) + Math.abs(Math.sin(temps * 3.2)) * 0.035;
  perso.rotation.z = Math.sin(temps * 1.8) * 0.025;
  perso.rotation.x = 0;
  u.tete.rotation.z = Math.sin(temps * 2.6) * 0.07;
  u.tete.rotation.x = Math.sin(temps * 4.4) * 0.055;
  u.tete.rotation.y = Math.sin(temps * 1.4) * 0.14;
  u.brasD.rotation.x = -0.62 + Math.sin(temps * 4.4) * 0.3;
  u.brasD.rotation.z = 0.05 + Math.sin(temps * 2.2) * 0.05;
  u.brasG.rotation.x = -0.45 + Math.cos(temps * 3.7) * 0.26;
  u.brasG.rotation.z = -0.05 + Math.cos(temps * 2.0) * 0.05;
}

export function animerIdle(perso, temps) {
  const u = perso.userData;
  const souffle = Math.sin(temps * 1.9);
  u.torse.scale.set(1 + souffle * 0.012, 1 + souffle * 0.016, 1);
  perso.position.y = baseY(perso) + souffle * 0.018;
  perso.rotation.z = Math.sin(temps * 0.9) * 0.015;
  perso.rotation.x = 0;
  u.brasG.rotation.x = Math.sin(temps * 1.9) * 0.07;
  u.brasD.rotation.x = -Math.sin(temps * 1.9) * 0.07;
  u.brasG.rotation.z = -0.01; u.brasD.rotation.z = 0.01;
  u.jambeG.rotation.x = 0; u.jambeD.rotation.x = 0;
  u.tete.rotation.y = Math.sin(temps * 0.55) * 0.22;
  u.tete.rotation.z = Math.sin(temps * 1.1) * 0.03;
  u.tete.rotation.x = 0;
}

export function animerPointer(perso, temps) {
  const u = perso.userData;
  animerIdle(perso, temps);
  u.brasD.rotation.x = -1.52 + Math.sin(temps * 5) * 0.07;
  u.brasD.rotation.z = 0.12;
  u.tete.rotation.y = 0.18;
  u.tete.rotation.x = -0.06;
}

export function animerSaluer(perso, temps) {
  const u = perso.userData;
  animerIdle(perso, temps);
  u.brasD.rotation.x = -0.25;
  u.brasD.rotation.z = 2.55 + Math.sin(temps * 7) * 0.42;
  u.tete.rotation.z = Math.sin(temps * 3.5) * 0.06;
}

export function animerSauter(perso, temps) {
  const u = perso.userData;
  const phase = temps - Math.floor(temps);
  const saut = Math.sin(phase * Math.PI);
  perso.position.y = baseY(perso) + saut * 1.05;
  perso.rotation.x = -saut * 0.08;
  perso.rotation.z = 0;
  u.brasG.rotation.x = -2.5 * saut; u.brasD.rotation.x = -2.5 * saut;
  u.brasG.rotation.z = -0.12 - saut * 0.45; u.brasD.rotation.z = 0.12 + saut * 0.45;
  u.jambeG.rotation.x = -0.55 * saut; u.jambeD.rotation.x = 0.35 * saut;
  u.tete.rotation.x = -0.14 * saut;
}

export function animerDanser(perso, temps) {
  const u = perso.userData;
  const s = Math.sin(temps * 6.4), c = Math.cos(temps * 6.4);
  perso.position.y = baseY(perso) + Math.abs(s) * 0.16;
  perso.rotation.z = s * 0.09;
  perso.rotation.y = Math.sin(temps * 3.2) * 0.3;
  u.brasG.rotation.x = -2.2 + s * 0.8;
  u.brasD.rotation.x = -2.2 - s * 0.8;
  u.brasG.rotation.z = -0.4 + c * 0.3;
  u.brasD.rotation.z = 0.4 - c * 0.3;
  u.jambeG.rotation.x = s * 0.45;
  u.jambeD.rotation.x = -s * 0.45;
  u.tete.rotation.z = c * 0.12;
  u.tete.rotation.y = s * 0.2;
}
