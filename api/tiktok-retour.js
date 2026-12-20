// Retour de l'autorisation TikTok : échange le code contre les jetons
// et garde le jeton de renouvellement dans le coffre privé du site.
// Aucun jeton n'est affiché.

const { lireJetons, ecrireJetons } = require('./_jetons');

module.exports = async (req, res) => {
  const url = new URL(req.url, 'https://tiplouf-explore.vercel.app');
  const code = url.searchParams.get('code');
  const etat = url.searchParams.get('state');
  const cookie = req.headers.cookie || '';
  const etatAttendu = (cookie.match(/tiktok_etat=([^;]+)/) || [])[1];

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (!code || !etat || etat !== etatAttendu) {
    res.status(400).send('<p>Connexion TikTok refusée ou expirée. Recommence depuis /api/tiktok-connexion.</p>');
    return;
  }

  try {
    const corps = new URLSearchParams({
      client_key: process.env.TIKTOK_CLIENT_KEY || '',
      client_secret: process.env.TIKTOK_CLIENT_SECRET || '',
      code,
      grant_type: 'authorization_code',
      redirect_uri: 'https://tiplouf-explore.vercel.app/api/tiktok-retour',
    });
    const r = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: corps.toString(),
    });
    const reponse = await r.json();
    if (!reponse.refresh_token) throw new Error('pas de jeton');

    const jetons = await lireJetons();
    jetons.tiktokRenouvellement = reponse.refresh_token;
    const garde = await ecrireJetons(jetons);
    if (!garde) throw new Error('coffre indisponible');

    res.status(200).send(
      '<h1>✅ TikTok connecté</h1>' +
      '<p>Les compteurs TikTok du site Tiplouf Explore se mettront à jour tout seuls. ' +
      'Tu peux fermer cette page.</p>'
    );
  } catch (e) {
    res.status(500).send('<p>La connexion TikTok a échoué. Vérifie la clé et le secret dans Vercel, puis recommence.</p>');
  }
};
