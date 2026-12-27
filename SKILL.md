---
name: ville-vivante-3d
description: Décors riches, habits réalistes et colorés, et foule animée pour le projet ma-ville-3d (three.js r128, style Roblox, rendu cinéma). À utiliser pour toute création ou amélioration de la ville, des maisons, des arbres, des personnages ou de leurs vêtements.
---

# Ville vivante 3D

## Règles
- Ne pas déplacer ni recolorer la ville existante (route, passage piéton, trottoirs, maisons). Ajouter autour.
- Héros : hoodie, casquette et pantalon rouges, grand sourire. Maire : grand, en blanc, cheveux blancs sur les côtés.
- Habitants : habits colorés et variés, comme dans une vraie rue (ambiance ouest-africaine et moderne). Pour les remettre en bleu : `HABITANTS_EN_BLEU = true`.
- Si des photos sont jointes, elles passent avant les couleurs et modèles ci-dessous.
- Travailler par étapes et montrer chaque étape : habits, foule, maisons, arbres, caméra.

## Garde-robe
| Habit | Détails à faire |
| --- | --- |
| Grand boubou | Long, ample, manches larges, broderie dorée au col, bonnet |
| Robe en wax | Longue, motifs vifs, foulard noué assorti |
| Taille basse | Haut ajusté, pagne d'un autre motif, foulard |
| Kaftan | Tunique longue et pantalon de même couleur, broderie |
| Maillot de foot | Rayures, numéro, short, baskets |
| Jean et chemise | Col, boutons, ceinture |
| Écolier | Uniforme et sac à dos |

Varier aussi : teintes de peau, tailles, coiffures, sacs, bassines portées sur la tête. Ne jamais mettre deux tenues identiques côte à côte.

## Qualité du décor
- Maisons : toits plats avec terrasse ou tuiles, portes peintes, volets, balcons, linge qui sèche.
- Arbres : baobab, palmier, manguier, avec le feuillage qui bouge.
- Rue : boutiques avec enseignes, étals, lampadaires, taxis, charrette, bancs, poubelles.
- Image : `renderer.outputEncoding = THREE.sRGBEncoding`, `renderer.toneMapping = THREE.ACESFilmicToneMapping`, ombres douces, brume.
- Téléphone : garder 30 images par seconde, partager les géométries et matières.

## Code de base (decor.js)
Charger après three.js et après le code de la ville, puis :
`Decor.peupler(scene, 60);` et, dans la boucle d'animation, `Decor.animer(temps);` (temps en secondes).

