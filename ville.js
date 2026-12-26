// ville.js v11 - Ma Ville 3D
// Ville jouet style Brookhaven : maisons à bardage tournées vers la route,
// porches, volets, nuages gonflés, voitures arrondies, lumière chaude.

import * as THREE from 'three';
import { blocArrondi } from './personnages.js?v=12';

const materiau = (couleur, rugosite = 0.72) =>
  new THREE.MeshStandardMaterial({ color: couleur, roughness: rugosite, metalness: 0 });

function bloc(l, h, p, couleur, x = 0, y = 0, z = 0, rugosite = 0.72) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), materiau(couleur, rugosite));
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

function boule(rayon, couleur, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rugosite = 0.8) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(rayon, 22, 16), materiau(couleur, rugosite));
  m.position.set(x, y, z); m.scale.set(sx, sy, sz);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

const hex = (c) => '#' + c.toString(16).padStart(6, '0');

function textureCanvas(w, h, dessiner, repeter = false) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  dessiner(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeter) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}

// Bardage horizontal teinté, comme les maisons des références
function materiauBardage(couleur) {
  const tex = textureCanvas(256, 256, (g, w, h) => {
    g.fillStyle = hex(couleur); g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      g.fillStyle = 'rgba(255,255,255,0.20)'; g.fillRect(0, y, w, 5);
      g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(0, y + 26, w, 6);
    }
  }, true);
  tex.repeat.set(2.2, 2.2);
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78 });
}

function materiauSol(couleur, motif) {
  const tex = textureCanvas(256, 256, (g, w, h) => {
    g.fillStyle = hex(couleur); g.fillRect(0, 0, w, h);
    if (motif === 'herbe') {
      for (let i = 0; i < 900; i++) {
        g.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,60,0,0.10)';
        g.fillRect(Math.random() * w, Math.random() * h, 3, 7);
      }
    } else if (motif === 'trottoir') {
      g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 5;
      g.strokeRect(2, 2, w - 4, h - 4);
      g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    } else if (motif === 'route') {
      for (let i = 0; i < 500; i++) {
        g.fillStyle = 'rgba(255,255,255,0.05)';
        g.fillRect(Math.random() * w, Math.random() * h, 3, 3);
      }
    }
  }, true);
  return tex;
}

// Fenêtre à cadre blanc, croisillons, volets et reflet
function fenetre(largeur = 1.5, hauteur = 1.7, volets = 0x2e3440) {
  const g = new THREE.Group();
  const cadre = bloc(largeur + 0.24, hauteur + 0.24, 0.16, 0xffffff, 0, 0, 0, 0.5);
  const vitreTex = textureCanvas(128, 160, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#cfeeff'); grad.addColorStop(0.55, '#8fd0f5'); grad.addColorStop(1, '#5fa8dd');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.moveTo(18, h); ctx.lineTo(62, 0); ctx.lineTo(92, 0); ctx.lineTo(48, h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(w / 2 - 5, 0, 10, h); ctx.fillRect(0, h / 2 - 5, w, 10);
  });
  const vitre = new THREE.Mesh(
    new THREE.PlaneGeometry(largeur, hauteur),
    new THREE.MeshStandardMaterial({ map: vitreTex, roughness: 0.18, metalness: 0.05 })
  );
  vitre.position.z = 0.1;
  const appui = bloc(largeur + 0.44, 0.16, 0.34, 0xffffff, 0, -hauteur / 2 - 0.18, 0.08, 0.5);
  g.add(cadre, vitre, appui);
  if (volets !== null) {
    for (const cote of [-1, 1]) {
      const volet = bloc(0.52, hauteur + 0.1, 0.1, volets, cote * (largeur / 2 + 0.42), 0, 0.04, 0.65);
      g.add(volet);
      g.add(bloc(0.44, 0.07, 0.04, 0x000000, cote * (largeur / 2 + 0.42), 0, 0.11, 0.7));
    }
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return g;
}

