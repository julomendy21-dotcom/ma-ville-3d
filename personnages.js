// personnages.js v17 - Ma Ville 3D
// v17 (principal SEULEMENT, demande Julo 2026-12-26) : physique trapu
// de la nouvelle photo 3 vues, hauteur totale 3,00, sol y=0 :
//   Basket 0,50x0,20x0,75 y0,10 | Jambe 0,52x0,75x0,55 y0,55
//   x=-0,32/+0,32 | Torse 1,45x1,00x0,75 y1,40 (plus large que haut)
//   Bras 0,55x0,90x0,55 y1,45 x=-1,00/+1,00 (épais, courts, collés)
//   Main 0,48x0,22x0,50 y0,92 | Tête 1,10x0,95x0,95 y2,40
//   Casquette rouge 1,18x0,35x1,02 y2,95 | Sourcils épais penchés
//   y2,58, yeux y2,42 x=-0,20/+0,20, bouche droite y2,12.
//   Identité gardée : hoodie rouge, pantalon noir, baskets blanches,
//   peau claire. Héros, maire et voisins INCHANGÉS dans ce lot.
// FICHE EXACTE du principal donnée par Julo le 2026-12-26 (image 3 vues
// + dimensions). Hauteur totale 3,35, sol y=0, unités de la fiche :
//   Basket 0,42x0,18x0,72 centre y0,09 | Jambe 0,44x0,95x0,48 y0,65
//   x=-0,30/+0,30 | Torse hoodie 1,20x1,15x0,62 y1,68
//   Bras 0,42x1,05x0,46 y1,70 x=-0,83/+0,83 | Main 0,38x0,22x0,42 y1,08
//   Tête 0,92x0,85x0,82 y2,72 | Cheveux 1,00x0,38x0,90 y3,16
//   Capuche dos 0,85x0,55x0,28 y2,05 | Yeux y2,80 x=-0,18/+0,18
//   Bouche y2,52. Le personnage est construit dans ces unités puis
//   mis à l'échelle de la scène (x1,55) : tous les rapports sont exacts.
// Même système de proportions pour héros, maire et voisins.
// v15 (urgence « aliens » de Julo) : la tête extrudée biseautée de la v14
// éclatait en pointes. Tête = cylindre simple à 48 segments, impossible
// à éclater, face avant propre, visage minimal petit au centre (petits
// yeux noirs, petite bouche, ni joues roses ni nez), coiffure/casquette
// en dôme demi-sphère. INTERDIT pour la tête : extrusion, lathe, profil
// ou déformation de sommets.
// Personnages originaux de Julo, jamais copiés des références.

import * as THREE from 'three';

// ---------- Outils ----------

const materiau = (couleur, rugosite = 0.5) =>
  new THREE.MeshStandardMaterial({ color: couleur, roughness: rugosite, metalness: 0 });

// Bloc aux coins arrondis (forme arrondie extrudée avec biseau).
export function blocArrondi(l, h, p, couleur, rayon = 0.12, rugosite = 0.5) {
  // v11 : vrai bloc carré, on ne garde qu'un léger adoucissement des coins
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

// Bloc simple et robuste (cheveux longs, visière) : boîte ordinaire,
// aucune extrusion biseautée — c'est elle qui éclatait en pointes (v14).
function blocTresArrondi(l, h, p, couleur, rayon = 0.34, rugosite = 0.45) {
  void rayon;
  const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), materiau(couleur, rugosite));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// Tête avatar Roblox classique : cylindre simple à 48 segments,
// légèrement aplati en profondeur, face avant propre pour le visage.
// Géométrie de base three.js, impossible à éclater en pointes.
function teteRoblox(peau) {
  // Fiche : tête 0,92 x 0,85 x 0,82
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.85, 48, 1, false),
    materiau(peau, 0.45)
  );
  m.scale.set(1, 1, 0.82 / 0.92);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

function boule(rayon, couleur, sx = 1, sy = 1, sz = 1, rugosite = 0.55) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(rayon, 24, 18), materiau(couleur, rugosite));
  m.scale.set(sx, sy, sz);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// Calotte arrondie (coiffure / casquette qui épouse la tête ronde,
// jamais de dalle plate). theta = jusqu'où elle descend sur la tête.
function calotte(rayon, couleur, theta = Math.PI * 0.52, rugosite = 0.55) {
  const geo = new THREE.SphereGeometry(rayon, 28, 18, 0, Math.PI * 2, 0, theta);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    color: couleur, roughness: rugosite, metalness: 0, side: THREE.DoubleSide,
  }));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

const hex = (c) => '#' + c.toString(16).padStart(6, '0');

