/* Поведение панели без библиотек. Подключать после icons.js.
   data-toggle            раскрыть группу меню (aria-expanded + aria-controls)
   data-collapse          свернуть боковое меню
   data-menu-open         открыть меню на телефоне
   data-open="#id"        открыть окно <dialog>, data-close закрывает
   data-menu="#id"        показать выпадающее меню .menu у кнопки
   toast(тип, заголовок, текст)  типы: ok, fail, warning, info */
(() => {
  const app = document.querySelector('.app');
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

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-toggle],[data-collapse],[data-menu-open],[data-open],[data-close],[data-menu]');
    if (menu && !e.target.closest('[data-menu]')) closeMenu(menu.contains(e.target));
    if (innerWidth <= 760 && app?.classList.contains('is-open') && !e.target.closest('.side')) app.classList.remove('is-open');
    if (e.target.matches('dialog')) return e.target.close(); // клик по фону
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
    if (t.dataset.open) document.querySelector(t.dataset.open).showModal();
    if ('close' in t.dataset) t.closest('dialog').close();
  });

  document.addEventListener('keydown', (e) => {
    if (menu) {
      const items = [...menu.querySelectorAll('button:not(:disabled)')], i = items.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); }
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      return;
    }
    if (e.key === 'Escape') app?.classList.remove('is-open');
    if (e.key === '/' && !e.target.closest('input,textarea,select,[contenteditable]') && !document.querySelector('dialog[open]')) {
      const s = document.querySelector('[data-search]');
      if (s) { e.preventDefault(); s.focus(); }
    }
  });
  addEventListener('scroll', () => closeMenu(), true);
  addEventListener('resize', () => closeMenu());

  window.toast = (type, title, text = '', ms = 5000) => {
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
    el.innerHTML = `<span class="icon" style="color:${color}">${iconSvg(type, 18)}</span><div><b></b><span></span></div><button aria-label="Закрыть"><span class="icon">${iconSvg('x', 14)}</span></button>`;
    el.querySelector('b').textContent = title;
    el.querySelector('b + span').textContent = text;
    el.querySelector('button').onclick = () => el.remove();
    box.append(el);
    if (ms) setTimeout(() => el.remove(), ms);
  };
})();