// Toit en prisme avec débord
function toit(largeur, profondeur, hauteur, couleur) {
  const forme = new THREE.Shape();
  forme.moveTo(-largeur / 2, 0); forme.lineTo(largeur / 2, 0); forme.lineTo(0, hauteur); forme.closePath();
  const geo = new THREE.ExtrudeGeometry(forme, { depth: profondeur, bevelEnabled: false });
  geo.translate(0, 0, -profondeur / 2);
  const tex = textureCanvas(256, 256, (g, w, h) => {
    g.fillStyle = hex(couleur); g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,0.16)';
    for (let y = 0; y < h; y += 36) g.fillRect(0, y, w, 7);
    g.fillStyle = 'rgba(255,255,255,0.10)';
    for (let y = 18; y < h; y += 36) g.fillRect(0, y, w, 5);
  }, true);
  tex.repeat.set(3, 2);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

function buisson(x, z, echelle = 1) {
  const g = new THREE.Group();
  g.add(boule(0.72, 0x2f9e4f, 0, 0.55, 0, 1.15, 0.82, 1));
  g.add(boule(0.52, 0x3cb85e, -0.55, 0.45, 0.18, 1, 0.8, 1));
  g.add(boule(0.48, 0x278a42, 0.58, 0.42, -0.1, 1, 0.78, 1));
  g.position.set(x, 0, z); g.scale.setScalar(echelle);
  return g;
}

