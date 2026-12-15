/* Stellantis New Design look, part 2 (part 1 is js/theme.js in <head>). Runs only when that look is chosen.
   Load it first among the scripts at the end of <body>, before the page's own scripts, so they find the new markup.
   - replaces the legacy left icon bar and top bar with the CXO menu bar (same links, user, notifications, language)
   - points icons at their recoloured copies in theme-new/assets and maps chart and legend colours to CXO tokens
   - on the sign-in page, shows the new-design sign-in panel (same form ids, so js/login.js works unchanged)
   Visual only: no link, handler or data changes. */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('theme-new')) return;

  // files in theme-new/assets (recoloured for the new design); every other asset keeps its legacy file
  var NEW_ASSETS = 'assets/charts/pending-by-market.svg,assets/charts/pending-by-violation-market.svg,assets/icons/alert-circle-red.svg,assets/icons/alert-circle-yellow.svg,assets/icons/alert-circle.svg,assets/icons/alert-triangle-large-red.svg,assets/icons/alert-triangle-large.svg,assets/icons/alert-triangle-red.svg,assets/icons/alert-triangle.svg,assets/icons/arrow-up-green.svg,assets/icons/arrow-up-red.svg,assets/icons/arrow-up.svg,assets/icons/arrows-down-up-thin.svg,assets/icons/arrows-down-up.svg,assets/icons/bell.svg,assets/icons/book-blue.svg,assets/icons/book.svg,assets/icons/breadcrumb-home.svg,assets/icons/building-store.svg,assets/icons/calendar-thin.svg,assets/icons/calendar.svg,assets/icons/caret-right-blue.svg,assets/icons/chart-line.svg,assets/icons/check-dark-24.svg,assets/icons/check-green.svg,assets/icons/check-grey.svg,assets/icons/check-light.svg,assets/icons/chevron-down-24.svg,assets/icons/chevron-down-filled.svg,assets/icons/chevron-down-light.svg,assets/icons/chevron-down.svg,assets/icons/chevron-right.svg,assets/icons/circle-blue.svg,assets/icons/circle-check-green-24.svg,assets/icons/circle-check.svg,assets/icons/circle-grey.svg,assets/icons/clock.svg,assets/icons/database-blue.svg,assets/icons/download-white.svg,assets/icons/download.svg,assets/icons/external-link.svg,assets/icons/eye-bold.svg,assets/icons/eye.svg,assets/icons/file-info-large.svg,assets/icons/file-pdf.svg,assets/icons/file-x.svg,assets/icons/grid-dots-blue.svg,assets/icons/hammer-blue.svg,assets/icons/hierarchy-blue.svg,assets/icons/home.svg,assets/icons/info.svg,assets/icons/letter-a.svg,assets/icons/letter-j.svg,assets/icons/lock-open.svg,assets/icons/lock.svg,assets/icons/notes-grey.svg,assets/icons/notes.svg,assets/icons/pencil-grey-24.svg,assets/icons/percentage-24.svg,assets/icons/percentage.svg,assets/icons/product-recommendation.svg,assets/icons/refresh-dark.svg,assets/icons/refresh.svg,assets/icons/report-analytics-active.svg,assets/icons/report-money.svg,assets/icons/report-search.svg,assets/icons/route.svg,assets/icons/search-bold.svg,assets/icons/search.svg,assets/icons/send.svg,assets/icons/stack-3-large.svg,assets/icons/stack.svg,assets/icons/step-chart-line.svg,assets/icons/step-checkbox.svg,assets/icons/step-circle-check.svg,assets/icons/step-clock.svg,assets/icons/step-edit.svg,assets/icons/table-options.svg,assets/icons/tag-large.svg,assets/icons/tag.svg,assets/icons/textarea-resize.svg,assets/icons/trash-grey-24.svg,assets/icons/trophy-green.svg,assets/icons/trophy.svg,assets/icons/upload.svg,assets/icons/user-blue.svg,assets/icons/user-grey.svg,assets/icons/users-blue.svg,assets/icons/world.svg,assets/icons/x-dark.svg,assets/icons/x-grey.svg,assets/icons/x.svg,assets/illustrations/empty-families.svg,assets/illustrations/network-pie.svg,assets/illustrations/products-box.svg,assets/shapes/card-wave.svg,assets/shapes/caret-down.svg,assets/shapes/dot-sky-faded.svg,assets/shapes/dot-sky.svg,assets/shapes/dot-teal.svg,assets/shapes/dot-yellow.svg,assets/shapes/notification-oval.svg'.split(',');
  var hasNew = {};
  NEW_ASSETS.forEach(function (p) { hasNew[p] = true; });

  // legacy inline chart / legend colours -> CXO tokens (as the new design recoloured them)
  var COLORS = {"#d9d9d9": "var(--c-line2)", "#007dc5": "var(--c-brand)", "#f2711c": "var(--c-amber)", "#98d1a8": "var(--c-brand)", "#ffd863": "var(--c-green)", "#fd9a7e": "var(--c-gold)", "#2d9cdb": "var(--c-brand-lt)", "#4d2f9e": "var(--c-brand-lt)", "#4ec6de": "var(--c-brand)", "#69ad6c": "var(--c-gold)", "#d57eb2": "var(--c-green)", "#a99e67": "var(--c-red)", "#8069ad": "var(--c-amber)", "#698ead": "var(--c-slate)", "#d98086": "var(--c-brand-lt)", "#7ca5d6": "var(--c-gold-dk)", "#7ed5af": "var(--c-faint)", "#dfee7c": "var(--c-slate)", "#fbbd08": "var(--c-amber)", "#52de73": "var(--c-green)", "#e75350": "var(--c-red)", "#727476": "var(--c-muted)", "#c9ccce": "var(--c-faint)", "#bfe0f5": "var(--c-line2)", "#87e3e0": "var(--c-gold)", "#f2f2f2": "var(--c-line)", "#d6d4d4": "var(--c-line2)", "#1acfcf": "var(--c-gold)", "#bcbaba": "var(--c-faint)", "#323436": "var(--c-ink)", "#0db134": "var(--c-green)", "#d40040": "var(--c-red)", "#01a1fe": "var(--c-brand-lt)", "#47b796": "var(--c-green)"};

  var NAV_ICONS = { "wbs-code-management.html": "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" aria-hidden=\"true\"><path d=\"M21 12h-8\"/><path d=\"M21 6H8\"/><path d=\"M21 18h-8\"/><path d=\"M3 6v4c0 1.1.9 2 2 2h3\"/><path d=\"M3 10v6c0 1.1.9 2 2 2h3\"/></svg>", "promotool-dashboard.html": "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" aria-hidden=\"true\"><rect width=\"7\" height=\"9\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"5\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"9\" x=\"14\" y=\"12\" rx=\"1\"/><rect width=\"7\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\"/></svg>", "experiments.html": "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" aria-hidden=\"true\"><circle cx=\"6\" cy=\"19\" r=\"3\"/><path d=\"M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15\"/><circle cx=\"18\" cy=\"5\" r=\"3\"/></svg>", "reports.html": "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" aria-hidden=\"true\"><path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"M18 17V9\"/><path d=\"M13 17V5\"/><path d=\"M8 17v-3\"/></svg>", "experiment-status.html": "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" aria-hidden=\"true\"><path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/></svg>", "doa-rules.html": "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" aria-hidden=\"true\"><path d=\"m14.5 12.5-8 8a2.119 2.119 0 1 1-3-3l8-8\"/><path d=\"m16 16 6-6\"/><path d=\"m8 8 6-6\"/><path d=\"m9 7 8 8\"/><path d=\"m21 11-8-8\"/></svg>", "user-management.html": "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" aria-hidden=\"true\"><path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><path d=\"M16 3.13a4 4 0 0 1 0 7.75\"/></svg>", "role-management.html": "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" aria-hidden=\"true\"><rect x=\"16\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"2\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"9\" y=\"2\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3\"/><path d=\"M12 12V8\"/></svg>", "referential.html": "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" aria-hidden=\"true\"><ellipse cx=\"12\" cy=\"5\" rx=\"9\" ry=\"3\"/><path d=\"M3 5V19A9 3 0 0 0 21 19V5\"/><path d=\"M3 12A9 3 0 0 0 21 12\"/></svg>" };
  var ICON = {
    toggle: '<svg class="i-close" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m16 15-3-3 3-3"/></svg><svg class="i-open" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m14 9 3 3-3 3"/></svg>',
    bell: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
    globe: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
    updown: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>',
    burger: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>'
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- assets and colours ---------- */
  function swapImg(img) {
    var src = img.getAttribute('src');
    if (src && src.indexOf('assets/') === 0 && hasNew[src]) img.setAttribute('src', 'theme-new/' + src);
  }
  function recolor(el) {
    ['fill', 'stroke', 'stop-color'].forEach(function (attr) {
      var v = el.getAttribute(attr);
      if (v && COLORS[v.toLowerCase()]) { el.removeAttribute(attr); el.style.setProperty(attr, COLORS[v.toLowerCase()]); }
    });
    var st = el.getAttribute('style');
    if (st && /#[0-9a-f]{3,6}/i.test(st)) {
      var out = st.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi, function (h) { return COLORS[h.toLowerCase()] || h; });
      if (out !== st) el.setAttribute('style', out);
    }
  }
  function sweep(node) {
    if (node.nodeType !== 1) return;
    if (node.tagName === 'IMG') swapImg(node);
    if (node.tagName === 'TEMPLATE') sweep(node.content);
    var imgs = node.querySelectorAll ? node.querySelectorAll('img[src^="assets/"]') : [];
    for (var i = 0; i < imgs.length; i++) swapImg(imgs[i]);
    var painted = node.querySelectorAll ? node.querySelectorAll('[fill],[stroke],[stop-color],[style]') : [];
    if (node.hasAttribute && (node.hasAttribute('fill') || node.hasAttribute('stroke') || node.hasAttribute('style'))) recolor(node);
    for (var j = 0; j < painted.length; j++) recolor(painted[j]);
    var tpls = node.querySelectorAll ? node.querySelectorAll('template') : [];
    for (var k = 0; k < tpls.length; k++) sweep(tpls[k].content);
  }

  /* ---------- sign-in page ---------- */
  var login = document.querySelector('.login');
  var loginTpl = document.getElementById('login-new-design');
  if (login && loginTpl) {
    login.innerHTML = loginTpl.innerHTML;
    login.classList.add('login--new');
  }

  /* ---------- app shell: legacy left bar + top bar -> CXO menu bar ---------- */
  var bar = document.querySelector('.left-bar');
  var top = document.querySelector('.top-menu');
  if (bar && top) {
    var items = bar.querySelectorAll('.left-bar__item');
    var admin = false, nav = '';
    for (var i = 0; i < items.length; i++) {
      var a = items[i];
      var href = a.getAttribute('href') || '#';
      var label = a.getAttribute('aria-label') || '';
      var active = a.classList.contains('left-bar__item--active');
      if (/doa-rules|role-management|referential/.test(href)) admin = true;
      var icon = NAV_ICONS[href.split('?')[0].replace('-v2', '')] || NAV_ICONS['experiments.html'];
      nav += '<a class="nav-item' + (active ? ' is-active' : '') + '" href="' + esc(href) + '"' + (active ? ' aria-current="page"' : '') +
        ' title="' + esc(label) + '">' + icon + '<span class="nav-item__label">' + esc(label) + '</span></a>';
    }
    var profile = top.querySelector('.profile');
    var name = profile ? (profile.querySelector('.profile__name') || {}).textContent || '' : '';
    var role = profile ? (profile.querySelector('.profile__role') || {}).textContent || '' : '';
    name = name.trim(); role = role.trim();
    var initials = name.split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
    var notif = top.querySelector('.notif__count');
    var count = notif ? notif.textContent.trim() : '';
    var lang = top.querySelector('.lang__label');

    var aside = document.createElement('aside');
    aside.className = 'sidebar';
    aside.id = 'app-sidebar';
    aside.setAttribute('aria-label', 'Main menu');
    aside.innerHTML =
      // Stellantis | Promotool logo in white (Muthu, 2026-12-10: replaces the "PT" badge); the collapsed menu shows it upright in the empty rail
      '<div class="sidebar__brand"><span class="sidebar__name"><img class="sidebar__logo" src="theme-new/assets/logo-promotool-white.png" width="272" height="40" alt="Stellantis Promotool"></span>' +
        '<button class="sidebar__toggle" type="button" data-nav-toggle aria-label="Collapse menu" aria-controls="app-sidebar" aria-expanded="true">' + ICON.toggle + '</button></div>' +
      '<div class="sidebar__scroll"><nav class="sidebar__nav" aria-label="Primary"><div class="sidebar__section">' + (admin ? 'Administration' : 'Promotions') + '</div>' + nav + '</nav>' +
        '<span class="sidebar__logo-v" aria-hidden="true"><img src="theme-new/assets/logo-promotool-white.png" width="272" height="40" alt=""></span></div>' +
      '<div class="sidebar__footer top-menu__right">' +
        '<div class="sidebar__utils">' +
          '<button class="notif sidebar__icon-btn" type="button" aria-label="Notifications' + (count ? ' (' + esc(count) + ')' : '') + '" title="Notifications">' + ICON.bell + (count ? '<span class="notif__count">' + esc(count) + '</span>' : '') + '</button>' +
          '<button class="lang" type="button" title="Language">' + ICON.globe + '<span class="lang__label">' + esc(lang ? lang.textContent.trim() : 'English') + '</span></button>' +
        '</div>' +
        '<button class="profile" type="button" title="' + esc(name + (role ? ', ' + role : '')) + '">' +
          '<span class="profile__avatar" aria-hidden="true">' + esc(initials) + '</span>' +
          '<span class="profile__text"><span class="profile__name">' + esc(name) + '</span><span class="profile__role">' + esc(role) + '</span></span>' + ICON.updown +
        '</button>' +
      '</div>';
    var scrim = document.createElement('div');
    scrim.className = 'sidebar-scrim';
    scrim.setAttribute('data-nav-close', '');
    scrim.hidden = true;
    bar.parentNode.replaceChild(aside, bar);
    aside.parentNode.insertBefore(scrim, aside.nextSibling);

    var mobile = document.createElement('div');
    mobile.className = 'mobile-bar';
    mobile.innerHTML = '<button class="icon-btn" type="button" data-nav-open aria-label="Open menu" aria-controls="app-sidebar">' + ICON.burger + '</button>' +
      '<img class="mobile-bar__logo" src="assets/logo-promotool.png" width="272" height="40" alt="Stellantis Promotool">';
    top.parentNode.replaceChild(mobile, top);

    // js/user-menu.js adds the User Manual button at the start of the bar that holds the profile: move it into the icon row
    var footer = aside.querySelector('.sidebar__footer');
    var utils = aside.querySelector('.sidebar__utils');
    new MutationObserver(function () {
      var btn = footer.querySelector(':scope > .manual-btn');
      if (!btn) return;
      btn.classList.add('sidebar__icon-btn');
      btn.innerHTML = ICON.book;
      btn.title = 'User Manual';
      utils.insertBefore(btn, utils.firstChild);
    }).observe(footer, { childList: true });
  }

  /* ---------- table header: one "Actions Status" heading over the action icons, as in the new design ---------- */
  var ths = document.querySelectorAll('th.is-center');
  for (var t = 0; t < ths.length; t++) {
    if (/^Actions\s*Status$/.test(ths[t].textContent.replace(/\s+/g, ' ').trim())) {
      ths[t].className = 'promos__actions-th';
      ths[t].textContent = 'Actions Status';
      var prev = ths[t].previousElementSibling;
      if (prev && prev.textContent.trim() === 'xperim') { prev.parentNode.removeChild(prev); ths[t].colSpan = 2; }
    }
  }

  sweep(document.body);
  new MutationObserver(function (list) {
    list.forEach(function (m) { for (var n = 0; n < m.addedNodes.length; n++) sweep(m.addedNodes[n]); });
  }).observe(document.body, { childList: true, subtree: true });

  // new-design behaviour scripts (menu bar hover/pin/drawer, table header alignment); presentation only
  ['theme-new/js/cxo-shell.js', 'theme-new/js/cxo-tables.js'].forEach(function (src) {
    var s = document.createElement('script');
    s.src = src;
    s.async = false;
    document.body.appendChild(s);
  });
})();
