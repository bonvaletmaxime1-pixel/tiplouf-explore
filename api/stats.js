// Compteurs automatiques Tiplouf Explore — 100 % autonomes.
// Le site interroge lui-même les accès officiels Instagram et TikTok,
// renouvelle ses jetons tout seul et les garde dans son coffre privé
// (Vercel Blob). Aucune intervention extérieure n'est nécessaire.
//
// Réglages à mettre une seule fois dans Vercel (variables d'environnement) :
//   INSTAGRAM_ACCESS_TOKEN  jeton longue durée Instagram (60 jours,
//                           renouvelé automatiquement par ce code)
//   TIKTOK_CLIENT_KEY       clé de l'application TikTok du propriétaire
//   TIKTOK_CLIENT_SECRET    secret de cette application
// Le jeton de renouvellement TikTok s'obtient en ouvrant /api/tiktok-connexion
// une seule fois ; il est ensuite gardé et renouvelé dans le coffre privé.
//
// Sans ces réglages, le site affiche les chiffres de data/stats.json.

const repli = require('../data/stats.json');
const { lireJetons, ecrireJetons } = require('./_jetons');

async function lireJson(url, options) {
  const r = await fetch(url, options);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}

// ---------- Instagram (accès officiel, connexion Instagram) ----------

async function instagram(jetons) {
  let jeton = jetons.instagramJeton || process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!jeton) return null;

  // Renouvellement automatique : un jeton longue durée vit 60 jours et
  // peut être prolongé dès qu'il a plus de 24 h. On le prolonge chaque
  // semaine environ, et on garde le nouveau dans le coffre privé.
  const dernierRenouvellement = jetons.instagramRenouveleLe || 0;
  if (Date.now() - dernierRenouvellement > 7 * 24 * 3600 * 1000) {
    try {
      const renouvele = await lireJson(
        'https://graph.instagram.com/refresh_access_token' +
        '?grant_type=ig_refresh_token&access_token=' + encodeURIComponent(jeton)
      );
      if (renouvele.access_token) {
        jeton = renouvele.access_token;
        jetons.instagramJeton = jeton;
        jetons.instagramRenouveleLe = Date.now();
        await ecrireJetons(jetons);
      }
    } catch (e) { /* le jeton actuel sert encore */ }
  }

  const profil = await lireJson(
    'https://graph.instagram.com/v21.0/me?fields=followers_count' +
    '&access_token=' + encodeURIComponent(jeton)
  );
  const abonnes = typeof profil.followers_count === 'number' ? profil.followers_count : null;

  // Vues sur les 12 derniers mois glissants.
  const maintenant = Math.floor(Date.now() / 1000);
  const ilYaUnAn = maintenant - 364 * 24 * 3600;
  let vues = null;
  try {
    const stats = await lireJson(
      'https://graph.instagram.com/v21.0/me/insights?metric=views&period=day' +
      '&metric_type=total_value&since=' + ilYaUnAn + '&until=' + maintenant +
      '&access_token=' + encodeURIComponent(jeton)
    );
    const valeur = stats?.data?.[0]?.total_value?.value;
    if (typeof valeur === 'number') vues = valeur;
  } catch (e) { /* vues indisponibles : on garde le repli */ }

  return { abonnes, vues };
}

// ---------- TikTok (accès officiel, Display API) ----------

async function tiktok(jetons) {
  const cle = process.env.TIKTOK_CLIENT_KEY;
  const secret = process.env.TIKTOK_CLIENT_SECRET;
  const jetonRenouvellement = jetons.tiktokRenouvellement || process.env.TIKTOK_REFRESH_TOKEN;
  if (!cle || !secret || !jetonRenouvellement) return null;

  // Le jeton d'accès TikTok vit 24 h : on le régénère à chaque lecture
  // avec le jeton de renouvellement (365 jours), et on garde le nouveau
  // jeton de renouvellement renvoyé par TikTok dans le coffre privé.
  const corps = new URLSearchParams({
    client_key: cle,
    client_secret: secret,
    grant_type: 'refresh_token',
    refresh_token: jetonRenouvellement,
  });
  const reponse = await lireJson('https://open.tiktokapis.com/v2/oauth/token/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: corps.toString(),
  });
  if (!reponse.access_token) return null;
  if (reponse.refresh_token && reponse.refresh_token !== jetonRenouvellement) {
    jetons.tiktokRenouvellement = reponse.refresh_token;
    await ecrireJetons(jetons);
  }

  const entetes = {
    Authorization: 'Bearer ' + reponse.access_token,
    'Content-Type': 'application/json',
  };
  const info = await lireJson(
    'https://open.tiktokapis.com/v2/user/info/?fields=follower_count',
    { headers: entetes }
  );
  const abonnes = info?.data?.user?.follower_count ?? null;

  let vues = 0;
  let curseur = 0;
  let encore = true;
  let pages = 0;
  while (encore && pages < 10) {
    const liste = await lireJson(
      'https://open.tiktokapis.com/v2/video/list/?fields=view_count',
      { method: 'POST', headers: entetes, body: JSON.stringify({ max_count: 20, cursor: curseur }) }
    );
    const videos = liste?.data?.videos || [];
    vues += videos.reduce((somme, v) => somme + (v.view_count || 0), 0);
    encore = Boolean(liste?.data?.has_more);
    curseur = liste?.data?.cursor || 0;
    pages += 1;
  }
  return { abonnes, vues };
}

// ---------- Réponse du compteur ----------

module.exports = async (req, res) => {
  const stats = JSON.parse(JSON.stringify(repli));
  const jetons = await lireJetons();
  let enDirect = false;

  try {
    const ig = await instagram(jetons);
    if (ig) {
      if (ig.abonnes !== null) { stats.instagram.followers = ig.abonnes; enDirect = true; }
      if (ig.vues !== null) { stats.instagram.views = ig.vues; enDirect = true; }
    }
  } catch (e) { /* repli silencieux */ }

  try {
    const tt = await tiktok(jetons);
    if (tt) {
      if (tt.abonnes !== null) stats.tiktok.followers = tt.abonnes;
      stats.tiktok.views = tt.vues;
      enDirect = true;
    }
  } catch (e) { /* repli silencieux */ }

  if (enDirect) stats.updatedAt = new Date().toISOString().slice(0, 10);
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
  res.status(200).json(stats);
};
