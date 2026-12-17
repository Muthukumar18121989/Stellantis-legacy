// New Promotion dialog: opened by "Create New Promo", with the Promotion Type dropdown.
(function () {
  document.querySelectorAll('[data-open-dialog]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.getElementById(btn.dataset.openDialog).showModal();
    });
  });
  document.querySelectorAll('[data-close-dialog]').forEach(function (btn) {
    btn.addEventListener('click', function () { btn.closest('dialog').close(); });
  });

  // Searchable Promotion Type dropdown: type to filter, click or Enter to choose.
  // An option's data-label (e.g. "DNP" wording, Muthu 2026-12-11) is what the field shows; data-value is what the next pages get.
  document.querySelectorAll('[data-combo]').forEach(function (combo) {
    var input = combo.querySelector('.combo__input');
    var toggle = combo.querySelector('.combo__toggle');
    var list = combo.querySelector('.combo__list');
    var empty = combo.querySelector('.combo__empty');
    var options = Array.prototype.slice.call(list.querySelectorAll('[role="option"]'));
    var active = -1;

    function selected() {
      return options.find(function (o) { return o.getAttribute('aria-selected') === 'true'; });
    }
    function visible() { return options.filter(function (o) { return !o.hidden; }); }
    function highlight(o) {
      options.forEach(function (x) { x.classList.toggle('is-active', x === o); });
      active = o ? options.indexOf(o) : -1;
      if (o) { input.setAttribute('aria-activedescendant', o.id); o.scrollIntoView({ block: 'nearest' }); }
      else input.removeAttribute('aria-activedescendant');
    }
    function filter(q) {
      q = q.trim().toLowerCase();
      options.forEach(function (o) { o.hidden = !!q && o.textContent.toLowerCase().indexOf(q) === -1; });
      empty.hidden = visible().length > 0;
    }
    function setOpen(open) {
      list.hidden = !open;
      combo.classList.toggle('is-open', open);
      input.setAttribute('aria-expanded', String(open));
      if (open) highlight(selected() && !selected().hidden ? selected() : visible()[0]);
      else highlight(null);
    }
    function choose(o) {
      options.forEach(function (x) { x.setAttribute('aria-selected', String(x === o)); });
      input.value = o.dataset.label || o.dataset.value;
      filter('');
      setOpen(false);
      combo.dispatchEvent(new Event('change', { bubbles: true }));
    }
    function restore() {
      var s = selected();
      input.value = s ? (s.dataset.label || s.dataset.value) : '';
      filter('');
    }

    // Opening empties the field so the placeholder invites a search; the chosen type comes back on close.
    function openFresh() { if (input.disabled) return; if (list.hidden) { input.value = ''; filter(''); setOpen(true); } }
    input.addEventListener('click', openFresh);
    input.addEventListener('input', function () { filter(input.value); setOpen(true); });
    toggle.addEventListener('click', function () {
      if (list.hidden) { openFresh(); input.focus(); } else { setOpen(false); restore(); }
    });
    options.forEach(function (o) {
      o.addEventListener('mousedown', function (e) { e.preventDefault(); });
      o.addEventListener('click', function () { choose(o); });
      o.addEventListener('mousemove', function () { highlight(o); });
    });
    input.addEventListener('keydown', function (e) {
      var v = visible(), i = v.indexOf(options[active]);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (list.hidden) openFresh();
        else if (v.length) highlight(v[e.key === 'ArrowDown' ? Math.min(i + 1, v.length - 1) : Math.max(i - 1, 0)]);
        e.preventDefault();
      } else if (e.key === 'Enter') {
        if (!list.hidden && options[active] && !options[active].hidden) choose(options[active]);
        e.preventDefault();
      } else if (e.key === 'Escape' && !list.hidden) {
        setOpen(false); restore(); e.preventDefault(); e.stopPropagation();
      }
    });
    input.addEventListener('blur', function () { setOpen(false); restore(); });

    // Disabled until its prerequisite (Customer Type) is chosen; disabling clears the choice.
    combo.setDisabled = function (off) {
      input.disabled = off; toggle.disabled = off;
      combo.classList.toggle('is-disabled', off);
      if (off) {
        options.forEach(function (x) { x.setAttribute('aria-selected', 'false'); });
        setOpen(false); restore();
      }
    };
  });

  // Mandatory fields (Muthu, 2026-12-17): Promotion Type waits for Customer Type, and Create Promotion
  // stays disabled with the "Fill in all mandatory fields." hint until all three are filled.
  document.querySelectorAll('dialog.new-promo').forEach(function (dialog) {
    var customer = dialog.querySelector('#promo-customer-type');
    var combo = dialog.querySelector('[data-combo]');
    var name = dialog.querySelector('#promo-title');
    var create = dialog.querySelector('[data-create-promotion]');
    var hint = dialog.querySelector('.new-promo__hint');
    if (!customer || !combo || !name || !create) return;
    function update() {
      var done = !!customer.value && !!dialog.querySelector('.combo__option[aria-selected="true"]') && !!name.value.trim();
      create.disabled = !done;
      if (hint) hint.classList.toggle('is-hidden', done);
    }
    customer.addEventListener('change', function () {
      customer.classList.toggle('is-placeholder', !customer.value);
      combo.setDisabled(!customer.value);
      update();
    });
    combo.addEventListener('change', update);
    name.addEventListener('input', update);
    customer.classList.add('is-placeholder');
    update();
  });

  // Create Promotion opens the Promotion Configuration page with the chosen customer type, promotion type and name.
  document.querySelectorAll('[data-create-promotion]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dialog = btn.closest('dialog');
      if (btn.disabled) return;
      var params = new URLSearchParams();
      var customer = dialog.querySelector('#promo-customer-type');
      if (customer && customer.value) params.set('customer', customer.value);
      var chosen = dialog.querySelector('.combo__option[aria-selected="true"]');
      if (chosen) params.set('type', chosen.dataset.value);
      var title = dialog.querySelector('#promo-title').value.trim();
      if (title) params.set('title', title);
      location.href = 'promotion-configuration.html?' + params.toString();
    });
  });
})();
