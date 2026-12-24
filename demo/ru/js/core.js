/* Общее для всех экранов: формат, поля, окна, списки, действия.
   Адрес экрана — часть после #. Для просмотра состояний списков добавь ?state=loading, error или empty,
   например index.html#/repairs?state=error */
const $ = (s, root = document) => root.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => (n < 0 ? '−' : '') + Math.abs(Math.round(n)).toLocaleString('ru-RU') + ' ₽';
const two = (n) => String(n).padStart(2, '0');
const day = (d) => `${two(d.getDate())}.${two(d.getMonth() + 1)}.${two(d.getFullYear() % 100)}`;
const stamp = (d) => `${day(d)} ${two(d.getHours())}:${two(d.getMinutes())}`;
const isoDay = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const dayStart = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const plural = (n, one, few, many) => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
const ic = (name, size) => `<i data-icon="${name}"${size ? ` data-size="${size}"` : ''}></i>`;
const initials = (name) => esc(name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase());
const parseSum = (v) => Number(String(v).replace(/[\s₽]/g, '').replace(',', '.'));
const byId = (list, id) => list.find((x) => x.id === +id);

/* ---------- действия: <button data-act="имя"> вызывает ACT.имя(кнопка) ---------- */
const ACT = {};
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (el && !el.disabled) ACT[el.dataset.act](el, e);
});

/* ---------- перерисовка без потери фокуса ---------- */
const focusKey = () => {
  const el = document.activeElement;
  return !el || el === document.body ? '' : el.id ? '#' + el.id : el.dataset.fk ? `[data-fk="${el.dataset.fk}"]` : '';
};
const keepFocus = (draw) => {
  const had = document.activeElement !== document.body, key = focusKey();
  draw();
  if (document.activeElement !== document.body && document.activeElement?.isConnected) return;
  const next = key && $(key);
  if (next && !next.disabled) next.focus({ preventScroll: true });
  else if (had) $('#main h1')?.focus({ preventScroll: true });
};

/* ---------- шапка ---------- */
const menuButton = `<button class="icon-btn icon-btn--box menu-open" data-menu-open aria-label="Открыть меню">${ic('list')}</button>`;
const head = (title, text, buttons = '', back = '') => `<header class="head">${menuButton}
  <div class="head__title">${back}<h1 tabindex="-1">${title}</h1><p>${text}</p></div>
  ${buttons && `<div class="row wrap">${buttons}</div>`}</header>`;
const kpis = (items) => items.map(([name, value, note, color = '', tag = '']) =>
  `<dl class="kpi"><dt>${name}</dt><dd${color && ` style="color:var(--${color})"`}>${value}</dd><small class="kpi__row">${tag}${note}</small></dl>`).join('');
const empty = ({ icon, title, text, button = '', error }) => `<div class="empty${error ? ' empty--error' : ''}"><span class="icon-tile">${ic(icon, 26)}</span><div><h2>${title}</h2><p>${text}</p></div>${button && `<div class="row">${button}</div>`}</div>`;

/* уведомление со ссылкой: toast() из panel.js ссылок не умеет */
const toastLink = (type, title, text, href, label) => {
  toast(type, title, text);
  const a = document.createElement('a');
  a.className = 'link'; a.href = href; a.textContent = label;
  $('.toasts > :last-child > div').append(a);
};

/* ---------- поля и проверка ---------- */
const field = ({ id, label, type = 'text', value = '', options, hint, optional, attrs = '' }) => {
  const d = `aria-describedby="${id}-err"`;
  const control = options
    ? `<select class="input" id="${id}" name="${id}" ${d} ${attrs}>${options.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(value) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`
    : type === 'area' ? `<textarea class="input" id="${id}" name="${id}" ${d} ${attrs}>${esc(value)}</textarea>`
      : `<input class="input" id="${id}" name="${id}" type="${type}" value="${esc(value)}" ${d} autocomplete="off" ${attrs}>`;
  return `<div class="field"><label for="${id}">${label}${optional ? ' <span class="muted">(необязательно)</span>' : ''}</label>${control}<span class="error" id="${id}-err" hidden></span>${hint ? `<span class="hint">${hint}</span>` : ''}</div>`;
};
const values = (form) => Object.fromEntries([...form.elements].filter((el) => el.name && (el.type !== 'radio' || el.checked))
  .map((el) => [el.name, el.type === 'checkbox' ? el.checked : el.value.trim()]));