function textureCanvas(w, h, dessiner) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  dessiner(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// ---------- Visage ----------
// v14 : visage minimal type avatar Roblox, petit au centre de la face
// avant plate : deux petits yeux noirs, une petite bouche. Rien d'autre
// (ni joues roses, ni nez, ni reflets, ni gros sourire).
function textureVisage(emotion, peau) {
  // Plan visage = face avant de la tête (0,92 x 0,85). Fiche :
  // yeux y2,80 x=-0,18/+0,18 (centre tête y2,72), bouche y2,52.
  // Canvas 512 : yeux x 156/356, y 208 ; bouche y 376.
  return textureCanvas(512, 512, (g) => {
    g.clearRect(0, 0, 512, 512);
    g.fillStyle = '#141414';
    const ry = emotion === 'choque' || emotion === 'peur' ? 52 : 46;
    for (const x of [156, 356]) {
      g.beginPath(); g.ellipse(x, 208, 27, ry, 0, 0, Math.PI * 2); g.fill();
    }
    // Petits sourcils (fiche), plus marqués selon l'émotion
    g.strokeStyle = '#241a12'; g.lineWidth = 11; g.lineCap = 'round';
    g.beginPath();
    if (emotion === 'colere') { g.moveTo(112, 128); g.lineTo(198, 156); g.moveTo(400, 128); g.lineTo(314, 156); }
    else if (emotion === 'triste') { g.moveTo(114, 156); g.lineTo(196, 128); g.moveTo(398, 156); g.lineTo(316, 128); }
    else if (emotion === 'peur' || emotion === 'choque') { g.moveTo(114, 140); g.lineTo(196, 122); g.moveTo(398, 140); g.lineTo(316, 122); }
    else { g.arc(156, 158, 42, Math.PI * 1.18, Math.PI * 1.82); g.moveTo(398, 140); g.arc(356, 158, 42, Math.PI * 1.18, Math.PI * 1.82); }
    g.stroke();
    // Bouche simple (fiche : sourire)
    g.strokeStyle = '#141414'; g.lineWidth = 12;
    g.beginPath();
    if (emotion === 'content') g.arc(256, 340, 52, Math.PI * 0.16, Math.PI * 0.84);
    else if (emotion === 'neutre') { g.moveTo(216, 380); g.quadraticCurveTo(256, 392, 296, 380); }
    else if (emotion === 'triste') g.arc(256, 428, 44, Math.PI * 1.18, Math.PI * 1.82);
    else if (emotion === 'colere') { g.moveTo(214, 386); g.lineTo(298, 376); }
    else {
      g.fillStyle = '#5a241e';
      g.beginPath(); g.ellipse(256, 382, 20, 28, 0, 0, Math.PI * 2); g.fill();
      void peau;
      return;
    }
    g.stroke();
    void peau;
  });
}

// ---------- Détails de vêtements (plan transparent sur le torse) ----------
function textureTorse(type, couleur) {
  return textureCanvas(512, 448, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const sombre = 'rgba(0,0,0,0.20)', clair = 'rgba(255,255,255,0.25)';
    // Ombre douce en bas du vêtement
    const grad = g.createLinearGradient(0, h * 0.55, 0, h);
    grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, 'rgba(0,0,0,0.16)');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);

    if (type === 'hoodie-rouge' || type === 'hoodie-bleu') {
      const cordon = type === 'hoodie-rouge' ? '#ffffff' : '#ffd23f';
      // Col
      g.fillStyle = sombre; g.beginPath(); g.ellipse(256, 26, 120, 44, 0, 0, Math.PI); g.fill();
      // Cordons avec embouts
      g.strokeStyle = cordon; g.lineWidth = 17; g.lineCap = 'round';
      for (const x of [206, 306]) {
        g.beginPath(); g.moveTo(x, 44); g.quadraticCurveTo(x - 6, 118, x, 168); g.stroke();
        g.fillStyle = cordon; g.beginPath(); g.ellipse(x, 182, 15, 20, 0, 0, Math.PI * 2); g.fill();
      }
      // Motif original : petites étoiles (héros) ou rien (principal)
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
        etoile(256, 238, 44); etoile(128, 190, 20); etoile(390, 196, 18); etoile(150, 300, 15); etoile(372, 302, 15);
      }
      // Poche kangourou
      g.fillStyle = sombre;
      g.beginPath();
      g.moveTo(146, 448); g.lineTo(176, 330); g.lineTo(336, 330); g.lineTo(366, 448); g.closePath(); g.fill();
      g.strokeStyle = clair; g.lineWidth = 8;
      g.beginPath(); g.moveTo(176, 330); g.lineTo(336, 330); g.stroke();
    } else if (type === 'costume') {
      // Chemise blanche en V
      g.fillStyle = '#ffffff';
      g.beginPath(); g.moveTo(176, 0); g.lineTo(336, 0); g.lineTo(256, 300); g.closePath(); g.fill();
      // Revers du costume
      g.fillStyle = 'rgba(255,255,255,0.10)';
      g.beginPath(); g.moveTo(176, 0); g.lineTo(256, 300); g.lineTo(196, 300); g.lineTo(120, 60); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(336, 0); g.lineTo(256, 300); g.lineTo(316, 300); g.lineTo(392, 60); g.closePath(); g.fill();
      // Cravate rouge
      g.fillStyle = '#d81f2a';
      g.beginPath(); g.moveTo(232, 8); g.lineTo(280, 8); g.lineTo(268, 66); g.lineTo(244, 66); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(244, 66); g.lineTo(268, 66); g.lineTo(282, 238); g.lineTo(256, 282); g.lineTo(230, 238); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.35)';
      g.beginPath(); g.moveTo(252, 80); g.lineTo(262, 80); g.lineTo(270, 220); g.lineTo(260, 220); g.closePath(); g.fill();
      // Boutons + pochette
      g.fillStyle = '#3a3a44';
      for (const y of [330, 386]) { g.beginPath(); g.arc(256, y, 13, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#ffffff'; g.fillRect(392, 168, 52, 20);
    } else if (type === 'policier') {
      g.fillStyle = sombre; g.fillRect(0, 300, w, 26);
      g.fillStyle = '#ffd23f'; g.fillRect(226, 292, 60, 42); // boucle
      // Badge étoile
      g.fillStyle = '#ffd23f';
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 22 : 48;
        const px = 140 + Math.cos(a) * rr, py = 140 + Math.sin(a) * rr;
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.closePath(); g.fill();
      g.strokeStyle = clair; g.lineWidth = 10;
      g.beginPath(); g.moveTo(256, 20); g.lineTo(256, 300); g.stroke();
      g.fillStyle = '#ffffff';
      for (const y of [80, 150, 220]) { g.beginPath(); g.arc(256, y, 11, 0, Math.PI * 2); g.fill(); }
    } else if (type === 'docteur') {
      // Croix rouge
      g.fillStyle = '#e02040';
      g.fillRect(226, 96, 60, 168); g.fillRect(172, 150, 168, 60);
      // Stéthoscope
      g.strokeStyle = '#33404f'; g.lineWidth = 16; g.lineCap = 'round';
      g.beginPath(); g.arc(256, 30, 110, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
      g.beginPath(); g.moveTo(356, 96); g.quadraticCurveTo(392, 210, 348, 300); g.stroke();
      g.fillStyle = '#9fb6c9'; g.beginPath(); g.arc(344, 318, 30, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#33404f'; g.beginPath(); g.arc(344, 318, 15, 0, Math.PI * 2); g.fill();
    } else if (type === 'boulanger') {
      // Tablier blanc
      g.fillStyle = '#ffffff';
      g.beginPath(); g.moveTo(150, 90); g.lineTo(362, 90); g.lineTo(392, 448); g.lineTo(120, 448); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.15)'; g.lineWidth = 8; g.stroke();
      g.strokeStyle = '#e8b04b'; g.lineWidth = 14;
      g.beginPath(); g.moveTo(196, 90); g.lineTo(226, 10); g.moveTo(316, 90); g.lineTo(286, 10); g.stroke();
      // Petit pain dessiné
      g.fillStyle = '#e8a94b';
      g.beginPath(); g.ellipse(256, 270, 74, 44, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#b97a26'; g.lineWidth = 9;
      for (const dx of [-38, 0, 38]) { g.beginPath(); g.moveTo(256 + dx - 14, 248); g.lineTo(256 + dx + 14, 272); g.stroke(); }
    } else if (type === 'rayures') {
      g.fillStyle = 'rgba(255,255,255,0.85)';
      for (let y = 70; y < h; y += 92) g.fillRect(0, y, w, 34);
    } else if (type === 'fleurs') {
      for (const [cx, cy, c] of [[120, 130, '#ffffff'], [256, 210, '#ffe66d'], [392, 130, '#ffffff'], [180, 330, '#ffd1e8'], [340, 336, '#ffffff']]) {
        g.fillStyle = c;
        for (let i = 0; i < 5; i++) {
          const a = i * Math.PI * 2 / 5;
          g.beginPath(); g.ellipse(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26, 22, 22, 0, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = '#ff9f1a'; g.beginPath(); g.arc(cx, cy, 15, 0, Math.PI * 2); g.fill();
      }
    } else { // boutons simples (prof, mamie, voisins)
      g.strokeStyle = sombre; g.lineWidth = 10;
      g.beginPath(); g.moveTo(256, 16); g.lineTo(256, h); g.stroke();
      g.fillStyle = '#ffffff';
      for (let y = 86; y < h - 30; y += 82) { g.beginPath(); g.arc(256, y, 14, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = sombre; g.fillRect(70, 300, 96, 74); g.fillRect(346, 300, 96, 74);
    }
    void couleur;
  });
}

// ---------- Coiffures / accessoires de tête ----------
// v14 : dôme arrondi qui épouse le dessus de la tête (environ 1.05 de
// large), jamais de dalle plate, jamais de pointes, jamais sur les yeux.
function ajouterCoiffure(teteGroupe, style, cheveux, accessoire, haut) {
  // Tête fiche 0,92 de large, centre local y=0, dessus y=+0,425.
  const domeCheveux = (theta = Math.PI * 0.5) => {
    const d = calotte(0.52, cheveux, theta);
    d.position.set(0, 0.16, -0.01);
    d.scale.set(1.0, 0.72, 0.9);
    d.rotation.x = -0.06;
    return d;
  };
  if (style === 'ebouriffe') {
    // Fiche principal : cheveux 1,00 x 0,38 x 0,90, centre y3,16
    // (local +0,44). Masse volumineuse : dôme + mèches = cônes aplatis
    // simples groupés, pointes propres vers le haut/l'extérieur.
    // Aucune déformation de sommets : impossible d'éclater (anti-aliens).
    const masse = boule(0.5, cheveux, 1.0, 0.52, 0.9, 0.6);
    masse.position.set(0, 0.4, -0.02);
    teteGroupe.add(masse);
    const meche = (x, y, z, rx, rz, taille = 1) => {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.18 * taille, 0.36 * taille, 10), materiau(cheveux, 0.6));
      c.scale.z = 0.55;
      c.position.set(x, y, z);
      c.rotation.set(rx, 0, rz);
      c.castShadow = true; c.receiveShadow = true;
      teteGroupe.add(c);
    };
    // Dessus : mèches dressées ébouriffées
    meche(-0.3, 0.56, 0.08, -0.25, 0.55, 1.05);
    meche(-0.12, 0.62, 0.14, -0.35, 0.22, 1.15);
    meche(0.08, 0.64, 0.1, -0.3, -0.12, 1.2);
    meche(0.28, 0.58, 0.06, -0.22, -0.48, 1.05);
    meche(-0.2, 0.6, -0.2, 0.3, 0.35, 1.1);
    meche(0.02, 0.62, -0.26, 0.42, 0.05, 1.15);
    meche(0.24, 0.56, -0.22, 0.35, -0.4, 1.0);
    // Frange avant : pointes au-dessus des yeux (yeux local y +0,08)
    meche(-0.34, 0.44, 0.34, -0.85, 0.5, 0.9);
    meche(-0.14, 0.5, 0.38, -0.95, 0.18, 0.95);
    meche(0.08, 0.5, 0.38, -0.95, -0.15, 0.95);
    meche(0.3, 0.44, 0.34, -0.85, -0.5, 0.9);
    // Côtés et dos qui descendent
    meche(-0.48, 0.34, 0.1, -0.15, 1.15, 0.95);
    meche(0.48, 0.34, 0.1, -0.15, -1.15, 0.95);
    meche(-0.46, 0.3, -0.22, 0.35, 1.25, 0.95);
    meche(0.46, 0.3, -0.22, 0.35, -1.25, 0.95);
    meche(-0.24, 0.32, -0.42, 0.95, 0.4, 0.95);
    meche(0.02, 0.3, -0.46, 1.05, 0.0, 1.0);
    meche(0.26, 0.32, -0.42, 0.95, -0.4, 0.95);
  } else if (style === 'long') {
    const dessus = domeCheveux(Math.PI * 0.56);
    const dos = blocTresArrondi(0.9, 1.5, 0.26, cheveux, 0.14); dos.position.set(0, -0.45, -0.4);
    const coteG = blocTresArrondi(0.22, 1.05, 0.62, cheveux, 0.12); coteG.position.set(-0.44, -0.28, 0.0);
    const coteD = coteG.clone(); coteD.position.x = 0.44;
    teteGroupe.add(dessus, dos, coteG, coteD);
  } else if (style === 'chignon') {
    const dessus = domeCheveux(Math.PI * 0.52);
    const bun = boule(0.23, cheveux, 1, 0.92, 1); bun.position.set(0, 0.5, -0.26);
    teteGroupe.add(dessus, bun);
  } else if (style === 'maire') {
    const coteG = boule(0.3, cheveux, 0.3, 0.85, 0.95); coteG.position.set(-0.45, 0.0, -0.07);
    const coteD = coteG.clone(); coteD.position.x = 0.45;
    const dos = boule(0.46, cheveux, 0.95, 0.72, 0.38); dos.position.set(0, 0.02, -0.35);
    teteGroupe.add(coteG, coteD, dos);
  } else if (style !== 'aucune') {
    teteGroupe.add(domeCheveux());
  }

  if (accessoire === 'casquette' || accessoire === 'policier') {
    const couleurDome = accessoire === 'policier' ? 0x0a1e5e : haut;
    const dome = calotte(0.53, couleurDome, Math.PI * 0.5);
    dome.position.set(0, 0.16, -0.01);
    dome.scale.set(1.0, 0.72, 0.9);
    dome.rotation.x = -0.06;
    const visiere = blocTresArrondi(0.72, 0.09, 0.4, accessoire === 'policier' ? 0x11131c : haut, 0.05);
    visiere.position.set(0, 0.16, 0.55); visiere.rotation.x = 0.08;
    teteGroupe.add(dome, visiere);
    if (accessoire === 'casquette') {
      const bouton = boule(0.08, 0xffd23f, 1, 0.7, 1); bouton.position.set(0, 0.54, -0.03);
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
      etoile.position.set(0, 0.27, 0.5); etoile.rotation.x = -0.3;
      teteGroupe.add(bouton, etoile);
    } else {
      const bande = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.51, 0.11, 32, 1, true), materiau(0xffd23f, 0.45));
      bande.position.set(0, 0.14, -0.01); bande.scale.z = 0.9;
      teteGroupe.add(bande);
    }
  }
}

