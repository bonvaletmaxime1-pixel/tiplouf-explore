# Tiplouf Explore — site

Site public de Tiplouf Explore : course à pied, découverte de la nature et
sensibilisation à la biodiversité.

## Modifier le site toi-même (propriétaire)

Tout le site vit dans ce dépôt GitHub, à ton nom. Pour changer un texte :
ouvre le fichier, clique sur le crayon ✏️, modifie, puis « Commit changes ».
Vercel redéploie automatiquement sur le même lien public.

- `index.html` — les textes des trois onglets (Accueil, À propos de moi, Mes réseaux)
- `styles.css` — les couleurs et la mise en page
  (vert forêt #2F5D50, beige sable #DCC8A1, bleu rivière #5A8FBD, blanc cassé #F5F3EE ;
  titres Montserrat, texte Lato)
- `data/stats.json` — les compteurs abonnés / vues, modifiables à la main
- `images/` — dépose ici tes photos (eau, forêt, trail, cartes, faune, oiseaux),
  puis référence-les dans `index.html`

## Compteurs automatiques (sans intervention extérieure)

Le site interroge lui-même les accès officiels Instagram et TikTok
(`api/stats.js`), renouvelle ses jetons tout seul et les garde dans son
coffre privé Vercel Blob (`api/_jetons.js`). Personne n'a besoin de passer
chaque matin : les compteurs se mettent à jour à chaque visite (avec un
cache d'une heure).

Branchement à faire une seule fois, par le propriétaire :

1. Instagram : passer le compte en compte Créateur, créer une application
   sur developers.facebook.com, ajouter le produit Instagram avec la
   connexion Instagram, générer le jeton longue durée du compte, puis le
   coller dans Vercel (Settings → Environment Variables) sous le nom
   `INSTAGRAM_ACCESS_TOKEN`. Le code le prolonge ensuite tout seul.
2. TikTok : créer une application sur developers.tiktok.com, ajouter
   Login Kit et Display API, les autorisations `user.info.basic`,
   `user.info.stats` et `video.list`, l'adresse de retour
   `https://tiplouf-explore.vercel.app/api/tiktok-retour`, ajouter son
   propre compte comme utilisateur du bac à sable, coller la clé et le
   secret dans Vercel sous `TIKTOK_CLIENT_KEY` et `TIKTOK_CLIENT_SECRET`,
   puis ouvrir une fois https://tiplouf-explore.vercel.app/api/tiktok-connexion
   et autoriser. Le jeton de renouvellement est gardé dans le coffre privé
   et renouvelé automatiquement.

Sans ces réglages, le site affiche les chiffres de `data/stats.json`,
modifiables à la main. Dès que les vues TikTok sont connues, le compteur de
vues devient le total tous réseaux confondus, tout seul.

## Déploiement

Projet Vercel lié à ce dépôt : chaque push sur la branche `main` met le site
public à jour.