const showError = (form, name, text) => {
  const el = form.elements[name], box = $(`#${name}-err`, form);
  el.setAttribute('aria-invalid', !!text);
  box.hidden = !text; box.textContent = text || '';
};
// rules: { имя: (значение, все) => 'текст ошибки' или '' }. Проверка при отправке и выходе из поля, исправленное гаснет сразу
const checkForm = (form, rules) => {
  const v = values(form);
  const bad = Object.keys(rules).filter((n) => { const t = rules[n](v[n], v); showError(form, n, t); return t; });
  if (bad.length) form.elements[bad[0]].focus();
  return bad.length ? null : v;
};
const liveCheck = (form, rules) => {
  form.addEventListener('input', (e) => {
    const n = e.target.name;
    if (rules[n] && e.target.getAttribute('aria-invalid') === 'true' && !rules[n](values(form)[n], values(form))) showError(form, n, '');
  });
  form.addEventListener('focusout', (e) => {
    const n = e.target.name;
    if (rules[n] && e.target.value.trim()) showError(form, n, rules[n](values(form)[n], values(form)));
  });
};
const need = (text) => (v) => (v ? '' : text);
const phoneRule = (v) => (v.replace(/\D/g, '').length === 11 ? '' : 'Нужно 11 цифр, например +7 900 000-00-01');

/* ---------- окно ---------- */
const dialog = ({ title, text = '', cls = '', body = '', submit, cancel = 'Отменить', danger, rules = {}, onSubmit, onOpen, foot }) => {
  const d = document.createElement('dialog'), opener = focusKey();
  d.className = 'modal ' + cls;
  d.setAttribute('aria-labelledby', 'dlgTitle');
  const buttons = foot ?? `<button type="button" class="btn" data-close>${cancel}</button><button class="btn ${danger ? 'btn--delete' : 'btn--primary'}">${submit}</button>`;
  d.innerHTML = `<form novalidate><div class="modal__head"><h2 id="dlgTitle">${title}</h2><button type="button" class="icon-btn" data-close aria-label="Закрыть">${ic('x')}</button></div>
    <div class="modal__body">${text && `<p class="muted" style="font-size:13px">${text}</p>`}${body}</div>${buttons && `<div class="modal__foot">${buttons}</div>`}</form>`;
  document.body.append(d);
  renderIcons(d);
  const form = $('form', d), footer = $('.modal__foot', d);
  liveCheck(form, rules);
  form.onsubmit = (e) => {
    e.preventDefault();
    const v = checkForm(form, rules);
    if (!v || onSubmit?.(v, form) === false) return;
    d.close();
  };
  onOpen?.(form, d);

  // введённое не теряется молча: вопрос появляется в подвале этого же окна, а не вторым окном
  const start = JSON.stringify(values(form)), dirty = () => submit && !danger && JSON.stringify(values(form)) !== start;
  const ask = () => {
    if ($('.ask', footer)) return;
    const old = [...footer.children];
    footer.innerHTML = '<span class="ask" role="alert">Закрыть без сохранения? Введённое пропадёт.</span><button type="button" class="btn" data-stay>Продолжить</button><button type="button" class="btn btn--delete" data-drop>Закрыть</button>';
    $('[data-stay]', footer).onclick = () => { footer.replaceChildren(...old); $('input,select,textarea', form)?.focus(); };
    $('[data-drop]', footer).onclick = () => d.close();
    $('[data-stay]', footer).focus();
  };
  d.addEventListener('click', (e) => { if ((e.target === d || e.target.closest('[data-close]')) && dirty()) { e.stopPropagation(); ask(); } }, true);
  // Chrome не даёт отменить второй Escape подряд через cancel, поэтому ловим саму клавишу
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); dirty() ? ask() : d.close(); } });
  d.addEventListener('cancel', (e) => { e.preventDefault(); dirty() ? ask() : d.close(); });
  const tidy = () => {
    if (!d.isConnected) return;
    d.remove();
    // экран под окном мог перерисоваться, тогда браузер сам фокус не вернёт
    if (document.activeElement === document.body) ((opener && $(opener)) || $('#main h1'))?.focus({ preventScroll: true });
  };
  // событие close приходит только со следующим кадром, поэтому убираем окно сразу; событие остаётся на случай, если окно закроет сам браузер
  d.close = () => { HTMLDialogElement.prototype.close.call(d); tidy(); };
  d.addEventListener('close', tidy);
  d.showModal();
  // по умолчанию фокус попадает на крестик, и Enter закрывает окно: ставим его в первое поле, в опасном окне — на отмену
  $(danger ? '.modal__foot [data-close]' : '.modal__body :is(input, select, textarea, a)', d)?.focus();
  return d;
};