// ---------- Personnage ----------
export function creerPersonnage(o = {}) {
  const {
    peau = 0xf2c79b, haut = 0xe02020, bas = 0x222244,
    cheveux = 0x14100e, emotion = 'neutre',
    accessoire = null, coiffure = 'court',
    torse = 'boutons', chaussures = 0xffffff, taille = 1,
  } = o;
  const perso = new THREE.Group();

  // Tête fiche : 0,92 x 0,85 x 0,82, centre y2,72 ; visage à plat devant
  const teteGroupe = new THREE.Group();
  teteGroupe.position.y = 2.72;
  const tete = teteRoblox(peau);
  const visage = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.85),
    new THREE.MeshStandardMaterial({ map: textureVisage(emotion, peau), transparent: true, roughness: 0.45 })
  );
  visage.position.set(0, 0, 0.415);
  teteGroupe.add(tete, visage);
  ajouterCoiffure(teteGroupe, coiffure, cheveux, accessoire, haut);
  perso.add(teteGroupe);

  // Cou court sous la tête
  const cou = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.22, 16), materiau(peau, 0.5));
  cou.position.y = 2.28; cou.castShadow = true;
  perso.add(cou);

  // Torse fiche : 1,20 x 1,15 x 0,62, centre y1,68
  const torseMesh = blocArrondi(1.2, 1.15, 0.62, haut, 0.09, 0.52);
  torseMesh.position.y = 1.68;
  const details = new THREE.Mesh(
    new THREE.PlaneGeometry(1.14, 1.1),
    new THREE.MeshStandardMaterial({ map: textureTorse(torse, haut), transparent: true, roughness: 0.52 })
  );
  details.position.set(0, 1.68, 0.32);
  perso.add(torseMesh, details);

  // Bord-côte bas du hoodie / ceinture
  const bord = blocArrondi(1.22, 0.15, 0.64, torse.startsWith('hoodie') ? haut : bas, 0.05, 0.6);
  bord.position.y = 1.14;
  perso.add(bord);

  // Capuche fiche : dos 0,85 x 0,55 x 0,28 centre y2,05 + col au cou
  if (torse.startsWith('hoodie')) {
    const capucheDos = blocArrondi(0.85, 0.55, 0.28, haut, 0.16, 0.55);
    capucheDos.position.set(0, 2.05, -0.4);
    capucheDos.rotation.x = 0.18;
    const col = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 12, 24), materiau(haut, 0.55));
    col.position.set(0, 2.26, 0.02);
    col.rotation.x = Math.PI / 2 - 0.35;
    col.scale.set(1.15, 1, 1);
    col.castShadow = true;
    perso.add(capucheDos, col);
  }

  // Bras fiche : 0,42 x 1,05 x 0,46, centre y1,70, x=-0,83/+0,83
  // Main fiche : 0,38 x 0,22 x 0,42, centre y1,08
  const creerBras = (cote) => {
    const bras = new THREE.Group();
    bras.position.set(cote * 0.83, 2.2, 0); // pivot épaule
    const manche = blocArrondi(0.42, 1.05, 0.46, haut, 0.09, 0.52);
    manche.position.y = 1.7 - 2.2;
    const poignet = blocArrondi(0.44, 0.12, 0.48, haut, 0.05, 0.6);
    poignet.position.y = 1.22 - 2.2;
    const main = blocArrondi(0.38, 0.22, 0.42, peau, 0.07, 0.45);
    main.position.y = 1.08 - 2.2;
    bras.add(manche, poignet, main);
    bras.rotation.z = cote * 0.03;
    return bras;
  };
  const brasG = creerBras(-1), brasD = creerBras(1);

  // Jambes fiche : 0,44 x 0,95 x 0,48, centre y0,65, x=-0,30/+0,30
  // Baskets fiche : 0,42 x 0,18 x 0,72, centre y0,09
  const creerJambe = (cote) => {
    const jambe = new THREE.Group();
    jambe.position.set(cote * 0.3, 1.12, 0); // pivot hanche
    const pantalon = blocArrondi(0.44, 0.95, 0.48, bas, 0.07, 0.55);
    pantalon.position.y = 0.65 - 1.12;
    const semelle = blocArrondi(0.44, 0.06, 0.74, 0xf4f4f6, 0.03, 0.5);
    semelle.position.set(0, 0.03 - 1.12, 0.1);
    const basket = blocArrondi(0.42, 0.14, 0.72, chaussures, 0.06, 0.42);
    basket.position.set(0, 0.12 - 1.12, 0.1);
    jambe.add(pantalon, semelle, basket);
    // Lacets : 3 petites barres grises sur le dessus avant
    for (let i = 0; i < 3; i++) {
      const lacet = blocTresArrondi(0.24, 0.03, 0.07, 0xd8d8de, 0.01, 0.6);
      lacet.position.set(0, 0.2 - 1.12, 0.16 + i * 0.11);
      lacet.rotation.x = -0.25;
      jambe.add(lacet);
    }
    return jambe;
  };
  const jambeG = creerJambe(-1), jambeD = creerJambe(1);

  perso.add(brasG, brasD, jambeG, jambeD);
  // Unités fiche -> échelle de la scène (hauteur 3,35 x 1,55 = 5,19)
  perso.scale.setScalar(1.55 * taille);
  perso.userData = {
    brasG, brasD, jambeG, jambeD, tete: teteGroupe, visage, torse: torseMesh,
    peau, emotion, baseY: 0, taille,
  };
  return perso;
}

