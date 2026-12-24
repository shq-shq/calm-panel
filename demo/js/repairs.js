/* Repairs: status rules and the list */
const STATUS = {
  new: { name: 'New', color: 'purple', next: 'diag', act: 'Start diagnosis', icon: 'play' },
  diag: { name: 'Diagnosis', color: '', next: 'approve', act: 'Send estimate', icon: 'send' },
  approve: { name: 'Awaiting approval', color: 'orange', next: 'work', act: 'Client approved', icon: 'check' },
  work: { name: 'In repair', color: '', next: 'ready', act: 'Repair finished', icon: 'check' },
  ready: { name: 'Ready for pickup', color: 'green', next: 'done', act: 'Hand over to client', icon: 'ok' },
  done: { name: 'Picked up', color: '' },
  cancel: { name: 'Canceled', color: 'red' },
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
const masterOptions = (current) => [['', 'Unassigned'], ...MASTERS.filter((m) => m.on || m.id === current).map((m) => [m.id, `${m.name}, ${loadOf(m)} of ${m.limit}${m.on ? '' : ', not accepting'}`])];
const setMaster = (r, id) => {
  if (r.master === id) return;
  r.master = id;
  log(r, id ? 'Assigned to ' + master(r).name : 'Technician removed');
};

const filters = { masters: new Set(), types: new Set(), late: false, urgent: false, min: '', max: '' };
const passes = (r, f) => (!f.masters.size || f.masters.has(r.master ?? 0)) && (!f.types.size || f.types.has(r.type))
  && (!f.late || isLate(r)) && (!f.urgent || r.urgent) && (!f.min || total(r) >= f.min) && (!f.max || total(r) <= f.max);
const clearFilters = () => Object.assign(filters, { masters: new Set(), types: new Set(), late: false, urgent: false, min: '', max: '' });
const masterName = (id) => (id ? byId(MASTERS, id).name : 'Unassigned');

const repairList = makeList({
  items: () => REPAIRS,
  tabsLabel: 'Status',
  tabs: [['all', 'All', () => true], ...Object.entries(STATUS).map(([k, s]) => [k, s.name, (r) => r.status === k])],
  placeholder: 'Search by number, client, phone or device…',
  text: (r) => `${r.id} ${client(r).name} ${client(r).phone} ${r.device} ${r.fault}`,
  filter: (r) => passes(r, filters),
  clear: clearFilters,
  chips: () => [
    ...[...filters.masters].map((id) => ({ label: masterName(id), off: () => filters.masters.delete(id) })),
    ...[...filters.types].map((t) => ({ label: t, off: () => filters.types.delete(t) })),
    ...(filters.late ? [{ label: 'Overdue', off: () => { filters.late = false; } }] : []),
    ...(filters.urgent ? [{ label: 'Urgent', off: () => { filters.urgent = false; } }] : []),
    ...(filters.min ? [{ label: 'From ' + money(filters.min), off: () => { filters.min = ''; } }] : []),
    ...(filters.max ? [{ label: 'Up to ' + money(filters.max), off: () => { filters.max = ''; } }] : []),
  ],
  tools: `<button class="icon-btn icon-btn--box" id="filterBtn" data-act="repairFilters" aria-label="Filters">${ic('sliders')}</button>`,
  kpi: () => {
    const n = (f) => REPAIRS.filter(f).length, late = n(isLate), wait = n((r) => r.status === 'approve'), ready = REPAIRS.filter((r) => r.status === 'ready');
    return [
      ['Unassigned', n((r) => isOpen(r) && !r.master), 'need a technician'],
      ['Awaiting approval', wait, 'call the clients', wait ? 'orange-text' : ''],
      ['Overdue', late, 'past the due date', late ? 'red' : ''],
      ['Ready for pickup', ready.length, money(ready.reduce((s, r) => s + total(r) - paid(r), 0)) + ' to collect', ready.length ? 'green-text' : ''],
    ];
  },
  select: {
    label: (r) => 'Select repair ' + r.id,
    bar: `<button class="btn btn--dark" id="bulkAssign" data-act="bulkAssign">${ic('user')}Assign technician</button><button class="btn btn--dark" data-act="bulkExport">${ic('download')}Export</button>`,
  },
  columns: [
    { name: 'Number', sort: (r) => r.id, fit: true, cell: (r) => `<a class="link mono" href="#/repairs/${r.id}">${r.id}</a>${r.urgent ? `<span class="flag" title="Urgent">${ic('flag', 14)}<span class="sr-only">Urgent</span></span>` : ''}` },
    { name: 'Client', sort: (r) => client(r).name, cell: (r) => `<a class="two" href="#/repairs/${r.id}"><b>${esc(client(r).name)}</b><span>${esc(client(r).phone)}</span></a>` },
    { name: 'Device', sort: (r) => r.device, cell: (r) => `<div class="two"><b>${esc(r.device)}</b><span>${esc(r.fault)}</span></div>` },
    { name: 'Technician', sort: (r) => (r.master ? master(r).name : ''), cell: (r) => (r.master ? esc(master(r).name) : '—') },
    { name: 'Total', cls: 'num', sort: total, cell: (r) => (r.lines.length ? `<span class="strong">${money(total(r))}</span>` : '—') },
    { name: 'Status', cell: badge },
    { name: 'Due', sort: (r) => +r.due, cell: (r) => `<div class="two"><b class="${isLate(r) ? 'late' : ''}">${day(r.due)}</b><span class="${isLate(r) ? 'late' : ''}">${isLate(r) ? plural(lateDays(r), 'day') + ' overdue' : r.closed ? 'closed ' + day(r.closed) : r.status === 'ready' ? 'waiting for client' : lateDays(r) === 0 ? 'due today' : plural(-lateDays(r), 'day') + ' left'}</span></div>` },
    { name: '<span class="sr-only">Actions</span>', fit: true, cell: (r) => `<button class="icon-btn" data-menu="#repairMenu" data-row="${r.id}" data-fk="more-${r.id}" aria-haspopup="menu" aria-expanded="false" aria-label="Actions for repair ${r.id}">${ic('more')}</button>` },
  ],
  none: { icon: 'wrench', title: 'Repairs will appear here', text: 'Check in your first device: you’ll need a name, a phone number and a description of the issue.', button: `<button class="btn btn--primary" data-act="newRepair">${ic('plus')}New repair</button>` },
});

const RepairsView = (params) => {
  if (params.has('master')) { clearFilters(); filters.masters.add(+params.get('master')); }
  if (params.has('late')) { clearFilters(); filters.late = true; }
  if (params.has('master') || params.has('late')) { repairList.st.tab = 'all'; repairList.st.q = ''; }
  if (params.has('tab')) { clearFilters(); repairList.st.tab = params.get('tab') in STATUS ? params.get('tab') : 'all'; repairList.st.q = ''; }
  return {
    title: 'Repairs', nav: 'repairs',
    html: head('Repairs', 'Check-in, repair and pickup of devices.', `<button class="btn" data-act="exportRepairs">${ic('download')}Export</button><button class="btn btn--primary" id="newRepair" data-act="newRepair">${ic('plus')}New repair</button>`) + repairList.html(),
    mount: () => repairList.mount(params.get('state') ?? ''), redraw: repairList.draw,
  };
};

const repairCsv = (list) => saveCsv('repairs.csv', [['Number', 'Client', 'Phone', 'Device', 'Issue', 'Technician', 'Total', 'Status', 'Due'],
  ...list.map((r) => [r.id, client(r).name, client(r).phone, r.device, r.fault, r.master ? master(r).name : '', total(r), STATUS[r.status].name, day(r.due)])]);
ACT.exportRepairs = () => repairCsv(repairList.rows());
ACT.bulkExport = () => repairCsv(REPAIRS.filter((r) => repairList.st.picked.has(r.id)));

ACT.repairFilters = () => {
  const f = { ...filters, masters: new Set(filters.masters), types: new Set(filters.types) };
  const n = (test) => REPAIRS.filter(test).length;
  const box = (name, value, label, count, on) => `<label class="row"><input class="check" type="checkbox" name="${name}" value="${value}" ${on ? 'checked' : ''}><span>${label}</span><span class="muted">${count}</span></label>`;
  dialog({
    title: 'Filters', cls: 'drawer',
    body: `<div class="group" role="group" aria-label="Technician"><span class="caps">Technician</span>${[0, ...MASTERS.map((m) => m.id)].map((id) => box('m' + id, id, esc(masterName(id)), n((r) => (r.master ?? 0) === id), f.masters.has(id))).join('')}</div>
      <div class="group" role="group" aria-label="Device type"><span class="caps">Device type</span>${TYPES.map((t, i) => box('t' + i, t, t, n((r) => r.type === t), f.types.has(t))).join('')}</div>
      <div class="tiles">${field({ id: 'min', label: 'Total from, $', value: f.min, attrs: 'inputmode="numeric"' })}${field({ id: 'max', label: 'to, $', value: f.max, attrs: 'inputmode="numeric"' })}</div>
      <div class="group"><label class="row"><input class="toggle" type="checkbox" role="switch" name="late" ${f.late ? 'checked' : ''}><span>Overdue only</span></label><label class="row"><input class="toggle" type="checkbox" role="switch" name="urgent" ${f.urgent ? 'checked' : ''}><span>Urgent only</span></label></div>`,
    foot: '<button type="button" class="btn" id="filterReset">Reset</button><button class="btn btn--primary" id="filterGo"></button>',
    onOpen: (form) => {
      const read = () => {
        const v = values(form), num = (s) => (parseSum(s) > 0 ? parseSum(s) : '');
        f.masters = new Set([0, ...MASTERS.map((m) => m.id)].filter((id) => v['m' + id]));
        f.types = new Set(TYPES.filter((t, i) => v['t' + i]));
        Object.assign(f, { late: v.late, urgent: v.urgent, min: num(v.min), max: num(v.max) });
        $('#filterGo', form).textContent = 'Show ' + REPAIRS.filter((r) => passes(r, f)).length;
      };
      form.oninput = read;
      $('#filterReset', form).onclick = () => { [...form.elements].forEach((el) => { if (el.type === 'checkbox') el.checked = false; else if (el.name) el.value = ''; }); read(); };
      read();
    },
    onSubmit: () => { Object.assign(filters, f); repairList.st.tab = 'all'; repairList.reset(); repairList.draw(); },
  });
};

/* ---------- new repair ---------- */
ACT.newRepair = (el) => {
  const known = byId(CLIENTS, el.dataset.client ?? 0);
  const rules = { client: need('Enter the client’s name'), phone: phoneRule, device: need('Enter the device model'), fault: need('Describe the issue'), due: (v) => (!v ? 'Choose a date' : v < isoDay(NOW) ? 'The due date can’t be in the past' : '') };
  dialog({
    title: 'New repair', submit: 'Create repair', rules,
    body: `<div class="grid grid--4">${field({ id: 'client', label: 'Client', value: known?.name ?? '', attrs: 'list="clientNames" placeholder="e.g. Anna Sanders"' })}${field({ id: 'phone', label: 'Phone', type: 'tel', value: known?.phone ?? '', attrs: 'placeholder="+1 555 010 0001"' })}
      ${field({ id: 'type', label: 'Type', options: TYPES.map((t) => [t, t]) })}${field({ id: 'device', label: 'Model', attrs: 'placeholder="e.g. Orbita S7"' })}</div>
      <datalist id="clientNames">${CLIENTS.map((c) => `<option value="${esc(c.name)}">${c.phone}</option>`).join('')}</datalist>
      ${field({ id: 'fault', label: 'Issue', type: 'area', attrs: 'placeholder="In the client’s words"' })}
      <div class="grid grid--4">${field({ id: 'master', label: 'Technician', options: masterOptions() })}${field({ id: 'due', label: 'Due', type: 'date', value: isoDay(new Date(+NOW + SHOP.days * DAY)), attrs: `min="${isoDay(NOW)}"` })}</div>
      <label class="row"><input class="check" type="checkbox" name="urgent"> Urgent repair</label>`,
    onOpen: (form) => form.elements.client.addEventListener('change', (e) => {
      const same = CLIENTS.filter((c) => c.name === e.target.value.trim());
      if (same.length === 1 && !form.elements.phone.value) form.elements.phone.value = same[0].phone;
    }),
    onSubmit: (v) => {
      let c = CLIENTS.find((x) => phoneDigits(x.phone) === phoneDigits(v.phone));
      if (c && c.name.toLowerCase() !== v.client.toLowerCase()) return showError($('dialog[open] form'), 'phone', `This number belongs to ${c.name}`), $('#phone').focus(), false;
      if (!c) {
        c = { id: Math.max(...CLIENTS.map((x) => x.id)) + 1, name: v.client, phone: formatPhone(v.phone), email: '', source: '—', note: '' };
        CLIENTS.push(c);
      }
      const [y, m, d] = v.due.split('-').map(Number);
      const r = { id: Math.max(...REPAIRS.map((x) => x.id)) + 1, client: c.id, type: v.type, device: v.device, fault: v.fault, status: 'new', created: NOW, due: new Date(y, m - 1, d, 19), master: null, urgent: v.urgent, kit: '—', lines: [], payments: [], closed: null, log: [] };
      REPAIRS.push(r);
      log(r, 'Repair created' + (NOTIFY.accepted ? ', client notified by SMS' : ''));
      if (v.master) setMaster(r, +v.master);
      refresh();
      toastLink('ok', 'Repair created', `#${r.id}, ${r.device}`, '#/repairs/' + r.id, 'Open repair');
    },
  });
};

/* ---------- row menu and technician assignment ---------- */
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
  if (!list.length) return toast('warning', 'All selected repairs are closed', 'Only open repairs can be assigned to a technician');
  assign(list, repairList.st.picked.size - list.length);
};
const assign = (list, skipped = 0, then) => dialog({
  title: list.length === 1 ? `Technician for repair ${list[0].id}` : `Technician for ${plural(list.length, 'repair')}`, cls: 'modal--sm', submit: 'Assign',
  text: skipped ? `${plural(skipped, 'closed repair')} will stay unchanged.` : '',
  body: field({ id: 'master', label: 'Technician', options: masterOptions(list.length === 1 ? list[0].master : null), value: list.length === 1 ? list[0].master ?? '' : '', hint: 'Next to each name: current repairs and the limit' }),
  rules: { master: need('Choose a technician') },
  onSubmit: (v) => {
    list.forEach((r) => setMaster(r, +v.master));
    repairList.st.picked.clear();
    then?.();
    refresh();
    toast('ok', 'Technician assigned', `${masterName(+v.master)}: ${plural(list.length, 'repair')}`);
  },
});
