/* Clients: list and profile */
const repairsOf = (c) => REPAIRS.filter((r) => r.client === c.id);
const spentBy = (c) => repairsOf(c).reduce((s, r) => s + paid(r), 0);
const lastVisit = (c) => Math.max(0, ...repairsOf(c).map((r) => +r.created));
const isRegular = (c) => repairsOf(c).filter((r) => r.status === 'done').length >= 3;
const hasOpen = (c) => repairsOf(c).some(isOpen);

const clientList = makeList({
  items: () => CLIENTS,
  tabsLabel: 'Client repairs',
  tabs: [['all', 'All', () => true], ['open', 'With open repairs', hasOpen], ['idle', 'No open repairs', (c) => !hasOpen(c)]],
  placeholder: 'Search by name, phone or email…',
  text: (c) => `${c.name} ${c.phone} ${c.email}`,
  sort: 4,
  columns: [
    { name: 'Client', sort: (c) => c.name, cell: (c) => `<div class="cell"><span class="avatar avatar--sq">${initials(c.name)}</span><a class="two" href="#/clients/${c.id}"><b>${esc(c.name)}</b><span>${esc(c.phone)}</span></a></div>` },
    { name: 'Label', cell: (c) => (isRegular(c) ? '<span class="tag is-indigo">Regular</span>' : '—') },
    { name: 'Source', sort: (c) => c.source, cell: (c) => esc(c.source) },
    { name: 'Repairs', cls: 'num', sort: (c) => repairsOf(c).length, cell: (c) => repairsOf(c).length },
    { name: 'Last visit', sort: lastVisit, cell: (c) => (lastVisit(c) ? day(new Date(lastVisit(c))) : '—') },
    { name: 'Paid', cls: 'num', sort: spentBy, cell: (c) => (spentBy(c) ? `<span class="strong">${money(spentBy(c))}</span>` : '—') },
  ],
  none: { icon: 'users', title: 'Clients will appear here', text: 'A client is added automatically when you create their first repair.', button: `<button class="btn btn--primary" data-act="newRepair">${ic('plus')}New repair</button>` },
});
const ClientsView = (params) => ({
  title: 'Clients', nav: 'clients',
  html: head('Clients', 'Everyone who has brought in a device.', `<button class="btn" data-act="exportClients">${ic('download')}Export</button>`) + clientList.html(),
  mount: () => clientList.mount(params.get('state') ?? ''), redraw: clientList.draw,
});
ACT.exportClients = () => saveCsv('clients.csv', [['Name', 'Phone', 'Email', 'Source', 'Repairs', 'Paid'], ...clientList.rows().map((c) => [c.name, c.phone, c.email, c.source, repairsOf(c).length, spentBy(c)])]);

