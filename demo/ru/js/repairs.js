/* Заявки: правила статусов и список */
const STATUS = {
  new: { name: 'Новая', color: 'purple', next: 'diag', act: 'Начать диагностику', icon: 'play' },
  diag: { name: 'Диагностика', color: '', next: 'approve', act: 'Отправить смету', icon: 'send' },
  approve: { name: 'Ждёт согласия', color: 'orange', next: 'work', act: 'Клиент согласен', icon: 'check' },
  work: { name: 'В ремонте', color: '', next: 'ready', act: 'Ремонт закончен', icon: 'check' },
  ready: { name: 'Готова к выдаче', color: 'green', next: 'done', act: 'Выдать клиенту', icon: 'ok' },
  done: { name: 'Выдана', color: '' },
  cancel: { name: 'Отменена', color: 'red' },
};
const FLOW = ['new', 'diag', 'approve', 'work', 'ready', 'done'];
const badge = (r) => `<span class="status ${STATUS[r.status].color && 'is-' + STATUS[r.status].color}">${STATUS[r.status].name}</span>`;
const isOpen = (r) => r.status !== 'done' && r.status !== 'cancel';
const isLate = (r) => ['new', 'diag', 'approve', 'work'].includes(r.status) && r.due < dayStart(NOW);
const lateDays = (r) => Math.round((dayStart(NOW) - dayStart(r.due)) / DAY);
const client = (r) => byId(CLIENTS, r.client);
const master = (r) => byId(MASTERS, r.master);
const loadOf = (m) => REPAIRS.filter((r) => r.master === m.id && ['new', 'diag', 'approve', 'work'].includes(r.status)).length;
const log = (r, text) => r.log.push({ at: NOW, text });
const masterOptions = (current) => [['', 'Не назначен'], ...MASTERS.filter((m) => m.on || m.id === current).map((m) => [m.id, `${m.name}, ${loadOf(m)} из ${m.limit}${m.on ? '' : ', не принимает'}`])];
const setMaster = (r, id) => {
  if (r.master === id) return;
  r.master = id;
  log(r, id ? 'Назначен мастер: ' + master(r).name : 'Мастер снят с заявки');
};

const filters = { masters: new Set(), types: new Set(), late: false, urgent: false, min: '', max: '' };
const passes = (r, f) => (!f.masters.size || f.masters.has(r.master ?? 0)) && (!f.types.size || f.types.has(r.type))
  && (!f.late || isLate(r)) && (!f.urgent || r.urgent) && (!f.min || total(r) >= f.min) && (!f.max || total(r) <= f.max);
const clearFilters = () => Object.assign(filters, { masters: new Set(), types: new Set(), late: false, urgent: false, min: '', max: '' });
const masterName = (id) => (id ? byId(MASTERS, id).name : 'Без мастера');

