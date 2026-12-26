# Skill Ma Ville 3D

Vidéos blocs 3D style Roblox, vertical 9:16, 1080x1920.
Vrai moteur three.js seulement. Jamais de remplacement plat 2D.
Si le rendu refuse, réessaie jusqu'à ce que ça marche.

Projet séparé de Julo : ne jamais le mélanger avec ses autres projets.

## Recherche vérifiée : structure des vidéos qui marchent
1. Première phrase = la règle impossible de la ville,
   dite comme si c'était normal.
2. Montrer 2 ou 3 exemples de la règle dans la vie des gens.
3. Le principal casse la règle, ça empire.
4. Retournement final : le secret du maire / du profiteur,
   il paie à la fin.
5. 1 phrase = 1 plan. Coupe rapide toutes les 2-3 secondes.
6. La règle toujours visible : panneau, compteur géant,
   chiffre au-dessus de la tête.

## Look obligatoire (niveau v16, fiche personnage de Julo)
Références de Julo : style et qualité seulement, jamais copier
les personnages, les vêtements exacts ni les histoires des captures.
Exception : le principal suit SA fiche exacte ci-dessous.

### Fiche exacte du principal (Julo, 2026-12-26, image 3 vues)
Hauteur totale 3,35, sol y=0 (unités fiche, échelle scène x1,55) :
- Basket : 0,42 x 0,18 x 0,72, centre y 0,09 (blanche, lacets)
- Jambe : 0,44 x 0,95 x 0,48, centre y 0,65, x = -0,30 et +0,30
- Torse hoodie : 1,20 x 1,15 x 0,62, centre y 1,68
- Bras : 0,42 x 1,05 x 0,46, centre y 1,70, x = -0,83 et +0,83
- Main : 0,38 x 0,22 x 0,42, centre y 1,08
- Tête : 0,92 x 0,85 x 0,82, centre y 2,72
- Cheveux : 1,00 x 0,38 x 0,90, centre y 3,16
- Capuche dos : 0,85 x 0,55 x 0,28, centre y 2,05
- Yeux : y 2,80, x = -0,18 et +0,18 ; Bouche : y 2,52
Look : cheveux noirs épais ébouriffés en masse volumineuse
(mèches pointues propres, dômes/cônes aplatis groupés, jamais de
dalle ni d'éclatement), grands yeux ovales noirs, petits sourcils,
sourire simple, hoodie rouge capuche au cou et dans le dos,
cordons blancs, poche kangourou, bord-côte bas et manches,
pantalon noir, baskets blanches à lacets. Coins arrondis doux.
Même système de proportions pour héros, maire et voisins,
chacun garde son identité.
- Tête avatar Roblox classique : cylindre simple à 48 segments
  (v15), face avant propre. INTERDIT pour la tête : extrusion
  biseautée, lathe, profil ou déformation de sommets — la v14 a
  produit des têtes « aliens » éclatées en pointes. Coiffure et
  casquette en dôme demi-sphère qui épouse le dessus de la tête,
  jamais de dalle plate, jamais de pointes, jamais sur les yeux.
  Avant chaque envoi sur GitHub : capture locale réelle regardée,
  têtes propres vérifiées à l'œil, sinon on ne pousse pas.
- Visage de la fiche : deux grands yeux ovales noirs verticaux,
  petits sourcils, sourire simple. Jamais de joues roses, de nez
  dessiné ni de reflets. Émotions : neutre, content, peur,
  colère, triste, choqué (`definirEmotion`).
- Vêtements détaillés dessinés en canvas : cordons, poche,
  motifs originaux, costume et cravate, badge, tablier, etc.
  Chaque personnage reconnaissable, toujours le même à chaque épisode.
- Beaucoup de voisins : mamie, policier, docteure, prof,
  enfant, boulangère. Chacun avec son métier visible.
- Ville : maisons différenciées (tailles, hauteurs, largeurs et
  couleurs variées, une grande, une petite...), à bardage,
  façade tournée vers la route,
  fenêtres à cadre et volets, portes, porches à piliers, toits,
  cheminées, fenêtre ronde du grenier, école, mairie, magasins,
  pizza, hôpital, boulangerie avec enseignes lisibles, rue,
  trottoirs, passage piéton, herbe verte claire, arbres et
  buissons arrondis, voitures arrondies qui roulent, lampadaires,
  nuages gonflés, foule qui circule vraiment sur les trottoirs.
- Même ville qui revient à chaque épisode, comme une série.
- Lumière soleil chaude, ciel en dégradé, ombres douces,
  couleurs jouet saturées, tone mapping propre.

## Mouvements disponibles (personnages.js)
- `animerMarche` : bras et jambes opposés, rebond, inclinaison.
- `animerParole` : tête vivante et gestes des mains.
- `animerIdle` : respiration, regard qui bouge.
- `animerPointer`, `animerSaluer`, `animerSauter`, `animerDanser`.
- Pieds au sol, personnages très grands dans le cadre, ils le
  remplissent comme les références, les 3 principaux lisibles,
  jamais les uns à travers les autres.
- Caméra qui bouge doucement devant les visages, jamais fixe
  longtemps, ville visible derrière les personnages.

## Méthode obligatoire, dans cet ordre
1. Propose 5 idées fortes : règle choc, injustice, chiffre,
   émotion, profiteur qui paie à la fin.
2. L'utilisateur choisit un numéro.
3. Scénario détaillé en paragraphes normaux, lisible.
4. Validation : Je valide / Je ne valide pas. Rien avant le oui.
   (Exception : quand Julo autorise explicitement un lot sans
   validation, comme les lots qualité v10 et v11 du 2026-12-26.)
5. Choix de la voix : voix générée ici, ou texte pour ElevenLabs.
6. Storyboard : 1 image par plan, vérifiée avant le rendu.
7. Rendu avec moteur.js, personnages.js, ville.js, camera.js.
8. Sous-titres blancs majuscules, un mot à la fois.
   Compteurs jaunes géants quand il y a un chiffre.
9. Histoire complète, jamais coupée, morale + question finale.
10. Contrôle qualité noté sur 100, défauts écrits honnêtement.
11. Livraison : vidéo 1080x1920, couverture, description,
    commentaire épinglé, en blocs copiables séparés.
12. Toujours dire : heure de début, heure de fin, temps total.

## Les 3 personnages principaux
- Principal : hoodie rouge, capuche baissée, narrateur, une seule voix.
- Héros : tenue bleue, casquette bleue à étoile jaune, il agit,
  casse la règle, sauve.
- Maire : costume noir, cravate rouge, cheveux gris,
  il a créé la règle, il cache un secret.

## Règles
- Chaque histoire originale, jamais copiée.
- Caméra qui tourne dans chaque plan, jamais fixe longtemps.
- Personnages grands, pieds au sol, visages vivants.
- Ville éclairée, textures partout, foule vivante.
- Ne jamais commencer une vidéo si le look n'est pas validé.
- Cache téléphone : à CHAQUE modification des fichiers, augmenter
  le numéro de version des imports dans index.html (ex. ?v=10,
  puis ?v=12...) et donner à Julo le lien du site avec le même
  paramètre (ex. .../ma-ville-3d/?v=10), sinon son téléphone
  garde les anciens fichiers et le visage peut redevenir rouge.
- Un fichier à la fois et français simple quand Julo guide
  lui-même ; modifications directes sur GitHub quand il l'autorise.
