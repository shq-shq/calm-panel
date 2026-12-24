/* Клиенты: список и профиль */
const repairsOf = (c) => REPAIRS.filter((r) => r.client === c.id);
const spentBy = (c) => repairsOf(c).reduce((s, r) => s + paid(r), 0);
const lastVisit = (c) => Math.max(0, ...repairsOf(c).map((r) => +r.created));
const isRegular = (c) => repairsOf(c).filter((r) => r.status === 'done').length >= 3;
const hasOpen = (c) => repairsOf(c).some(isOpen);

const clientList = makeList({
  items: () => CLIENTS,
  tabsLabel: 'Заявки клиента',
  tabs: [['all', 'Все', () => true], ['open', 'Есть открытая заявка', hasOpen], ['idle', 'Нет открытых', (c) => !hasOpen(c)]],
  placeholder: 'Поиск по имени, телефону или почте…',
  text: (c) => `${c.name} ${c.phone} ${c.email}`,
  sort: 4,
  columns: [
    { name: 'Клиент', sort: (c) => c.name, cell: (c) => `<div class="cell"><span class="avatar avatar--sq">${initials(c.name)}</span><a class="two" href="#/clients/${c.id}"><b>${esc(c.name)}</b><span>${esc(c.phone)}</span></a></div>` },
    { name: 'Признак', cell: (c) => (isRegular(c) ? '<span class="tag is-indigo">Постоянный</span>' : '—') },
    { name: 'Откуда узнал', sort: (c) => c.source, cell: (c) => esc(c.source) },
    { name: 'Заявок', cls: 'num', sort: (c) => repairsOf(c).length, cell: (c) => repairsOf(c).length },
    { name: 'Последняя', sort: lastVisit, cell: (c) => (lastVisit(c) ? day(new Date(lastVisit(c))) : '—') },
    { name: 'Оплачено', cls: 'num', sort: spentBy, cell: (c) => (spentBy(c) ? `<span class="strong">${money(spentBy(c))}</span>` : '—') },
  ],
  none: { icon: 'users', title: 'Здесь появятся клиенты', text: 'Клиент добавляется сам, когда вы принимаете первую заявку.', button: `<button class="btn btn--primary" data-act="newRepair">${ic('plus')}Новая заявка</button>` },
});
const ClientsView = (params) => ({
  title: 'Клиенты', nav: 'clients',
  html: head('Клиенты', 'Все, кто приносил технику в ремонт.', `<button class="btn" data-act="exportClients">${ic('download')}Экспорт</button>`) + clientList.html(),
  mount: () => clientList.mount(params.get('state') ?? ''), redraw: clientList.draw,
});
ACT.exportClients = () => saveCsv('klienty.csv', [['Имя', 'Телефон', 'Почта', 'Откуда узнал', 'Заявок', 'Оплачено'], ...clientList.rows().map((c) => [c.name, c.phone, c.email, c.source, repairsOf(c).length, spentBy(c)])]);

