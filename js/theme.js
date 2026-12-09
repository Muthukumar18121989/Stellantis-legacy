/* Look switch: "Legacy" (default) or "Stellantis New Design" (the CXO navy and gold look of the
   Stellantis-New-design repo). Chosen on the sign-in page and kept per browser in localStorage
   "promotool-ui-theme", so every page after login opens in the same look.
   Visual only: the pages, links, scripts and data stay the same. With the new design this script
   swaps the page's stylesheets for their copies in theme-new/css (before the first paint), and
   js/theme-shell.js swaps the menu bar, icons and chart colours.
   Load it in <head> right after the page's own stylesheets. */
(function () {
  var KEY = 'promotool-ui-theme';
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* private mode: legacy */ }
  var isNew = saved === 'new';

  window.PromotoolTheme = {
    current: isNew ? 'new' : 'legacy',
    set: function (value) {
      try { localStorage.setItem(KEY, value === 'new' ? 'new' : 'legacy'); } catch (e) { /* private mode */ }
      location.reload();
    }
  };
  if (!isNew) return;

  root.classList.add('theme-new');
  root.setAttribute('data-cxo-theme', 'wallStreet');
  root.setAttribute('data-cxo-font', 'editorial');
  // CXO menu bar: collapsed unless pinned open (same key as the new design)
  var pinned = false;
  try { pinned = localStorage.getItem('promotool-nav-pinned') === '1'; } catch (e) { /* private mode */ }
  if (!pinned) root.classList.add('is-nav-collapsed');

  var links = document.querySelectorAll('link[rel="stylesheet"][href^="css/"]');
  var html = '<link rel="stylesheet" href="theme-new/cxo/fonts.css"><link rel="stylesheet" href="theme-new/cxo/tokens.css">';
  for (var i = 0; i < links.length; i++) {
    html += '<link rel="stylesheet" href="theme-new/' + links[i].getAttribute('href') + '">';
    links[i].parentNode.removeChild(links[i]);
  }
  html += '<link rel="stylesheet" href="theme-new/css/cxo-app.css"><link rel="stylesheet" href="theme-new/css/theme-extra.css">';
  // written while the head is parsed, so the new stylesheets block the first paint like the old ones did
  document.write(html);
})();