/* ---------- выгрузка CSV для Excel ---------- */
const saveCsv = (name, rows) => {
  const cell = (v) => `"${String(v).replace(/^([=@\t])/, "'$1").replace(/"/g, '""')}"`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(';')).join('\r\n')], { type: 'text/csv' }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('ok', 'Файл выгружен', `${name}, ${plural(rows.length - 1, 'строка', 'строки', 'строк')}`);
};

/* ---------- список: показатели, вкладки, поиск, таблица, страницы, состояния ----------
   items()    все записи            tabs      [[ключ, название, условие]]
   text(x)    строка для поиска     columns   [{ name, cell(x), cls, sort(x), fit }]
   filter(x)  доп. условие          chips()   включённые фильтры [{ label, off }]
   select     { label(x), bar }     none      пустое состояние */
const PAGE = 50;
const makeList = (cfg) => {
  const st = { tab: 'all', q: '', sort: cfg.sort ?? 0, dir: cfg.dir ?? -1, page: 1, picked: new Set(), state: '' };
  const reset = () => { st.page = 1; st.picked.clear(); };
  const matched = () => {
    const q = st.q.toLowerCase(), digits = q.replace(/[\s()+-]/g, '');
    const phone = /^\d{4,}$/.test(digits) ? digits.replace(/^8(?=9)/, '7') : '';
    return cfg.items().filter((x) => (!cfg.filter || cfg.filter(x)) && (!q || cfg.text(x).toLowerCase().includes(q) || (phone && cfg.text(x).replace(/[\s()+-]/g, '').includes(phone))));
  };
  const rows = () => {
    const test = cfg.tabs.find((t) => t[0] === st.tab)[2], by = cfg.columns[st.sort].sort;
    return matched().filter(test).sort((a, b) => {
      const x = by(a), y = by(b);
      return (typeof x === 'string' ? x.localeCompare(y, 'ru') : x - y) * st.dir;
    });
  };
  const draw = () => keepFocus(() => {
    const root = $('#list');
    if (!root) return;
    const all = matched(), list = rows(), pages = Math.max(1, Math.ceil(list.length / PAGE));
    st.page = Math.min(st.page, pages);
    const from = (st.page - 1) * PAGE, part = list.slice(from, from + PAGE), busy = st.state === 'loading';
    if (cfg.kpi) $('#kpi').innerHTML = busy ? '' : kpis(cfg.kpi());
    $('#tabs').innerHTML = cfg.tabs.map(([k, t, test]) => `<button role="tab" data-fk="tab-${k}" data-tab="${k}" aria-selected="${k === st.tab}">${t}<span>${busy ? '' : all.filter(test).length}</span></button>`).join('');
    const chips = cfg.chips?.() ?? [];
    $('#chips').hidden = !chips.length;
    $('#chips').innerHTML = chips.map((c, i) => `<button class="chip" aria-pressed="true" data-chip="${i}" data-fk="chip-${i}" title="Снять фильтр">${esc(c.label)}${ic('x', 14)}</button>`).join('') + (chips.length > 1 ? '<button class="btn btn--ghost btn--sm" data-reset data-fk="chips-reset">Сбросить все</button>' : '');
    const pick = !!cfg.select, wrap = $('#wrap'), left = wrap.scrollLeft;
    const header = `<thead><tr>${pick ? `<th class="fit"><input class="check" type="checkbox" id="pickAll" aria-label="Выбрать все на странице"></th>` : ''}${cfg.columns.map((c, i) => {
      const cls = [c.cls, c.fit && 'fit'].filter(Boolean).join(' ');
      if (!c.sort) return `<th class="${cls}">${c.name}</th>`;
      const on = st.sort === i;
      return `<th class="${cls}" aria-sort="${on ? (st.dir > 0 ? 'ascending' : 'descending') : 'none'}"><button class="sort" data-sort="${i}" data-fk="sort-${i}">${c.name}${ic(on ? (st.dir > 0 ? 'up' : 'down') : 'updown', 12)}</button></th>`;
    }).join('')}</tr></thead>`;
    const cols = cfg.columns.length + (pick ? 1 : 0);
    const body = busy
      ? Array.from({ length: 8 }, () => `<tr aria-hidden="true">${Array.from({ length: cols }, (_, i) => `<td><span class="skeleton" style="width:${i ? [70, 140, 110][i % 3] : 16}px"></span></td>`).join('')}</tr>`).join('')
      : part.map((x) => `<tr aria-selected="${st.picked.has(x.id)}">${pick ? `<td><input class="check" type="checkbox" data-pick="${x.id}" data-fk="pick-${x.id}" ${st.picked.has(x.id) ? 'checked' : ''} aria-label="${cfg.select.label(x)}"></td>` : ''}${cfg.columns.map((c) => `<td class="${[c.cls, c.fit && 'fit'].filter(Boolean).join(' ')}">${c.cell(x)}</td>`).join('')}</tr>`).join('');
    $('table', wrap).innerHTML = header + `<tbody>${body}</tbody>`;
    wrap.setAttribute('aria-busy', busy);
    wrap.scrollLeft = left;

    const bare = st.state === 'empty', fail = st.state === 'error', nothing = !busy && !fail && !bare && !list.length;
    $('.panel__tools', root).hidden = bare;
    wrap.hidden = bare || fail || nothing;
    $('#none').innerHTML = fail ? empty({ icon: 'wifiOff', error: true, title: 'Не удалось загрузить список', text: 'Проверьте интернет и повторите. Поиск и фильтры сохранятся.', button: `<button class="btn" data-retry>${ic('refresh')}Повторить</button>` })
      : bare ? empty(cfg.none)
        : nothing ? empty({ icon: 'search', title: 'Ничего не нашлось', text: st.q ? `По запросу «${esc(st.q)}» записей нет. Проверьте написание или сбросьте поиск и фильтры.` : 'Под эти условия ничего не подходит. Сбросьте фильтры или выберите другую вкладку.', button: `<button class="btn" data-reset>${ic('undo')}Сбросить</button>` }) : '';
    const nav = $('#pages');
    nav.hidden = busy || fail || bare || list.length <= PAGE;
    nav.innerHTML = `<span class="muted">Показано ${from + 1}–${from + part.length} из ${list.length}</span><span class="spacer"></span>
      <button data-page="${st.page - 1}" data-fk="page-prev" aria-label="Предыдущая страница" ${st.page === 1 ? 'disabled' : ''}>${ic('left', 14)}</button>
      ${Array.from({ length: pages }, (_, i) => i + 1).filter((p) => p === 1 || p === pages || Math.abs(p - st.page) <= 1).map((p, i, a) => `${i && p - a[i - 1] > 1 ? '<span class="muted">…</span>' : ''}<button data-page="${p}" data-fk="page-${p}" ${p === st.page ? 'aria-current="page"' : ''} aria-label="Страница ${p}">${p}</button>`).join('')}
      <button data-page="${st.page + 1}" data-fk="page-next" aria-label="Следующая страница" ${st.page === pages ? 'disabled' : ''}>${ic('right', 14)}</button>`;
    if (pick) {
      const on = part.filter((x) => st.picked.has(x.id)).length, box = $('#pickAll');
      box.checked = !!on && on === part.length; box.indeterminate = !!on && on < part.length; box.disabled = busy;
      $('#bulk').hidden = !st.picked.size; $('#bulkText').textContent = 'Выбрано: ' + st.picked.size;
    }
    renderIcons();
  });
  const clear = () => { st.q = ''; st.tab = 'all'; cfg.clear?.(); reset(); if ($('#q')) $('#q').value = ''; draw(); $('#q')?.focus(); };
  const html = () => `${cfg.kpi ? '<section class="grid grid--4" id="kpi" aria-label="Показатели"></section>' : ''}
    <section class="panel" id="list"><div class="panel__tools">
      <div><div class="tabs" role="tablist" aria-label="${cfg.tabsLabel}" id="tabs"></div></div>
      <div class="row"><label class="search">${ic('search')}<span class="sr-only">Поиск</span><input type="search" data-search id="q" value="${esc(st.q)}" placeholder="${cfg.placeholder}"><kbd>/</kbd></label>${cfg.tools ?? ''}</div>
      <div class="row wrap" id="chips" hidden></div></div>
      <div class="table-wrap" id="wrap"><table class="table"></table></div><div id="none"></div><nav class="pages" id="pages" aria-label="Страницы" hidden></nav></section>
    ${cfg.select ? `<div class="bulk" id="bulk" hidden><span id="bulkText"></span>${cfg.select.bar}<button class="icon-btn" data-unpick aria-label="Снять выбор">${ic('x')}</button></div>` : ''}`;
  const mount = (state = '') => {
    st.state = state;
    st.picked.clear();
    const main = $('#main');
    $('#q').oninput = (e) => { st.q = e.target.value.trim(); reset(); draw(); };
    main.onclick = (e) => {
      const b = e.target.closest('[data-tab],[data-sort],[data-page],[data-chip],[data-reset],[data-retry],[data-unpick]');
      if (!b) return;
      const d = b.dataset;
      if (d.tab) { st.tab = d.tab; reset(); }
      if (d.sort) { st.dir = st.sort === +d.sort ? -st.dir : 1; st.sort = +d.sort; reset(); }
      if (d.page) { st.page = +d.page; st.picked.clear(); }
      if (d.chip) { cfg.chips()[d.chip].off(); reset(); }
      if ('reset' in d) return clear();
      if ('retry' in d) st.state = '';
      if ('unpick' in d) st.picked.clear();
      draw();
      if (d.page) $('#list').scrollIntoView({ block: 'start' });
    };
    main.onchange = (e) => {
      const from = (st.page - 1) * PAGE;
      if (e.target.id === 'pickAll') rows().slice(from, from + PAGE).forEach((x) => (e.target.checked ? st.picked.add(x.id) : st.picked.delete(x.id)));
      else if (e.target.dataset.pick) e.target.checked ? st.picked.add(+e.target.dataset.pick) : st.picked.delete(+e.target.dataset.pick);
      else return;
      draw();
    };
    draw();
  };
  return { st, rows, matched, draw, html, mount, reset };
};