// ---------- Principal v17 : physique trapu (photo Julo) ----------
// v18 (correction Julo) : la photo servait au PHYSIQUE seulement.
// Le principal est le héros, PAS fâché : sourcils droits, yeux noirs
// normaux au regard déterminé, petit sourire confiant, peau claire.
// Plan visage = tête 1,10 x 0,95, centre y2,40. Canvas 512x442 :
// sourcils y2,58 -> 137 ; yeux y2,42 x=-0,20/+0,20 -> 163/349, 212 ;
// bouche y2,12 -> 351.
function textureVisageTrapu() {
  return textureCanvas(512, 442, (g) => {
    g.clearRect(0, 0, 512, 442);
    g.strokeStyle = '#141414'; g.lineCap = 'round';
    // Sourcils droits, pas penchés (héros déterminé, pas fâché)
    g.lineWidth = 20;
    g.beginPath(); g.moveTo(108, 132); g.lineTo(214, 132); g.stroke();
    g.beginPath(); g.moveTo(404, 132); g.lineTo(298, 132); g.stroke();
    // Yeux noirs sous les sourcils
    g.fillStyle = '#141414';
    for (const x of [163, 349]) {
      g.beginPath(); g.ellipse(x, 212, 24, 34, 0, 0, Math.PI * 2); g.fill();
    }
    // Petit sourire confiant, bouche relevée
    g.lineWidth = 14;
    g.beginPath(); g.arc(256, 322, 52, Math.PI * 0.18, Math.PI * 0.82); g.stroke();
  });
}

