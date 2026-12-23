// Promotion Configuration: shows the type and title chosen in the New Promotion dialog.
(function () {
  var params = new URLSearchParams(location.search);
  var type = params.get('type');
  var title = params.get('title');
  if (type) document.getElementById('cfg-type').textContent = type;
  if (title) document.getElementById('cfg-name').textContent = title;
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
// plus the execution window (?start/?end, YYYY-MM-DD) when both dates are set, the customer type and the market.
document.querySelectorAll('[data-keep-query]').forEach(function (a) {
  var base = a.getAttribute('href');
  a.href = base + location.search;
  a.addEventListener('click', function (ev) {
    // Customer Code is mandatory for Importers (Muthu, 2026-12-09/11) and WBS Code for xP (Muthu, 2026-12-23):
    // stay on the page until they are chosen. A hidden field is not required.
    var missing = ['cfg-customer', 'cfg-wbs'].filter(function (id) {
      var field = document.getElementById(id), group = document.getElementById(id + '-group');
      return field && !field.value && !(group && group.hidden);
    });
    if (missing.length) {
      ev.preventDefault();
      missing.forEach(function (id) {
        document.getElementById(id).classList.add('is-invalid');
        document.getElementById(id + '-error').hidden = false;
      });
      document.getElementById(missing[0]).focus();
      return;
    }
    var q = new URLSearchParams(location.search);
    var s = document.getElementById('cfg-start'), e = document.getElementById('cfg-end');
    if (s && e && s.value && e.value && e.value >= s.value) { q.set('start', s.value); q.set('end', e.value); }
    // Customer type and market are shown on the next step's promotion strip.
    var ct = document.querySelector('input[name="customer-type"]:checked'), mk = document.getElementById('cfg-market');
    if (ct) q.set('customer', ct.value);
    if (mk) { if (mk.value) q.set('market', mk.value); else q.delete('market'); }
    var qs = q.toString();
    a.href = base + (qs ? '?' + qs : '');
  });
});

// Clear the Customer Code or WBS Code error as soon as a code is chosen.
['cfg-customer', 'cfg-wbs'].forEach(function (id) {
  var field = document.getElementById(id);
  if (!field) return;
  field.addEventListener('change', function () {
    if (!field.value) return;
    field.classList.remove('is-invalid');
    document.getElementById(id + '-error').hidden = true;
  });
});

// Scope (Muthu, 2026-12-11): Customer Type NSC / Importers decides which markets the one Select Market list offers.
// Market names are sample data.
(function () {
  var MARKETS = {
    nsc: { placeholder: 'Select NSC market', list: ['France', 'Germany', 'Italy', 'Spain', 'United Kingdom'] },
    importer: { placeholder: 'Select importer market', list: ['Bulgaria', 'Croatia', 'Greece', 'Ireland', 'Romania', 'Slovenia'] }
  };
  var market = document.getElementById('cfg-market');
  if (!market) return;
  document.querySelectorAll('input[name="customer-type"]').forEach(function (r) {
    r.addEventListener('change', function () {
      var m = MARKETS[r.value];
      market.innerHTML = '';
      market.add(new Option(m.placeholder, ''));
      m.list.forEach(function (name) { market.add(new Option(name)); });
      // The "all customer codes are applicable" note is for NSC only (Muthu, 2026-12-17)
      var note = document.getElementById('cfg-codes-note');
      if (note) note.hidden = r.value === 'importer';
      // Customer Code applies to Importers only: hidden, cleared and not required for NSC
      var group = document.getElementById('cfg-customer-group');
      var cc = document.getElementById('cfg-customer');
      if (group) {
        group.hidden = r.value !== 'importer';
        if (group.hidden && cc) { cc.value = ''; cc.classList.remove('is-invalid'); document.getElementById('cfg-customer-error').hidden = true; }
      }
      market.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });
  // Customer Type chosen in the New Promotion dialog (?customer=nsc|importer) preselects the pill.
  var fromDialog = document.querySelector('input[name="customer-type"][value="' + new URLSearchParams(location.search).get('customer') + '"]');
  if (fromDialog && !fromDialog.checked) { fromDialog.checked = true; fromDialog.dispatchEvent(new Event('change', { bubbles: true })); }
})();

// WBS Code applies to xP only (Muthu, 2026-12-23): mandatory there, hidden and cleared for xF.
// The options are the sample codes of the WBS Code Management page that have not expired.
(function () {
  var group = document.getElementById('cfg-wbs-group');
  var wbs = document.getElementById('cfg-wbs');
  if (!group || !wbs) return;
  function update() {
    var chosen = document.querySelector('input[name="applicability"]:checked');
    group.hidden = !chosen || chosen.value !== 'xP';
    if (group.hidden) { wbs.value = ''; wbs.classList.remove('is-invalid'); document.getElementById('cfg-wbs-error').hidden = true; }
  }
  document.querySelectorAll('input[name="applicability"]').forEach(function (r) { r.addEventListener('change', update); });
  window.addEventListener('pageshow', update); // the browser can restore xF when coming back to the page
  update();
})();

// Section progress: a section's number turns into a check once its required fields are filled,
// and the sticky footer counts the complete sections.
(function () {
  var form = document.getElementById('cfg-form');
  if (!form) return;
  function val(id) { var el = document.getElementById(id); return el && el.value; }
  var RULES = {
    scope: function () {
      var type = form.querySelector('input[name="customer-type"]:checked');
      return !!(type && val('cfg-market') && (type.value !== 'importer' || val('cfg-customer')));
    },
    products: function () {
      var owner = form.querySelector('input[name="applicability"]:checked');
      return !!(owner && (owner.value !== 'xP' || val('cfg-wbs')));
    },
    window: function () { var a = val('cfg-start'), b = val('cfg-end'); return !!(a && b && b >= a); }
  };
  var sections = form.querySelectorAll('[data-section]');
  function update() {
    var done = 0;
    sections.forEach(function (sec) {
      var ok = RULES[sec.dataset.section]();
      sec.classList.toggle('is-complete', ok);
      if (ok) done++;
    });
    document.getElementById('cfg-progress').textContent = done + ' of ' + sections.length + ' required sections complete';
    document.getElementById('cfg-progress-bar').style.width = (done / sections.length * 100) + '%';
  }
  form.addEventListener('change', update);
  form.addEventListener('input', update);
  window.addEventListener('pageshow', update); // count the values the browser restores when coming back
  update();
})();