```js
(function () {
  const HABITANTS_EN_BLEU = false;
  const geos = {}, mats = {}, marcheurs = [], feuillages = [];
  const hasard = t => t[Math.floor(Math.random() * t.length)];
  const WAX = [['#e63946','#ffd23f','#1d3557'], ['#f77f00','#2a9d8f','#ffffff'],
    ['#8338ec','#ffbe0b','#06d6a0'], ['#d00070','#00a6a6','#ffe066'], ['#006d32','#ffb703','#7f1d1d']];
  const BLEUS = [['#1d4ed8','#93c5fd','#ffffff'], ['#1e3a8a','#38bdf8','#fbbf24']];
  const PEAUX = ['#4a2c1d', '#6b3f26', '#8d5a37', '#a9744f'];

  function mat(c) { return mats[c] || (mats[c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })); }

  // Tissu wax dessiné sur un canvas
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
    t.encoding = THREE.sRGBEncoding;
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

  // Types : boubou, robe, taillebasse, kaftan, maillot, jean, ecolier, heros, maire
  function personnage(type) {
    const g = new THREE.Group(), p = hasard(HABITANTS_EN_BLEU ? BLEUS : WAX);
    const peau = mat(hasard(PEAUX)), or = mat('#e9b949'), noir = mat('#15100d');
    let haut = mat(p[0]), bas = mat(p[2]);
    if (type === 'robe' || type === 'boubou') haut = bas = wax(p);
    if (type === 'taillebasse') bas = wax(p);
    if (type === 'kaftan') bas = haut;
    if (type === 'jean') bas = mat('#2b4c7e');
    if (type === 'ecolier') { haut = mat(HABITANTS_EN_BLEU ? p[1] : '#f4f1e8'); bas = mat('#1d3557'); }
    if (type === 'heros') haut = bas = mat('#d62828');
    if (type === 'maire') haut = bas = mat('#f8f8f5');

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
    } else {
      if (type === 'kaftan') { cone(g, 0.37, 0.44, 0.7, haut, 0, 0.75, 0); bloc(g, 0.12, 0.6, 0.02, or, 0, 1.3, 0.21); }
      if (type === 'maillot') [-0.2, 0, 0.2].forEach(x => bloc(g, 0.09, 0.8, 0.01, mat(p[1]), x, 1.25, 0.207));
      if (type === 'jean') bloc(g, 0.72, 0.1, 0.42, noir, 0, 0.88, 0);
      if (type === 'ecolier') bloc(g, 0.5, 0.55, 0.24, mat(p[1]), 0, 1.25, -0.33);
      if (type === 'heros') {
        cone(g, 0.3, 0.31, 0.16, haut, 0, 2.3, 0); bloc(g, 0.4, 0.05, 0.28, haut, 0, 2.24, 0.34);
        boule(g, 0.24, haut, 0, 1.66, -0.22);
      } else if (type === 'maire') {
        [-0.3, 0.3].forEach(x => bloc(g, 0.08, 0.28, 0.46, mat('#eeeeee'), x, 2.08, -0.02));
        g.scale.setScalar(1.25);
      } else bloc(g, 0.58, 0.14, 0.53, noir, 0, 2.28, 0);
    }
    g.userData = { jambes, bras, phase: Math.random() * 6 };
    return g;
  }

  function baobab(s, x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); s.add(g);
    cone(g, 0.8, 1.4, 5, mat('#8d6e58'), 0, 2.5, 0);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      feuillages.push(boule(g, 1.2, mat('#4c8c2b'), Math.cos(a) * 1.8, 5.6, Math.sin(a) * 1.8));
    }
  }
  function palmier(s, x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); s.add(g);
    cone(g, 0.2, 0.35, 6, mat('#9c7a4f'), 0, 3, 0, 8);
    const tete = new THREE.Group(); tete.position.y = 6; g.add(tete); feuillages.push(tete);
    for (let i = 0; i < 7; i++) {
      const f = new THREE.Group(); f.rotation.y = i * Math.PI * 2 / 7; tete.add(f);
      bloc(f, 0.6, 0.08, 2.8, mat('#2f9e44'), 0, -0.3, 1.3).rotation.x = 0.3;
    }
  }
  function maison(s, x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); s.add(g);
    g.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2;
    const mur = mat(hasard(['#f4a261', '#e9c46a', '#f1faee', '#a8dadc', '#e5989b']));
    const h = hasard([4, 6, 8]), bois = mat('#1d6f8a');
    bloc(g, 6, h, 5, mur, 0, h / 2, 0);
    bloc(g, 6.4, 0.3, 5.4, mat('#b5651d'), 0, h + 0.15, 0);
    bloc(g, 1.2, 2.1, 0.1, bois, 0, 1.05, 2.55);
    for (let y = 2.8; y < h; y += 2) [-1.8, 1.8].forEach(a => {
      bloc(g, 1.1, 1, 0.1, bois, a, y, 2.55);
      bloc(g, 1.5, 0.12, 0.5, mur, a, y - 0.6, 2.75);
    });
  }

  window.Decor = {
    personnage, baobab, palmier, maison,
    peupler(scene, nombre = 60) {
      // Nouveaux quartiers, hors des maisons existantes
      for (let z = -54; z <= 54; z += 9) if (Math.abs(z) > 30) [-13, 13].forEach(x => maison(scene, x, z));
      for (let z = -50; z <= 50; z += 12) if (Math.abs(z) > 8) [-22, 22].forEach(x => (Math.random() < 0.5 ? baobab : palmier)(scene, x + (x > 0 ? 12 : -12), z));
      const types = ['boubou', 'robe', 'taillebasse', 'kaftan', 'maillot', 'jean', 'ecolier'];
      for (let i = 0; i < nombre; i++) {
        const o = personnage(types[i % types.length]);
        const cote = i % 2 ? 1 : -1;
        o.position.set(cote * (5.6 + Math.random() * 1.2), 0.16, Math.random() * 100 - 50);
        const sens = Math.random() < 0.5 ? 1 : -1;
        o.rotation.y = sens > 0 ? 0 : Math.PI;
        o.userData.vitesse = sens * (0.8 + Math.random() * 0.8);
        scene.add(o); marcheurs.push(o);
      }
      const heros = personnage('heros'); heros.position.set(1, 0.07, 8); scene.add(heros);
      const maire = personnage('maire'); maire.position.set(-6.2, 0.16, 8); scene.add(maire);
    },
    animer(temps) {
      const dt = Math.min(temps - (this.avant || temps), 0.05); this.avant = temps;
      marcheurs.forEach(o => {
        const u = o.userData, a = Math.sin(temps * 6 + u.phase) * 0.5;
        o.position.z += u.vitesse * dt;
        if (o.position.z > 52) o.position.z = -52;
        if (o.position.z < -52) o.position.z = 52;
        u.jambes[0].rotation.x = a; u.jambes[1].rotation.x = -a;
        u.bras[0].rotation.x = -a * 0.7; u.bras[1].rotation.x = a * 0.7;
      });
      feuillages.forEach((f, i) => f.rotation.z = Math.sin(temps * 1.3 + i) * 0.05);
    }
  };
})();
```

## Ensuite
Ajouter voitures, taxis, marché, boutiques, mosquée et école, puis la caméra cinéma (plan drone, travelling, gros plans).
