// Report Hub, Advanced Analytics tab (Muthu's reference images, 2026-12-21): Filters, Sales Trend vs Forecast,
// Price Elasticity, Seasonality by Market and Cannibalisation Analysis, one after the other.
// Charts are SVG drawn here at the card's current width (redrawn on resize and when the tab opens). Colours come from
// the --aa-* custom properties on .aa (css/reports.css), so the Stellantis New Design theme can recolour them.
// All values are static sample data; Germany / Spain / PR-2026-0412 match the reference images.
(function () {
  var root = document.getElementById('rp-panel-advanced');
  if (!root) return;
  var SVGNS = 'http://www.w3.org/2000/svg';
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function cssVar(name) { return getComputedStyle(root).getPropertyValue(name).trim(); }
  function el(tag, attrs, parent) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function text(parent, x, y, str, attrs) {
    var t = el('text', Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function tip(node, str) { el('title', {}, node).textContent = str; }
  function svgFor(host, height) {
    host.textContent = '';
    var w = Math.max(host.clientWidth, 300);
    var svg = el('svg', { width: w, height: height, viewBox: '0 0 ' + w + ' ' + height, class: 'aa-svg' }, host);
    return { svg: svg, w: w, h: height };
  }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function signed(n, digits) {
    var s = Math.abs(n).toFixed(digits || 0);
    return (n > 0 ? '+' : n < 0 ? '\u2212' : '') + s;
  }
  // nice axis top: 4 steps of 1 / 1.5 / 2 / 2.5 / 3 / 4 / 5 × 10^k covering 1.2 × max
  function niceStep(max) {
    var raw = max * 1.2 / 4, p = Math.pow(10, Math.floor(Math.log10(raw)));
    var steps = [1, 1.5, 2, 2.5, 3, 4, 5, 10];
    for (var i = 0; i < steps.length; i++) if (steps[i] * p >= raw) return steps[i] * p;
    return 10 * p;
  }

  /* ---------------- Filters: market multi-select, Reset ---------------- */
  var multi = root.querySelector('[data-aa-multi]');
  var multiBtn = multi.querySelector('.aa-multi__btn');
  var multiMenu = multi.querySelector('.fa-combo__popup');
  function multiLabel() {
    var on = multiMenu.querySelectorAll('input:checked');
    multi.querySelector('.aa-multi__value').textContent =
      on.length === 0 ? 'No market selected' : on.length === 1 ? on[0].value : on.length + ' markets selected';
  }
  multiBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    var open = multiMenu.hidden;
    multiMenu.hidden = !open;
    multiBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  multiMenu.addEventListener('click', function (e) { e.stopPropagation(); });
  multiMenu.addEventListener('change', multiLabel);
  document.addEventListener('click', function () { multiMenu.hidden = true; multiBtn.setAttribute('aria-expanded', 'false'); });
  var filterDefaults = Array.prototype.map.call(root.querySelectorAll('.rp-filters--aa input, .rp-filters--aa select'), function (f) {
    return [f, f.type === 'checkbox' ? f.checked : f.value];
  });
  // period fields: a click anywhere on the field opens the month picker
  root.querySelectorAll('.aa-period .field__control').forEach(function (f) {
    f.addEventListener('click', function () { var i = f.querySelector('input'); if (i.showPicker) try { i.showPicker(); } catch (e) { i.focus(); } });
  });
  root.querySelector('[data-aa-reset]').addEventListener('click', function () {
    filterDefaults.forEach(function (d) { if (d[0].type === 'checkbox') d[0].checked = d[1]; else d[0].value = d[1]; });
    multiLabel();
  });

  /* ---------------- Sales Trend vs Forecast ---------------- */
  // Germany, Jan 2023 – Apr 2026 (40 months): total actual units, promotional units, TwinX forecast units
  var DE_TOTAL = [6923, 6671, 7654, 5818, 6119, 7022, 5718, 4464, 6621, 6571, 6420, 7223, 7323, 6972, 8076, 6170, 6471, 7424, 6069, 4765, 7022, 6922, 6721, 7624, 7725, 7424, 8477, 6521, 6822, 7825, 6471, 5016, 7424, 7323, 7072, 7975, 7975, 7674, 8840, 6772];
  var DE_PROMO = [1078, 1026, 2359, 820, 923, 2155, 769, 616, 2051, 975, 923, 2616, 1128, 975, 2463, 872, 923, 2359, 821, 667, 2206, 975, 923, 2718, 1231, 1129, 2565, 923, 975, 2411, 923, 718, 2359, 1128, 975, 2822, 1180, 1128, 2751, 872];
  var DE_FC = [6714, 6564, 7215, 6113, 6213, 6614, 5862, 5010, 6313, 6413, 6564, 6864, 7115, 6914, 7616, 6463, 6564, 7015, 6163, 5361, 6614, 6714, 6914, 7215, 7516, 7315, 8017, 6814, 6914, 7415, 6513, 5612, 7015, 7115, 7315, 7616, 7816, 7616, 8317, 7065];
  var PRICE = 14.48; // € per unit, gives the €4.00M / €128k of the reference
  var MARKET_SCALE = { Germany: [1, 0], France: [0.86, 1], Italy: [0.52, 2], Spain: [0.68, 3] };
  function trendData(market) {
    var s = MARKET_SCALE[market], k = s[0], seed = s[1];
    return DE_TOTAL.map(function (t, i) {
      var wob = seed ? 1 + 0.05 * Math.sin(i * 1.7 + seed * 2.1) : 1;
      var total = Math.round(t * k * wob);
      return {
        label: MONTHS[i % 12] + ' ' + (23 + Math.floor(i / 12)),
        full: MONTHS[i % 12] + ' ' + (2023 + Math.floor(i / 12)),
        total: total,
        promo: Math.round(DE_PROMO[i] * k * wob),
        fc: Math.round(DE_FC[i] * k * (seed ? 1 + 0.03 * Math.sin(i * 0.9 + seed) : 1)),
        active: i % 3 === 2 // Mar, Jun, Sep, Dec
      };
    });
  }
  var trend = { market: 'Germany', measure: 'units' };
  function money(v) {
    if (v >= 1e6) return '\u20ac' + (v / 1e6).toFixed(2) + 'M';
    return '\u20ac' + Math.round(v / 1000) + 'k';
  }
  function drawTrend() {
    var data = trendData(trend.market), rev = trend.measure === 'revenue';
    var val = function (u) { return rev ? u * PRICE : u; };
    var sum = function (key) { return data.reduce(function (a, d) { return a + d[key]; }, 0); };
    var total = sum('total'), promo = sum('promo'), fc = sum('fc');
    var peak = data.reduce(function (a, d) { return d.total > a.total ? d : a; });
    var vs = (total / fc - 1) * 100;
    root.querySelector('[data-aa-kpi="total"]').textContent = rev ? money(val(total)) : fmt(total) + ' units';
    root.querySelector('[data-aa-kpi="share"]').textContent = (promo / total * 100).toFixed(1) + '%';
    var vsEl = root.querySelector('[data-aa-kpi="vsfc"]');
    vsEl.textContent = signed(vs, 1) + '%';
    vsEl.classList.toggle('is-ahead', vs >= 0);
    vsEl.classList.toggle('is-behind', vs < 0);
    root.querySelector('[data-aa-kpi="peak"]').innerHTML = peak.full + ' <small>' + (rev ? money(val(peak.total)) : fmt(peak.total) + ' units') + '</small>';

    var c = svgFor(root.querySelector('[data-aa-chart="trend"]'), 440);
    var m = { l: 78, r: 20, t: 12, b: 70 }, pw = c.w - m.l - m.r, ph = c.h - m.t - m.b;
    var maxV = Math.max.apply(null, data.map(function (d) { return Math.max(val(d.total), val(d.fc)); }));
    var step = niceStep(maxV), top = step * 4;
    var y = function (v) { return m.t + ph - v / top * ph; };
    var slot = pw / data.length, bw = Math.min(slot * 0.62, 26);
    var cx = function (i) { return m.l + slot * (i + 0.5); };
    // active-promotion month bands
    data.forEach(function (d, i) {
      if (d.active) el('rect', { x: cx(i) - slot / 2, y: m.t, width: slot, height: ph, fill: cssVar('--aa-active') }, c.svg);
    });
    for (var g = 0; g <= 4; g++) {
      var gv = step * g, gy = y(gv);
      el('line', { x1: m.l, x2: m.l + pw, y1: gy, y2: gy, stroke: cssVar(g ? '--aa-grid' : '--aa-axis') }, c.svg);
      var lbl = rev ? '\u20ac' + Math.round(gv / 1000) + 'k' : (gv === 0 ? '0' : (gv / 1000) + 'k');
      text(c.svg, m.l - 10, gy + 5, lbl, { 'text-anchor': 'end', class: 'aa-svg__tick' });
    }
    data.forEach(function (d, i) {
      var non = val(d.total - d.promo), pr = val(d.promo), x = cx(i) - bw / 2;
      var b1 = el('rect', { x: x, y: y(non), width: bw, height: y(0) - y(non), fill: cssVar('--aa-nonpromo') }, c.svg);
      var b2 = el('path', { d: roundTop(x, y(non + pr), bw, y(non) - y(non + pr), 3), fill: cssVar('--aa-promo') }, c.svg);
      var t = d.full + '\nPromotional: ' + (rev ? money(pr) : fmt(pr)) + '\nNon-promotional: ' + (rev ? money(non) : fmt(non)) + '\nForecast: ' + (rev ? money(val(d.fc)) : fmt(d.fc));
      tip(b1, t); tip(b2, t);
      if (i % 3 === 0) text(c.svg, cx(i), m.t + ph + 26, d.label, { 'text-anchor': 'middle', class: 'aa-svg__tick' });
    });
    var pts = data.map(function (d, i) { return cx(i) + ',' + y(val(d.fc)); }).join(' ');
    el('polyline', { points: pts, fill: 'none', stroke: cssVar('--aa-forecast'), 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, c.svg);
    data.forEach(function (d, i) {
      var dot = el('circle', { cx: cx(i), cy: y(val(d.fc)), r: 4.5, fill: '#fff', stroke: cssVar('--aa-forecast'), 'stroke-width': 2 }, c.svg);
      tip(dot, d.full + ' forecast: ' + (rev ? money(val(d.fc)) : fmt(d.fc)));
    });
    text(c.svg, m.l + pw / 2, c.h - 10, 'Month', { 'text-anchor': 'middle', class: 'aa-svg__axis' });
    var yl = text(c.svg, 0, 0, rev ? 'Revenue (\u20ac)' : 'Sales volume (units)', { 'text-anchor': 'middle', class: 'aa-svg__axis' });
    yl.setAttribute('transform', 'translate(22 ' + (m.t + ph / 2) + ') rotate(-90)');
  }
  function roundTop(x, y, w, h, r) {
    r = Math.min(r, h, w / 2);
    return 'M' + x + ',' + (y + h) + 'V' + (y + r) + 'Q' + x + ',' + y + ' ' + (x + r) + ',' + y + 'H' + (x + w - r) +
      'Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + 'V' + (y + h) + 'Z';
  }
  root.querySelector('[data-aa-trend-market]').addEventListener('change', function (e) { trend.market = e.target.value; drawTrend(); });
  root.querySelectorAll('[data-aa-measure]').forEach(function (b) {
    b.addEventListener('click', function () {
      trend.measure = b.dataset.aaMeasure;
      root.querySelectorAll('[data-aa-measure]').forEach(function (o) {
        o.classList.toggle('is-active', o === b);
        o.setAttribute('aria-pressed', o === b ? 'true' : 'false');
      });
      drawTrend();
    });
  });

  /* ---------------- Price Elasticity ---------------- */
  // volume change at the saturation point for organic / promo, and where the response flattens
  var ELASTICITY = { Germany: [40, 27, -15], France: [38, 25, -15], Italy: [28, 19, -14], Spain: [34, 22, -14] };
  var elMarket = 'Spain';
  function drawElasticity() {
    var e = ELASTICITY[elMarket], org = e[0], pro = e[1], sat = e[2];
    var c = svgFor(root.querySelector('[data-aa-chart="elasticity"]'), 480);
    var m = { l: 78, r: 22, t: 10, b: 76 }, pw = c.w - m.l - m.r, ph = c.h - m.t - m.b;
    var x = function (v) { return m.l + (v + 40) / 60 * pw; };
    var y = function (v) { return m.t + (60 - v) / 120 * ph; };
    el('rect', { x: x(-40), y: m.t, width: x(sat) - x(-40), height: ph, fill: cssVar('--aa-flat'), stroke: cssVar('--aa-flat-line'), 'stroke-dasharray': '8 8' }, c.svg);
    for (var g = -60; g <= 60; g += 20) {
      el('line', { x1: m.l, x2: m.l + pw, y1: y(g), y2: y(g), stroke: g === 0 ? cssVar('--aa-axis') : cssVar('--aa-grid'), 'stroke-width': g === 0 ? 1.5 : 1 }, c.svg);
      text(c.svg, m.l - 10, y(g) + 5, (g > 0 ? '+' : '') + g + '%', { 'text-anchor': 'end', class: 'aa-svg__tick' });
    }
    for (var xv = -40; xv <= 20; xv += 10) {
      text(c.svg, x(xv), m.t + ph + 26, (xv > 0 ? '+' : '') + xv + '%', { 'text-anchor': 'middle', class: 'aa-svg__tick' });
    }
    [sat, 0].forEach(function (v) {
      el('line', { x1: x(v), x2: x(v), y1: m.t, y2: m.t + ph, stroke: cssVar('--aa-guide'), 'stroke-dasharray': '6 5' }, c.svg);
    });
    text(c.svg, x(-40) + 10, m.t + 20, 'Beyond \u2212' + Math.abs(sat) + '%: extra discount adds no volume', { class: 'aa-svg__note' });
    text(c.svg, x(0) + 7, m.t + ph - 8, 'Current price', { class: 'aa-svg__note' });
    text(c.svg, x(sat), m.t + ph + 50, 'Saturation \u2212' + Math.abs(sat) + '%', { 'text-anchor': 'middle', class: 'aa-svg__sat' });
    text(c.svg, x(-10), c.h - 6, 'Price change (%)', { 'text-anchor': 'middle', class: 'aa-svg__axis' });
    var yl = text(c.svg, 0, 0, 'Volume change (%)', { 'text-anchor': 'middle', class: 'aa-svg__axis' });
    yl.setAttribute('transform', 'translate(22 ' + (m.t + ph / 2) + ') rotate(-90)');
    function curve(v, right, color, name) {
      var pts = [[-40, v], [sat, v], [sat / 2, v * 0.47], [0, 0], [10, right * 0.52], [20, right]];
      el('polyline', { points: pts.map(function (p) { return x(p[0]) + ',' + y(p[1]); }).join(' '), fill: 'none', stroke: color, 'stroke-width': 3, 'stroke-dasharray': '9 6' }, c.svg);
      var d = el('circle', { cx: x(sat), cy: y(v), r: 6.5, fill: color }, c.svg);
      tip(d, name + ': ' + signed(v) + '% volume at ' + sat + '% price');
      text(c.svg, x(sat) + 14, y(v) - 9, name + ' ' + signed(v) + '%', { class: 'aa-svg__label', fill: color });
    }
    curve(org, -Math.round(org * 0.88), cssVar('--aa-organic'), 'Organic');
    curve(pro, -Math.round(pro * 0.95), cssVar('--aa-promoline'), 'Promo');
  }
  root.querySelector('[data-aa-el-market]').addEventListener('change', function (e) { elMarket = e.target.value; drawElasticity(); });

  /* ---------------- Seasonality by Market ---------------- */
  var HEAT = {
    Germany: [-11, -3, 11, -8, 7, 5, 7, -19, 12, -2, -1, -18],
    France: [0, -2, 22, -2, 3, 16, -4, -20, 11, 6, -14, -21],
    Italy: [2, -1, 15, -7, 2, 14, -9, -20, 11, 4, -15, -6],
    Spain: [-2, 14, 17, -13, 5, 9, 3, -23, 11, 2, -21, -16]
  };
  var SPAIN_YEARS = {
    2023: [-1, 17, 14, -9, 21, 2, 3, -9, 2, 17, -23, -7],
    2024: [-19, 15, 8, -8, -5, 4, 4, -36, 24, -10, -18, -29],
    2025: [5, 12, 29, -17, 0, 22, 3, -25, 7, -2, -22, -13],
    2026: [5, 11, 16, -19]
  };
  // other markets: heat-map value plus Spain's year-to-year swing, so each column still averages to the heat map
  function yearsFor(market) {
    if (market === 'Spain') return SPAIN_YEARS;
    var out = {};
    Object.keys(SPAIN_YEARS).forEach(function (yr) {
      out[yr] = SPAIN_YEARS[yr].map(function (v, mi) {
        var vals = Object.keys(SPAIN_YEARS).map(function (k) { return SPAIN_YEARS[k][mi]; }).filter(function (n) { return n !== undefined; });
        var mean = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
        return Math.round(HEAT[market][mi] + (v - mean));
      });
    });
    return out;
  }
  function rgb(c) {
    var probe = document.createElement('span');
    probe.style.color = c;
    document.body.appendChild(probe);
    var m = getComputedStyle(probe).color.match(/\d+(\.\d+)?/g);
    probe.remove();
    return m.slice(0, 3).map(Number);
  }
  function mix(a, b, t) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(',') + ')'; }
  var season = 'Spain';
  function buildHeat() {
    var body = root.querySelector('[data-aa-heat] tbody');
    var negL = rgb(cssVar('--aa-red-lt')), negS = rgb(cssVar('--aa-red')), posL = rgb(cssVar('--aa-green-lt')), posS = rgb(cssVar('--aa-green'));
    body.textContent = '';
    Object.keys(HEAT).forEach(function (mk) {
      var tr = document.createElement('tr');
      var th = document.createElement('th');
      th.scope = 'row';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rp-tab' + (mk === season ? ' is-active' : '');
      btn.textContent = mk;
      btn.setAttribute('aria-pressed', mk === season ? 'true' : 'false');
      btn.addEventListener('click', function () { season = mk; buildHeat(); drawSeason(); });
      th.appendChild(btn);
      tr.appendChild(th);
      HEAT[mk].forEach(function (v, mi) {
        var td = document.createElement('td');
        var t = Math.min(Math.abs(v) / 24, 1);
        td.style.background = v < 0 ? mix(negL, negS, t) : mix(posL, posS, t);
        if (Math.abs(v) >= 17) td.className = 'is-strong';
        td.textContent = (v > 0 ? '+' : '') + v + '%';
        td.title = mk + ', ' + MONTHS[mi] + ': ' + (v > 0 ? '+' : '') + v + '% vs an average month';
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });
  }
  function drawSeason() {
    root.querySelector('[data-aa-season-title]').textContent = season + ' \u2013 monthly pattern by year';
    var years = yearsFor(season);
    var c = svgFor(root.querySelector('[data-aa-chart="season"]'), 380);
    var m = { l: 60, r: 20, t: 14, b: 40 }, pw = c.w - m.l - m.r, ph = c.h - m.t - m.b;
    var x = function (i) { return m.l + i / 11 * pw; };
    var y = function (v) { return m.t + (40 - v) / 80 * ph; };
    for (var g = -40; g <= 40; g += 20) {
      el('line', g === 0 ? { x1: m.l, x2: m.l + pw, y1: y(g), y2: y(g), stroke: cssVar('--aa-guide'), 'stroke-dasharray': '6 5', 'stroke-width': 1.5 } : { x1: m.l, x2: m.l + pw, y1: y(g), y2: y(g), stroke: cssVar('--aa-grid') }, c.svg);
      text(c.svg, m.l - 10, y(g) + 5, (g > 0 ? '+' : '') + g + '%', { 'text-anchor': 'end', class: 'aa-svg__tick' });
    }
    MONTHS.forEach(function (mo, i) { text(c.svg, x(i), m.t + ph + 30, mo, { 'text-anchor': 'middle', class: 'aa-svg__tick' }); });
    Object.keys(years).forEach(function (yr) {
      var color = cssVar('--aa-y' + yr), vals = years[yr];
      el('polyline', { points: vals.map(function (v, i) { return x(i) + ',' + y(v); }).join(' '), fill: 'none', stroke: color, 'stroke-width': 3, 'stroke-linejoin': 'round' }, c.svg);
      vals.forEach(function (v, i) {
        var d = el('circle', { cx: x(i), cy: y(v), r: 4, fill: color }, c.svg);
        tip(d, MONTHS[i] + ' ' + yr + ': ' + (v > 0 ? '+' : '') + v + '%');
      });
    });
  }

  /* ---------------- Cannibalisation Analysis ---------------- */
  var CANN = [
    { baseline: 5000, gross: 2400, rows: [
      ['OF-10488 Oil Filter Cartridge', 'Substitute (same family)', 3100, 2680],
      ['OF-10501 Oil Filter Premium', 'Substitute (same family)', 1450, 1210],
      ['OF-10475 Oil Filter Economy', 'Substitute (same family)', 900, 840],
      ['EO-5W30-5L Engine Oil', 'Complement', 4200, 4610]] },
    { baseline: 4200, gross: 1800, rows: [
      ['OF-10488 Oil Filter Cartridge', 'Substitute (same family)', 2600, 2330],
      ['OF-10501 Oil Filter Premium', 'Substitute (same family)', 1200, 1060],
      ['OF-10475 Oil Filter Economy', 'Substitute (same family)', 750, 710],
      ['EO-5W30-5L Engine Oil', 'Complement', 3500, 3780]] }
  ];
  var canIdx = 0;
  function drawCann() {
    var d = CANN[canIdx];
    var cann = d.rows.reduce(function (a, r) { return a + (r[1] === 'Complement' ? 0 : r[2] - r[3]); }, 0);
    var net = d.gross - cann, result = d.baseline + net;
    root.querySelector('[data-aa-can="gross"]').textContent = '+' + fmt(d.gross) + ' units';
    root.querySelector('[data-aa-can="cann"]').textContent = '\u2212' + fmt(cann) + ' units';
    root.querySelector('[data-aa-can="net"]').textContent = '+' + fmt(net) + ' units';
    root.querySelector('[data-aa-can="rate"]').textContent = Math.round(cann / d.gross * 100) + '%';
    var rows = root.querySelector('[data-aa-can-rows]');
    rows.textContent = '';
    d.rows.forEach(function (r) {
      var ch = (r[3] / r[2] - 1) * 100, tr = document.createElement('tr');
      tr.innerHTML = '<td></td><td></td><td></td><td></td><td></td>';
      tr.cells[0].textContent = r[0];
      tr.cells[1].textContent = r[1];
      tr.cells[2].textContent = fmt(r[2]);
      tr.cells[3].textContent = fmt(r[3]);
      tr.cells[4].textContent = signed(ch, 1) + '%';
      tr.cells[4].className = ch < 0 ? 'is-behind' : 'is-ahead';
      rows.appendChild(tr);
    });

    var c = svgFor(root.querySelector('[data-aa-chart="waterfall"]'), 400);
    var m = { l: 20, r: 20, t: 34, b: 40 }, pw = c.w - m.l - m.r, ph = c.h - m.t - m.b;
    var top = (d.baseline + d.gross) * 1.0;
    var y = function (v) { return m.t + ph - v / top * ph; };
    var slot = pw / 4, bw = Math.min(slot * 0.67, 132);
    var bars = [
      ['Baseline', 0, d.baseline, '--aa-base', fmt(d.baseline)],
      ['Gross uplift', d.baseline, d.baseline + d.gross, '--aa-promo', '+' + fmt(d.gross)],
      ['Cannibalised', d.baseline + d.gross - cann, d.baseline + d.gross, '--aa-red', '\u2212' + fmt(cann)],
      ['Net result', 0, result, '--aa-green', fmt(result)]
    ];
    bars.forEach(function (b, i) {
      var cx = m.l + slot * (i + 0.5);
      var r = el('rect', { x: cx - bw / 2, y: y(b[2]), width: bw, height: Math.max(y(b[1]) - y(b[2]), 1), rx: 3, fill: cssVar(b[3]) }, c.svg);
      tip(r, b[0] + ': ' + b[4] + ' units');
      text(c.svg, cx, y(b[2]) - 9, b[4], { 'text-anchor': 'middle', class: 'aa-svg__value' });
      text(c.svg, cx, c.h - 8, b[0], { 'text-anchor': 'middle', class: 'aa-svg__cat' });
    });
  }
  root.querySelector('[data-aa-can-promo]').addEventListener('change', function (e) { canIdx = +e.target.value; drawCann(); });

  /* ---------------- draw when visible, redraw on resize ---------------- */
  function drawAll() {
    if (root.hidden || !root.clientWidth) return;
    drawTrend(); drawElasticity(); buildHeat(); drawSeason();
    if (!root.querySelector('[data-aa-section="cannibalisation"]').hidden) drawCann();
  }
  document.querySelectorAll('.rp-tabs[role="tablist"] .rp-tab').forEach(function (t) { t.addEventListener('click', function () { setTimeout(drawAll, 0); }); });
  var lastW = 0, pending;
  window.addEventListener('resize', function () {
    clearTimeout(pending);
    pending = setTimeout(function () { if (root.clientWidth !== lastW) { lastW = root.clientWidth; drawAll(); } }, 120);
  });
  if (location.hash === '#advanced') {
    var advTab = document.querySelector('.rp-tab[aria-controls="rp-panel-advanced"]');
    if (advTab) advTab.click();
  }
  drawAll();
})();