const ClientView = (id) => {
  const c = byId(CLIENTS, id);
  if (!c) return NotFoundView('Такого клиента нет', 'Проверьте ссылку или найдите клиента по телефону.', '#/clients', 'К клиентам', 'clients');
  let all = false;
  const draw = () => keepFocus(() => {
    const list = [...repairsOf(c)].sort((a, b) => b.id - a.id), done = list.filter((r) => r.status === 'done'), open = list.filter(isOpen);
    const debt = open.reduce((s, r) => s + Math.max(0, total(r) - paid(r)), 0), shown = all ? list : list.slice(0, 6);
    const devices = [...new Set(list.map((r) => r.device))];
    $('#client').innerHTML = `<div class="profile__bar">${menuButton}<a class="back" href="#/clients">${ic('arrowLeft')}Назад к клиентам</a></div>
    <div class="profile">
      <section class="hero"><div class="hero__top">
          <div class="row" style="gap:14px"><span class="avatar">${initials(c.name)}</span><div><h1 tabindex="-1">${esc(c.name)}</h1><p class="muted">${list.length ? 'Клиент с ' + day(new Date(Math.min(...list.map((r) => +r.created)))) : 'Заявок ещё не было'}</p></div></div>
          ${isRegular(c) || open.length ? `<div class="row wrap">${isRegular(c) ? '<span class="tag is-indigo">Постоянный</span>' : ''}${open.length ? `<span class="tag is-orange">В работе: ${open.length}</span>` : ''}</div>` : ''}
          <div class="row wrap"><button class="btn btn--dark" id="clientRepair" data-act="newRepair" data-client="${c.id}">${ic('plus')}Новая заявка</button><a class="btn btn--dark" href="tel:${c.phone.replace(/[^+\d]/g, '')}">${ic('phone')}Позвонить</a><button class="btn btn--dark" id="editClient" data-act="editClient" data-id="${c.id}">${ic('edit')}Изменить</button></div>
        </div>
        <div class="hero__body">
          <span class="caps">Контакты</span>
          <div class="grid grid--4"><div class="tile"><span>Телефон</span><b>${esc(c.phone)}</b></div><div class="tile"><span>Почта</span><b style="overflow-wrap:anywhere">${esc(c.email) || '—'}</b></div></div>
          ${c.note ? `<div class="note">${ic('info')}<span>${esc(c.note)}</span></div>` : ''}
          <span class="caps">Откуда пришёл</span>
          <div class="block"><span class="icon-tile">${ic(c.source === 'Рекомендация' ? 'thumbsUp' : c.source === 'Сайт' ? 'globe' : c.source === 'Карты' ? 'pin' : 'store')}</span><div class="two" style="align-content:center"><b>${c.source === '—' ? 'Не указано' : esc(c.source)}</b><span>${list.length ? 'Первая заявка: ' + esc(list[list.length - 1].device) : 'Заявок нет'}</span></div></div>
          <span class="caps">Техника</span>
          ${devices.length ? `<div class="row wrap">${devices.map((d) => `<span class="tag">${esc(d)}</span>`).join('')}</div>` : '<p class="muted">—</p>'}
        </div></section>
      <div class="stack">
        <section class="balance"><dl><dt class="caps" style="color:var(--sort)">Оплачено всего</dt><dd>${money(spentBy(c))}</dd></dl>
          <div class="tiles" style="margin-top:16px"><div class="tile"><span>Средний чек</span><b>${done.length ? money(done.reduce((s, r) => s + total(r), 0) / done.length) : '—'}</b></div><div class="tile"><span>Осталось оплатить</span><b>${debt ? money(debt) : '—'}</b></div></div></section>
        <section class="card card--round"><div class="card__head"><h2>Заявки</h2><span class="muted small">Всего ${list.length}</span></div>
          ${list.length ? `<div class="lines">${shown.map((r) => `<a href="#/repairs/${r.id}"><span class="two"><b>${esc(r.device)}</b><span>${r.id}, ${esc(r.fault.toLowerCase())}, ${day(r.created)}</span></span>${badge(r)}</a>`).join('')}</div>` : '<p class="muted">Здесь появятся заявки клиента.</p>'}
          ${list.length > 6 ? `<div><button class="btn btn--sm" id="allRepairs" aria-expanded="${all}">${all ? 'Свернуть' : 'Показать все'}</button></div>` : ''}</section>
      </div></div>`;
    if ($('#allRepairs')) $('#allRepairs').onclick = () => { all = !all; draw(); };
    renderIcons();
  });
  return { title: c.name, nav: 'clients', html: '<div id="client" style="display:contents"></div>', mount: draw, redraw: draw };
};
ACT.editClient = (el) => {
  const c = byId(CLIENTS, el.dataset.id), same = (v) => CLIENTS.find((x) => x !== c && x.phone.replace(/\D/g, '') === v.replace(/\D/g, '').replace(/^8/, '7'));
  const sources = [...new Set(['Сайт', 'Карты', 'Рекомендация', 'Вывеска', c.source])].map((s) => [s, s === '—' ? 'Не указано' : s]);
  dialog({
    title: 'Изменить клиента', submit: 'Сохранить',
    body: `<div class="grid grid--4">${field({ id: 'name', label: 'Имя', value: c.name })}${field({ id: 'phone', label: 'Телефон', type: 'tel', value: c.phone })}${field({ id: 'email', label: 'Почта', type: 'email', value: c.email, optional: true })}${field({ id: 'source', label: 'Откуда узнал', options: sources, value: c.source })}</div>${field({ id: 'about', label: 'Заметка', type: 'area', value: c.note, optional: true })}`,
    rules: { name: need('Введите имя клиента'), phone: (v) => phoneRule(v) || (same(v) ? 'Этот телефон у клиента ' + same(v).name : ''), email: (v) => (!v || /^\S+@\S+\.\S+$/.test(v) ? '' : 'Проверьте почту, нужен вид anna@example.com') },
    onSubmit: (v) => { Object.assign(c, { name: v.name, phone: v.phone, email: v.email, source: v.source, note: v.about }); refresh(); toast('ok', 'Клиент сохранён', c.name); },
  });
};
