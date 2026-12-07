/* User Management v2: Active / Total Users accordion cards.
   - Toggle collapses a card to its 56px strip; the choice is kept in localStorage.
   - Numbers count up on load; the online count drifts a little every 8s to feel live (sample data). */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KEY = 'um-v2-collapsed';
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}

  document.querySelectorAll('[data-um-stat]').forEach(function (card) {
    var id = card.getAttribute('data-um-stat');
    var btn = card.querySelector('[data-um-toggle]');
    var label = card.querySelector('.um-stat__label').textContent;
    function set(collapsed) {
      card.classList.toggle('is-collapsed', collapsed);
      btn.setAttribute('aria-expanded', String(!collapsed));
      btn.setAttribute('aria-label', (collapsed ? 'Expand ' : 'Collapse ') + label);
      btn.setAttribute('data-tooltip', collapsed ? 'Expand' : 'Collapse');
    }
    set(!!saved[id]);
    btn.addEventListener('click', function () {
      var c = !card.classList.contains('is-collapsed');
      set(c); saved[id] = c;
      try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
    });
  });

  function countUp(el, to) {
    if (reduce) { el.textContent = to; return; }
    var t0 = null, dur = 1100;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * e);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  document.querySelectorAll('[data-count]').forEach(function (el) { countUp(el, +el.getAttribute('data-count')); });

  /* Bars are scaled to the busiest region. Live drift for the online count (sample data only) */
  var ACTIVE_ACCOUNTS = 231, SHOWN_AVATARS = 4;
  var online = document.querySelector('[data-um-online]');
  var pct = document.querySelector('[data-um-online-pct]');
  var more = document.querySelector('[data-um-online-more]');
  var rows = Array.prototype.slice.call(document.querySelectorAll('[data-um-regions] li'));
  if (!online || reduce) return;
  setInterval(function () {
    var i = Math.floor(Math.random() * rows.length);
    var b = rows[i].querySelector('b');
    var v = Math.max(5, +b.textContent + (Math.random() < 0.5 ? -1 : 1));
    b.textContent = v;
    var total = rows.reduce(function (s, r) { return s + +r.querySelector('b').textContent; }, 0);
    var max = rows.reduce(function (m, r) { return Math.max(m, +r.querySelector('b').textContent); }, 1);
    rows.forEach(function (r) { r.querySelector('i').style.setProperty('--w', Math.round(+r.querySelector('b').textContent / max * 100) + '%'); });
    online.textContent = total;
    pct.textContent = Math.round(total / ACTIVE_ACCOUNTS * 100) + '%';
    more.textContent = '+' + (total - SHOWN_AVATARS);
  }, 8000);
})();
