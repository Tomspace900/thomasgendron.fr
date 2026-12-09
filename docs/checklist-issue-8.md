# Checklist manuelle, issue #8 (sélecteur de skins « multitâche »)

À dérouler sur appareils réels avant de fusionner. Pour rejouer l'onboarding : supprimer le cookie `skin` (ou navigation privée). Il revient à chaque chargement tant que le visiteur n'a jamais choisi un autre skin. Pour forcer la notification du concierge : `sessionStorage.setItem('tg-visits', '3')` puis recharger, elle arrive après environ 10 s.

## Partout (mobile et ordinateur)

- [ ] Première visite : le multitâche s'affiche dès la première image (fond teinté, aucun flash de la page), les 4 cartes montent, la séquence joue puis ouvre le skin en cours. Aucune saisie (clic, molette, clavier) n'est prise pendant l'animation.
- [ ] Au chargement de l'onboarding, aucun clignement : les cartes n'apparaissent qu'une fois, en montant.
- [ ] Réseau lent : les 4 cartes montent tout de suite en squelettes aux couleurs de leur skin (un reflet passe dessus), chaque aperçu s'y pose en fondu dès qu'il arrive ; l'animation démarre une fois les aperçus là (1,5 s au plus).
- [ ] L'onboarding revient à chaque chargement tant que le cookie `skin` n'existe pas ; après avoir choisi un autre skin, il ne revient plus. Le cookie `skin` dure 30 jours, reposés à chaque visite : un mois sans venir et l'onboarding revient.
- [ ] Deuxième visite : pas d'onboarding.
- [ ] `prefers-reduced-motion` activé : pas d'onboarding, pas de zoom, pas de rebond de la pilule ni de note de fin d'onboarding, les encres du sceau riso sont immobiles, le changement de skin reste possible.
- [ ] La pilule (année + 4 points) est identique dans les 4 skins, au-dessus de la zone de sécurité. Sur Word (≥ 640 px), elle passe au-dessus de la barre d'état.
- [ ] Au-delà de 80 px de défilement, la pilule se replie en trait 134x5 qui sert de jauge de lecture ; elle se redéploie après 24 px de remontée ; toujours dépliée sous 80 px.
- [ ] Repliée, la jauge passe en négatif, strictement noire ou blanche : noire sur fond clair, blanche sur fond sombre, toujours un trait plein (même au-dessus du texte).
- [ ] Toucher ou cliquer la pilule ouvre le multitâche ; la carte en cours porte l'anneau blanc ; le fond prend la teinte de la carte visée (transition 0,6 s).
- [ ] Choisir une autre carte : zoom jusqu'au plein écran, bascule réelle sans saut visible, la lecture reprend à la même section (ancre conservée).
- [ ] Toucher le fond, la pilule ou Échap ramène à la page, à la même position.
- [ ] Glisser la pilule sur le côté : deux pages côte à côte (échelle 0,92, écart 16 px), élastique aux extrémités, validation à 22 % de la largeur ou par vitesse ; en deçà, retour sans changement.
- [ ] Un seul tic haptique par geste, au franchissement du seuil (jamais à la validation).
- [ ] Le nom dans le header remonte en haut en douceur (les 4 skins).
- [ ] Fin de l'onboarding : la pilule fait 2 pulsations avec un anneau blanc, et le concierge annonce l'année et le style d'arrivée (« Vous voilà en 2018, version Graphic… »). Rien si « Ne plus me déranger » est actif.
- [ ] Changement de skin : une note du concierge propre au style d'arrivée, une seule fois par style et par visite, une seule vibration à son arrivée. Aucune autre réplique dans les 45 s qui suivent.
- [ ] Système en mode sombre : dans le multitâche, la carte Vercel, le zoom d'ouverture et l'aperçu du glissement latéral sont déjà sombres ; aucun flash clair à l'arrivée sur Vercel. En clair, tout reste clair.
- [ ] Hero riso sur ordinateur : « THOMAS GENDRON » occupe presque toute la largeur sur 2 lignes, sans débordement, et le hero tient dans l'écran (768, 1024, 1280, 1440, 1920). Sur mobile, rien ne change.
- [ ] Sceau riso : 4 petites taches d'encre à côté de l'accroche, encres qui respirent, aucune réaction au survol. L'indice « ↓ Faites défiler ↓ » est posé au-dessus de la pilule (jamais recouvert, même pendant le rebond) et s'efface au premier défilement.
- [ ] Plus aucune trace de l'ancien deck ni de l'encart « Un contenu, quatre styles » en haut des pages (Hero Vercel, document Word, document .md) : chaque page commence par son contenu.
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
- [ ] Après le choix d'une carte (ou Échap), la teinte reste celle du skin affiché, pas le bleu Word.
- [ ] Vibration de 10 ms au seuil de chaque geste (pilule vers le haut à 60 px, sur le côté à 22 %, carte vers le bas à 80 px).
- [ ] Vibration légère (6 ms) à l'arrivée d'une notification, seulement si la page a déjà reçu une interaction (limite du navigateur).
- [ ] Multitâche mobile : file horizontale en scroll-snap, voisines visibles.
- [ ] Glisser une carte vers le bas l'ouvre (80 px ou par vitesse), sinon elle revient.
- [ ] Onboarding mobile : on arrive sur le skin en cours (page déjà chargée), défilement vers le futur jusqu'à la dernière carte, retour sur le skin en cours, toucher, ouverture.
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
- [ ] Onboarding ordinateur : une flèche de souris se pose sur une carte prise au hasard, en survole une deuxième (vrai survol : fond teinté, anneau, carte soulevée), finit sur le skin en cours et clique ; trajets courbes et décélérés, départ différent à chaque visite.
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
- [ ] Survol de la notification : une petite croix ronde apparaît en haut à droite ; elle ferme la notification (sans couper le concierge).
- [ ] Survol de « Ajouter aux contacts » : une grande infobulle QR apparaît au-dessus du bouton sans décaler la page ; le QR pointe vers `https://www.thomasgendron.fr/contact.vcf?lang=…` et se scanne avec l'appareil photo d'un téléphone. Le clic télécharge le `.vcf`.

## Points connus

- En dev, React signale « Encountered a script tag » à cause du script inline de l'onboarding dans `<head>` : c'est attendu, rien en production.
