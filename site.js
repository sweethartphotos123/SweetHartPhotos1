/* Loads the content files (content/*.json) and fills in the page.
   You don't need to edit this file: change your words and photos in Pages CMS. */
window.SITE = {
  esc: s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
  // Image paths are saved like "photos/name.jpg"; strip a leading slash so they work everywhere
  img: p => SITE.esc(String(p || '').replace(/^\//, '')),
  get: (C, key) => key.split('.').reduce((o, k) => (o == null ? o : o[k]), C),
  review: r => {
    const e = SITE.esc;
    const star = '<svg viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5 1.4-7.1-5.3-5 7.2-.9z"/></svg>';
    const photo = r.photo ? '<img class="ph" src="' + SITE.img(r.photo) + '" alt="' + e(r.name) + '">' : '<div class="ph empty">Photo</div>';
    return '<article class="rv">' + photo +
      '<div class="stars" role="img" aria-label="5 out of 5 stars">' + star.repeat(5) + '</div>' +
      '<h3>' + e(r.title) + '</h3><p>' + e(r.text) + '</p>' +
      '<div class="lab who">' + e(r.name) + (r.session ? ' · ' + e(r.session) : '') + '</div></article>';
  }
};

window.loadSite = async function (names) {
  const C = {};
  await Promise.all(names.map(async n => {
    try { const r = await fetch('content/' + n + '.json', { cache: 'no-cache' }); C[n] = r.ok ? await r.json() : {}; }
    catch (_) { C[n] = {}; }
  }));
  const get = k => SITE.get(C, k);
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = get(el.dataset.t) || ''; });
  // headings: first word in italics, like "Faith, love & light"
  document.querySelectorAll('[data-h]').forEach(el => {
    const v = String(get(el.dataset.h) || '');
    const i = v.indexOf(' ');
    el.innerHTML = i > 0 ? '<em>' + SITE.esc(v.slice(0, i)) + '</em> ' + SITE.esc(v.slice(i + 1)) : SITE.esc(v);
  });
  // paragraphs: a blank line starts a new paragraph
  document.querySelectorAll('[data-p]').forEach(el => {
    el.innerHTML = String(get(el.dataset.p) || '').split(/\n\s*\n/).filter(s => s.trim()).map(s => '<p>' + SITE.esc(s.trim()) + '</p>').join('');
  });
  document.querySelectorAll('[data-img]').forEach(el => { const v = get(el.dataset.img); if (v) el.src = String(v).replace(/^\//, ''); });
  const c = C.contact || {};
  const ig = String(c.instagram || '').replace(/^@/, '');
  document.querySelectorAll('[data-ig]').forEach(a => {
    a.href = 'https://www.instagram.com/' + encodeURIComponent(ig) + '/';
    if (a.hasAttribute('data-ig-text')) a.textContent = '@' + ig;
  });
  document.querySelectorAll('[data-mail]').forEach(a => { a.href = 'mailto:' + (c.email || ''); a.textContent = c.email || ''; });
  const yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
  return C;
};
