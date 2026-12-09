# Checklist manuelle, issue #8 (sélecteur de skins « multitâche »)

À dérouler sur appareils réels avant de fusionner. Pour rejouer l'onboarding : supprimer la clé `tg-onboarded` du localStorage (ou navigation privée). Pour forcer la notification du concierge : `sessionStorage.setItem('tg-visits', '3')` puis recharger, elle arrive après environ 10 s.

## Partout (mobile et ordinateur)

- [ ] Première visite : le multitâche s'affiche dès la première image (fond teinté, aucun flash de la page), les 4 cartes montent, la séquence joue puis ouvre le skin en cours. Aucune saisie (clic, molette, clavier) n'est prise pendant l'animation.
- [ ] Deuxième visite : pas d'onboarding.
- [ ] `prefers-reduced-motion` activé : pas d'onboarding, pas de zoom, les encres de StylePress sont immobiles, le changement de skin reste possible.
- [ ] La pilule (année + 4 points) est identique dans les 4 skins, au-dessus de la zone de sécurité. Sur Word (≥ 640 px), elle passe au-dessus de la barre d'état.
- [ ] Au-delà de 80 px de défilement, la pilule se replie en trait 134x5 qui sert de jauge de lecture ; elle se redéploie après 24 px de remontée ; toujours dépliée sous 80 px.
- [ ] Toucher ou cliquer la pilule ouvre le multitâche ; la carte en cours porte l'anneau blanc ; le fond prend la teinte de la carte visée (transition 0,6 s).
- [ ] Choisir une autre carte : zoom jusqu'au plein écran, bascule réelle sans saut visible, la lecture reprend à la même section (ancre conservée).
- [ ] Toucher le fond, la pilule ou Échap ramène à la page, à la même position.
- [ ] Glisser la pilule sur le côté : deux pages côte à côte (échelle 0,92, écart 16 px), élastique aux extrémités, validation à 22 % de la largeur ou par vitesse ; en deçà, retour sans changement.
- [ ] Un seul tic haptique par geste, au franchissement du seuil (jamais à la validation).
- [ ] Le nom dans le header remonte en haut en douceur (les 4 skins).
- [ ] StylePress : « Un contenu, quatre styles », plus de « Essayez : », encres qui respirent, aucune réaction au survol.
- [ ] Plus aucune trace de l'ancien deck de skins (Hero Vercel, encart Word, document .md).
- [ ] Concierge : une seule notification neutre, verre sombre, en-tête « Concierge · maintenant », icône propre au skin (trombone, tache riso, triangle, `#`).
- [ ] Notification : toucher ou tirer vers le bas déplie le « pourquoi » ; glisser vers le haut ferme ; Échap ferme ; fermeture seule à 7 s sauf si dépliée ou survolée.
- [ ] « Ne plus me déranger » : plus aucune notification, y compris après rechargement et dans un nouvel onglet (localStorage `tg-concierge-muted`).
- [ ] Une réplique qui arrive pendant que le multitâche est ouvert attend sa fermeture.
- [ ] FR/EN : le sélecteur de langue fonctionne comme avant ; les aperçus des cartes et les libellés de la pilule suivent la langue.
- [ ] Debrief du concierge inchangé.
- [ ] Une URL inconnue (ex. `/nimporte-quoi`) redirige vers l'accueil (307).
- [ ] Lecteur d'écran : la pilule annonce « Version {skin}, {année}. Voir les 4 versions du site » ; la notification est lue (`role="status"`).

## Android (Chrome)

- [ ] Barre du navigateur teintée selon le skin (Word `#1d2c8f`, Graphic `#b3256f`, Vercel `#141a26`, .md `#1d5a44`) et selon la carte visée dans le multitâche.
- [ ] Vibration de 10 ms au seuil de chaque geste (pilule vers le haut à 60 px, sur le côté à 22 %, carte vers le bas à 80 px).
- [ ] Vibration légère (6 ms) à l'arrivée d'une notification, seulement si la page a déjà reçu une interaction (limite du navigateur).
- [ ] Multitâche mobile : file horizontale en scroll-snap, voisines visibles.
- [ ] Glisser une carte vers le bas l'ouvre (80 px ou par vitesse), sinon elle revient.
- [ ] Onboarding mobile : départ à 450 ms, défilement jusqu'au bout, retour, toucher, ouverture.
- [ ] « Ajouter aux contacts » ouvre le `.vcf` et propose l'import dans Contacts (nom, poste, Canal+, e-mail, site, LinkedIn, GitHub, Instagram, note « Rencontré sur thomasgendron.fr »).

## iPhone (Safari)

- [ ] iOS 26 : la teinte du navigateur suit le skin (`theme-color`) ; si Safari prélève la couleur de la page à la place, le noter.
- [ ] Haptique via l'astuce du `<input type="checkbox" switch>` : un tic au seuil de chaque geste (à vérifier sur iOS 18+).
- [ ] Vibration à l'arrivée d'une notification : attendue absente (pas d'API hors geste sur iOS), ce n'est pas un bug.
- [ ] Glisser la pilule sur le côté ne déclenche pas le retour arrière de Safari (la pilule est centrée, le bord gauche reste libre).
- [ ] La pilule et la notification respectent l'encoche et la barre d'accueil (`safe-area-inset`).
- [ ] « Ajouter aux contacts » ouvre la fiche contact native avec les champs ci-dessus.
- [ ] Pas de saut de mise en page quand la barre d'adresse se replie pendant un geste.

## Ordinateur (Chrome, Safari, Firefox)

- [ ] Multitâche en grille 2x2 à partir de 760 px ; le survol met une carte en focus.
- [ ] Onboarding ordinateur : focus carte par carte toutes les 340 ms, toucher à 1520 ms.
- [ ] Survol ou focus clavier de la pilule repliée : elle se redéploie.
- [ ] Clavier : ←/→ sur la pilule change d'époque (animé, ancre conservée) ; Entrée ouvre le multitâche ; ←/→ déplace le focus entre les cartes ; Échap ramène.
- [ ] Trackpad sur la pilule : deux doigts vers le haut ouvrent le multitâche ; deux doigts sur le côté changent d'époque ; l'inertie ne déclenche pas un second changement.
- [ ] Trackpad sur une carte : deux doigts vers le bas l'ouvrent.
- [ ] Trackpad sur la notification : vers le bas la déplie, vers le haut la ferme.
- [ ] Un défilement de page qui passe sous la pilule ne déclenche rien (le geste doit commencer sur la cible).
- [ ] Pinch (ctrl + molette) ignoré.
- [ ] Safari macOS et Chrome : un glissement horizontal sur la pilule ou une carte ne déclenche pas le retour arrière du navigateur.
- [ ] Glisser à la souris (pilule, cartes, notification) se comporte comme au doigt.
- [ ] Notification en haut à droite, 370 px de large.
- [ ] « Ajouter aux contacts » déplie un QR qui pointe vers `https://www.thomasgendron.fr/contact.vcf?lang=…` ; il se scanne avec l'appareil photo d'un téléphone et propose l'import du contact.

## Points connus

- En dev, React signale « Encountered a script tag » à cause du script inline de l'onboarding dans `<head>` : c'est attendu, rien en production.