// Maison deux étages, façade locale vers +z (on la tourne ensuite vers la route)
function maison(couleur, couleurToit, couleurVolets) {
  const g = new THREE.Group();
  const corps = new THREE.Mesh(new THREE.BoxGeometry(8, 6.4, 7), materiauBardage(couleur));
  corps.position.y = 3.2; corps.castShadow = true; corps.receiveShadow = true;
  g.add(corps);
  // Bandeau blanc entre étages + soubassement
  g.add(bloc(8.24, 0.34, 7.24, 0xffffff, 0, 3.28, 0, 0.55));
  g.add(bloc(8.3, 0.55, 7.3, 0xb9c0c9, 0, 0.27, 0, 0.8));
  // Pignon avant + toit
  const pignonForme = new THREE.Shape();
  pignonForme.moveTo(-4, 0); pignonForme.lineTo(4, 0); pignonForme.lineTo(0, 2.7); pignonForme.closePath();
  const pignon = new THREE.Mesh(
    new THREE.ExtrudeGeometry(pignonForme, { depth: 0.3, bevelEnabled: false }),
    materiauBardage(couleur)
  );
  pignon.position.set(0, 6.4, 3.2); pignon.castShadow = true;
  g.add(pignon);
  const t = toit(9.2, 8.4, 3.0, couleurToit); t.position.y = 6.55; g.add(t);
  // Fenêtre ronde du grenier
  const ronde = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.18, 24), materiau(0xffffff, 0.5));
  ronde.rotation.x = Math.PI / 2; ronde.position.set(0, 7.55, 3.56);
  const rondeVitre = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), materiau(0x9fd8f7, 0.2));
  rondeVitre.position.set(0, 7.55, 3.67);
  const rondeCroixV = bloc(0.08, 0.84, 0.04, 0xffffff, 0, 7.55, 3.69, 0.5);
  const rondeCroixH = bloc(0.84, 0.08, 0.04, 0xffffff, 0, 7.55, 3.69, 0.5);
  g.add(ronde, rondeVitre, rondeCroixV, rondeCroixH);
  // Cheminée en brique
  const chemineeTex = textureCanvas(128, 256, (ctx, w, h) => {
    ctx.fillStyle = '#a34a38'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let y = 0; y < h; y += 32) ctx.fillRect(0, y, w, 5);
    for (let y = 0, rang = 0; y < h; y += 32, rang++)
      for (let x = (rang % 2) * 32; x < w; x += 64) ctx.fillRect(x, y, 5, 32);
  }, true);
  const cheminee = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.4, 0.95),
    new THREE.MeshStandardMaterial({ map: chemineeTex, roughness: 0.85 }));
  cheminee.position.set(2.4, 8.6, -1.4); cheminee.castShadow = true;
  g.add(cheminee, bloc(1.2, 0.24, 1.2, 0x8a8f98, 2.4, 9.85, -1.4, 0.8));
  // Fenêtres étage + rez-de-chaussée
  for (const dx of [-2.35, 2.35]) {
    const f1 = fenetre(1.45, 1.65, couleurVolets); f1.position.set(dx, 5.05, 3.56); g.add(f1);
    const f2 = fenetre(1.45, 1.65, couleurVolets); f2.position.set(dx, 1.95, 3.56); g.add(f2);
  }
  // Porche : dalle, piliers, toit plat, porte
  g.add(bloc(6.4, 0.32, 2.5, 0xd8dde3, 0, 0.16, 4.55, 0.8));
  g.add(bloc(2.2, 0.24, 0.9, 0xc4ccd4, 0, 0.12, 6.05, 0.8)); // marche
  for (const dx of [-2.85, -0.95, 0.95, 2.85]) {
    const pilier = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 3.0, 12), materiau(0xffffff, 0.55));
    pilier.position.set(dx, 1.8, 5.55); pilier.castShadow = true;
    g.add(pilier);
  }
  const toitPorche = bloc(6.9, 0.3, 2.9, 0xffffff, 0, 3.42, 4.7, 0.6);
  toitPorche.rotation.x = 0.06;
  g.add(toitPorche);
  g.add(bloc(6.9, 0.34, 0.24, couleurToit, 0, 3.24, 6.1, 0.7));
  const porte = blocArrondi(1.35, 2.65, 0.18, 0x7a4a26, 0.08, 0.6);
  porte.position.set(0, 1.62, 3.58);
  const porteVitre = bloc(0.72, 0.85, 0.06, 0xbfe6fa, 0, 2.25, 3.69, 0.25);
  const poignee = boule(0.09, 0xffd23f, 0.48, 1.55, 3.72, 1, 1, 1, 0.35);
  g.add(porte, porteVitre, poignee);
  // Buissons + fleurs devant
  g.add(buisson(-3.3, 4.1, 1.05), buisson(3.35, 4.15, 0.95));
  for (const [dx, dz, c] of [[-2.7, 5.2, 0xff4da6], [-2.3, 5.6, 0xffd23f], [2.6, 5.3, 0xff6b4a], [3.0, 5.7, 0xff4da6]])
    g.add(boule(0.14, c, dx, 0.55, dz, 1, 0.85, 1, 0.6));
  return g;
}

function enseigne(texte, couleurFond) {
  const tex = textureCanvas(1024, 220, (g, w, h) => {
    g.fillStyle = couleurFond; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 12; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#ffffff';
    g.font = '900 118px Arial, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(texte, w / 2, h / 2 + 6);
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.65, 0.3),
    [materiau(0x333a44), materiau(0x333a44), materiau(0x333a44), materiau(0x333a44),
     new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }), materiau(0x333a44)]);
  m.castShadow = true;
  return m;
}

