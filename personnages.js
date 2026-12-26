// personnages.js v21 - Ma Ville 3D
// Physique de l'image de référence, pour TOUS les personnages
// (code et dimensions donnés par Julo le 2026-12-26, complétés ici).
// Personnage trapu, hauteur totale 3,00, sol y=0 :
//   Basket 0,50x0,20x0,75 y0,10 | Jambe 0,52x0,75x0,55 y0,55
//   x=-0,32/+0,32 | Torse 1,45x1,00x0,75 y1,40 (plus large que haut)
//   Bras 0,55x0,90x0,55 y1,45 x=-1,00/+1,00 (très épais, courts,
//   collés au torse) | Main 0,48x0,22x0,50 y0,92
//   Tête très large 1,10x0,95x0,95 y2,40, visage seulement devant,
//   peau claire jamais de la couleur du vêtement
//   Cheveux/casquette 1,18x0,35x1,02 y2,95, jamais sur les yeux.
// Expressions : 'heros' (principal, sourcils droits, sourire confiant,
// ce n'est PAS un méchant), 'fache' (maire, sourcils penchés, bouche
// droite), 'content' (héros bleu et voisins, visages variés).
// v21 (code de Julo) : sourcils épais, yeux PETITS, bouche PETITE,
// cheveux/casquette au-dessus des sourcils, jamais sur les yeux.
// Âges (option age, code de Julo 2026-12-26) : même physique de base,
// enfant petit grosse tête, jeune grand comme le principal, adulte,
// vieux plus petit courbé avec canne. Voir le bloc ages en bas de
// creerPersonnage. index.html réapplique setScalar(1.4) sur le groupe
// retourné : la taille d'âge est donc portée par un groupe intérieur
// (corps) à taille/1,4, pour que le total reste exactement la taille
// d'âge (jeune = 1,4, enfant = 0,85...) sans double scale.
// Personnages originaux de Julo, jamais copiés des références.

import * as THREE from 'three';

// ---------- Outils (base du code de Julo) ----------

function boite(l, h, p, couleur, x, y, z) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(l, h, p),
    new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.52, metalness: 0 })
  );
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

const materiau = (couleur, rugosite = 0.5) =>
  new THREE.MeshStandardMaterial({ color: couleur, roughness: rugosite, metalness: 0 });

// Bloc aux coins légèrement arrondis, mêmes dimensions que la boîte.
// (Utilisé aussi par ville.js : ne pas retirer cet export.)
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
  const m = new THREE.Mesh(geo, materiau(couleur, rugosite));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

function boule(rayon, couleur, sx = 1, sy = 1, sz = 1, rugosite = 0.55) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(rayon, 24, 18), materiau(couleur, rugosite));
  m.scale.set(sx, sy, sz);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// Calotte arrondie (casquette qui épouse le dessus de la tête).
function calotte(rayon, couleur, theta = Math.PI * 0.52, rugosite = 0.55) {
  const geo = new THREE.SphereGeometry(rayon, 28, 18, 0, Math.PI * 2, 0, theta);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    color: couleur, roughness: rugosite, metalness: 0, side: THREE.DoubleSide,
  }));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

