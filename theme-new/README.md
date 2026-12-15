# Stellantis New Design look

Second look for the same pages, picked on the sign-in page (Theme: Legacy / Stellantis New Design) and kept per browser in `localStorage["promotool-ui-theme"]` (`legacy` default, `new`).

- `js/theme.js` (in every page's `<head>`, after the stylesheets): with `new`, removes the page's `css/*.css` links and writes `theme-new/cxo/fonts.css`, `theme-new/cxo/tokens.css`, `theme-new/css/<same file>.css`, `theme-new/css/cxo-app.css`, `theme-new/css/theme-extra.css`.
- `js/theme-shell.js` (first script at the end of `<body>`): with `new`, swaps the left bar + top bar for the CXO menu bar, points icons at `theme-new/assets` (recoloured copies), maps inline chart colours to tokens, shows the new sign-in panel from `<template id="login-new-design">`, then loads `theme-new/js/cxo-shell.js` and `cxo-tables.js`.
- Source: the Stellantis-New-design repo (CXO design system, theme "wallStreet", font preset "editorial"), commit 3000b46. Legacy changes made after it (Customer Code select, Promotion Configuration form, User Manual pane, fluid Price Elasticity chart and table frames, User Management v2, WBS Code Management) were ported into these files with tokens.

When a legacy page's CSS changes, make the same change in `theme-new/css/<file>.css` using the `var(--c-…)` tokens, or the new look will miss it. The legacy look never loads anything from this folder.
