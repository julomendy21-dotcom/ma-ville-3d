// ville.js v2 - Ma Ville 3D
// Maisons avec toits, école, mairie, magasins, voitures

import * as THREE from 'three';

function bloc(l, h, p, couleur, x, y, z) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(l, h, p),
    new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.8 })
  );
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function toit(largeur, profondeur, couleur, x, y, z) {
  const forme = new THREE.Shape();
  forme.moveTo(-largeur / 2 - 0.4, 0);
  forme.lineTo(largeur / 2 + 0.4, 0);
  forme.lineTo(0, largeur / 2.6);
  forme.closePath();
  const geo = new THREE.ExtrudeGeometry(forme, { depth: profondeur + 0.8, bevelEnabled: false });
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.85 }));
  m.position.set(x, y, z - profondeur / 2 - 0.4);
  m.castShadow = true;
  return m;
}

function enseigne(texte, couleurFond, x, y, z, rotationY = 0) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = couleurFond; g.fillRect(0, 0, 512, 128);
  g.fillStyle = '#ffffff';
  g.font = '900 62px Arial';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(texte, 256, 68);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(6, 1.5, 0.25),
    new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })
  );
  m.position.set(x, y, z);
  m.rotation.y = rotationY;
  return m;
}

function maison(x, z, couleur, couleurToit, faceRoute = 1) {
  const g = new THREE.Group();
  g.add(bloc(7, 5, 7, couleur, 0, 2.5, 0));
  g.add(toit(7, 7, couleurToit, 0, 5, 0));
  g.add(bloc(1.4, 2.6, 0.2, 0x6b3f1d, 0, 1.3, faceRoute * 3.55)); // porte
  for (const dx of [-2.1, 2.1]) {
    const f = bloc(1.5, 1.5, 0.15, 0xbfeaff, dx, 3.2, faceRoute * 3.55);
    f.material.emissive = new THREE.Color(0x99ddff);
    f.material.emissiveIntensity = 0.35;
    g.add(f);
    g.add(bloc(1.7, 0.18, 0.2, 0xffffff, dx, 4.05, faceRoute * 3.55));
  }
  g.add(bloc(0.9, 2.2, 0.9, 0xaa5544, 2.2, 7, -1.5)); // cheminée
  g.position.set(x, 0, z);
  return g;
}

function batimentSpecial(x, z, nom, couleur, couleurEnseigne, faceRoute = 1) {
  const g = new THREE.Group();
  g.add(bloc(11, 8, 9, couleur, 0, 4, 0));
  g.add(bloc(12, 0.7, 10, 0xffffff, 0, 8.3, 0));
  g.add(bloc(2.2, 3.6, 0.25, 0x333333, 0, 1.8, faceRoute * 4.6));
  for (let dx = -4; dx <= 4; dx += 2.7) {
    if (dx === 0) continue;
    const f = bloc(1.8, 2.2, 0.15, 0xfff2a8, dx, 5.5, faceRoute * 4.55);
    f.material.emissive = new THREE.Color(0xffdd66);
    f.material.emissiveIntensity = 0.5;
    g.add(f);
  }
  const e = enseigne(nom, couleurEnseigne, 0, 9.6, faceRoute * 3.5, faceRoute === 1 ? 0 : Math.PI);
  g.add(e);
  g.position.set(x, 0, z);
  return g;
}

function voiture(x, z, couleur, rotationY = 0) {
  const g = new THREE.Group();
  g.add(bloc(2.2, 0.9, 4.6, couleur, 0, 0.75, 0));
  g.add(bloc(2, 0.85, 2.4, 0xbfeaff, 0, 1.55, -0.2));
  for (const dx of [-1.05, 1.05]) for (const dz of [-1.6, 1.6]) {
    const roue = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.48, 0.35, 20),
      new THREE.MeshStandardMaterial({ color: 0x181818, roughness: 0.9 })
    );
    roue.rotation.z = Math.PI / 2;
    roue.position.set(dx, 0.48, dz);
    roue.castShadow = true;
    g.add(roue);
  }
  g.add(bloc(0.45, 0.3, 0.12, 0xfff2a8, -0.7, 0.85, 2.32));
  g.add(bloc(0.45, 0.3, 0.12, 0xfff2a8, 0.7, 0.85, 2.32));
  g.position.set(x, 0, z);
  g.rotation.y = rotationY;
  return g;
}