function textureCanvas(w, h, dessiner) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  dessiner(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// ---------- Visage (code de Julo) ----------
// 'fache' : sourcils penchés, bouche droite.
// 'heros' : sourcils droits, petit sourire confiant.
// 'content' : sourcils droits, sourire.
// Anciens noms acceptés : 'colere' -> 'fache', 'neutre' -> 'content'.
function normaliserExpression(expression) {
  if (expression === 'colere') return 'fache';
  if (expression === 'neutre' || !expression) return 'content';
  return expression;
}

function textureVisage(peau, expression) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#' + peau.toString(16).padStart(6, '0');
  g.fillRect(0, 0, 256, 256); // fond peau, jamais transparent
  g.fillStyle = '#111111';

  // sourcils epais
  if (expression === 'fache') {
    g.save(); g.translate(82, 88); g.rotate(0.40); g.fillRect(-36, -8, 72, 16); g.restore();
    g.save(); g.translate(174, 88); g.rotate(-0.40); g.fillRect(-36, -8, 72, 16); g.restore();
  } else {
    g.fillRect(46, 80, 72, 16);
    g.fillRect(138, 80, 72, 16);
  }
  // yeux petits
  g.fillRect(74, 108, 17, 26);
  g.fillRect(165, 108, 17, 26);
  // bouche petite
  g.lineWidth = 8; g.strokeStyle = '#111111'; g.lineCap = 'round';
  g.beginPath();
  if (expression === 'heros') g.arc(128, 176, 22, 0.20 * Math.PI, 0.80 * Math.PI);
  else if (expression === 'fache') { g.moveTo(108, 194); g.lineTo(148, 194); }
  else g.arc(128, 180, 18, 0.20 * Math.PI, 0.80 * Math.PI);
  g.stroke();

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- Détails de vêtements (plan transparent sur le torse large) ----------
function textureTorse(type) {
  return textureCanvas(512, 352, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const sombre = 'rgba(0,0,0,0.20)', clair = 'rgba(255,255,255,0.25)';
    const grad = g.createLinearGradient(0, h * 0.55, 0, h);
    grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, 'rgba(0,0,0,0.16)');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);

    if (type === 'hoodie-rouge' || type === 'hoodie-bleu') {
      const cordon = type === 'hoodie-rouge' ? '#ffffff' : '#ffd23f';
      g.fillStyle = sombre; g.beginPath(); g.ellipse(256, 20, 120, 40, 0, 0, Math.PI); g.fill();
      g.strokeStyle = cordon; g.lineWidth = 16; g.lineCap = 'round';
      for (const x of [206, 306]) {
        g.beginPath(); g.moveTo(x, 36); g.quadraticCurveTo(x - 6, 96, x, 136); g.stroke();
        g.fillStyle = cordon; g.beginPath(); g.ellipse(x, 150, 14, 18, 0, 0, Math.PI * 2); g.fill();
      }
      if (type === 'hoodie-bleu') {
        g.fillStyle = 'rgba(255,210,63,0.9)';
        const etoile = (cx, cy, r) => {
          g.beginPath();
          for (let i = 0; i < 10; i++) {
            const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
            const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
            i ? g.lineTo(px, py) : g.moveTo(px, py);
          }
          g.closePath(); g.fill();
        };
        etoile(256, 196, 40); etoile(122, 156, 18); etoile(394, 160, 16);
        etoile(146, 246, 14); etoile(374, 248, 14);
      }
      // Poche kangourou
      g.fillStyle = sombre;
      g.beginPath();
      g.moveTo(146, 352); g.lineTo(176, 262); g.lineTo(336, 262); g.lineTo(366, 352); g.closePath(); g.fill();
      g.strokeStyle = clair; g.lineWidth = 8;
      g.beginPath(); g.moveTo(176, 262); g.lineTo(336, 262); g.stroke();
    } else if (type === 'costume') {
      // Chemise blanche en V, revers, cravate rouge, boutons, pochette
      g.fillStyle = '#ffffff';
      g.beginPath(); g.moveTo(176, 0); g.lineTo(336, 0); g.lineTo(256, 238); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.10)';
      g.beginPath(); g.moveTo(176, 0); g.lineTo(256, 238); g.lineTo(196, 238); g.lineTo(120, 48); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(336, 0); g.lineTo(256, 238); g.lineTo(316, 238); g.lineTo(392, 48); g.closePath(); g.fill();
      g.fillStyle = '#d81f2a';
      g.beginPath(); g.moveTo(232, 6); g.lineTo(280, 6); g.lineTo(268, 52); g.lineTo(244, 52); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(244, 52); g.lineTo(268, 52); g.lineTo(282, 190); g.lineTo(256, 226); g.lineTo(230, 190); g.closePath(); g.fill();
      g.fillStyle = '#3a3a44';
      for (const y of [262, 308]) { g.beginPath(); g.arc(256, y, 12, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#ffffff'; g.fillRect(392, 134, 52, 18);
    } else if (type === 'policier') {
      g.fillStyle = sombre; g.fillRect(0, 238, w, 24);
      g.fillStyle = '#ffd23f'; g.fillRect(226, 230, 60, 40);
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 20 : 44;
        const px = 140 + Math.cos(a) * rr, py = 112 + Math.sin(a) * rr;
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.closePath(); g.fill();
      g.strokeStyle = clair; g.lineWidth = 10;
      g.beginPath(); g.moveTo(256, 16); g.lineTo(256, 238); g.stroke();
      g.fillStyle = '#ffffff';
      for (const y of [64, 120, 176]) { g.beginPath(); g.arc(256, y, 10, 0, Math.PI * 2); g.fill(); }
    } else if (type === 'docteur') {
      g.fillStyle = '#e02040';
      g.fillRect(228, 76, 56, 136); g.fillRect(188, 116, 136, 56);
      g.strokeStyle = '#33404f'; g.lineWidth = 15; g.lineCap = 'round';
      g.beginPath(); g.arc(256, 24, 106, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
      g.beginPath(); g.moveTo(352, 76); g.quadraticCurveTo(388, 168, 346, 238); g.stroke();
      g.fillStyle = '#9fb6c9'; g.beginPath(); g.arc(342, 254, 27, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#33404f'; g.beginPath(); g.arc(342, 254, 14, 0, Math.PI * 2); g.fill();
    } else if (type === 'boulanger') {
      g.fillStyle = '#ffffff';
      g.beginPath(); g.moveTo(150, 72); g.lineTo(362, 72); g.lineTo(392, 352); g.lineTo(120, 352); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.15)'; g.lineWidth = 8; g.stroke();
      g.strokeStyle = '#e8b04b'; g.lineWidth = 13;
      g.beginPath(); g.moveTo(196, 72); g.lineTo(226, 8); g.moveTo(316, 72); g.lineTo(286, 8); g.stroke();
      g.fillStyle = '#e8a94b';
      g.beginPath(); g.ellipse(256, 216, 70, 40, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#b97a26'; g.lineWidth = 8;
      for (const dx of [-36, 0, 36]) { g.beginPath(); g.moveTo(256 + dx - 13, 196); g.lineTo(256 + dx + 13, 218); g.stroke(); }
    } else if (type === 'rayures') {
      g.fillStyle = 'rgba(255,255,255,0.85)';
      for (let y = 56; y < h; y += 76) g.fillRect(0, y, w, 30);
    } else if (type === 'fleurs') {
      for (const [cx, cy, c] of [[120, 104, '#ffffff'], [256, 168, '#ffe66d'], [392, 104, '#ffffff'], [180, 264, '#ffd1e8'], [340, 268, '#ffffff']]) {
        g.fillStyle = c;
        for (let i = 0; i < 5; i++) {
          const a = i * Math.PI * 2 / 5;
          g.beginPath(); g.ellipse(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24, 20, 20, 0, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = '#ff9f1a'; g.beginPath(); g.arc(cx, cy, 14, 0, Math.PI * 2); g.fill();
      }
    } else { // boutons simples
      g.strokeStyle = sombre; g.lineWidth = 10;
      g.beginPath(); g.moveTo(256, 12); g.lineTo(256, h); g.stroke();
      g.fillStyle = '#ffffff';
      for (let y = 68; y < h - 24; y += 68) { g.beginPath(); g.arc(256, y, 13, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = sombre; g.fillRect(70, 238, 96, 66); g.fillRect(346, 238, 96, 66);
    }
  });
}

// ---------- Coiffures, adaptées à la tête très large ----------
// Tête centre local y=0, dessus y=+0,475. Cheveux/casquette fiche :
// 1,18 x 0,35 x 1,02, centre y2,95 (local +0,55), jamais sur les yeux.
function ajouterCoiffure(teteGroupe, o) {
  const { cheveux, coiffure, accessoire, haut } = o;
  if (accessoire === 'casquette' || accessoire === 'policier' || o.casquette) {
    const couleur = accessoire === 'policier' ? 0x0a1e5e : (o.casquetteCouleur ?? haut);
    const dome = calotte(0.59, couleur, Math.PI / 2, 0.5);
    dome.scale.set(1, 0.35 / 0.59, 1.02 / 1.18);
    dome.position.set(0, 0.375, -0.01); // base y2,775, sommet y3,125
    // Visière du code de Julo : 0,95 x 0,08 x 0,55, y2,82, z0,72
    const visiere = boite(0.95, 0.08, 0.55,
      accessoire === 'policier' ? 0x11131c : couleur, 0, 0.42, 0.72);
    teteGroupe.add(dome, visiere);
    if (accessoire === 'casquette') {
      const bouton = boule(0.08, 0xffd23f, 1, 0.7, 1); bouton.position.set(0, 0.72, -0.03);
      const etoileTex = textureCanvas(256, 256, (g) => {
        g.clearRect(0, 0, 256, 256); g.fillStyle = '#ffd23f'; g.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 34 : 78;
          const px = 128 + Math.cos(a) * rr, py = 128 + Math.sin(a) * rr;
          i ? g.lineTo(px, py) : g.moveTo(px, py);
        }
        g.closePath(); g.fill();
      });
      const etoile = new THREE.Mesh(
        new THREE.PlaneGeometry(0.3, 0.3),
        new THREE.MeshStandardMaterial({ map: etoileTex, transparent: true, roughness: 0.5 })
      );
      etoile.position.set(0, 0.5, 0.56); etoile.rotation.x = -0.35;
      teteGroupe.add(bouton, etoile);
    }
    return;
  }
  if (coiffure === 'maire') {
    // Cheveux gris sur les côtés et le dos, dessus dégarni propre
    for (const s of [-1, 1]) {
      const cote = boule(0.34, cheveux, 0.32, 0.95, 1.05);
      cote.position.set(s * 0.56, 0.02, -0.06);
      teteGroupe.add(cote);
    }
    const dos = boule(0.55, cheveux, 1.0, 0.78, 0.4);
    dos.position.set(0, 0.08, -0.42);
    teteGroupe.add(dos);
    return;
  }
  if (coiffure === 'aucune') return;
  // Cheveux fiche : boîte 1,18 x 0,35 x 1,02, centre y2,95
  const dessus = blocArrondi(1.18, 0.35, 1.02, cheveux, 0.14, 0.55);
  dessus.position.set(0, 0.55, 0);
  teteGroupe.add(dessus);
  if (coiffure === 'long') {
    const dos = blocArrondi(1.08, 1.35, 0.26, cheveux, 0.12, 0.55);
    dos.position.set(0, -0.3, -0.5);
    teteGroupe.add(dos);
    for (const s of [-1, 1]) {
      const cote = blocArrondi(0.24, 1.0, 0.8, cheveux, 0.1, 0.55);
      cote.position.set(s * 0.56, -0.16, 0);
      teteGroupe.add(cote);
    }
  } else if (coiffure === 'chignon') {
    const bun = boule(0.26, cheveux, 1, 0.92, 1);
    bun.position.set(0, 0.78, -0.3);
    teteGroupe.add(bun);
  }
}

// ---------- Personnage : physique trapu pour TOUS ----------
export function creerPersonnage(o = {}) {
  const peau = o.peau ?? 0xf2c79b;
  const haut = o.haut ?? 0xe02020;
  const pantalon = o.pantalon ?? o.bas ?? 0x222244;
  const baskets = o.baskets ?? o.chaussures ?? 0xffffff;
  const cheveux = o.cheveux ?? 0x14100e;
  const expression = normaliserExpression(o.expression ?? o.emotion ?? 'content');
  const taille = o.taille ?? 1;
  const p = new THREE.Group();
  const corps = new THREE.Group(); // porte la taille d'âge (voir bas)
  p.add(corps);

  // Jambes courtes et épaisses + baskets (groupes pivot hanche
  // pour la marche, dimensions de Julo inchangées)
  const creerJambe = (s) => {
    const jambe = new THREE.Group();
    jambe.position.set(0.32 * s, 0.925, 0);
    const pant = blocArrondi(0.52, 0.75, 0.55, pantalon, 0.07, 0.55);
    pant.position.set(0, 0.55 - 0.925, 0);
    const basket = blocArrondi(0.50, 0.20, 0.75, baskets, 0.06, 0.42);
    basket.position.set(0, 0.10 - 0.925, 0.08);
    jambe.add(pant, basket);
    return jambe;
  };
  const jambeG = creerJambe(-1), jambeD = creerJambe(1);
  corps.add(jambeG, jambeD);

  // Torse très large et épais, plus large que haut
  const torseMesh = blocArrondi(1.45, 1.00, 0.75, haut, 0.09, 0.52);
  torseMesh.position.set(0, 1.40, 0);
  corps.add(torseMesh);
  if (o.torse) {
    const details = new THREE.Mesh(
      new THREE.PlaneGeometry(1.38, 0.95),
      new THREE.MeshStandardMaterial({ map: textureTorse(o.torse), transparent: true, roughness: 0.52 })
    );
    details.position.set(0, 1.40, 0.382);
    corps.add(details);
  } else {
    if (o.poche) corps.add(boite(0.75, 0.38, 0.06, haut, 0, 1.12, 0.40));
    if (o.cordons) for (const s of [-1, 1])
      corps.add(boite(0.07, 0.42, 0.04, 0xffffff, 0.16 * s, 1.62, 0.40));
  }
  if (o.cravate) {
    corps.add(boite(0.16, 0.62, 0.05, 0xd81f2a, 0, 1.52, 0.40));
  }
  // Capuche dans le dos (code de Julo : 0,85x0,55x0,28, y1,72, z-0,50)
  if (o.capuche) corps.add(boite(0.85, 0.55, 0.28, haut, 0, 1.72, -0.50));

  // Bras très épais et courts, collés au torse, groupes pour animer
  const creerBras = (s) => {
    const b = new THREE.Group();
    b.position.set(1.00 * s, 1.82, 0);
    const manche = blocArrondi(0.55, 0.90, 0.55, haut, 0.09, 0.52);
    manche.position.set(0, -0.37, 0);
    const main = blocArrondi(0.48, 0.22, 0.50, peau, 0.07, 0.45);
    main.position.set(0, -0.90, 0);
    b.add(manche, main);
    b.rotation.z = s * 0.01; // collé au torse au repos
    return b;
  };
  const brasG = creerBras(-1), brasD = creerBras(1);
  corps.add(brasG, brasD);

  // Tête très large, visage seulement devant, peau jamais colorée.
  // Code de Julo v21, dans un groupe à y2,40 pour garder le scale
  // tête par âge et les animations (tête locale y=0 = centre y2,40).
  const teteGroupe = new THREE.Group();
  teteGroupe.position.y = 2.40;
  // tete large, visage seulement sur la face avant (+z)
  const matPeau = new THREE.MeshStandardMaterial({ color: peau });
  const matVisage = new THREE.MeshStandardMaterial({
    map: textureVisage(peau, expression) // expression normalisée : 'heros'/'fache'/'content'
  });
  const tete = new THREE.Mesh(
    new THREE.BoxGeometry(1.10, 0.95, 0.95),
    [matPeau, matPeau, matPeau, matPeau, matVisage, matPeau]
  );
  tete.position.set(0, 0, 0); // centre y2,40 via teteGroupe
  tete.castShadow = true;
  teteGroupe.add(tete);
  // cheveux / casquette : au-dessus des sourcils (voir ajouterCoiffure,
  // boîte 1,18x0,35x1,02 centre y2,95, visière y2,82 z0,72)
  ajouterCoiffure(teteGroupe, { ...o, cheveux, haut });
  corps.add(teteGroupe);

  // Âges (code de Julo, juste avant le return) : même physique de
  // base, seule la taille et la tête changent selon l'âge.
  const ages = {
    enfant: { taille: 0.85, tete: 1.15 }, // petit, grosse tete
    jeune:  { taille: 1.40, tete: 1.00 }, // grand, comme le principal
    adulte: { taille: 1.35, tete: 0.95 },
    vieux:  { taille: 1.20, tete: 0.95 }  // plus petit, courbe
  };
  const a = ages[o.age ?? 'jeune'];
  teteGroupe.scale.setScalar(a.tete);
  // index.html réapplique p.scale.setScalar(1.4) à tous : on met donc
  // le groupe retourné à 1,4 et le corps intérieur à taille/1,4, le
  // total vaut exactement a.taille (pas de double scale, principal
  // jeune toujours grand à 1,4 comme avant).
  corps.scale.setScalar((a.taille * taille) / 1.4);
  p.scale.setScalar(1.4);
  if (o.age === 'vieux') {
    corps.rotation.x = 0.12; // dos courbe (intérieur : les animations
    // écrivent p.rotation, la courbure n'est donc pas effacée)
    corps.position.y = 0.07; // compense la rotation, pieds au sol
    corps.add(boite(0.07, 1.15, 0.07, 0x775522, 1.05, 0.58, 0.25)); // canne
  }
  p.userData = {
    brasG, brasD, jambeG, jambeD, tete: teteGroupe, torse: torseMesh,
    matVisage, peau, emotion: expression, expression, baseY: 0, taille,
    age: o.age ?? 'jeune', trapu: true,
  };
  return p;
}

// ---------- Les personnages ----------
// Principal : le héros de l'action, PAS méchant, PAS en colère.
// Casquette rouge, hoodie rouge poche + cordons + capuche,
// pantalon noir, baskets blanches, sourire confiant.
export const principal = () => creerPersonnage({
  age: 'jeune', expression: 'heros', haut: 0xe02020, pantalon: 0x17171c,
  baskets: 0xffffff, cheveux: 0xe02020, casquette: true,
  torse: 'hoodie-rouge', capuche: true,
});
// Héros bleu : même physique trapu, casquette bleue, étoiles jaunes.
export const heros = (emotion = 'content') => creerPersonnage({
  age: 'jeune', expression: emotion, haut: 0x2266e8, pantalon: 0x173a7d,
  baskets: 0xffd23f, cheveux: 0x1c1410, accessoire: 'casquette',
  torse: 'hoodie-bleu', capuche: true,
});
// Maire : même physique trapu, costume noir, cravate rouge,
// cheveux gris, visage fâché.
export const maire = (emotion = 'fache') => creerPersonnage({
  age: 'adulte', expression: emotion, haut: 0x17171f, pantalon: 0x17171f,
  baskets: 0x2a1a12, cheveux: 0xb8b8c0, coiffure: 'maire',
  torse: 'costume',
});

export function voisins() {
  return [
    creerPersonnage({ age: 'adulte', haut: 0x8a4dff, pantalon: 0x5a2d99, cheveux: 0xe8e8ee, coiffure: 'chignon', torse: 'fleurs' }), // mamie
    creerPersonnage({ age: 'adulte', haut: 0x0a2a8a, pantalon: 0x0a1e5e, accessoire: 'policier', coiffure: 'aucune', torse: 'policier' }), // policier
    creerPersonnage({ age: 'adulte', haut: 0xffffff, pantalon: 0x7fc4d8, torse: 'docteur', coiffure: 'long', cheveux: 0x5a3418 }), // docteure
    creerPersonnage({ age: 'adulte', haut: 0xff8c1a, pantalon: 0x226644, cheveux: 0x4a2c14 }), // prof
    creerPersonnage({ age: 'jeune', haut: 0xff4da6, pantalon: 0xffffff, cheveux: 0x14100e, coiffure: 'long', torse: 'fleurs' }), // fille rose
    creerPersonnage({ age: 'adulte', haut: 0x22aa55, pantalon: 0x664422, cheveux: 0xcc7722, coiffure: 'long', torse: 'boulanger' }), // boulangère
    creerPersonnage({ age: 'enfant', haut: 0xffcc00, pantalon: 0x2266dd, baskets: 0xffffff, cheveux: 0x111111 }), // enfant
    creerPersonnage({ age: 'vieux', haut: 0x665544, pantalon: 0x333333, baskets: 0x222222, cheveux: 0xdddddd, peau: 0xc98a5e }), // vieux, canne
  ];
}

// ---------- Émotions & mouvements ----------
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
  // Bras collés au torse, jamais écartés ni traversants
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
  // Gestes des mains en parlant, bras près du torse trapu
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
  const phase = temps - Math.floor(temps); // 1 saut par seconde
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