function creerPrincipalTrapu() {
  const peau = 0xf2c79b, haut = 0xe02020, bas = 0x17171c;
  const perso = new THREE.Group();

  // Tête très large : 1,10 x 0,95 x 0,95, centre y2,40, coins arrondis,
  // face avant plate et propre (aucune déformation de sommets).
  const teteGroupe = new THREE.Group();
  teteGroupe.position.y = 2.4;
  const tete = blocArrondi(1.1, 0.95, 0.95, peau, 0.14, 0.45);
  const visage = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.95),
    new THREE.MeshStandardMaterial({ map: textureVisageTrapu(), transparent: true, roughness: 0.45 })
  );
  visage.position.set(0, 0, 0.48);
  // Casquette rouge en dôme : 1,18 x 0,35 x 1,02, centre y2,95
  // (local +0,55), + visière courte devant comme la photo.
  const casquette = calotte(0.59, haut, Math.PI / 2, 0.5);
  casquette.scale.set(1, 0.35 / 0.59, 1.02 / 1.18);
  casquette.position.set(0, 0.375, -0.01); // base y2,775, sommet y3,125
  const visiere = blocArrondi(0.8, 0.07, 0.42, haut, 0.035, 0.5);
  visiere.position.set(0, 0.42, 0.62);
  visiere.rotation.x = 0.05;
  teteGroupe.add(tete, visage, casquette, visiere);
  perso.add(teteGroupe);

  // Torse très large et épais, plus large que haut :
  // 1,45 x 1,00 x 0,75, centre y1,40. Hoodie rouge, cordons blancs,
  // poche kangourou (texture existante), bord-côte en bas.
  const torseMesh = blocArrondi(1.45, 1.0, 0.75, haut, 0.09, 0.52);
  torseMesh.position.y = 1.4;
  const details = new THREE.Mesh(
    new THREE.PlaneGeometry(1.38, 0.96),
    new THREE.MeshStandardMaterial({ map: textureTorse('hoodie-rouge', haut), transparent: true, roughness: 0.52 })
  );
  details.position.set(0, 1.4, 0.382);
  const bord = blocArrondi(1.47, 0.12, 0.77, haut, 0.05, 0.6);
  bord.position.y = 0.96;
  // Capuche au cou / dans le dos, comme la photo
  const capucheDos = blocArrondi(0.9, 0.42, 0.26, haut, 0.16, 0.55);
  capucheDos.position.set(0, 1.84, -0.42);
  capucheDos.rotation.x = 0.2;
  const col = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.1, 12, 24), materiau(haut, 0.55));
  col.position.set(0, 1.9, 0.02);
  col.rotation.x = Math.PI / 2 - 0.3;
  col.scale.set(1.25, 1, 1);
  col.castShadow = true;
  perso.add(torseMesh, details, bord, capucheDos, col);

  // Bras très épais et courts, collés au torse (bord intérieur du bras
  // = bord du torse) : 0,55 x 0,90 x 0,55, centre y1,45, x=-1,00/+1,00.
  // Main peau claire : 0,48 x 0,22 x 0,50, centre y0,92.
  const creerBras = (cote) => {
    const bras = new THREE.Group();
    bras.position.set(cote * 1.0, 1.9, 0); // pivot épaule, haut du bras
    const manche = blocArrondi(0.55, 0.9, 0.55, haut, 0.09, 0.52);
    manche.position.y = 1.45 - 1.9;
    const poignet = blocArrondi(0.57, 0.1, 0.57, haut, 0.05, 0.6);
    poignet.position.y = 1.03 - 1.9;
    const main = blocArrondi(0.48, 0.22, 0.5, peau, 0.07, 0.45);
    main.position.y = 0.92 - 1.9;
    bras.add(manche, poignet, main);
    bras.rotation.z = cote * 0.01; // collé au torse au repos
    return bras;
  };
  const brasG = creerBras(-1), brasD = creerBras(1);

  // Jambes courtes et épaisses : 0,52 x 0,75 x 0,55, centre y0,55,
  // x=-0,32/+0,32. Baskets blanches : 0,50 x 0,20 x 0,75, centre y0,10.
  const creerJambe = (cote) => {
    const jambe = new THREE.Group();
    jambe.position.set(cote * 0.32, 0.925, 0); // pivot hanche, haut de jambe
    const pantalon = blocArrondi(0.52, 0.75, 0.55, bas, 0.07, 0.55);
    pantalon.position.y = 0.55 - 0.925;
    const semelle = blocArrondi(0.52, 0.06, 0.77, 0xf4f4f6, 0.03, 0.5);
    semelle.position.set(0, 0.03 - 0.925, 0.08);
    const basket = blocArrondi(0.5, 0.15, 0.75, 0xffffff, 0.06, 0.42);
    basket.position.set(0, 0.125 - 0.925, 0.08);
    jambe.add(pantalon, semelle, basket);
    for (let i = 0; i < 3; i++) {
      const lacet = blocTresArrondi(0.26, 0.03, 0.07, 0xd8d8de, 0.01, 0.6);
      lacet.position.set(0, 0.21 - 0.925, 0.14 + i * 0.12);
      lacet.rotation.x = -0.25;
      jambe.add(lacet);
    }
    return jambe;
  };
  const jambeG = creerJambe(-1), jambeD = creerJambe(1);

  perso.add(brasG, brasD, jambeG, jambeD);
  // Même échelle de scène que la v16 (x1,55) : hauteur 3,00 -> 4,65,
  // trapu et plus petit que les autres, rapports exacts de la fiche.
  perso.scale.setScalar(1.55);
  perso.userData = {
    brasG, brasD, jambeG, jambeD, tete: teteGroupe, visage, torse: torseMesh,
    peau, emotion: 'colere', baseY: 0, taille: 1, trapu: true,
  };
  return perso;
}

