// Report Hub, Promotions tab (Muthu's reference images, 2026-12-21): Filters, Promotion Pipeline, Performance Summary,
// Promotion Tracking. Tracking rows expand to the promotion's families, families to their articles (v6, 2026-12-23); an article's "Details" opens the price build-up
// pane (dialog#rp-article, the User Manual right-pane look). Pipeline stages filter the tracking table.
// Static sample data; pptest03 / ERADIATOR 1610173980 match the reference images.
(function () {
  var root = document.getElementById('rp-panel-promotions');
  if (!root) return;

  var BASE = '00005 \u2013 ERP RADIATOR OTHM';
  var FLY = '00007 \u2013 NEW ENGINE FLYWHEEL';
  var ART_A = { name: 'ERADIATOR', code: '1610173980', sub: BASE, chain: [320, 272, 258.40, 244.61, 232.38], pcts: [15.0, 5.0, 5.3, 5.0], cost: 121.95 };
  var ART_B = { name: 'ERADIATOR', code: '1610174080', sub: BASE, chain: [411.60, 349.86, 332.37, 314.75, 299.01], pcts: [15.0, 5.0, 5.3, 5.0], cost: 146.67 };
  var ART_C = { name: 'FLYWHEEL', code: '9801234580', sub: FLY, chain: [585.88, 498.00, 473.10, 448.00, 412.16], pcts: [15.0, 5.0, 5.3, 8.0], cost: 268.80 };
  function line(art, market, be, target, actual) {
    return Object.assign({}, art, { market: market, be: be, target: target, actual: actual });
  }
  var PROMOS = [
    { name: 'pptest03', id: 'PRM00000009766', type: 'NSC', appl: 'xF', status: 'Completed', period: ['03 Feb 2027 \u2013', '30 Apr 2027'], markets: ['FR'], more: 0,
      scheme: 'Discount on MSRP at article level for the NSC', iter: 'Iteration 1 (approved)',
      kpi: { order: '\u20ac281,500', invoiced: '\u20ac266,660', cost: '\u20ac10,000', mBefore: '53.0%', mAfter: '50.6%', pts: '-2.5 pts' },
      lines: [line(ART_A, 'FR', 88, 122, 131), line(ART_B, 'FR', 640, 848, 790)] },
    { name: 'IMP_Radiator_Q1', id: 'PRM1000IMP0001', type: 'Importer', appl: 'xF', status: 'Active', period: ['02 Feb 2027 \u2013', '31 Mar 2027'], markets: ['Importer A'], more: 1,
      scheme: 'Discount on MSRP at article level for the Importer', iter: 'Iteration 1 (approved)',
      kpi: { order: '\u20ac18,900', invoiced: '\u20ac14,408', cost: '\u20ac1,500', mBefore: '50.1%', mAfter: '47.5%', pts: '-2.6 pts' },
      lines: [line(ART_A, 'Importer A', 52, 70, 36), line(ART_A, 'Importer B', 38, 52, 26)] },
    { name: 'pptest01', id: 'PRM00000009734', type: 'NSC', appl: 'xP', status: 'Approved', period: ['01 Feb 2027 \u2013', '31 Mar 2027'], markets: ['IT'], more: 0,
      scheme: 'Discount on MSRP at article level for the NSC', iter: 'Iteration 1 (approved)',
      kpi: { order: '\u2013', invoiced: '\u2013', cost: '\u20ac2,000', mBefore: '53.4%', mAfter: '50.9%', pts: '-2.5 pts' },
      lines: [line(ART_C, 'IT', 60, 85, null)] }
  ];
  PROMOS.forEach(function (p) {
    p.target = p.lines.reduce(function (a, l) { return a + l.target; }, 0);
    p.actual = p.lines.every(function (l) { return l.actual === null; }) ? null : p.lines.reduce(function (a, l) { return a + (l.actual || 0); }, 0);
  });

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function n0(v) { return Math.round(v).toLocaleString('en-US'); }
  function eur(v) { return '\u20ac' + v.toFixed(2); }
  function pct(v) { return v.toFixed(1) + '%'; }
  function margin(price, cost) { return (price - cost) / price * 100; }
  // bar colour: green from 100%, amber from 75%, red below
  function tone(a) { return a >= 100 ? 'is-ahead' : a >= 75 ? 'is-warn' : 'is-behind'; }
  function bar(a) {
    return '<span class="rp-ach"><span class="rp-bar"><span class="rp-bar__fill ' + tone(a) + '" style="width:' + Math.min(a, 100) + '%"></span></span><span class="rp-ach__value">' + pct(a) + '</span></span>';
  }
  var STATUS = { Completed: 'rp-badge--done', Active: 'rp-badge--active', Approved: 'rp-badge--approved' };

  /* ---------------- tracking table ---------------- */
  var rows = root.querySelector('[data-pf-rows]');
  var stage = null;
  function promoRow(p, i) {
    var ach = p.actual === null ? null : p.actual / p.target * 100;
    var below = p.lines.filter(function (l) { return l.actual !== null && l.actual < l.be; }).length;
    var markets = p.markets.map(function (m) { return '<span class="rp-badge">' + esc(m) + '</span>'; }).join('') + (p.more ? '<span class="rp-more">+' + p.more + '</span>' : '');
    return '<tr class="rp-pt__row" data-row="' + i + '">' +
      '<td><span class="rp-select-cell"><button class="rp-toggle" type="button" aria-expanded="false" aria-label="Show articles of ' + esc(p.name) + '"><img src="assets/icons/chevron-down.svg" width="16" height="16" alt=""></button>' +
      '<span class="rp-two"><b>' + esc(p.name) + '</b><small>' + esc(p.id) + '</small></span></span></td>' +
      '<td>' + esc(p.type) + '</td>' +
      '<td><span class="rp-badge">' + esc(p.appl) + '</span></td>' +
      '<td><span class="rp-two"><span class="rp-badge ' + STATUS[p.status] + '">' + esc(p.status) + '</span><small>Iteration 1</small></span></td>' +
      '<td class="rp-wrap">' + esc(p.period[0]) + '<br>' + esc(p.period[1]) + '</td>' +
      '<td><span class="rp-badges">' + markets + '</span></td>' +
      '<td class="rp-num">' + p.lines.map(function (l) { return l.sub; }).filter(function (c, k, all) { return all.indexOf(c) === k; }).length + '</td>' +
      '<td class="rp-num">' + n0(p.target) + '</td>' +
      '<td class="rp-num">' + (p.actual === null ? '<em class="rp-muted">Not started</em>' : n0(p.actual)) + '</td>' +
      '<td>' + (ach === null ? '<span class="rp-muted">\u2013</span>' : bar(ach) +
        (below ? '<span class="rp-warn">\u26a0 ' + below + ' line(s) below break-even</span>' : '')) + '</td></tr>';
  }
  function detailRow(p, i) {
    var k = p.kpi;
    // promotion D3NP margin = article margins weighted by target, as on the family rows
    var tgAll = p.lines.reduce(function (t, l) { return t + l.target; }, 0);
    var wb = p.lines.reduce(function (t, l) { return t + margin(l.chain[3], l.cost) * l.target; }, 0) / tgAll;
    var wa = p.lines.reduce(function (t, l) { return t + margin(l.chain[4], l.cost) * l.target; }, 0) / tgAll;
    var tiles = [
      ['Order intake revenue', k.order], ['Invoiced revenue', k.invoiced], ['Execution cost', k.cost],
      ['D3NP margin', pct(wb) + ' \u2192 ' + pct(wa) + ' <small class="rp-pts">' + (wa - wb).toFixed(1) + ' pts</small>'],
      ['Net result', '\u2013'],
      ['ROI', '\u2013']
    ].map(function (t) { return '<div class="rp-tile"><span class="rp-tile__label">' + t[0] + '</span><span class="rp-tile__value">' + t[1] + '</span></div>'; }).join('');
    function artRow(l, li, fk) {
      var mb = margin(l.chain[3], l.cost), ma = margin(l.chain[4], l.cost);
      var ach = l.actual === null ? null : l.actual / l.target * 100;
      var warn = l.actual !== null && l.actual < l.be ? '<span class="rp-warn-icon" title="Actual below break-even">\u26a0</span> ' : '';
      return '<tr class="rp-pt__art" data-fam-of="' + fk + '" hidden>' +
        '<td><span class="rp-two"><span><b>' + esc(l.name) + '</b> <span class="rp-muted">' + esc(l.code) + '</span></span><small>' + esc(l.sub) + '</small></span></td>' +
        '<td>' + esc(l.market) + '</td>' +
        '<td>' + pct(l.pcts[3]) + '</td>' +
        '<td>' + eur(l.chain[3]) + ' \u2192 <b>' + eur(l.chain[4]) + '</b></td>' +
        '<td><span class="rp-two rp-two--end"><span>' + pct(mb) + ' \u2192 <b>' + pct(ma) + '</b></span><small class="rp-pts">' + (ma - mb).toFixed(1) + ' pts</small></span></td>' +
        '<td>' + n0(l.be) + '</td><td>' + n0(l.target) + '</td>' +
        '<td>' + (l.actual === null ? '<em class="rp-muted">Not started</em>' : warn + n0(l.actual)) + '</td>' +
        '<td>' + (ach === null ? '<span class="rp-muted">\u2013</span>' : bar(ach)) + '</td>' +
        '<td><button class="rp-link" type="button" data-details="' + i + ':' + li + '">Details \u203a</button></td></tr>';
    }
    // one family row per product family, its articles underneath (collapsed until the family is opened)
    var fams = {};
    p.lines.forEach(function (l, li) { (fams[l.sub] = fams[l.sub] || []).push([l, li]); });
    var arts = Object.keys(fams).map(function (fam, fi) {
      var L = fams[fam].map(function (x) { return x[0]; }), fk = i + '-' + fi;
      var started = L.filter(function (l) { return l.actual !== null; });
      var tg = L.reduce(function (a, l) { return a + l.target; }, 0);
      var tgS = started.reduce(function (a, l) { return a + l.target; }, 0);
      var ac = started.length ? started.reduce(function (a, l) { return a + l.actual; }, 0) : null;
      var be = L.reduce(function (a, l) { return a + l.be; }, 0);
      var mb = L.reduce(function (a, l) { return a + margin(l.chain[3], l.cost) * l.target; }, 0) / tg;
      var ma = L.reduce(function (a, l) { return a + margin(l.chain[4], l.cost) * l.target; }, 0) / tg;
      var codes = L.map(function (l) { return l.code; }).filter(function (c, k, all) { return all.indexOf(c) === k; }).length;
      var mks = L.map(function (l) { return l.market; }).filter(function (c, k, all) { return all.indexOf(c) === k; });
      var ds = L.map(function (l) { return l.pcts[3]; }), dmin = Math.min.apply(null, ds), dmax = Math.max.apply(null, ds);
      var below = started.filter(function (l) { return l.actual < l.be; }).length;
      var row = '<tr class="rp-pt__fam" data-fam="' + fk + '">' +
        '<td><span class="rp-fam-cell"><button class="rp-toggle" type="button" aria-expanded="false" aria-label="Show articles of ' + esc(fam) + '"><img src="assets/icons/chevron-down.svg" width="16" height="16" alt=""></button>' +
        '<span class="rp-two"><b>' + esc(fam) + '</b><span><span class="rp-cnt">' + codes + ' article' + (codes > 1 ? 's' : '') + '</span>' +
        (L.length > codes ? ' <small>' + L.length + ' lines</small>' : '') + '</span></span></span></td>' +
        '<td>' + mks.map(esc).join(', ') + '</td>' +
        '<td>' + (dmin === dmax ? pct(dmin) : pct(dmin) + '\u2013' + pct(dmax)) + '</td>' +
        '<td><span class="rp-note">varies by article</span></td>' +
        '<td><span class="rp-two rp-two--end"><span>' + pct(mb) + ' \u2192 <b>' + pct(ma) + '</b></span><span class="rp-note">weighted by target</span></span></td>' +
        '<td>' + n0(be) + '</td><td>' + n0(tg) + '</td>' +
        '<td>' + (ac === null ? '<em class="rp-muted">Not started</em>' : n0(ac)) + '</td>' +
        '<td>' + (ac === null ? '<span class="rp-muted">\u2013</span>' : bar(ac / tgS * 100)) +
        (below ? '<span class="rp-warn">\u26a0 ' + below + ' line' + (below > 1 ? 's' : '') + ' below break-even</span>' : '') + '</td><td></td></tr>';
      return row + fams[fam].map(function (x) { return artRow(x[0], x[1], fk); }).join('');
    }).join('');
    return '<tr class="rp-pt__detail" data-detail="' + i + '" hidden><td colspan="10"><div class="rp-pt__inner">' +
      '<p class="rp-pt__scheme"><b>' + esc(p.scheme) + '</b> \u00b7 ' + esc(p.iter) + '</p>' +
      '<div class="rp-tiles rp-tiles--six">' + tiles + '</div>' +
      '<div class="rp-aa-wrap aa-table-wrap"><table class="rp-aa-table rp-arts">' +
      '<colgroup><col style="width:20%"><col style="width:10%"><col style="width:7%"><col style="width:14%"><col style="width:12%"><col style="width:8%"><col style="width:6%"><col style="width:9%"><col style="width:9%"><col style="width:5%"></colgroup>' +
      '<thead><tr><th scope="col">Family / Article</th><th scope="col">Market / Importer</th><th scope="col">Discount</th><th scope="col">Price<span class="rp-th-sub">D3NP \u2192 promo</span></th>' +
      '<th scope="col">D3NP margin<span class="rp-th-sub">before \u2192 after</span></th><th scope="col">Break-even</th><th scope="col">Target</th><th scope="col">Actual invoiced</th><th scope="col">Achievement</th><th scope="col"><span class="rp-sr">Details</span></th></tr></thead>' +
      '<tbody>' + arts + '</tbody></table></div>' +
      '<p class="rp-title__desc rp-pt__note"><span>Select a family to see its articles. Select <b>Details</b> on an article for full price build-up, cost and margin. \u26a0 = actual below break-even.</span></p>' +
      '</div></td></tr>';
  }
  function render() {
    var shown = PROMOS.map(function (p, i) { return [p, i]; }).filter(function (x) { return !stage || x[0].status === stage; });
    rows.innerHTML = shown.length ? shown.map(function (x) { return promoRow(x[0], x[1]) + detailRow(x[0], x[1]); }).join('')
      : '<tr><td colspan="10" class="rp-muted rp-pt__empty">No promotions in this stage.</td></tr>';
    root.querySelector('[data-pf-summary]').textContent = shown.length
      ? 'Showing 1\u2013' + shown.length + ' of ' + shown.length + ' promotions' : 'Showing 0 of 0 promotions';
  }
  rows.addEventListener('click', function (e) {
    var fr = e.target.closest('.rp-pt__fam');
    if (fr) {
      var ft = fr.querySelector('.rp-toggle'), fopen = ft.getAttribute('aria-expanded') !== 'true';
      ft.setAttribute('aria-expanded', fopen ? 'true' : 'false');
      rows.querySelectorAll('[data-fam-of="' + fr.dataset.fam + '"]').forEach(function (r) { r.hidden = !fopen; });
      return;
    }
    var t = e.target.closest('.rp-pt__row .rp-toggle');
    if (t) {
      var i = t.closest('tr').dataset.row, open = t.getAttribute('aria-expanded') !== 'true';
      t.setAttribute('aria-expanded', open ? 'true' : 'false');
      t.closest('tr').classList.toggle('is-open', open);
      rows.querySelector('[data-detail="' + i + '"]').hidden = !open;
      return;
    }
    var d = e.target.closest('[data-details]');
    if (d) openArticle.apply(null, d.dataset.details.split(':').map(Number));
  });

  /* ---------------- pipeline stages filter the table ---------------- */
  var stages = root.querySelectorAll('.rp-pipe__stage');
  stages.forEach(function (b) {
    b.addEventListener('click', function () {
      stage = stage === b.dataset.stage ? null : b.dataset.stage;
      stages.forEach(function (o) {
        var on = o.dataset.stage === stage;
        o.classList.toggle('is-selected', on);
        o.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      render();
    });
  });

  /* ---------------- filters: family and article lists come from the data; the article list follows the family ---------------- */
  function f(k) { return root.querySelector('[data-pf="' + k + '"]'); }
  var allLines = [].concat.apply([], PROMOS.map(function (p) { return p.lines; }));
  function fill(sel, list, first) {
    var v = sel.value;
    sel.innerHTML = '<option value="">' + first + '</option>' + list.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>'; }).join('');
    if (list.some(function (o) { return o[0] === v; })) sel.value = v;
  }
  function uniq(list) { var seen = {}; return list.filter(function (o) { return seen[o[0]] ? false : (seen[o[0]] = true); }); }
  function fillArticles() {
    var fam = f('fa').value;
    fill(f('ar'), uniq(allLines.filter(function (l) { return !fam || l.sub === fam; }).map(function (l) { return [l.code, l.code + ' \u00b7 ' + l.name]; })), 'All articles');
  }
  fill(f('fa'), uniq(allLines.map(function (l) { return [l.sub, l.sub]; })), 'All families');
  fillArticles();
  f('fa').addEventListener('change', fillArticles);
  var msg = root.querySelector('[data-pf-msg]');
  root.querySelector('[data-pf-apply]').addEventListener('click', function () {
    var bad = f('from').value && f('to').value && f('from').value > f('to').value;
    msg.textContent = bad ? 'End month must be the same as or after the start month.' : '';
    msg.hidden = !bad;
  });
  var defaults = Array.prototype.map.call(root.querySelectorAll('[data-pf-filters] input, [data-pf-filters] select'), function (el) { return [el, el.value]; });
  root.querySelector('[data-pf-reset]').addEventListener('click', function () {
    defaults.forEach(function (d) { d[0].value = d[1]; });
    fillArticles();
    msg.hidden = true;
  });
  root.querySelectorAll('.aa-period .field__control').forEach(function (f) {
    f.addEventListener('click', function () { var i = f.querySelector('input'); if (i.showPicker) try { i.showPicker(); } catch (e) { i.focus(); } });
  });

  /* ---------------- article pane ---------------- */
  var pane = document.getElementById('rp-article');
  function q(k) { return pane.querySelector('[data-art="' + k + '"]'); }
  function openArticle(pi, li) {
    var p = PROMOS[pi], l = p.lines[li], c = l.chain, max = c[0];
    q('promo').textContent = p.name + ' \u00b7 ' + p.id;
    q('title').innerHTML = esc(l.name) + ' <span class="rp-muted">' + esc(l.code) + '</span>';
    q('sub').textContent = l.sub + ' \u00b7 ' + l.market;
    var names = ['MSRP', 'DNP', 'D2NP', 'D3NP', 'Promo price'];
    var cuts = ['Dealer discount', 'Conditional discount', 'Discretionary discount', 'Promotion discount'];
    var html = '';
    c.forEach(function (v, i) {
      html += '<li class="rp-art__price' + (i === 4 ? ' is-promo' : '') + '"><span class="rp-art__label">' + names[i] + '</span>' +
        '<span class="rp-bar"><span class="rp-bar__fill" style="width:' + (v / max * 100) + '%"></span></span><b>' + eur(v) + '</b></li>';
      if (i < 4) {
        var cut = c[i] - c[i + 1];
        html += '<li class="rp-art__cut"><span class="rp-art__label">' + cuts[i] + ' <span class="rp-pts">' + pct(l.pcts[i]) + '</span></span>' +
          '<span class="rp-bar"><span class="rp-bar__fill" style="width:' + Math.max(cut / max * 100, 2) + '%"></span></span><span class="rp-pts">\u2212' + eur(cut) + '</span></li>';
      }
    });
    q('build').innerHTML = html;
    var mb = margin(c[3], l.cost), ma = margin(c[4], l.cost);
    q('cost').innerHTML =
      '<tr><td>Price</td><td>' + eur(c[3]) + ' <span class="rp-muted">D3NP</span></td><td>' + eur(c[4]) + ' <span class="rp-muted">promo</span></td></tr>' +
      '<tr><td>Total cost</td><td>' + eur(l.cost) + '</td><td>' + eur(l.cost) + '</td></tr>' +
      '<tr><td>Unit margin on D3NP</td><td>' + eur(c[3] - l.cost) + '</td><td>' + eur(c[4] - l.cost) + '</td></tr>' +
      '<tr class="is-total"><td>D3NP margin</td><td>' + pct(mb) + '</td><td>' + pct(ma) + ' <span class="rp-pts">(' + (ma - mb).toFixed(1) + ' pts)</span></td></tr>';
    var actual = l.actual || 0, scale = Math.max(actual, l.target) * 1.12;
    var ach = l.actual === null ? null : actual / l.target * 100;
    q('vol').innerHTML = '<span class="rp-bar__fill ' + (ach === null ? '' : actual < l.be ? 'is-behind' : ach >= 100 ? 'is-ahead' : 'is-warn') + '" style="width:' + (actual / scale * 100) + '%"></span>' +
      '<i class="rp-art__mark rp-art__mark--be" style="left:' + (l.be / scale * 100) + '%"></i><i class="rp-art__mark" style="left:' + (l.target / scale * 100) + '%"></i>';
    q('legend').innerHTML = 'Actual invoiced: <b>' + (l.actual === null ? 'Not started' : n0(actual)) + '</b>' +
      '<span><i class="rp-art__key rp-art__key--be"></i>Break-even ' + n0(l.be) + '</span><span><i class="rp-art__key"></i>Target ' + n0(l.target) + '</span>' +
      '<span>Achievement: <b>' + (ach === null ? '\u2013' : pct(ach)) + '</b></span>';
    pane.showModal();
  }

  render();
})();