const repairList = makeList({
  items: () => REPAIRS,
  tabsLabel: 'Статус',
  tabs: [['all', 'Все', () => true], ...Object.entries(STATUS).map(([k, s]) => [k, s.name, (r) => r.status === k])],
  placeholder: 'Поиск по номеру, клиенту, телефону или устройству…',
  text: (r) => `${r.id} ${client(r).name} ${client(r).phone} ${r.device} ${r.fault}`,
  filter: (r) => passes(r, filters),
  clear: clearFilters,
  chips: () => [
    ...[...filters.masters].map((id) => ({ label: masterName(id), off: () => filters.masters.delete(id) })),
    ...[...filters.types].map((t) => ({ label: t, off: () => filters.types.delete(t) })),
    ...(filters.late ? [{ label: 'Просроченные', off: () => { filters.late = false; } }] : []),
    ...(filters.urgent ? [{ label: 'Срочные', off: () => { filters.urgent = false; } }] : []),
    ...(filters.min ? [{ label: 'От ' + money(filters.min), off: () => { filters.min = ''; } }] : []),
    ...(filters.max ? [{ label: 'До ' + money(filters.max), off: () => { filters.max = ''; } }] : []),
  ],
  tools: `<button class="icon-btn icon-btn--box" id="filterBtn" data-act="repairFilters" aria-label="Фильтры">${ic('sliders')}</button>`,
  kpi: () => {
    const n = (f) => REPAIRS.filter(f).length, late = n(isLate), wait = n((r) => r.status === 'approve'), ready = REPAIRS.filter((r) => r.status === 'ready');
    return [
      ['Без мастера', n((r) => isOpen(r) && !r.master), 'нужно назначить'],
      ['Ждут согласия', wait, 'позвонить клиентам', wait ? 'orange-text' : ''],
      ['Просрочены', late, 'срок уже прошёл', late ? 'red' : ''],
      ['Готовы к выдаче', ready.length, 'к оплате ' + money(ready.reduce((s, r) => s + total(r) - paid(r), 0)), ready.length ? 'green-text' : ''],
    ];
  },
  select: {
    label: (r) => 'Выбрать заявку ' + r.id,
    bar: `<button class="btn btn--dark" id="bulkAssign" data-act="bulkAssign">${ic('user')}Назначить мастера</button><button class="btn btn--dark" data-act="bulkExport">${ic('download')}Экспорт</button>`,
  },
  columns: [
    { name: 'Номер', sort: (r) => r.id, fit: true, cell: (r) => `<a class="link mono" href="#/repairs/${r.id}">${r.id}</a>${r.urgent ? `<span class="flag" title="Срочно">${ic('flag', 14)}<span class="sr-only">Срочно</span></span>` : ''}` },
    { name: 'Клиент', sort: (r) => client(r).name, cell: (r) => `<a class="two" href="#/repairs/${r.id}"><b>${esc(client(r).name)}</b><span>${esc(client(r).phone)}</span></a>` },
    { name: 'Устройство', sort: (r) => r.device, cell: (r) => `<div class="two"><b>${esc(r.device)}</b><span>${esc(r.fault)}</span></div>` },
    { name: 'Мастер', sort: (r) => (r.master ? master(r).name : ''), cell: (r) => (r.master ? esc(master(r).name) : '—') },
    { name: 'Сумма', cls: 'num', sort: total, cell: (r) => (r.lines.length ? `<span class="strong">${money(total(r))}</span>` : '—') },
    { name: 'Статус', cell: badge },
    { name: 'Срок', sort: (r) => +r.due, cell: (r) => `<div class="two"><b class="${isLate(r) ? 'late' : ''}">${day(r.due)}</b><span class="${isLate(r) ? 'late' : ''}">${isLate(r) ? 'просрочена на ' + plural(lateDays(r), 'день', 'дня', 'дней') : r.closed ? 'закрыта ' + day(r.closed) : r.status === 'ready' ? 'ждёт клиента' : lateDays(r) === 0 ? 'сегодня' : 'ещё ' + plural(-lateDays(r), 'день', 'дня', 'дней')}</span></div>` },
    { name: '<span class="sr-only">Действия</span>', fit: true, cell: (r) => `<button class="icon-btn" data-menu="#repairMenu" data-row="${r.id}" data-fk="more-${r.id}" aria-haspopup="menu" aria-expanded="false" aria-label="Действия с заявкой ${r.id}">${ic('more')}</button>` },
  ],
  none: { icon: 'wrench', title: 'Здесь появятся заявки', text: 'Примите первое устройство в ремонт: понадобятся имя, телефон и описание поломки.', button: `<button class="btn btn--primary" data-act="newRepair">${ic('plus')}Новая заявка</button>` },
});

const RepairsView = (params) => {
  if (params.has('master')) { clearFilters(); filters.masters.add(+params.get('master')); }
  if (params.has('late')) { clearFilters(); filters.late = true; }
  if (params.has('master') || params.has('late')) { repairList.st.tab = 'all'; repairList.st.q = ''; }
  if (params.has('tab')) { clearFilters(); repairList.st.tab = params.get('tab') in STATUS ? params.get('tab') : 'all'; repairList.st.q = ''; }
  return {
    title: 'Заявки', nav: 'repairs',
    html: head('Заявки', 'Приём, ремонт и выдача устройств.', `<button class="btn" data-act="exportRepairs">${ic('download')}Экспорт</button><button class="btn btn--primary" id="newRepair" data-act="newRepair">${ic('plus')}Новая заявка</button>`) + repairList.html(),
    mount: () => repairList.mount(params.get('state') ?? ''), redraw: repairList.draw,
  };
};