// Bâtiment spécial (école, mairie, magasin, pizza, hôpital), façade locale +z
function batimentSpecial(nom, couleur, couleurEnseigne, couleurAuvent) {
  const g = new THREE.Group();
  const corps = new THREE.Mesh(new THREE.BoxGeometry(11, 7.6, 9), materiauBardage(couleur));
  corps.position.y = 3.8; corps.castShadow = true; corps.receiveShadow = true;
  g.add(corps);
  g.add(bloc(11.7, 0.65, 9.7, 0xffffff, 0, 7.85, 0, 0.6));       // corniche
  g.add(bloc(11.3, 0.5, 9.3, 0xb9c0c9, 0, 0.25, 0, 0.8));        // soubassement
  const ens = enseigne(nom, couleurEnseigne); ens.position.set(0, 8.95, 3.4); g.add(ens);
  for (const dx of [-2.8, 2.8]) g.add(bloc(0.22, 1.15, 0.22, 0x333a44, dx, 8.35, 3.4, 0.6));
  // Auvent rayé
  const auventTex = textureCanvas(512, 128, (ctx, w, h) => {
    for (let x = 0, i = 0; x < w; x += 64, i++) {
      ctx.fillStyle = i % 2 ? '#ffffff' : couleurAuvent;
      ctx.fillRect(x, 0, 64, h);
    }
  }, true);
  const auvent = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.18, 2.3),
    new THREE.MeshStandardMaterial({ map: auventTex, roughness: 0.65 }));
  auvent.position.set(0, 3.85, 5.35); auvent.rotation.x = 0.32; auvent.castShadow = true;
  g.add(auvent);
  // Porte vitrée double
  g.add(bloc(2.7, 3.5, 0.22, 0x2e3a46, 0, 1.95, 4.56, 0.5));
  g.add(bloc(1.12, 3.1, 0.08, 0xa8dcf7, -0.64, 1.95, 4.7, 0.2));
  g.add(bloc(1.12, 3.1, 0.08, 0xa8dcf7, 0.64, 1.95, 4.7, 0.2));
  g.add(boule(0.09, 0xffd23f, -0.16, 1.9, 4.78), boule(0.09, 0xffd23f, 0.16, 1.9, 4.78));
  // Vitrines + fenêtres d'étage
  for (const dx of [-3.6, 3.6]) {
    const vitrine = fenetre(2.3, 2.5, null); vitrine.position.set(dx, 2.0, 4.56); g.add(vitrine);
  }
  for (let dx = -4.2; dx <= 4.21; dx += 2.8) {
    const f = fenetre(1.5, 1.8, null); f.position.set(dx, 5.9, 4.56); g.add(f);
  }
  g.add(buisson(-5.2, 5.0, 1.1), buisson(5.2, 5.0, 1.1));
  return g;
}

// Voiture arrondie, avant vers +z
function voiture(couleur) {
  const g = new THREE.Group();
  const carrosserie = blocArrondi(2.35, 1.0, 4.9, couleur, 0.34, 0.32);
  carrosserie.position.y = 0.82;
  const habitacle = blocArrondi(2.05, 0.95, 2.55, 0x22303e, 0.36, 0.18);
  habitacle.position.set(0, 1.68, -0.25);
  const toitVoiture = blocArrondi(1.95, 0.22, 2.3, couleur, 0.1, 0.32);
  toitVoiture.position.set(0, 2.18, -0.25);
  g.add(carrosserie, habitacle, toitVoiture);
  // Pare-brise incliné clair
  const pareBrise = bloc(1.8, 0.85, 0.08, 0xbfe6fa, 0, 1.72, 1.06, 0.15);
  pareBrise.rotation.x = -0.42;
  g.add(pareBrise);
  // Phares, feux, pare-chocs, plaque
  for (const cote of [-1, 1]) {
    const phare = boule(0.21, 0xfff3b0, cote * 0.78, 0.95, 2.42, 1.25, 0.8, 0.55, 0.25);
    phare.material.emissive = new THREE.Color(0xffdf80); phare.material.emissiveIntensity = 0.55;
    g.add(phare);
    g.add(blocArrondi(0.5, 0.24, 0.12, 0xd81f2a, 0.06, 0.4)).children;
    const feu = g.children[g.children.length - 1];
    feu.position.set(cote * 0.78, 0.98, -2.44);
    const retro = blocArrondi(0.34, 0.26, 0.14, couleur, 0.07, 0.4);
    retro.position.set(cote * 1.28, 1.62, 0.85);
    g.add(retro);
  }
  g.add(blocArrondi(2.45, 0.34, 0.3, 0xe8edf2, 0.12, 0.45)).children;
  g.children[g.children.length - 1].position.set(0, 0.48, 2.48);
  g.add(blocArrondi(2.45, 0.34, 0.3, 0xe8edf2, 0.12, 0.45)).children;
  g.children[g.children.length - 1].position.set(0, 0.48, -2.48);
  g.add(bloc(0.85, 0.34, 0.06, 0xffffff, 0, 0.82, 2.56, 0.5));
  // Roues + enjoliveurs
  for (const dx of [-1.08, 1.08]) for (const dz of [-1.62, 1.62]) {
    const roue = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.42, 26), materiau(0x17181c, 0.9));
    roue.rotation.z = Math.PI / 2; roue.position.set(dx, 0.56, dz);
    roue.castShadow = true;
    const enjoliveur = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.46, 20), materiau(0xe8edf2, 0.35));
    enjoliveur.rotation.z = Math.PI / 2; enjoliveur.position.set(dx, 0.56, dz);
    const centre = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.5, 14), materiau(0x8a939e, 0.4));
    centre.rotation.z = Math.PI / 2; centre.position.set(dx, 0.56, dz);
    g.add(roue, enjoliveur, centre);
  }
  return g;
}

