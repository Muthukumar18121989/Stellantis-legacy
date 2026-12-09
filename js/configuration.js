// Promotion Configuration: shows the type and title chosen in the New Promotion dialog.
(function () {
  var params = new URLSearchParams(location.search);
  var type = params.get('type');
  var title = params.get('title');
  if (type) document.getElementById('cfg-type').value = type;
  if (title) document.getElementById('cfg-name').value = title;
})();

// Execution window: Duration follows the start and end dates (inclusive days).
(function () {
  var start = document.getElementById('cfg-start');
  var end = document.getElementById('cfg-end');
  var duration = document.getElementById('cfg-duration');
  if (!start || !end || !duration) return;
  function update() {
    end.min = start.value || '';
    var a = start.valueAsNumber, b = end.valueAsNumber;
    if (isNaN(a) || isNaN(b) || b < a) { duration.value = ''; return; }
    var days = Math.round((b - a) / 86400000) + 1;
    duration.value = days + (days === 1 ? ' day' : ' days');
  }
  start.addEventListener('change', update);
  end.addEventListener('change', update);
})();

// Next keeps the chosen type and title in the URL for the following step,
// plus the execution window (?start/?end, YYYY-MM-DD) when both dates are set.
document.querySelectorAll('[data-keep-query]').forEach(function (a) {
  var base = a.getAttribute('href');
  a.href = base + location.search;
  a.addEventListener('click', function (ev) {
    // Customer Code is mandatory (Muthu, 2026-12-09): stay on the page until one is chosen.
    var cc = document.getElementById('cfg-customer');
    if (cc && !cc.value) {
      ev.preventDefault();
      cc.classList.add('is-invalid');
      document.getElementById('cfg-customer-error').hidden = false;
      cc.focus();
      return;
    }
    var q = new URLSearchParams(location.search);
    var s = document.getElementById('cfg-start'), e = document.getElementById('cfg-end');
    if (s && e && s.value && e.value && e.value >= s.value) { q.set('start', s.value); q.set('end', e.value); }
    var qs = q.toString();
    a.href = base + (qs ? '?' + qs : '');
  });
});

// Clear the Customer Code error as soon as a code is chosen.
(function () {
  var cc = document.getElementById('cfg-customer');
  if (!cc) return;
  cc.addEventListener('change', function () {
    if (!cc.value) return;
    cc.classList.remove('is-invalid');
    document.getElementById('cfg-customer-error').hidden = true;
  });
})();
