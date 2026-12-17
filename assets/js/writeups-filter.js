/* Writeups filter: search, category chips and sort. Client-side only, no dependencies. */
(function () {
  var tools = document.querySelector('[data-wr-tools]');
  var list = document.querySelector('[data-wr-list]');
  if (!tools || !list) return;

  var input = tools.querySelector('[data-wr-q]');
  var select = tools.querySelector('[data-wr-sort]');
  var chipBox = tools.querySelector('[data-wr-chips]');
  var status = tools.querySelector('[data-wr-status]');
  var empty = document.querySelector('[data-wr-empty]');

  var cards = [].map.call(list.querySelectorAll('[data-wr-card]'), function (el) {
    return {
      el: el,
      title: el.getAttribute('data-title') || '',
      series: el.getAttribute('data-series') || '',
      tags: (el.getAttribute('data-tags') || '').split('|').filter(Boolean),
      time: Date.parse(el.getAttribute('data-date') || '') || 0
    };
  });
  if (!cards.length) return;

  /* categories declared in _config.yml show even before a post uses them;
     any other tag on a post's front matter appears automatically */
  var declared = (tools.getAttribute('data-cats') || '').split('|')
    .map(function (s) { return s.trim(); })
    .filter(Boolean);

  var counts = {};
  cards.forEach(function (c) {
    c.tags.forEach(function (t) { counts[t] = (counts[t] || 0) + 1; });
  });

  var cats = declared.slice();
  Object.keys(counts)
    .sort(function (a, b) { return (counts[b] - counts[a]) || a.localeCompare(b); })
    .forEach(function (t) { if (cats.indexOf(t) < 0) cats.push(t); });

  var active = 'all';
  var chipEls = [];

  function chip(label, count, value) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'wr-chip';
    b.setAttribute('data-value', value);
    b.setAttribute('aria-pressed', value === active ? 'true' : 'false');
    b.appendChild(document.createTextNode(label));
    var n = document.createElement('span');
    n.className = 'n';
    n.textContent = count;
    b.appendChild(n);
    b.addEventListener('click', function () {
      active = value;
      chipEls.forEach(function (el) {
        el.setAttribute('aria-pressed', el.getAttribute('data-value') === active ? 'true' : 'false');
      });
      apply();
    });
    chipEls.push(b);
    chipBox.appendChild(b);
  }

  chip('All', cards.length, 'all');
  cats.forEach(function (t) { chip(t, counts[t] || 0, t); });

  function apply() {
    var q = input.value.trim().toLowerCase();
    var shown = 0;

    cards.forEach(function (c) {
      var hay = (c.title + ' ' + c.series + ' ' + c.tags.join(' ')).toLowerCase();
      var ok = (active === 'all' || c.tags.indexOf(active) > -1) && (!q || hay.indexOf(q) > -1);
      c.el.hidden = !ok;
      if (ok) shown++;
    });

    var dir = select.value === 'oldest' ? 1 : -1;
    cards.slice()
      .sort(function (a, b) { return (a.time - b.time) * dir; })
      .forEach(function (c) { list.appendChild(c.el); });

    if (empty) {
      empty.hidden = shown > 0;
      if (!shown) {
        empty.textContent = q
          ? 'No writeups match "' + input.value.trim() + '"' + (active === 'all' ? '' : ' in ' + active) + '.'
          : 'No writeups in ' + active + ' yet.';
      }
    }

    var filtering = active !== 'all' || q !== '';
    status.hidden = !filtering;
    status.textContent = filtering
      ? shown + (shown === 1 ? ' writeup' : ' writeups') + (active === 'all' ? '' : ' in ' + active)
      : '';
  }

  input.addEventListener('input', apply);
  select.addEventListener('change', apply);
  tools.classList.add('is-on');
  apply();
})();