export function creerVille(scene) {
  const ville = new THREE.Group();

  ville.add(bloc(140, 0.2, 160, 0x63c74d, 0, -0.1, 0)); // herbe claire
  ville.add(bloc(11, 0.24, 160, 0x3a3a42, 0, 0, 0));    // route
  ville.add(bloc(2.6, 0.3, 160, 0xd8d8d8, -6.8, 0.03, 0)); // trottoirs
  ville.add(bloc(2.6, 0.3, 160, 0xd8d8d8, 6.8, 0.03, 0));
  for (let z = -75; z < 80; z += 6) ville.add(bloc(0.45, 0.27, 3, 0xffffff, 0, 0.02, z));
  for (let x = -4; x <= 4; x += 1.6) ville.add(bloc(1, 0.27, 3.2, 0xffffff, x, 0.02, 8)); // passage piéton

  // Maisons colorées
  const maisons = [
    [-14, -34, 0xffd23f, 0xe02020], [14, -34, 0x6ecbff, 0x2244aa],
    [-14, -22, 0xff9ecb, 0xaa2266], [14, -10, 0xa8e063, 0x2e7d32],
    [-14, 14, 0xffb84d, 0xcc5500],  [14, 26, 0xc39bff, 0x5e35b1],
    [-14, 38, 0x7fe3d0, 0x00796b],  [14, 50, 0xffe082, 0xd84315],
  ];
  for (const [x, z, c, t] of maisons) ville.add(maison(x, z, c, t, x < 0 ? 1 : -1));

  // Bâtiments spéciaux
  ville.add(batimentSpecial(15, -22, 'ÉCOLE', 0xfff3d6, '#e67e22', -1));
  ville.add(batimentSpecial(-15, -10, 'MAIRIE', 0xf2f2f2, '#1a1a2e', 1));
  ville.add(batimentSpecial(-15, 2, 'MAGASIN', 0xd6f2ff, '#0099cc', 1));
  ville.add(batimentSpecial(15, 14, 'PIZZA', 0xffe0d6, '#e02020', -1));
  ville.add(batimentSpecial(-15, 26, 'HÔPITAL', 0xffffff, '#e02060', 1));

  // Voitures
  ville.add(voiture(-2.8, -18, 0xe02020));
  ville.add(voiture(2.8, 20, 0x2266ff, Math.PI));
  ville.add(voiture(-2.8, 44, 0xffcc00));

  // Lampadaires et arbres carrés
  for (let z = -48; z <= 60; z += 16) {
    for (const cote of [-1, 1]) {
      ville.add(bloc(0.25, 5.2, 0.25, 0x222233, cote * 6.2, 2.6, z));
      const lampe = bloc(0.75, 0.75, 0.75, 0xfff2a8, cote * 6.2, 5.4, z);
      lampe.material.emissive = new THREE.Color(0xffcc44);
      lampe.material.emissiveIntensity = 1;
      ville.add(lampe);
      ville.add(bloc(0.55, 2.1, 0.55, 0x7a4a21, cote * 8.6, 1.05, z + 7));
      ville.add(bloc(2.4, 2.4, 2.4, 0x2fa84f, cote * 8.6, 3.4, z + 7));
      ville.add(bloc(1.7, 1.7, 1.7, 0x3fbf5f, cote * 8.6, 4.9, z + 7));
    }
  }

  scene.add(ville);
  return ville;
}