function arbre(x, z, echelle = 1) {
  const g = new THREE.Group();
  const tronc = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.44, 2.6, 12), materiau(0x7a4a26, 0.85));
  tronc.position.y = 1.3; tronc.castShadow = true;
  g.add(tronc);
  g.add(boule(1.65, 0x2f9e4f, 0, 3.9, 0, 1, 1.05, 1));
  g.add(boule(1.15, 0x3cb85e, -1.05, 3.2, 0.3));
  g.add(boule(1.05, 0x278a42, 1.05, 3.35, -0.25));
  g.add(boule(0.9, 0x46c96a, 0.15, 4.9, 0.2));
  // Pommes
  for (const [dx, dy, dz] of [[-1.2, 3.8, 0.9], [1.25, 4.1, 0.7]])
    g.add(boule(0.16, 0xe02040, dx, dy, dz, 1, 1, 1, 0.45));
  g.position.set(x, 0, z); g.scale.setScalar(echelle);
  return g;
}

function nuage(x, y, z, echelle = 1) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.32,
  });
  for (const [dx, dy, r] of [[0, 0, 2.2], [-2.0, -0.35, 1.55], [2.0, -0.3, 1.7], [-0.9, 0.65, 1.5], [1.0, 0.7, 1.45]]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 22, 16), mat);
    m.position.set(dx, dy, 0); m.scale.y = 0.72;
    g.add(m);
  }
  g.position.set(x, y, z); g.scale.setScalar(echelle);
  return g;
}

function lampadaire(x, z) {
  const g = new THREE.Group();
  const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 5.4, 10), materiau(0x2e3440, 0.6));
  poteau.position.y = 2.7; poteau.castShadow = true;
  const bras = bloc(1.15, 0.14, 0.14, 0x2e3440, x < 0 ? 0.5 : -0.5, 5.35, 0, 0.6);
  const lampe = boule(0.34, 0xfff2a8, x < 0 ? 1.0 : -1.0, 5.18, 0, 1.15, 0.8, 1, 0.4);
  lampe.material.emissive = new THREE.Color(0xffcc44); lampe.material.emissiveIntensity = 0.75;
  g.add(poteau, bras, lampe);
  g.position.set(x, 0, z);
  return g;
}

