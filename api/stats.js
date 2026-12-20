// Compteurs automatiques Tiplouf Explore (fonction serveur Vercel).
//
// Sans jeton configuré, renvoie les chiffres de data/stats.json (modifiables
// à la main dans le dépôt). Dès que les variables d'environnement ci-dessous
// sont définies dans Vercel, les chiffres viennent des API officielles :
//
//   INSTAGRAM_ACCESS_TOKEN + INSTAGRAM_USER_ID
//     Compte Instagram Créateur/Business autorisé dans une app Meta.
//     Récupère followers_count via l'API Graph.
//   TIKTOK_ACCESS_TOKEN
//     Compte TikTok autorisé dans une app TikTok for Developers (Display API).
//     Récupère follower_count et additionne les view_count des vidéos.
//
// Les vues Instagram restent celles de data/stats.json tant qu'elles ne sont
// pas récupérées via les insights du compte (métrique "views").

const fallback = require('../data/stats.json');

async function fetchJson(url, options) {
  const r = await fetch(url, options);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}

async function instagramFollowers() {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  const userId = process.env.INSTAGRAM_USER_ID;
  if (!token || !userId) return null;
  const data = await fetchJson(
    `https://graph.facebook.com/v21.0/${encodeURIComponent(userId)}` +
    `?fields=followers_count&access_token=${encodeURIComponent(token)}`
  );
  return typeof data.followers_count === 'number' ? data.followers_count : null;
}

async function tiktokStats() {
  const token = process.env.TIKTOK_ACCESS_TOKEN;
  if (!token) return null;
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  const info = await fetchJson(
    'https://open.tiktokapis.com/v2/user/info/?fields=follower_count',
    { headers }
  );
  const followers = info?.data?.user?.follower_count ?? null;

  let views = 0;
  let cursor = 0;
  let hasMore = true;
  let pages = 0;
  while (hasMore && pages < 10) {
    const list = await fetchJson(
      'https://open.tiktokapis.com/v2/video/list/?fields=view_count',
      { method: 'POST', headers, body: JSON.stringify({ max_count: 20, cursor }) }
    );
    const videos = list?.data?.videos || [];
    views += videos.reduce((sum, v) => sum + (v.view_count || 0), 0);
    hasMore = Boolean(list?.data?.has_more);
    cursor = list?.data?.cursor || 0;
    pages += 1;
  }
  return { followers, views };
}

module.exports = async (req, res) => {
  const stats = JSON.parse(JSON.stringify(fallback));
  let live = false;
  try {
    const igFollowers = await instagramFollowers();
    if (igFollowers !== null) { stats.instagram.followers = igFollowers; live = true; }
  } catch (e) { /* repli silencieux sur stats.json */ }
  try {
    const tt = await tiktokStats();
    if (tt) {
      if (tt.followers !== null) stats.tiktok.followers = tt.followers;
      stats.tiktok.views = tt.views;
      live = true;
    }
  } catch (e) { /* repli silencieux sur stats.json */ }
  if (live) stats.updatedAt = new Date().toISOString().slice(0, 10);
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
  res.status(200).json(stats);
};