const ClientView = (id) => {
  const c = byId(CLIENTS, id);
  if (!c) return NotFoundView('Client not found', 'Check the link or find the client by phone.', '#/clients', 'Go to clients', 'clients');
  let all = false;
  const draw = () => keepFocus(() => {
    const list = [...repairsOf(c)].sort((a, b) => b.id - a.id), done = list.filter((r) => r.status === 'done'), open = list.filter(isOpen);
    const debt = open.reduce((s, r) => s + Math.max(0, total(r) - paid(r)), 0), shown = all ? list : list.slice(0, 6);
    const devices = [...new Set(list.map((r) => r.device))];
    $('#client').innerHTML = `<div class="profile__bar">${menuButton}<a class="back" href="#/clients">${ic('arrowLeft')}Back to clients</a></div>
    <div class="profile">
      <section class="hero"><div class="hero__top">
          <div class="row" style="gap:14px"><span class="avatar">${initials(c.name)}</span><div><h1 tabindex="-1">${esc(c.name)}</h1><p class="muted">${list.length ? 'Client since ' + day(new Date(Math.min(...list.map((r) => +r.created)))) : 'No repairs yet'}</p></div></div>
          ${isRegular(c) || open.length ? `<div class="row wrap">${isRegular(c) ? '<span class="tag is-indigo">Regular</span>' : ''}${open.length ? `<span class="tag is-orange">${open.length} open</span>` : ''}</div>` : ''}
          <div class="row wrap"><button class="btn btn--dark" id="clientRepair" data-act="newRepair" data-client="${c.id}">${ic('plus')}New repair</button><a class="btn btn--dark" href="tel:${c.phone.replace(/[^+\d]/g, '')}">${ic('phone')}Call</a><button class="btn btn--dark" id="editClient" data-act="editClient" data-id="${c.id}">${ic('edit')}Edit</button></div>
        </div>
        <div class="hero__body">
          <span class="caps">Contacts</span>
          <div class="grid grid--4"><div class="tile"><span>Phone</span><b>${esc(c.phone)}</b></div><div class="tile"><span>Email</span><b style="overflow-wrap:anywhere">${esc(c.email) || '—'}</b></div></div>
          ${c.note ? `<div class="note">${ic('info')}<span>${esc(c.note)}</span></div>` : ''}
          <span class="caps">Source</span>
          <div class="block"><span class="icon-tile">${ic(c.source === 'Referral' ? 'thumbsUp' : c.source === 'Website' ? 'globe' : c.source === 'Maps' ? 'pin' : 'store')}</span><div class="two" style="align-content:center"><b>${c.source === '—' ? 'Not specified' : esc(c.source)}</b><span>${list.length ? 'First repair: ' + esc(list[list.length - 1].device) : 'No repairs'}</span></div></div>
          <span class="caps">Devices</span>
          ${devices.length ? `<div class="row wrap">${devices.map((d) => `<span class="tag">${esc(d)}</span>`).join('')}</div>` : '<p class="muted">—</p>'}
        </div></section>
      <div class="stack">
        <section class="balance"><dl><dt class="caps" style="color:var(--sort)">Total paid</dt><dd>${money(spentBy(c))}</dd></dl>
          <div class="tiles" style="margin-top:16px"><div class="tile"><span>Average order</span><b>${done.length ? money(done.reduce((s, r) => s + total(r), 0) / done.length) : '—'}</b></div><div class="tile"><span>Balance due</span><b>${debt ? money(debt) : '—'}</b></div></div></section>
        <section class="card card--round"><div class="card__head"><h2>Repairs</h2><span class="muted small">${list.length} total</span></div>
          ${list.length ? `<div class="lines">${shown.map((r) => `<a href="#/repairs/${r.id}"><span class="two"><b>${esc(r.device)}</b><span>${r.id}, ${esc(r.fault.toLowerCase())}, ${day(r.created)}</span></span>${badge(r)}</a>`).join('')}</div>` : '<p class="muted">The client’s repairs will appear here.</p>'}
          ${list.length > 6 ? `<div><button class="btn btn--sm" id="allRepairs" aria-expanded="${all}">${all ? 'Show less' : 'Show all'}</button></div>` : ''}</section>
      </div></div>`;
    if ($('#allRepairs')) $('#allRepairs').onclick = () => { all = !all; draw(); };
    renderIcons();
  });
  return { title: c.name, nav: 'clients', html: '<div id="client" style="display:contents"></div>', mount: draw, redraw: draw };
};
ACT.editClient = (el) => {
  const c = byId(CLIENTS, el.dataset.id), same = (v) => CLIENTS.find((x) => x !== c && phoneDigits(x.phone) === phoneDigits(v));
  const sources = [...new Set(['Website', 'Maps', 'Referral', 'Walk-in', c.source])].map((s) => [s, s === '—' ? 'Not specified' : s]);
  dialog({
    title: 'Edit client', submit: 'Save',
    body: `<div class="grid grid--4">${field({ id: 'name', label: 'Name', value: c.name })}${field({ id: 'phone', label: 'Phone', type: 'tel', value: c.phone })}${field({ id: 'email', label: 'Email', type: 'email', value: c.email, optional: true })}${field({ id: 'source', label: 'Source', options: sources, value: c.source })}</div>${field({ id: 'about', label: 'Note', type: 'area', value: c.note, optional: true })}`,
    rules: { name: need('Enter the client’s name'), phone: (v) => phoneRule(v) || (same(v) ? 'This number belongs to ' + same(v).name : ''), email: (v) => (!v || /^\S+@\S+\.\S+$/.test(v) ? '' : 'Check the email, it should look like anna@example.com') },
    onSubmit: (v) => { Object.assign(c, { name: v.name, phone: formatPhone(v.phone), email: v.email, source: v.source, note: v.about }); refresh(); toast('ok', 'Client saved', c.name); },
  });
};
