/* WBS Code Management (wbs-code-management.html): list with search and market filter,
   Create / Edit dialog with validation, Delete confirmation. Sample data kept in the page
   (no backend yet), so changes last until the page is reloaded.
   Code rule: at least 20 characters, letters and numbers only, and must include both. */
(function () {
  var MIN = 20;
  var MARKETS = [
    { name: 'Austria', type: 'NSC' }, { name: 'Belgium', type: 'NSC' }, { name: 'France', type: 'NSC' },
    { name: 'Germany', type: 'NSC' }, { name: 'Greece', type: 'Importer' }, { name: 'Italy', type: 'NSC' },
    { name: 'Netherlands', type: 'NSC' }, { name: 'Poland', type: 'NSC' }, { name: 'Portugal', type: 'NSC' },
    { name: 'Spain', type: 'NSC' }, { name: 'Switzerland', type: 'Importer' }, { name: 'United Kingdom', type: 'NSC' }
  ];
  var codes = [
    { id: 1, market: 'France', code: 'STLFR2026PRM00045A7B9', start: '2026-01-01', end: '2026-12-31' },
    { id: 2, market: 'Italy', code: 'STLIT2027PRM00012C4D8', start: '2027-01-01', end: '2027-06-30' },
    { id: 3, market: 'Greece', code: 'STLGR2025PRM00078E2F1', start: '2025-04-01', end: '2025-12-31' }
  ];
  var nextId = 4;
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  var $ = function (id) { return document.getElementById(id); };
  var rows = $('wbs-rows'), search = $('wbs-search'), filter = $('wbs-market-filter');
  var formDialog = $('wbs-form-dialog'), form = $('wbs-form');
  var fMarket = $('wbs-market'), fCode = $('wbs-code'), fStart = $('wbs-start'), fEnd = $('wbs-end');
  var counter = $('wbs-code-count');
  var delDialog = $('wbs-delete-dialog');
  var editing = null, deleting = null, tried = false;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function marketType(name) { for (var i = 0; i < MARKETS.length; i++) if (MARKETS[i].name === name) return MARKETS[i].type; return ''; }
  function fmt(iso) { var p = iso.split('-'); return p[2] + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0]; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function status(c) { var t = today(); return t < c.start ? 'Scheduled' : t > c.end ? 'Expired' : 'Active'; }

  MARKETS.forEach(function (m) {
    filter.add(new Option(m.name, m.name));
    fMarket.add(new Option(m.name, m.name));
  });

  /* ---------- list ---------- */
  function render() {
    var q = search.value.trim().toLowerCase();
    var m = filter.value;
    var shown = codes.filter(function (c) {
      return (!m || c.market === m) && (!q || c.code.toLowerCase().indexOf(q) > -1 || c.market.toLowerCase().indexOf(q) > -1);
    });
    rows.innerHTML = shown.map(function (c) {
      var st = status(c);
      return '<tr data-id="' + c.id + '">' +
        '<td><span class="wbs-market">' + esc(c.market) + '</span><span class="wbs-market__type">' + esc(marketType(c.market)) + '</span></td>' +
        '<td class="wbs-code">' + esc(c.code) + '</td>' +
        '<td>' + fmt(c.start) + '</td><td>' + fmt(c.end) + '</td>' +
        '<td><span class="wbs-status wbs-status--' + st.toLowerCase() + '">' + st + '</span></td>' +
        '<td><span class="wbs-actions">' +
          '<button class="wbs-icon-btn" type="button" data-action="edit" aria-label="Edit ' + esc(c.code) + '" data-tooltip="Edit"><img src="assets/icons/pencil-grey-24.svg" width="20" height="20" alt=""></button>' +
          '<button class="wbs-icon-btn" type="button" data-action="delete" aria-label="Delete ' + esc(c.code) + '" data-tooltip="Delete"><img src="assets/icons/trash-grey-24.svg" width="20" height="20" alt=""></button>' +
        '</span></td></tr>';
    }).join('');
    $('wbs-empty').textContent = codes.length ? 'No WBS codes match your search.' : 'No WBS codes yet. Create the first one.';
    $('wbs-empty').hidden = shown.length > 0;
    $('wbs-count').textContent = shown.length + ' of ' + codes.length + ' code' + (codes.length === 1 ? '' : 's') + ' shown';
  }
  search.addEventListener('input', render);
  filter.addEventListener('change', render);

  rows.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-action]');
    if (!btn) return;
    var id = +btn.closest('tr').getAttribute('data-id');
    var c = codes.filter(function (x) { return x.id === id; })[0];
    if (btn.getAttribute('data-action') === 'edit') openForm(c);
    else openDelete(c);
  });

  /* ---------- create / edit ---------- */
  function setError(field, msg) {
    var input = { market: fMarket, code: fCode, start: fStart, end: fEnd }[field];
    var el = $('wbs-' + field + '-error');
    el.textContent = msg || '';
    el.hidden = !msg;
    input.classList.toggle('is-invalid', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function codeError(v) {
    if (!v) return 'Enter a WBS code.';
    if (!/^[A-Za-z0-9]+$/.test(v)) return 'Use letters and numbers only (no spaces or symbols).';
    if (v.length < MIN) return 'The code needs at least ' + MIN + ' characters (' + v.length + ' entered).';
    if (!/[A-Za-z]/.test(v) || !/[0-9]/.test(v)) return 'The code must include both letters and numbers.';
    var dup = codes.some(function (c) { return c.code === v && (!editing || c.id !== editing.id); });
    if (dup) return 'This WBS code already exists.';
    return '';
  }
  function validate() {
    var errs = {
      market: fMarket.value ? '' : 'Select a market.',
      code: codeError(fCode.value),
      start: fStart.value ? '' : 'Select a start date.',
      end: !fEnd.value ? 'Select an end date.' : (fStart.value && fEnd.value < fStart.value ? 'End date must be on or after the start date.' : '')
    };
    Object.keys(errs).forEach(function (k) { setError(k, errs[k]); });
    return Object.keys(errs).filter(function (k) { return errs[k]; });
  }
  function updateCounter() {
    var n = fCode.value.length;
    counter.textContent = n + ' / ' + MIN + ' min';
    counter.classList.toggle('is-ok', n >= MIN);
  }

  fCode.addEventListener('input', function () {
    var pos = fCode.selectionStart;
    fCode.value = fCode.value.toUpperCase();
    fCode.setSelectionRange(pos, pos);
    updateCounter();
    if (tried) validate();
  });
  [fMarket, fStart, fEnd].forEach(function (el) { el.addEventListener('change', function () { if (tried) validate(); }); });

  function openForm(c) {
    editing = c || null;
    tried = false;
    form.reset();
    ['market', 'code', 'start', 'end'].forEach(function (k) { setError(k, ''); });
    $('wbs-form-title').textContent = c ? 'Edit WBS Code' : 'Create WBS Code';
    $('wbs-form-crumb').textContent = 'WBS Code Management / ' + (c ? 'Edit' : 'Create');
    $('wbs-form-submit').textContent = c ? 'Save changes' : 'Create';
    $('wbs-form-note').textContent = c
      ? 'Changes apply to new promotions only. Existing promotions keep the WBS code they were created with.'
      : 'The WBS code will be available for promotions in the selected market within the validity dates.';
    if (c) { fMarket.value = c.market; fCode.value = c.code; fStart.value = c.start; fEnd.value = c.end; }
    updateCounter();
    formDialog.showModal();
    (c ? fCode : fMarket).focus();
  }
  $('wbs-create').addEventListener('click', function () { openForm(null); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    tried = true;
    var bad = validate();
    if (bad.length) { ({ market: fMarket, code: fCode, start: fStart, end: fEnd })[bad[0]].focus(); return; }
    var data = { market: fMarket.value, code: fCode.value, start: fStart.value, end: fEnd.value };
    if (editing) {
      Object.keys(data).forEach(function (k) { editing[k] = data[k]; });
      toast('WBS code ' + data.code + ' updated');
    } else {
      data.id = nextId++;
      codes.unshift(data);
      toast('WBS code ' + data.code + ' created');
    }
    formDialog.close();
    render();
  });

  /* ---------- delete ---------- */
  function openDelete(c) {
    deleting = c;
    $('wbs-delete-text').innerHTML = 'Do you wish to delete WBS code <strong>' + esc(c.code) + '</strong> for ' + esc(c.market) + '? This action cannot be undone.';
    delDialog.showModal();
  }
  $('wbs-delete-ok').addEventListener('click', function () {
    codes = codes.filter(function (x) { return x !== deleting; });
    delDialog.close();
    toast('WBS code ' + deleting.code + ' deleted');
    deleting = null;
    render();
  });

  /* ---------- shared dialog behaviour ---------- */
  [formDialog, delDialog].forEach(function (d) {
    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-wbs-close]') || e.target === d) d.close();
    });
  });

  var toastTimer;
  function toast(msg) {
    var t = $('wbs-toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }

  render();
})();
