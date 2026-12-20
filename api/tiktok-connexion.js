// Connexion TikTok du propriétaire, à ouvrir une seule fois :
// https://tiplouf-explore.vercel.app/api/tiktok-connexion
// Redirige vers TikTok pour autoriser l'application du propriétaire.

module.exports = async (req, res) => {
  const cle = process.env.TIKTOK_CLIENT_KEY;
  if (!cle) {
    res.status(200).send('La clé TikTok n’est pas encore réglée dans Vercel (TIKTOK_CLIENT_KEY).');
    return;
  }
  const retour = 'https://tiplouf-explore.vercel.app/api/tiktok-retour';
  const etat = Math.random().toString(36).slice(2);
  const url = 'https://www.tiktok.com/v2/auth/authorize/' +
    '?client_key=' + encodeURIComponent(cle) +
    '&scope=' + encodeURIComponent('user.info.basic,user.info.stats,video.list') +
    '&response_type=code' +
    '&redirect_uri=' + encodeURIComponent(retour) +
    '&state=' + etat;
  res.setHeader('Set-Cookie', 'tiktok_etat=' + etat + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600');
  res.writeHead(302, { Location: url });
  res.end();
};
