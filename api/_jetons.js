// Coffre privé des jetons (Vercel Blob, accès privé).
// Le site y garde les jetons renouvelés pour fonctionner tout seul,
// sans intervention extérieure. Aucun jeton n'est jamais affiché.

const CHEMIN = 'jetons.json';

async function lireJetons() {
  try {
    const { get } = require('@vercel/blob');
    const resultat = await get(CHEMIN, { access: 'private' });
    if (!resultat || resultat.statusCode !== 200 || !resultat.stream) return {};
    const texte = await new Response(resultat.stream).text();
    return JSON.parse(texte);
  } catch (e) {
    return {};
  }
}

async function ecrireJetons(jetons) {
  try {
    const { put } = require('@vercel/blob');
    await put(CHEMIN, JSON.stringify(jetons), {
      access: 'private',
      allowOverwrite: true,
      contentType: 'application/json',
    });
    return true;
  } catch (e) {
    return false;
  }
}

module.exports = { lireJetons, ecrireJetons };