// Principal v17 : physique trapu de la photo, visage fâché exact.
// L'émotion passée ne change pas ce visage (demande Julo : exactement
// comme la photo) ; definirEmotion le respecte aussi.
export const principal = () => creerPrincipalTrapu();
export const heros = (emotion = 'content') => creerPersonnage({
  haut: 0x2266e8, bas: 0x173a7d, accessoire: 'casquette', torse: 'hoodie-bleu',
  cheveux: 0x1c1410, chaussures: 0xffd23f, emotion,
});
export const maire = (emotion = 'colere') => creerPersonnage({
  haut: 0x17171f, bas: 0x17171f, cheveux: 0xb8b8c0, coiffure: 'maire',
  torse: 'costume', chaussures: 0x2a1a12, emotion,
});

export function voisins() {
  return [
    creerPersonnage({ haut: 0x8a4dff, bas: 0x5a2d99, cheveux: 0xe8e8ee, coiffure: 'chignon', torse: 'fleurs' }), // mamie
    creerPersonnage({ haut: 0x0a2a8a, bas: 0x0a1e5e, accessoire: 'policier', coiffure: 'aucune', torse: 'policier' }), // policier
    creerPersonnage({ haut: 0xffffff, bas: 0x7fc4d8, torse: 'docteur', coiffure: 'long', cheveux: 0x5a3418 }), // docteure
    creerPersonnage({ haut: 0xff8c1a, bas: 0x226644, cheveux: 0x4a2c14 }), // prof
    creerPersonnage({ haut: 0xff4da6, bas: 0xffffff, cheveux: 0x14100e, coiffure: 'long', torse: 'fleurs' }), // fille rose
    creerPersonnage({ haut: 0x22aa55, bas: 0x664422, cheveux: 0xcc7722, coiffure: 'long', torse: 'boulanger' }), // boulangère
    creerPersonnage({ haut: 0xffcc00, bas: 0x333a44, peau: 0x9a6538, torse: 'rayures', taille: 0.8 }), // enfant
    creerPersonnage({ haut: 0x00b8c8, bas: 0x224466, peau: 0x6b4423, cheveux: 0x0c0a08 }), // voisin turquoise
  ];
}