const repairCsv = (list) => saveCsv('zayavki.csv', [['Номер', 'Клиент', 'Телефон', 'Устройство', 'Неисправность', 'Мастер', 'Сумма', 'Статус', 'Срок'],
  ...list.map((r) => [r.id, client(r).name, client(r).phone, r.device, r.fault, r.master ? master(r).name : '', total(r), STATUS[r.status].name, day(r.due)])]);
ACT.exportRepairs = () => repairCsv(repairList.rows());
ACT.bulkExport = () => repairCsv(REPAIRS.filter((r) => repairList.st.picked.has(r.id)));

ACT.repairFilters = () => {
  const f = { ...filters, masters: new Set(filters.masters), types: new Set(filters.types) };
  const n = (test) => REPAIRS.filter(test).length;
  const box = (name, value, label, count, on) => `<label class="row"><input class="check" type="checkbox" name="${name}" value="${value}" ${on ? 'checked' : ''}><span>${label}</span><span class="muted">${count}</span></label>`;
  dialog({
    title: 'Фильтры', cls: 'drawer',
    body: `<div class="group" role="group" aria-label="Мастер"><span class="caps">Мастер</span>${[0, ...MASTERS.map((m) => m.id)].map((id) => box('m' + id, id, esc(masterName(id)), n((r) => (r.master ?? 0) === id), f.masters.has(id))).join('')}</div>
      <div class="group" role="group" aria-label="Тип устройства"><span class="caps">Тип устройства</span>${TYPES.map((t, i) => box('t' + i, t, t, n((r) => r.type === t), f.types.has(t))).join('')}</div>
      <div class="tiles">${field({ id: 'min', label: 'Сумма от, ₽', value: f.min, attrs: 'inputmode="numeric"' })}${field({ id: 'max', label: 'до, ₽', value: f.max, attrs: 'inputmode="numeric"' })}</div>
      <div class="group"><label class="row"><input class="toggle" type="checkbox" role="switch" name="late" ${f.late ? 'checked' : ''}><span>Только просроченные</span></label><label class="row"><input class="toggle" type="checkbox" role="switch" name="urgent" ${f.urgent ? 'checked' : ''}><span>Только срочные</span></label></div>`,
    foot: '<button type="button" class="btn" id="filterReset">Сбросить</button><button class="btn btn--primary" id="filterGo"></button>',
    onOpen: (form) => {
      const read = () => {
        const v = values(form), num = (s) => (parseSum(s) > 0 ? parseSum(s) : '');
        f.masters = new Set([0, ...MASTERS.map((m) => m.id)].filter((id) => v['m' + id]));
        f.types = new Set(TYPES.filter((t, i) => v['t' + i]));
        Object.assign(f, { late: v.late, urgent: v.urgent, min: num(v.min), max: num(v.max) });
        $('#filterGo', form).textContent = 'Показать ' + REPAIRS.filter((r) => passes(r, f)).length;
      };
      form.oninput = read;
      $('#filterReset', form).onclick = () => { [...form.elements].forEach((el) => { if (el.type === 'checkbox') el.checked = false; else if (el.name) el.value = ''; }); read(); };
      read();
    },
    onSubmit: () => { Object.assign(filters, f); repairList.st.tab = 'all'; repairList.reset(); repairList.draw(); },
  });
};

