/* Panel behavior without libraries. Load after icons.js.
   data-toggle            expand a menu group (aria-expanded + aria-controls)
   data-collapse          collapse the sidebar
   data-menu-open         open the menu on a phone
   data-open="#id"        open a <dialog>, data-close closes it
   data-menu="#id"        show a .menu dropdown next to the button
   form[data-guard]       the dialog with this form asks before losing unsaved input
   toast(type, title, text, { href, label, ms })  types: ok, fail, warning, info
   panelOpen(dialog), panelClose(dialog)  the same from your own code
   window.panelText       built-in strings in another language, set before this script */
(() => {
  const app = document.querySelector('.app');
  const text = { close: 'Close', ask: 'Close without saving?', stay: 'Keep editing', drop: 'Discard', ...window.panelText };
  let menu = null, opener = null;

  const closeMenu = (focus) => {
    if (!menu) return;
    menu.hidden = true;
    opener.setAttribute('aria-expanded', 'false');
    if (focus) opener.focus();
    menu = opener = null;
  };
  const openMenu = (button) => {
    const next = document.querySelector(button.dataset.menu);
    const same = opener === button;
    closeMenu();
    if (same || !next) return;
    menu = next; opener = button;
    menu.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    const b = button.getBoundingClientRect(), m = menu.getBoundingClientRect();
    menu.style.left = Math.max(8, Math.min(b.right - m.width, innerWidth - m.width - 8)) + 'px';
    menu.style.top = (b.bottom + 4 + m.height > innerHeight ? Math.max(8, b.top - m.height - 4) : b.bottom + 4) + 'px';
    menu.dispatchEvent(new CustomEvent('menu:open', { detail: button }));
    menu.querySelector('button')?.focus();
  };

  // showModal focuses the close button, so Enter would close the form: move focus to the first field or, without fields, to Cancel
  const openDialog = (d) => {
    d.showModal();
    (d.querySelector('.modal__body :is(input,select,textarea):not(:disabled)') || d.querySelector('.modal__foot [data-close]'))?.focus();
  };
  const changed = (el) => el.matches('[type=checkbox],[type=radio]') ? el.checked !== el.defaultChecked
    : el.matches('select') ? el.selectedIndex !== Math.max(0, [...el.options].findIndex((o) => o.defaultSelected))
      : el.matches('input,textarea') && el.value !== el.defaultValue;
  const stopAsking = (d) => {
    const ask = d.querySelector('.ask');
    if (!ask) return;
    [...ask.parentNode.children].forEach((el) => { el.hidden = false; });
    ask.remove();
  };
  const closeDialog = (d) => {
    const form = d.querySelector('form[data-guard]'), foot = d.querySelector('.modal__foot');
    if (!form || !foot || ![...form.elements].some(changed)) return d.close();
    if (d.querySelector('.ask')) return;
    [...foot.children].forEach((el) => { el.hidden = true; });
    foot.insertAdjacentHTML('beforeend', `<div class="ask"><span role="alert">${text.ask}</span><button type="button" class="btn">${text.stay}</button><button type="button" class="btn btn--delete">${text.drop}</button></div>`);
    const [stay, drop] = d.querySelectorAll('.ask button');
    stay.onclick = () => { stopAsking(d); d.querySelector('.modal__body :is(input,select,textarea)')?.focus(); };
    drop.onclick = () => { stopAsking(d); form.reset(); d.close(); };
    stay.focus();
  };
  document.addEventListener('close', (e) => { if (e.target.matches?.('dialog')) stopAsking(e.target); }, true);
  document.addEventListener('cancel', (e) => { if (e.target.matches?.('dialog')) { e.preventDefault(); closeDialog(e.target); } }, true);
  window.panelOpen = openDialog;
  window.panelClose = closeDialog;

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-toggle],[data-collapse],[data-menu-open],[data-open],[data-close],[data-menu]');
    if (menu && !e.target.closest('[data-menu]')) closeMenu(menu.contains(e.target));
    if (innerWidth <= 760 && app?.classList.contains('is-open') && (!e.target.closest('.side') || e.target.closest('.side a'))) app.classList.remove('is-open');
    if (e.target.matches('dialog')) return closeDialog(e.target); // click on the backdrop
    if (!t) return;
    if ('toggle' in t.dataset) {
      const open = t.getAttribute('aria-expanded') !== 'true';
      if (app.classList.contains('is-collapsed')) app.classList.remove('is-collapsed');
      t.setAttribute('aria-expanded', open);
      document.getElementById(t.getAttribute('aria-controls')).hidden = !open;
    }
    if ('collapse' in t.dataset) innerWidth <= 760 ? app.classList.remove('is-open') : app.classList.toggle('is-collapsed');
    if ('menuOpen' in t.dataset) app.classList.add('is-open');
    if (t.dataset.menu) openMenu(t);
    if (t.dataset.open) openDialog(document.querySelector(t.dataset.open));
    if ('close' in t.dataset) closeDialog(t.closest('dialog'));
  });

  document.addEventListener('keydown', (e) => {
    if (menu) {
      const items = [...menu.querySelectorAll('button:not(:disabled)')], i = items.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); }
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      return;
    }
    const dlg = e.key === 'Escape' && [...document.querySelectorAll('dialog[open]')].pop();
    if (dlg) { e.preventDefault(); return closeDialog(dlg); }
    if (e.key === 'Escape') app?.classList.remove('is-open');
    if (e.key === '/' && !e.target.closest('input,textarea,select,[contenteditable]') && !document.querySelector('dialog[open]')) {
      const s = document.querySelector('[data-search]');
      if (s) { e.preventDefault(); s.focus(); }
    }
  });
  addEventListener('scroll', () => closeMenu(), true);
  addEventListener('resize', () => closeMenu());

  window.toast = (type, title, note = '', { href, label, ms = 5000 } = {}) => {
    let box = document.querySelector('.toasts');
    if (!box) {
      box = document.createElement('div');
      box.className = 'toasts';
      box.setAttribute('role', 'status');
      document.body.append(box);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    const color = { ok: 'var(--green)', fail: 'var(--red)', warning: 'var(--orange-text)', info: 'var(--blue)' }[type];
    el.innerHTML = `<span class="icon" style="color:${color}">${iconSvg(type, 18)}</span><div><b></b><span></span></div><button aria-label="${text.close}"><span class="icon">${iconSvg('x', 14)}</span></button>`;
    el.querySelector('b').textContent = title;
    el.querySelector('b + span').textContent = note;
    if (href) {
      const a = document.createElement('a');
      a.className = 'link'; a.href = href; a.textContent = label;
      el.querySelector('div').append(a);
    }
    el.querySelector('button').onclick = () => el.remove();
    box.append(el);
    if (ms) setTimeout(() => el.remove(), ms);
  };
})();
