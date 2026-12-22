// Selection & Analysis step: Back keeps the chosen type and title; Manage Families opens the Select Family dialog.
(function () {
  document.querySelectorAll('[data-keep-query]').forEach(function (a) { a.href += location.search; });

  // Promotion strip: ?title, ?type, ?customer, ?market, ?wbs and ?start/?end (YYYY-MM-DD) override the sample values.
  // WBS codes are the sample codes of the WBS Code Management page (js/wbs.js), one per market.
  var WBS = { France: 'STLFR2026PRM00045A7B9', Italy: 'STLIT2027PRM00012C4D8', Greece: 'STLGR2025PRM00078E2F1' };
  (function () {
    var q = new URLSearchParams(location.search);
    if (q.get('title')) {
      var nameEl = document.querySelector('[data-promo-name]');
      nameEl.textContent = nameEl.title = q.get('title');
      document.querySelector('[data-promo-name-copy]').textContent = q.get('title');
    }
    var type = q.get('type');
    if (type) {
      var typeEl = document.querySelector('[data-promo-type]');
      // Short name before the first comma, "Discount on MSRP at family level" reads "Discount on MSRP – family level"; full name on hover.
      typeEl.textContent = type.split(',')[0].replace(/ at (\w+) level$/i, ' – $1 level');
      typeEl.title = type;
    }
    var start = new Date(q.get('start') + 'T00:00:00'), end = new Date(q.get('end') + 'T00:00:00');
    if (!isNaN(start) && !isNaN(end) && end >= start) {
      var fmt = function (d) { return ('0' + d.getDate()).slice(-2) + ' ' + d.toLocaleDateString('en-GB', { month: 'short' }) + ' ' + d.getFullYear(); };
      document.querySelector('[data-promo-period]').textContent = fmt(start) + ' – ' + fmt(end);
    }
    if (q.get('customer')) document.querySelector('[data-promo-customer]').textContent = q.get('customer') === 'importer' ? 'Importers' : 'NSC';
    // Coming from the configuration step without a market: say so instead of showing the sample one.
    if (q.get('title') || q.get('market')) {
      var market = q.get('market') || '';
      document.querySelector('[data-promo-market]').textContent = market || 'Not set';
      document.querySelector('[data-promo-wbs]').textContent = q.get('wbs') || WBS[market] || 'Not set';
    }
  })();

  document.querySelectorAll('[data-open-dialog]').forEach(function (btn) {
    btn.addEventListener('click', function () { document.getElementById(btn.dataset.openDialog).showModal(); });
  });
  document.querySelectorAll('[data-close-dialog]').forEach(function (btn) {
    btn.addEventListener('click', function () { btn.closest('dialog').close(); });
  });

  // Select families dialog. The first four families come from Muthu's 2026-12-22 reference; the others are sample data.
  // [ID, family, business line, product category, articles, comp. class, DFS flagged]
  var FAMILIES = [
    ['00003', 'ELECTRIC REDUCER ASSY', 'MECHANIC. HITCH PARTS', 'ENGINE', 30, 'Captive', false],
    ['00005', 'ERP - RADIATOR OTHM', 'EUROREPAR', 'Gamme ERP MECHANIC. HITCH PARTS', 146, 'High', false],
    ['00006', 'ERP - BELT OTHM', 'EUROREPAR', 'Gamme ERP WEAR PARTS', 318, 'High', false],
    ['00007', 'NEW ENGINE FLYWHEEL', 'MECHANIC. HITCH PARTS', 'ENGINE', 77, 'Medium', false],
    ['00009', 'ERP - OIL FILTER', 'EUROREPAR', 'Gamme ERP WEAR PARTS', 102, 'High', true],
    ['00011', 'BRAKE PADS FRONT', 'WEAR PARTS', 'BRAKING', 264, 'High', false],
    ['00012', 'BRAKE DISCS', 'WEAR PARTS', 'BRAKING', 188, 'High', false],
    ['00014', 'ALTERNATOR', 'ELECTRICAL PARTS', 'ELECTRICAL', 95, 'Medium', false],
    ['00015', 'STARTER MOTOR', 'ELECTRICAL PARTS', 'ELECTRICAL', 83, 'Medium', true],
    ['00018', 'ERP - WIPER BLADE', 'EUROREPAR', 'Gamme ERP WEAR PARTS', 121, 'High', false],
    ['00019', 'WATER PUMP', 'MECHANIC. HITCH PARTS', 'ENGINE', 64, 'Medium', false],
    ['00021', 'CLUTCH KIT', 'MECHANIC. HITCH PARTS', 'TRANSMISSION', 142, 'Medium', false],
    ['00022', 'GEARBOX MOUNTING', 'MECHANIC. HITCH PARTS', 'TRANSMISSION', 38, 'Captive', false],
    ['00024', 'FRONT BUMPER', 'BODY PARTS', 'BODY', 211, 'Captive', false],
    ['00025', 'HEADLAMP ASSY', 'BODY PARTS', 'BODY', 176, 'Captive', true],
    ['00027', 'DOOR MIRROR', 'BODY PARTS', 'BODY', 159, 'Medium', false],
    ['00028', 'ERP - SHOCK ABSORBER', 'EUROREPAR', 'Gamme ERP MECHANIC. HITCH PARTS', 134, 'High', false],
    ['00030', 'CABIN AIR FILTER', 'WEAR PARTS', 'FILTRATION', 72, 'High', false],
    ['00031', 'FUEL FILTER', 'WEAR PARTS', 'FILTRATION', 88, 'High', false],
    ['00033', 'A/C COMPRESSOR', 'MECHANIC. HITCH PARTS', 'AIR CONDITIONING', 57, 'Medium', false],
    ['00036', 'ERP - BATTERY', 'EUROREPAR', 'Gamme ERP WEAR PARTS', 49, 'High', false]
  ].map(function (f) { return { id: f[0], name: f[1], line: f[2], category: f[3], articles: f[4], comp: f[5], dfs: f[6] }; });
  var PAGE_SIZE = 8;
  var dialog = document.getElementById('select-family');
  var all = dialog.querySelector('[data-check-all]');
  var body = dialog.querySelector('[data-family-rows]');
  var search = dialog.querySelector('[data-family-search]');
  var filters = Array.prototype.slice.call(dialog.querySelectorAll('[data-family-filter]'));
  var pages = dialog.querySelector('[data-family-pages]');
  var apply = dialog.querySelector('[data-apply-selection]');
  var applied = {};  // families on the page
  var picked = {};   // families ticked in the open dialog, dropped on Cancel
  var page = 1;
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function chosenIn(set) { return FAMILIES.filter(function (f) { return set[f.id]; }); }
  filters.forEach(function (select) {
    var key = select.dataset.familyFilter;
    FAMILIES.map(function (f) { return f[key]; })
      .filter(function (v, i, list) { return list.indexOf(v) === i; }).sort()
      .forEach(function (v) { select.add(new Option(v, v)); });
  });
  function matching() {
    var q = search.value.trim().toLowerCase();
    return FAMILIES.filter(function (f) {
      return (!q || f.id.indexOf(q) > -1 || f.name.toLowerCase().indexOf(q) > -1) &&
        filters.every(function (s) { return !s.value || f[s.dataset.familyFilter] === s.value; });
    });
  }
  // Ticks, header checkbox and the "Add N families" button; the rows themselves stay in place.
  function update() {
    var checks = Array.prototype.slice.call(body.querySelectorAll('.fam-check'));
    var on = checks.filter(function (c) {
      c.checked = !!picked[c.value];
      c.closest('tr').classList.toggle('is-selected', c.checked);
      return c.checked;
    }).length;
    all.checked = on > 0 && on === checks.length;
    all.indeterminate = on > 0 && on < checks.length;
    all.disabled = !checks.length;
    var n = chosenIn(picked).length;
    // Once families are on the page the button saves the new list, which may also be empty.
    var editing = chosenIn(applied).length > 0;
    apply.textContent = editing ? 'Save changes' : n ? 'Add ' + plural(n, 'family', 'families') : 'Add families';
    apply.disabled = !n && !editing;
  }
  function pageButton(label, target, cls, inner, disabled) {
    return '<button class="' + cls + '" type="button" aria-label="' + label + '" data-family-page="' + target + '"' +
      (target === page && !disabled ? ' aria-current="page"' : '') + (disabled ? ' disabled' : '') + '>' + inner + '</button>';
  }
  function render() {
    var found = matching();
    var last = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
    page = Math.min(page, last);
    var from = (page - 1) * PAGE_SIZE;
    var shown = found.slice(from, from + PAGE_SIZE);
    body.innerHTML = shown.map(function (f) {
      return '<tr><td><input class="fam-check" type="checkbox" name="family" value="' + f.id + '" aria-label="' + f.id + ' ' + f.name + '"></td>' +
        '<td class="is-light">' + f.id + '</td>' +
        '<td><span class="sf-name">' + f.name + '</span><span class="sf-line">' + f.line + '</span></td>' +
        '<td>' + f.category + '</td><td class="is-num">' + f.articles + '</td>' +
        '<td><span class="badge badge--level badge--' + f.comp.toLowerCase() + '"><span class="badge__text">' + f.comp + '</span></span></td>' +
        '<td' + (f.dfs ? '>Flagged' : ' class="sf-muted">Not flagged') + '</td></tr>';
    }).join('');
    dialog.querySelector('[data-family-none]').hidden = shown.length > 0;
    dialog.querySelector('[data-family-summary]').textContent = shown.length
      ? 'Showing ' + (from + 1) + '–' + (from + shown.length) + ' of ' + plural(found.length, 'family', 'families')
      : 'Showing 0 families';
    var arrow = '<img src="' + dialog.querySelector('.sf-filter img').getAttribute('src') + '" width="16" height="16" alt="">';
    var html = pageButton('Previous page', page - 1, 'pagination__arrow pagination__arrow--prev', arrow, page === 1);
    for (var i = 1; i <= last; i++) html += pageButton('Page ' + i, i, 'pagination__page' + (i === page ? ' pagination__page--current' : ''), '<span>' + i + '</span>');
    pages.innerHTML = html + pageButton('Next page', page + 1, 'pagination__arrow pagination__arrow--next', arrow, page === last);
    dialog.querySelector('.fam-table-wrap').scrollTop = 0;
    update();
  }
  function resetFilters() {
    search.value = '';
    filters.forEach(function (s) { s.value = ''; });
    page = 1;
  }
  function refilter() { page = 1; render(); }
  search.addEventListener('input', refilter);
  filters.forEach(function (s) { s.addEventListener('change', refilter); });
  pages.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-family-page]');
    if (!btn) return;
    page = +btn.dataset.familyPage;
    render();
    pages.querySelector('[aria-current]').focus();
  });
  body.addEventListener('change', function (e) {
    picked[e.target.value] = e.target.checked;
    update();
  });
  all.addEventListener('change', function () {
    body.querySelectorAll('.fam-check').forEach(function (c) { picked[c.value] = all.checked; });
    update();
  });
  // Every opening starts from the families already on the page, so Cancel, X and Esc drop unsaved ticks.
  document.querySelectorAll('[data-open-dialog="select-family"]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      picked = Object.assign({}, applied);
      resetFilters();
      render();
    });
  });

  // "Add N families" closes the dialog and lists the chosen families on the page (Figma 26:9854).
  var list = document.querySelector('.fam-list');
  var template = document.getElementById('family-panel');
  apply.addEventListener('click', function () {
    applied = picked;
    var chosen = chosenIn(applied);
    list.textContent = '';
    chosen.forEach(function (f) {
      var panel = template.content.firstElementChild.cloneNode(true);
      var title = f.id + ' - ' + f.name;
      panel.querySelector('[data-family-title]').textContent = title;
      panel.querySelector('[data-toggle-family]').setAttribute('aria-label', title);
      panel.dataset.compClass = f.comp;
      list.appendChild(panel);
    });
    list.hidden = !chosen.length;
    document.querySelector('[data-empty-state]').hidden = !!chosen.length;
    document.querySelector('.page--selection').classList.toggle('has-families', !!chosen.length);
    list.classList.remove('has-drilldown');
    document.querySelector('[data-page-next]').textContent = 'Next';
    document.querySelector('[data-selection-meta]').textContent = plural(chosen.length, 'family', 'families') + ' · ' +
      plural(chosen.reduce(function (sum, f) { return sum + f.articles; }, 0), 'article', 'articles');
    dialog.close();
  });
  // "Drill Down to Article" replaces that family's panel with its article list (Figma 26:10344).
  var articles = document.getElementById('family-articles');
  // "Discount on MSRP at family level" promotions use their own Volume and Price Analysis tables (Figma 152:35568, 152:35837).
  // "MSRP at article level" (ma), "Free quantity of another article" (fq), "Free Quantity of Same Article" (fs), "Net Special Price" (nsp)
  // and "Turnover Target" (tt) promotions
  // do the same with Muthu's 2026-10-20 screenshots.
  var promoType = new URLSearchParams(location.search).get('type') || '';
  var variant = /MSRP at family level/i.test(promoType) ? 'msrp'
    : /MSRP at article level/i.test(promoType) ? 'ma'
    : /Free quantity of another article/i.test(promoType) ? 'fq'
    : /Free quantity of same article/i.test(promoType) ? 'fs'
    : /Net Special Price/i.test(promoType) ? 'nsp'
    : /Turnover Target/i.test(promoType) ? 'tt' : '';
  list.addEventListener('click', function (e) {
    var drill = e.target.closest('[data-drill-down]');
    if (!drill) return;
    var panel = drill.closest('.fam-panel');
    var view = articles.content.firstElementChild.cloneNode(true);
    var title = panel.querySelector('[data-family-title]').textContent;
    view.querySelector('[data-family-title]').textContent = title;
    view.setAttribute('aria-label', title + ' articles');
    if (variant) {
      ['volume', 'price'].forEach(function (tab) {
        var panel = document.getElementById('family-' + tab + '-' + variant).content.firstElementChild.cloneNode(true);
        view.querySelector('[data-tab-panel="' + tab + '"]').replaceWith(panel);
      });
      view.classList.add('art-view--' + variant);
      // Competitiveness class sits next to the family title instead of a table column.
      var comp = view.querySelector('[data-comp-class]');
      comp.textContent = 'Comp Class: ' + (panel.dataset.compClass || '').toUpperCase();
      comp.hidden = !panel.dataset.compClass;
    }
    panel.replaceWith(view);
    list.classList.add('has-drilldown');
    list.dataset.drillTab = 'exclusions';
    list.scrollTop = 0;
  });
  // Article checkboxes: the header checkbox selects or clears all rows.
  list.addEventListener('change', function (e) {
    var table = e.target.closest('.art-view table');
    if (!table || !e.target.classList.contains('fam-check') || e.target.closest('.pr-th-check, .pr-threshold')) return;
    var checks = Array.prototype.slice.call(table.querySelectorAll('tbody .fam-id .fam-check'));
    var head = table.querySelector('[data-check-all]');
    if (!head) return;
    if (e.target === head) checks.forEach(function (c) { c.checked = head.checked; });
    else head.checked = checks.every(function (c) { return c.checked; });
  });

  // Free quantity of another article: Buy and Free Quantity typed in either tab show in the other tab's row for that article.
  list.addEventListener('input', function (e) {
    var field = e.target.dataset.fq;
    var row = e.target.closest('tr[data-article]');
    if (!field || !row) return;
    e.target.closest('.art-view').querySelectorAll('tr[data-article="' + row.dataset.article + '"] [data-fq="' + field + '"]').forEach(function (input) {
      if (input !== e.target) input.value = e.target.value;
    });
  });

  // Free quantity of another article: the Free Article edit icon opens the Free Article Selector, and
  // "Select as Free Article" puts that Article ID in the row's Free Article cell (both tabs).
  var freeArticle = document.getElementById('free-article');
  var freeTarget = null;
  list.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-open-free-article]');
    if (!btn) return;
    var row = btn.closest('tr[data-article]');
    freeTarget = { view: btn.closest('.art-view'), article: row.dataset.article };
    var name = row.querySelector('.msrp-name, .pr-name');
    freeArticle.querySelector('[data-free-article-for]').textContent = (name ? name.textContent.trim() + ' ' : '') + '(' + row.dataset.article + ')';
    freeArticle.showModal();
  });
  freeArticle.addEventListener('click', function (e) {
    var pick = e.target.closest('[data-select-free-article]');
    if (pick && freeTarget) {
      freeTarget.view.querySelectorAll('tr[data-article="' + freeTarget.article + '"] [data-open-free-article]').forEach(function (btn) {
        btn.querySelector('[data-fq-article-value]').textContent = pick.dataset.selectFreeArticle;
        btn.classList.add('is-set');
      });
      freeArticle.close();
      return;
    }
    var tab = e.target.closest('[data-fa-tab]');
    if (tab) freeArticle.querySelectorAll('[data-fa-tab]').forEach(function (t) { t.setAttribute('aria-selected', String(t === tab)); });
  });

  // Free Article Selector filters: the family dropdown opens with a search box at the top of its list
  // (Muthu's 2026-10-21 reference), and the second search box narrows the rows by Article ID or name.
  var famButton = freeArticle.querySelector('[data-fa-family]');
  var famLabel = freeArticle.querySelector('[data-fa-family-value]');
  var famPopup = freeArticle.querySelector('.fa-combo__popup');
  var famInput = freeArticle.querySelector('[data-fa-family-search]');
  var famList = freeArticle.querySelector('.fa-combo__list');
  var famOptions = Array.prototype.slice.call(famList.querySelectorAll('[role="option"]'));
  var famValue = '';
  var faSearch = freeArticle.querySelector('[data-fa-search]');
  var faRows = Array.prototype.slice.call(freeArticle.querySelectorAll('tbody tr[data-family]'));
  function filterFreeArticles() {
    var q = faSearch.value.trim().toLowerCase();
    var shown = 0;
    faRows.forEach(function (row) {
      var match = (!famValue || row.dataset.family === famValue) && (!q || row.cells[0].textContent.toLowerCase().indexOf(q) > -1 || row.cells[1].textContent.toLowerCase().indexOf(q) > -1);
      row.hidden = !match;
      if (match) shown++;
    });
    freeArticle.querySelector('.fa-empty').hidden = shown > 0;
    freeArticle.querySelector('[data-fa-summary]').textContent = shown ? 'Showing article 1 to ' + shown + ' of ' + (q ? shown : 88) + ' entries' : 'Showing 0 entries';
  }
  function visibleOptions() { return famOptions.filter(function (o) { return !o.hidden; }); }
  function setActive(option) {
    famOptions.forEach(function (o) { o.classList.toggle('is-active', o === option); });
    if (option) { famInput.setAttribute('aria-activedescendant', option.id); option.scrollIntoView({ block: 'nearest' }); }
    else famInput.removeAttribute('aria-activedescendant');
  }
  function searchFamilies() {
    var q = famInput.value.trim().toLowerCase();
    famOptions.forEach(function (o) { o.hidden = !!q && o.textContent.toLowerCase().indexOf(q) === -1; });
    setActive(visibleOptions()[0]);
  }
  function openFamilies() {
    famInput.value = '';
    searchFamilies();
    famPopup.hidden = false;
    famButton.setAttribute('aria-expanded', 'true');
    setActive(famList.querySelector('[aria-selected="true"]'));
    famInput.focus();
  }
  function closeFamilies(refocus) {
    if (famPopup.hidden) return;
    famPopup.hidden = true;
    famButton.setAttribute('aria-expanded', 'false');
    setActive(null);
    if (refocus) famButton.focus();
  }
  function chooseFamily(option) {
    famValue = option.dataset.value;
    famOptions.forEach(function (o) { o.setAttribute('aria-selected', String(o === option)); });
    famLabel.textContent = famValue || 'Search by Family';
    famLabel.classList.toggle('is-placeholder', !famValue);
    closeFamilies(true);
    filterFreeArticles();
  }
  famButton.addEventListener('click', function () { if (famPopup.hidden) openFamilies(); else closeFamilies(true); });
  famInput.addEventListener('input', searchFamilies);
  famInput.addEventListener('keydown', function (e) {
    var opts = visibleOptions();
    var i = opts.indexOf(famList.querySelector('.is-active'));
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      setActive(opts[e.key === 'ArrowDown' ? Math.min(i + 1, opts.length - 1) : Math.max(i - 1, 0)]);
      e.preventDefault();
    } else if (e.key === 'Enter') {
      if (opts[i]) chooseFamily(opts[i]);
      e.preventDefault();
    } else if (e.key === 'Escape') {
      closeFamilies(true);
      e.preventDefault(); // keep the dialog open
    }
  });
  famList.addEventListener('mousedown', function (e) { e.preventDefault(); }); // keep focus in the search box
  famList.addEventListener('click', function (e) {
    var option = e.target.closest('[role="option"]');
    if (option) chooseFamily(option);
  });
  // Clicking or tabbing anywhere outside the dropdown closes it.
  freeArticle.addEventListener('mousedown', function (e) { if (!e.target.closest('.fa-combo')) closeFamilies(); });
  freeArticle.addEventListener('focusin', function (e) { if (!e.target.closest('.fa-combo')) closeFamilies(); });
  faSearch.addEventListener('input', filterFreeArticles);
  freeArticle.addEventListener('close', function () { closeFamilies(); faSearch.value = ''; filterFreeArticles(); });

  // Article view tabs: Exclusions, Volume Analysis (Figma 26:11097) and Price Analysis (Figma 26:11622).
  list.addEventListener('click', function (e) {
    var tab = e.target.closest('[data-tab-target]');
    if (!tab) return;
    var view = tab.closest('.art-view');
    view.dataset.tab = tab.dataset.tabTarget;
    view.querySelectorAll('.art-tab').forEach(function (t) { t.setAttribute('aria-selected', String(t === tab)); });
    list.dataset.drillTab = view.dataset.tab;
    // Figma 26:11622: on Price Analysis the page's Next button reads "Simulate".
    document.querySelector('[data-page-next]').textContent = view.dataset.tab === 'price' ? 'Simulate' : 'Next';
  });
  // Price Analysis, Threshold Quantity: the header checkbox ticks every row, and Validate
  // copies the header quantity into the ticked rows (row inputs can also be edited directly).
  list.addEventListener('change', function (e) {
    if (!e.target.matches('[data-threshold-all]')) return;
    e.target.closest('table').querySelectorAll('.pr-th-check .fam-check').forEach(function (c) { c.checked = e.target.checked; });
  });
  list.addEventListener('click', function (e) {
    var validate = e.target.closest('[data-threshold-validate]');
    if (!validate) return;
    var table = validate.closest('table');
    var value = table.querySelector('[data-threshold-bulk]').value.trim();
    table.querySelectorAll('.pr-row').forEach(function (row) {
      if (row.querySelector('.pr-th-check .fam-check').checked) row.querySelector('.pr-th-value .vol-input').value = value;
    });
  });
  // Volume Analysis: each article row expands and collapses its Monthly Trend Analysis.
  list.addEventListener('click', function (e) {
    var toggle = e.target.closest('[data-toggle-article]');
    if (!toggle) return;
    var row = toggle.closest('tr');
    var detail = row.nextElementSibling;
    if (!detail || !detail.classList.contains('vol-detail')) {
      detail = articles.content.querySelector('.vol-detail').cloneNode(true);
      detail.hidden = true;
      detail.firstElementChild.colSpan = row.cells.length;
      setTrendView(detail.querySelector('.trend'), 'tiles');
      row.after(detail);
    }
    var expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    detail.hidden = expanded;
  });

  // Monthly Trend Analysis switches between its Tiles and Graph views.
  function setTrendView(trend, view) {
    trend.dataset.view = view;
    trend.querySelectorAll('[data-trend-view]').forEach(function (btn) {
      btn.setAttribute('aria-selected', String(btn.dataset.trendView === view));
    });
  }
  list.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-trend-view]');
    if (btn) setTrendView(btn.closest('.trend'), btn.dataset.trendView);
  });

  // Each family panel expands and collapses from its chevron.
  list.addEventListener('click', function (e) {
    var toggle = e.target.closest('[data-toggle-family]');
    if (!toggle) return;
    var expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    toggle.closest('.fam-panel').classList.toggle('is-collapsed', expanded);
  });

  // "Upload" switches the dialog to its file-upload state; closing it returns to the family list.
  dialog.querySelector('[data-show-upload]').addEventListener('click', function () { dialog.dataset.state = 'upload'; });
  // "Validate" shows the validation result above the family table.
  var validate = dialog.querySelector('[data-validate]');
  var validateIcon = validate.querySelector('img');
  validate.addEventListener('click', function () {
    dialog.dataset.state = 'validated';
    // The sample file matches one family with 102 articles, so that family comes ticked.
    FAMILIES.forEach(function (f) { if (f.articles === 102) picked[f.id] = true; });
    resetFilters();
    render();
    validateIcon.src = 'assets/icons/refresh-dark.svg';
  });
  dialog.addEventListener('close', function () {
    delete dialog.dataset.state;
    validateIcon.src = 'assets/icons/refresh-white.svg';
  });
  // Simulate (Price Analysis tab) returns to the experiment page, which runs the analysis and then opens the results.
  document.querySelector('[data-page-next]').addEventListener('click', function () {
    if (this.textContent !== 'Simulate') return;
    var params = new URLSearchParams(location.search);
    params.set('families', list.children.length);
    params.set('simulate', '1');
    location.href = 'experiments.html?' + params.toString();
  });

  var file = dialog.querySelector('#fam-file');
  file.addEventListener('change', function () {
    if (file.files.length) dialog.querySelector('[data-file-name]').textContent = file.files[0].name;
  });
})();
