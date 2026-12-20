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

## Compteurs automatiques

La page appelle `/api/stats` (voir `api/stats.js`). Sans configuration, elle
affiche `data/stats.json`. Pour l'automatique complet, définis dans Vercel
(Settings → Environment Variables) :

- `INSTAGRAM_ACCESS_TOKEN` et `INSTAGRAM_USER_ID` — compte Instagram
  Créateur/Business autorisé dans une app Meta (abonnés automatiques).
- `TIKTOK_ACCESS_TOKEN` — compte TikTok autorisé dans une app
  TikTok for Developers, Display API (abonnés + vues des vidéos automatiques).

Dès que les vues TikTok sont connues, le compteur de vues devient le total
tous réseaux confondus, tout seul.

## Déploiement

Projet Vercel lié à ce dépôt : chaque push sur la branche `main` met le site
public à jour.
