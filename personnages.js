// personnages.js v13 - Ma Ville 3D
// Proportions avatar Roblox classique (correction de Julo après
// comparaison avec sa référence) : corps allongé, torse long,
// bras nettement plus étroits que le torse et près du corps,
// petite main carrée au bout de la manche, tête arrondie et douce,
// coiffure/casquette arrondie, jambes longues et épaisses.
// visages simples et propres, vêtements détaillés dessinés en canvas.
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

// Bloc très arrondi (tête douce comme les références, coins largement adoucis).
function blocTresArrondi(l, h, p, couleur, rayon = 0.34, rugosite = 0.45) {
  const r = Math.min(rayon, l / 2 - 0.01, h / 2 - 0.01, p / 2 - 0.01);
  const forme = new THREE.Shape();
  const x = -l / 2 + r, y = -h / 2 + r, w = l - 2 * r, hh = h - 2 * r;
  forme.moveTo(x + r, y);
  forme.lineTo(x + w - r, y); forme.quadraticCurveTo(x + w, y, x + w, y + r);
  forme.lineTo(x + w, y + hh - r); forme.quadraticCurveTo(x + w, y + hh, x + w - r, y + hh);
  forme.lineTo(x + r, y + hh); forme.quadraticCurveTo(x, y + hh, x, y + hh - r);
  forme.lineTo(x, y + r); forme.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ExtrudeGeometry(forme, {
    depth: Math.max(p - 2 * r, 0.01), bevelEnabled: true,
    bevelThickness: r, bevelSize: r * 0.92, bevelSegments: 6, curveSegments: 14,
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
// Plan transparent posé sur la face avant de la tête arrondie.
function textureVisage(emotion, peau) {
  return textureCanvas(512, 512, (g) => {
    g.clearRect(0, 0, 512, 512);
    // Joues rosées
    g.fillStyle = 'rgba(255,120,130,0.35)';
    for (const x of [108, 404]) { g.beginPath(); g.ellipse(x, 322, 42, 26, 0, 0, Math.PI * 2); g.fill(); }
    // Yeux ovales avec reflet
    g.fillStyle = '#191919';
    const yeuxFermes = emotion === 'content' && false;
    for (const x of [176, 336]) {
      if (yeuxFermes) {
        g.strokeStyle = '#191919'; g.lineWidth = 16; g.lineCap = 'round';
        g.beginPath(); g.arc(x, 238, 34, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
      } else {
        const ry = emotion === 'choque' || emotion === 'peur' ? 52 : 44;
        g.beginPath(); g.ellipse(x, 238, 27, ry, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath(); g.ellipse(x + 9, 222, 9, 13, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#191919';
      }
    }
    // Sourcils selon l'émotion
    g.strokeStyle = '#2a1c12'; g.lineWidth = 17; g.lineCap = 'round';
    g.beginPath();
    if (emotion === 'colere') { g.moveTo(128, 148); g.lineTo(222, 186); g.moveTo(384, 148); g.lineTo(290, 186); }
    else if (emotion === 'peur' || emotion === 'choque') { g.moveTo(130, 166); g.lineTo(220, 140); g.moveTo(382, 166); g.lineTo(292, 140); }
    else if (emotion === 'triste') { g.moveTo(130, 182); g.lineTo(220, 150); g.moveTo(382, 182); g.lineTo(292, 150); }
    else { g.moveTo(134, 158); g.quadraticCurveTo(176, 142, 218, 156); g.moveTo(294, 156); g.quadraticCurveTo(336, 142, 378, 158); }
    g.stroke();
    // Petit nez
    g.strokeStyle = 'rgba(120,70,40,0.55)'; g.lineWidth = 9;
    g.beginPath(); g.moveTo(262, 282); g.quadraticCurveTo(250, 302, 264, 308); g.stroke();
    // Bouche
    g.strokeStyle = '#191919'; g.lineWidth = 17; g.lineCap = 'round';
    g.beginPath();
    if (emotion === 'content') g.arc(256, 322, 62, Math.PI * 0.15, Math.PI * 0.85);
    else if (emotion === 'neutre') { g.moveTo(216, 356); g.quadraticCurveTo(256, 368, 296, 356); }
    else if (emotion === 'triste') g.arc(256, 408, 52, Math.PI * 1.18, Math.PI * 1.82);
    else if (emotion === 'colere') { g.moveTo(212, 366); g.lineTo(300, 352); }
    else { // peur / choqué : bouche ouverte
      g.fillStyle = '#7a2a22';
      g.beginPath(); g.ellipse(256, 366, 34, 46, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e26a6a';
      g.beginPath(); g.ellipse(256, 392, 24, 16, 0, 0, Math.PI * 2); g.fill();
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
function ajouterCoiffure(teteGroupe, style, cheveux, accessoire, haut) {
  const yTete = 0; // groupe centré sur la tête arrondie (environ 1.18 de large)
  if (style === 'long') {
    const dessus = calotte(0.65, cheveux, Math.PI * 0.58); dessus.position.set(0, yTete + 0.04, -0.02); dessus.scale.set(0.96, 0.92, 0.92);
    const dos = blocTresArrondi(1.16, 1.9, 0.34, cheveux, 0.16); dos.position.set(0, yTete - 0.55, -0.5);
    const coteG = blocTresArrondi(0.3, 1.35, 0.8, cheveux, 0.14); coteG.position.set(-0.56, yTete - 0.35, 0.02);
    const coteD = coteG.clone(); coteD.position.x = 0.56;
    teteGroupe.add(dessus, dos, coteG, coteD);
  } else if (style === 'chignon') {
    const dessus = calotte(0.65, cheveux, Math.PI * 0.55); dessus.position.set(0, yTete + 0.04, -0.02); dessus.scale.set(0.96, 0.92, 0.92);
    const bun = boule(0.3, cheveux, 1, 0.92, 1); bun.position.set(0, yTete + 0.66, -0.34);
    teteGroupe.add(dessus, bun);
  } else if (style === 'maire') {
    // Cheveux gris sur les côtés et derrière, dessus dégagé : maire reconnaissable
    const coteG = boule(0.42, cheveux, 0.42, 1.05, 1.15); coteG.position.set(-0.56, yTete + 0.02, -0.06);
    const coteD = coteG.clone(); coteD.position.x = 0.56;
    const dos = boule(0.58, cheveux, 1.02, 0.85, 0.45); dos.position.set(0, yTete + 0.05, -0.42);
    teteGroupe.add(coteG, coteD, dos);
  } else if (style !== 'aucune') { // court, calotte arrondie, jamais sur les yeux
    const dessus = calotte(0.65, cheveux, Math.PI * 0.52); dessus.position.set(0, yTete + 0.05, -0.03); dessus.scale.set(0.97, 0.94, 0.93); dessus.rotation.x = -0.1;
    const dos = boule(0.58, cheveux, 1.0, 0.8, 0.42); dos.position.set(0, yTete + 0.08, -0.44);
    teteGroupe.add(dessus, dos);
  }

  if (accessoire === 'casquette') {
    const dome = calotte(0.67, haut, Math.PI * 0.5); dome.position.set(0, yTete + 0.07, -0.02); dome.scale.set(0.98, 0.9, 0.95);
    const visiere = blocTresArrondi(0.98, 0.13, 0.62, haut, 0.06); visiere.position.set(0, yTete + 0.14, 0.78); visiere.rotation.x = 0.1;
    const bouton = boule(0.11, 0xffd23f, 1, 0.7, 1); bouton.position.set(0, yTete + 0.68, -0.02);
    // Étoile jaune sur le devant (motif original)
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
      new THREE.PlaneGeometry(0.44, 0.44),
      new THREE.MeshStandardMaterial({ map: etoileTex, transparent: true, roughness: 0.5 })
    );
    etoile.position.set(0, yTete + 0.34, 0.6); etoile.rotation.x = -0.28;
    teteGroupe.add(dome, visiere, bouton, etoile);
  }
  if (accessoire === 'capuche') {
    // Capuche baissée derrière la tête + col autour du cou
    const capuche = boule(0.62, haut, 1.05, 1.15, 0.55); capuche.position.set(0, yTete - 0.12, -0.52);
    const col = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.14, 12, 24), materiau(haut, 0.55));
    col.rotation.x = Math.PI / 2; col.position.set(0, yTete - 0.58, 0.02);
    col.castShadow = true;
    teteGroupe.add(capuche, col);
  }
  if (accessoire === 'policier') {
    const dome = calotte(0.67, 0x0a1e5e, Math.PI * 0.5); dome.position.set(0, yTete + 0.07, -0.02); dome.scale.set(0.98, 0.9, 0.95);
    const visiere = blocTresArrondi(0.98, 0.12, 0.58, 0x11131c, 0.06); visiere.position.set(0, yTete + 0.14, 0.76); visiere.rotation.x = 0.1;
    const bande = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.65, 0.16, 24, 1, true), materiau(0xffd23f, 0.45));
    bande.position.set(0, yTete + 0.1, -0.02); bande.scale.z = 0.94;
    teteGroupe.add(dome, visiere, bande);
  }
}

// ---------- Personnage ----------
export function creerPersonnage(o = {}) {
  const {
    peau = 0xf2c79b, haut = 0xe02020, bas = 0x222244,
    cheveux = 0x2a1a0f, emotion = 'neutre',
    accessoire = null, coiffure = 'court',
    torse = 'boutons', chaussures = 0xffffff, taille = 1,
  } = o;
  const perso = new THREE.Group();

  // Tête vraiment arrondie et douce + visage
  const teteGroupe = new THREE.Group();
  teteGroupe.position.y = 4.68;
  const tete = blocTresArrondi(1.18, 1.12, 1.08, peau, 0.5, 0.45);
  const visage = new THREE.Mesh(
    new THREE.PlaneGeometry(0.98, 0.98),
    new THREE.MeshStandardMaterial({ map: textureVisage(emotion, peau), transparent: true, roughness: 0.45 })
  );
  visage.position.set(0, -0.09, 0.53);
  // Oreilles
  const oreilleG = boule(0.16, peau, 0.55, 1, 0.9, 0.45); oreilleG.position.set(-0.58, -0.08, 0);
  const oreilleD = oreilleG.clone(); oreilleD.position.x = 0.58;
  teteGroupe.add(tete, visage, oreilleG, oreilleD);
  ajouterCoiffure(teteGroupe, coiffure, cheveux, accessoire, haut);
  perso.add(teteGroupe);

  // Cou
  const cou = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.32, 16), materiau(peau, 0.5));
  cou.position.y = 4.02; cou.castShadow = true;
  perso.add(cou);

  // Torse rectangulaire LONG + détails dessinés
  const torseMesh = blocArrondi(1.55, 1.85, 0.85, haut, 0.09, 0.52);
  torseMesh.position.y = 3.0;
  const details = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 1.78),
    new THREE.MeshStandardMaterial({ map: textureTorse(torse, haut), transparent: true, roughness: 0.52 })
  );
  details.position.set(0, 3.0, 0.44);
  // Ceinture / bas du vêtement
  const ceinture = blocArrondi(1.57, 0.24, 0.87, bas, 0.06, 0.55);
  ceinture.position.y = 1.98;
  perso.add(torseMesh, details, ceinture);

  // Bras comme la référence : environ un tiers de la largeur du torse,
  // attachés aux épaules, près du corps, petite main carrée au bout
  const creerBras = (cote) => {
    const bras = new THREE.Group();
    bras.position.set(cote * 0.9, 3.8, 0);
    const manche = blocArrondi(0.42, 1.5, 0.48, haut, 0.07, 0.52); manche.position.y = -0.78;
    const main = blocArrondi(0.44, 0.42, 0.46, peau, 0.07, 0.45); main.position.y = -1.72;
    bras.add(manche, main);
    bras.rotation.z = cote * 0.04;
    return bras;
  };
  const brasG = creerBras(-1), brasD = creerBras(1);

  // Jambes longues et épaisses + chaussures
  const creerJambe = (cote) => {
    const jambe = new THREE.Group();
    jambe.position.set(cote * 0.39, 1.9, 0);
    const pantalon = blocArrondi(0.72, 1.56, 0.78, bas, 0.07, 0.55); pantalon.position.y = -0.78;
    const chaussure = blocArrondi(0.74, 0.3, 0.95, chaussures, 0.07, 0.4);
    chaussure.position.set(0, -1.68, 0.08);
    const semelle = blocArrondi(0.76, 0.12, 0.98, 0xffffff, 0.04, 0.5);
    semelle.position.set(0, -1.82, 0.08);
    jambe.add(pantalon, chaussure, semelle);
    return jambe;
  };
  const jambeG = creerJambe(-1), jambeD = creerJambe(1);

  perso.add(brasG, brasD, jambeG, jambeD);
  perso.scale.setScalar(taille);
  perso.userData = {
    brasG, brasD, jambeG, jambeD, tete: teteGroupe, visage, torse: torseMesh,
    peau, emotion, baseY: 0, taille,
  };
  return perso;
}

export const principal = (emotion = 'content') => creerPersonnage({
  haut: 0xe02020, bas: 0x23232e, accessoire: 'capuche', torse: 'hoodie-rouge',
  chaussures: 0xe02020, emotion,
});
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
  u.brasG.rotation.z = -0.04 - Math.abs(s) * 0.03;
  u.brasD.rotation.z = 0.04 + Math.abs(s) * 0.03;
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
  u.brasD.rotation.z = 0.16 + Math.sin(temps * 2.2) * 0.08;
  u.brasG.rotation.x = -0.45 + Math.cos(temps * 3.7) * 0.26;
  u.brasG.rotation.z = -0.15 + Math.cos(temps * 2.0) * 0.07;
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
  u.brasG.rotation.z = -0.04; u.brasD.rotation.z = 0.04;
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
