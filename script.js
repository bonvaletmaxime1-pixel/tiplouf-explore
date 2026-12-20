// Onglets
const buttons = document.querySelectorAll('.tab-button');
const panels = document.querySelectorAll('.tab-panel');
function showTab(name) {
  buttons.forEach(b => b.classList.toggle('is-active', b.dataset.tab === name));
  panels.forEach(p => p.classList.toggle('is-active', p.id === 'tab-' + name));
  history.replaceState(null, '', '#' + name);
}
buttons.forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));
document.querySelectorAll('[data-tab-link]').forEach(a =>
  a.addEventListener('click', () => showTab(a.dataset.tabLink)));
const initial = location.hash.replace('#', '');
if (['accueil', 'a-propos', 'reseaux'].includes(initial)) showTab(initial);

// Compteurs : /api/stats (automatique) avec repli sur data/stats.json (modifiable à la main)
const fmt = n => new Intl.NumberFormat('fr-FR').format(n);
async function loadStats() {
  let stats = null;
  try {
    const r = await fetch('/api/stats');
    if (r.ok) stats = await r.json();
  } catch (e) { /* repli ci-dessous */ }
  if (!stats) {
    try {
      const r = await fetch('data/stats.json');
      if (r.ok) stats = await r.json();
    } catch (e) { return; }
  }
  if (!stats) return;

  const ig = stats.instagram || {};
  const tt = stats.tiktok || {};
  if (typeof ig.followers === 'number' && typeof tt.followers === 'number') {
    document.getElementById('counter-followers').textContent = fmt(ig.followers + tt.followers);
    document.getElementById('counter-followers-detail').textContent =
      `${fmt(ig.followers)} Instagram · ${fmt(tt.followers)} TikTok`;
  }
  if (typeof ig.views === 'number' && typeof tt.views === 'number') {
    document.getElementById('counter-views').textContent = fmt(ig.views + tt.views);
    document.getElementById('counter-views-label').textContent = 'vues tous réseaux confondus';
    document.getElementById('counter-views-detail').textContent =
      `${fmt(ig.views)} Instagram · ${fmt(tt.views)} TikTok`;
  } else if (typeof ig.views === 'number') {
    document.getElementById('counter-views').textContent = fmt(ig.views);
    document.getElementById('counter-views-label').textContent = 'vues Instagram sur 12 mois';
    document.getElementById('counter-views-detail').textContent =
      'Le total tous réseaux s’affichera dès que les vues TikTok seront connectées.';
  }
  if (stats.updatedAt) {
    const d = new Date(stats.updatedAt + 'T12:00:00');
    document.getElementById('counters-note').textContent =
      'Compteurs mis à jour le ' + d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) + '.';
  }
}
loadStats();