// ---------- Émotions & mouvements ----------
export function definirEmotion(perso, emotion) {
  const u = perso.userData;
  // Principal trapu v17 : visage fâché exact de la photo, jamais changé
  if (u.trapu) { u.emotion = emotion; return; }
  if (!u.visage || u.emotion === emotion) return;
  const ancienne = u.visage.material.map;
  u.visage.material.map = textureVisage(emotion, u.peau);
  u.visage.material.needsUpdate = true;
  if (ancienne) ancienne.dispose();
  u.emotion = emotion;
}

const baseY = (p) => p.userData.baseY || 0;

export function animerMarche(perso, temps, vitesse = 7.5) {
  const u = perso.userData;
  const s = Math.sin(temps * vitesse);
  u.brasG.rotation.x = s * 0.65;
  u.brasD.rotation.x = -s * 0.65;
  // Trapu : bras collés au torse, jamais écartés ni traversants
  const ecart = u.trapu ? 0.01 : 0.04;
  const balancement = u.trapu ? 0.02 : 0.03;
  u.brasG.rotation.z = -ecart - Math.abs(s) * balancement;
  u.brasD.rotation.z = ecart + Math.abs(s) * balancement;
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
  // Gestes des mains en parlant
  u.brasD.rotation.x = -0.62 + Math.sin(temps * 4.4) * 0.3;
  u.brasD.rotation.z = (u.trapu ? 0.05 : 0.16) + Math.sin(temps * 2.2) * (u.trapu ? 0.05 : 0.08);
  u.brasG.rotation.x = -0.45 + Math.cos(temps * 3.7) * 0.26;
  u.brasG.rotation.z = -(u.trapu ? 0.05 : 0.15) + Math.cos(temps * 2.0) * (u.trapu ? 0.05 : 0.07);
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
  u.brasG.rotation.z = u.trapu ? -0.01 : -0.04; u.brasD.rotation.z = u.trapu ? 0.01 : 0.04;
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