function boucheIncendie(x, z) {
  const g = new THREE.Group();
  const corps = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.85, 14), materiau(0xd81f2a, 0.5));
  corps.position.y = 0.45; corps.castShadow = true;
  g.add(corps, boule(0.3, 0xd81f2a, 0, 0.92, 0, 1, 0.75, 1, 0.5));
  g.add(boule(0.14, 0xffd23f, 0, 1.12, 0, 1, 1, 1, 0.4));
  for (const cote of [-1, 1]) {
    const sortie = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.3, 10), materiau(0xb81520, 0.5));
    sortie.rotation.z = Math.PI / 2; sortie.position.set(cote * 0.38, 0.58, 0);
    g.add(sortie);
  }
  g.position.set(x, 0, z);
  return g;
}

// Circulation sûre : une voiture freine puis s'arrête avant tout piéton
// présent dans sa voie, et avant la voiture qui la précède. Les piétons
// peuvent porter userData.rayonCollisionX / rayonCollisionZ (demi-largeur
// et demi-profondeur réelles) ; à défaut, des valeurs prudentes sont utilisées.
export function avancerVoitures(voitures, pietons, dt) {
  const demiLongueurVoiture = 2.65; // pare-chocs/plaque inclus
  const demiLargeurVoiture = 1.45;  // rétroviseurs inclus
  const margeArret = 0.9;

  for (const voiture of voitures) {
    const direction = voiture.userData.direction;
    const vitesseMax = voiture.userData.vitesse;
    let vitesse = voiture.userData.vitesseActuelle ?? vitesseMax;
    let ecartLibre = Infinity;

    for (const pieton of pietons) {
      const rayonX = pieton.userData.rayonCollisionX ?? 1.4;
      const rayonZ = pieton.userData.rayonCollisionZ ?? 0.75;
      if (Math.abs(pieton.position.x - voiture.position.x) >= demiLargeurVoiture + rayonX) continue;
      const devant = direction * (pieton.position.z - voiture.position.z);
      if (devant <= -rayonZ - demiLongueurVoiture) continue; // déjà derrière
      ecartLibre = Math.min(ecartLibre, devant - demiLongueurVoiture - rayonZ);
    }

    for (const autre of voitures) {
      if (autre === voiture || autre.userData.direction !== direction) continue;
      if (Math.abs(autre.position.x - voiture.position.x) >= demiLargeurVoiture * 2) continue;
      const devant = direction * (autre.position.z - voiture.position.z);
      if (devant <= 0) continue;
      ecartLibre = Math.min(ecartLibre, devant - demiLongueurVoiture * 2);
    }

    // Vitesse qui permet toujours de s'arrêter avant l'obstacle.
    const vitesseSure = ecartLibre === Infinity
      ? vitesseMax
      : Math.min(vitesseMax, Math.max(0, (ecartLibre - margeArret) * 1.2));
    const variationMax = (vitesseSure < vitesse ? 7 : 2.5) * dt;
    vitesse += Math.max(-variationMax, Math.min(variationMax, vitesseSure - vitesse));
    vitesse = Math.min(vitesse, vitesseSure);
    voiture.userData.vitesseActuelle = vitesse;

    voiture.position.z += direction * vitesse * dt;
    if (voiture.position.z > 86) voiture.position.z = -86;
    if (voiture.position.z < -86) voiture.position.z = 86;
  }
}