/* ---------- новая заявка ---------- */
ACT.newRepair = (el) => {
  const known = byId(CLIENTS, el.dataset.client ?? 0);
  const rules = { client: need('Введите имя клиента'), phone: phoneRule, device: need('Введите модель устройства'), fault: need('Опишите, что не работает'), due: (v) => (!v ? 'Выберите дату' : v < isoDay(NOW) ? 'Срок не может быть в прошлом' : '') };
  dialog({
    title: 'Новая заявка', submit: 'Принять в ремонт', rules,
    body: `<div class="grid grid--4">${field({ id: 'client', label: 'Клиент', value: known?.name ?? '', attrs: 'list="clientNames" placeholder="Напр: Анна Соколова"' })}${field({ id: 'phone', label: 'Телефон', type: 'tel', value: known?.phone ?? '', attrs: 'placeholder="+7 900 000-00-01"' })}
      ${field({ id: 'type', label: 'Тип', options: TYPES.map((t) => [t, t]) })}${field({ id: 'device', label: 'Модель', attrs: 'placeholder="Напр: Orbita S7"' })}</div>
      <datalist id="clientNames">${CLIENTS.map((c) => `<option value="${esc(c.name)}">${c.phone}</option>`).join('')}</datalist>
      ${field({ id: 'fault', label: 'Что не работает', type: 'area', attrs: 'placeholder="Со слов клиента"' })}
      <div class="grid grid--4">${field({ id: 'master', label: 'Мастер', options: masterOptions() })}${field({ id: 'due', label: 'Срок', type: 'date', value: isoDay(new Date(+NOW + SHOP.days * DAY)), attrs: `min="${isoDay(NOW)}"` })}</div>
      <label class="row"><input class="check" type="checkbox" name="urgent"> Срочный ремонт</label>`,
    onOpen: (form) => form.elements.client.addEventListener('change', (e) => {
      const same = CLIENTS.filter((c) => c.name === e.target.value.trim());
      if (same.length === 1 && !form.elements.phone.value) form.elements.phone.value = same[0].phone;
    }),
    onSubmit: (v) => {
      const digits = v.phone.replace(/\D/g, '').replace(/^8/, '7');
      let c = CLIENTS.find((x) => x.phone.replace(/\D/g, '') === digits);
      if (c && c.name.toLowerCase() !== v.client.toLowerCase()) return showError($('dialog[open] form'), 'phone', `Этот телефон у клиента ${c.name}`), $('#phone').focus(), false;
      if (!c) {
        c = { id: Math.max(...CLIENTS.map((x) => x.id)) + 1, name: v.client, phone: digits.replace(/(\d)(\d{3})(\d{3})(\d\d)(\d\d)/, '+$1 $2 $3-$4-$5'), email: '', source: '—', note: '' };
        CLIENTS.push(c);
      }
      const [y, m, d] = v.due.split('-').map(Number);
      const r = { id: Math.max(...REPAIRS.map((x) => x.id)) + 1, client: c.id, type: v.type, device: v.device, fault: v.fault, status: 'new', created: NOW, due: new Date(y, m - 1, d, 19), master: null, urgent: v.urgent, kit: '—', lines: [], payments: [], closed: null, log: [] };
      REPAIRS.push(r);
      log(r, 'Заявка принята' + (NOTIFY.accepted ? ', клиенту отправлено SMS' : ''));
      if (v.master) setMaster(r, +v.master);
      refresh();
      toastLink('ok', 'Заявка принята', `№ ${r.id}, ${r.device}`, '#/repairs/' + r.id, 'Открыть заявку');
    },
  });
};

/* ---------- меню строки и назначение мастера ---------- */
let menuRow = null;
$('#repairMenu').addEventListener('menu:open', (e) => {
  menuRow = byId(REPAIRS, e.detail.dataset.row);
  $('[data-act=menuAssign]').disabled = $('[data-act=menuCancel]').disabled = !isOpen(menuRow);
});
ACT.menuOpen = () => { location.hash = '#/repairs/' + menuRow.id; };
ACT.menuClient = () => { location.hash = '#/clients/' + menuRow.client; };
ACT.menuAssign = () => assign([menuRow]);
ACT.menuCancel = () => cancelRepair(menuRow);
ACT.bulkAssign = () => {
  const list = REPAIRS.filter((r) => repairList.st.picked.has(r.id) && isOpen(r));
  if (!list.length) return toast('warning', 'Все выбранные заявки закрыты', 'Мастера можно назначить только открытой заявке');
  assign(list, repairList.st.picked.size - list.length);
};
const assign = (list, skipped = 0, then) => dialog({
  title: list.length === 1 ? `Мастер для заявки ${list[0].id}` : `Мастер для ${plural(list.length, 'заявки', 'заявок', 'заявок')}`, cls: 'modal--sm', submit: 'Назначить',
  text: skipped ? `Закрытые заявки не изменятся: ${skipped}.` : '',
  body: field({ id: 'master', label: 'Мастер', options: masterOptions(list.length === 1 ? list[0].master : null), value: list.length === 1 ? list[0].master ?? '' : '', hint: 'Рядом с именем: сколько заявок в работе и предел' }),
  rules: { master: need('Выберите мастера') },
  onSubmit: (v) => {
    list.forEach((r) => setMaster(r, +v.master));
    repairList.st.picked.clear();
    then?.();
    refresh();
    toast('ok', 'Мастер назначен', `${masterName(+v.master)}: ${plural(list.length, 'заявка', 'заявки', 'заявок')}`);
  },
});
