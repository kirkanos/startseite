// Tastatur für die Suche — gilt für Dashboard und öffentliche Seite.
//   /      Suche fokussieren
//   Enter  ersten sichtbaren Treffer öffnen (er ist markiert)
//   Esc    Suche leeren
// Das Filtern selbst erledigt das Skript der jeweiligen Seite; dieses hier
// hängt sich danach an dasselbe input-Ereignis.
(() => {
  const search = document.getElementById('search');
  if (!search) return;

  function firstHit() {
    for (const link of document.querySelectorAll('.card:not([hidden]) .card-link')) {
      if (link.offsetParent !== null) return link; // eingeklappt oder ausgeblendet zählt nicht
    }
    return null;
  }

  function markFirst() {
    document.querySelectorAll('.card.is-first').forEach((c) => c.classList.remove('is-first'));
    if (!search.value.trim()) return;
    const hit = firstHit();
    if (hit) hit.closest('.card').classList.add('is-first');
  }

  search.addEventListener('input', markFirst);
  search.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const hit = search.value.trim() && firstHit();
      if (hit) { e.preventDefault(); hit.click(); }
    } else if (e.key === 'Escape' && search.value) {
      e.preventDefault();
      search.value = '';
      search.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  // Ein Klick auf einen Kategorie-Chip filtert ebenfalls — Markierung nachziehen.
  document.addEventListener('click', (e) => {
    if (e.target.closest('.cat[data-cat]')) requestAnimationFrame(markFirst);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target;
    if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    if (document.querySelector('dialog[open]')) return;
    e.preventDefault();
    search.focus();
    search.select();
  });
})();