export function creerVille(scene) {
  const ville = new THREE.Group();

  // Sol : herbe, route, trottoirs texturés
  const herbeTex = materiauSol(0x5cc24e, 'herbe'); herbeTex.repeat.set(26, 30);
  const herbe = new THREE.Mesh(new THREE.BoxGeometry(150, 0.2, 175),
    new THREE.MeshStandardMaterial({ map: herbeTex, roughness: 0.95 }));
  herbe.position.y = -0.1; herbe.receiveShadow = true;
  ville.add(herbe);

  const routeTex = materiauSol(0x3c4048, 'route'); routeTex.repeat.set(2, 34);
  const route = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.24, 175),
    new THREE.MeshStandardMaterial({ map: routeTex, roughness: 0.92 }));
  route.position.y = 0.0; route.receiveShadow = true;
  ville.add(route);

  const trotTex = materiauSol(0xd9dee4, 'trottoir'); trotTex.repeat.set(1, 44);
  for (const cote of [-1, 1]) {
    const trottoir = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.34, 175),
      new THREE.MeshStandardMaterial({ map: trotTex, roughness: 0.88 }));
    trottoir.position.set(cote * 7.3, 0.05, 0); trottoir.receiveShadow = true;
    ville.add(trottoir);
    ville.add(bloc(0.34, 0.36, 175, 0xf2f4f6, cote * 5.92, 0.06, 0, 0.8)); // bordure
  }
  // Ligne centrale + passages piétons
  for (let z = -82; z < 86; z += 6.5) ville.add(bloc(0.42, 0.05, 3.1, 0xffffff, 0, 0.15, z, 0.7));
  for (const pz of [10, -26, 46]) {
    for (let x = -4.4; x <= 4.41; x += 1.75) ville.add(bloc(1.15, 0.05, 3.4, 0xffffff, x, 0.15, pz, 0.7));
  }

  // Maisons différenciées (v11) : tailles, hauteurs, largeurs et
  // couleurs variées d'une maison à l'autre, façade vers la route.
  // [x, z, couleur, toit, volets, échelleLargeur, échelleHauteur, échelleProfondeur]
  const maisons = [
    [-15.5, -46, 0xffd23f, 0xb8452e, 0x2e3440, 1.12, 1.18, 1.05], // grande jaune haute
    [15.5, -46, 0x7fc4e8, 0x33549e, 0xffffff, 0.88, 0.78, 0.9],    // petite bleue basse
    [-15.5, -34, 0xff9ecb, 0x8e3a6e, 0xffffff, 1.0, 1.0, 1.0],
    [15.5, -22, 0xa8d86a, 0x2e7d32, 0x5a3a22, 1.18, 0.92, 1.1],    // large verte
    [-15.5, -22, 0xff8c42, 0x8a3b12, 0xffffff, 0.92, 1.22, 0.95],  // orange étroite et haute
    [15.5, 2, 0xc9a0ff, 0x5e35b1, 0xffffff, 1.05, 1.08, 1.0],
    [-15.5, 14, 0x5fd4c4, 0x00796b, 0xffffff, 1.15, 0.85, 1.08],   // turquoise large et basse
    [15.5, 26, 0xfff3d6, 0xd84315, 0x2e3440, 0.95, 1.15, 0.98],    // crème haute
    [-15.5, 38, 0xe85d4a, 0x6e2418, 0xffffff, 1.08, 0.95, 1.02],   // rouge brique
    [15.5, 50, 0x8fe3b0, 0x1e6e4e, 0x5a3a22, 0.9, 0.82, 0.92],     // petite menthe
    [-15.5, 62, 0xa8c8ff, 0x2a3f7d, 0xffffff, 1.14, 1.12, 1.06],   // grande bleue
    [15.5, 74, 0xffe082, 0xb8452e, 0x2e3440, 1.0, 0.9, 1.0],
    [-15.5, -70, 0xd9f2c2, 0x2e7d32, 0xffffff, 0.94, 1.05, 0.96],
    [15.5, -70, 0xffb3c8, 0x8e3a6e, 0xffffff, 1.1, 1.0, 1.04],
  ];
  for (const [x, z, c, t, v, sx, sy, sz] of maisons) {
    const m = maison(c, t, v);
    // Reculer les maisons profondes pour que le porche reste hors trottoir
    const xAjuste = Math.sign(x) * (9.7 + 6.1 * sz);
    m.position.set(xAjuste, 0, z);
    m.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; // façade vers la route
    m.scale.set(sx, sy, sz);
    ville.add(m);
    // Allée devant la maison
    const allee = bloc(5.6, 0.1, 2.4, 0xe3e8ec, x < 0 ? -10.6 : 10.6, 0.06, z, 0.85);
    ville.add(allee);
  }

  // Bâtiments spéciaux, enseigne lisible depuis la route
  const speciaux = [
    [16, -34, 'ÉCOLE', 0xfff0d0, '#e67e22', '#e67e22'],
    [-16, -10, 'MAIRIE', 0xf4f6f8, '#1d2a4a', '#1d2a4a'],
    [-16, 2, 'MAGASIN', 0xd6f2ff, '#0090c8', '#00b8d8'],
    [16, 14, 'PIZZA', 0xffe3d3, '#d81f2a', '#d81f2a'],
    [-16, 26, 'HÔPITAL', 0xffffff, '#d81f5a', '#ff7aa8'],
    [16, 62, 'BOULANGERIE', 0xfff3d6, '#b97a26', '#e8a94b'],
  ];
  const echellesSpeciaux = [1.08, 1.16, 0.94, 0.9, 1.12, 0.96];
  speciaux.forEach(([x, z, nom, c, ens, auv], i) => {
    const b = batimentSpecial(nom, c, ens, auv);
    const e = echellesSpeciaux[i % echellesSpeciaux.length];
    b.position.set(Math.sign(x) * (10.4 + 6.2 * e), 0, z);
    b.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2;
    b.scale.set(e, e * (i % 2 ? 0.94 : 1.06), e);
    ville.add(b);
  });

  // Voitures (animées depuis index.html via userData)
  const voitures = [];
  const defsVoitures = [
    [-2.85, -30, 0xe02040, 1, 5.2], [2.85, 18, 0x2266e8, -1, 4.6],
    [-2.85, 34, 0xffc400, 1, 4.2], [2.85, -58, 0x22aa66, -1, 5.6],
    [-2.85, -74, 0xff7a1a, 1, 4.8], [2.85, 58, 0x9b5de5, -1, 4.4],
  ];
  for (const [x, z, c, dir, vitesse] of defsVoitures) {
    const v = voiture(c);
    v.position.set(x, 0.12, z);
    v.rotation.y = dir > 0 ? 0 : Math.PI;
    v.userData = { direction: dir, vitesse };
    voitures.push(v); ville.add(v);
  }

  // Arbres, lampadaires, bouches d'incendie, fleurs
  for (let z = -66; z <= 78; z += 16) {
    ville.add(arbre(-10.2, z + 5, 0.95 + ((z * 7) % 3) * 0.12));
    ville.add(arbre(10.2, z - 3, 0.9 + ((z * 5) % 3) * 0.14));
    ville.add(lampadaire(-6.15, z), lampadaire(6.15, z + 8));
  }
  ville.add(boucheIncendie(-6.3, 6.5), boucheIncendie(6.3, -18), boucheIncendie(-6.3, 42));
  for (let z = -60; z <= 72; z += 9) {
    for (const cote of [-1, 1]) {
      const c = [0xff4da6, 0xffd23f, 0xff6b4a, 0xffffff][Math.abs(z / 3 + cote) % 4];
      ville.add(boule(0.17, c, cote * 8.95, 0.34, z + cote * 2, 1, 0.85, 1, 0.6));
      ville.add(boule(0.3, 0x2f9e4f, cote * 8.95, 0.2, z + cote * 2, 1.2, 0.7, 1.2, 0.85));
    }
  }

  // Nuages gonflés (dérive douce depuis index.html)
  const nuages = [];
  for (const [x, y, z, s] of [[-24, 24, -52, 1.5], [20, 27, -30, 1.9], [-14, 22, -8, 1.15],
                              [26, 25, 14, 1.6], [-28, 28, 34, 2.0], [12, 23, 52, 1.25], [0, 30, -78, 2.2]]) {
    const n = nuage(x, y, z, s);
    nuages.push(n); ville.add(n);
  }

  ville.userData = { voitures, nuages };
  scene.add(ville);
  return ville;
}
