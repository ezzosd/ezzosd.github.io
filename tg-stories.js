/* Real, attributable success stories only.
   Add one entry per story a person sends us and agrees to publish:
     { name: "...", role: "...", place: "...", text: "...", link: "" }
   Leave the array empty and the stories block stays hidden; the
   "share your story" card is always visible. Never add invented quotes. */
window.TG_STORIES = [];
(function () {
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function render() {
    var list = (window.TG_STORIES || []).filter(function (s) { return s && s.name && s.text; });
    var grid = document.getElementById('tgStoriesGrid');
    var wrap = document.getElementById('tgStoriesWrap');
    var section = document.getElementById('stories');
    if (!grid || !wrap || !list.length) {
      if (section) section.classList.add('tg-stories-empty');
      return;
    }
    grid.innerHTML = list.map(function (s) {
      var meta = [s.role, s.place].filter(Boolean).join(' · ');
      return '<article class="tg-story"><p>' + esc(s.text) + '</p><div class="tg-story-who"><strong>' +
        esc(s.name) + '</strong>' + (meta ? '<span>' + esc(meta) + '</span>' : '') +
        (s.link ? '<a href="' + esc(s.link) + '">اقرأ القصة كاملة</a>' : '') +
        '</div></article>';
    }).join('');
    // One story reads as a full-width card instead of half of a two-column grid.
    if (list.length === 1) grid.style.gridTemplateColumns = '1fr';
    wrap.hidden = false;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
