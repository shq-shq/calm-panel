/* Repair page: estimate, payment, progress, history */
let logOpen = false, estimateError = '', noteDraft = {};

const RepairView = (id) => {
  const r = byId(REPAIRS, id);
  if (!r) return NotFoundView('Repair #' + esc(id) + ' not found', 'Check the number or find the repair in the list.', '#/repairs', 'Go to repairs', 'repairs');
  return { title: 'Repair ' + r.id, nav: 'repairs', html: '<div id="card" style="display:contents"></div>', mount: () => { logOpen = false; estimateError = ''; drawCard(r); }, redraw: () => drawCard(r) };
};

const drawCard = (r) => keepFocus(() => {
  const c = client(r), s = STATUS[r.status], sum = total(r), debt = sum - paid(r), open = isOpen(r), editable = ['new', 'diag', 'approve', 'work'].includes(r.status);
  const pay = r.status === 'ready' && debt > 0;
  const main = !open ? '' : `<button class="btn btn--primary" id="next" data-act="${pay ? 'pay' : 'next'}" data-id="${r.id}">${ic(pay ? 'card' : s.icon)}${pay ? 'Take ' + money(debt) : s.act}</button>`;
  const events = [...r.log].reverse(), shown = logOpen ? events : events.slice(0, 5), prev = FLOW[FLOW.indexOf(r.status) - 1];
  $('#card').innerHTML = head(`Repair ${r.id} ${badge(r)}`, `Created ${stamp(r.created)} • ${r.closed ? 'closed ' + stamp(r.closed) : `due ${day(r.due)}${isLate(r) ? `, <span class="late">${plural(lateDays(r), 'day')} overdue</span>` : ''}`}`,
    (open ? `<button class="btn" id="editRepair" data-act="editRepair" data-id="${r.id}">${ic('edit')}Edit</button>` : '') + main,
    `<a class="back" href="#/repairs">${ic('arrowLeft')}Back to repairs</a>`) + `
  <div class="split">
    <div class="stack">
      <section class="card"><div class="card__head"><h2>${esc(r.device)}</h2>${r.urgent ? '<span class="tag is-orange">Urgent</span>' : ''}<span class="tag">${r.type}</span></div>
        <dl class="kv"><div><dt>Issue</dt><dd>${esc(r.fault)}</dd></div><div><dt>Accessories</dt><dd>${esc(r.kit)}</dd></div>${r.status === 'done' ? `<div><dt>Warranty until</dt><dd>${day(new Date(+r.closed + SHOP.warranty * DAY))}</dd></div>` : ''}</dl></section>
      <section class="panel"><div class="panel__head"><h2>Estimate</h2>${editable ? `<button class="btn btn--sm" id="addLine" data-act="addLine" data-id="${r.id}" ${estimateError ? 'aria-describedby="estErr"' : ''}>${ic('plus')}Add</button>` : ''}</div>
        ${estimateError ? `<p class="error panel__msg" id="estErr" role="alert">${estimateError}</p>` : ''}
        ${r.lines.length ? `<div class="table-wrap"><table class="table table--plain"><thead><tr><th>Work or part</th><th class="num">Qty</th><th class="num">Price</th><th class="num">Amount</th>${editable ? '<th class="fit"><span class="sr-only">Actions</span></th>' : ''}</tr></thead>
          <tbody>${r.lines.map((l, i) => `<tr><td><div class="two"><b>${esc(l.name)}</b><span>${l.kind === 'part' ? 'Part, ' + esc(l.sku) : 'Work'}</span></div></td><td class="num">${l.qty}</td><td class="num">${money(l.price)}</td><td class="num"><span class="strong">${money(l.price * l.qty)}</span></td>${editable ? `<td><button class="icon-btn" data-act="dropLine" data-id="${r.id}" data-line="${i}" aria-label="Remove from estimate: ${esc(l.name)}">${ic('trash')}</button></td>` : ''}</tr>`).join('')}</tbody>
          <tfoot><tr><td colspan="3">Total</td><td class="num">${money(sum)}</td>${editable ? '<td></td>' : ''}</tr></tfoot></table></div>`
    : `<div class="note">${ic('info')}<span>${open ? 'Add work and parts to send the client an estimate.' : 'No estimate was made.'}</span></div>`}</section>
      <section class="card"><div class="card__head"><h2>History</h2></div>
        <form class="row" id="noteForm"><label class="sr-only" for="note">Note</label><input class="input" id="note" placeholder="Note for colleagues" autocomplete="off" value="${esc(noteDraft[r.id] ?? '')}"><button class="btn">Add</button></form>
        <ul class="log">${shown.map((e) => `<li><time>${stamp(e.at)}</time><div>${esc(e.text)}</div></li>`).join('')}</ul>
        ${events.length > 5 ? `<div><button class="btn btn--sm" id="logMore" aria-expanded="${logOpen}">${logOpen ? 'Show less' : `Show all (${events.length})`}</button></div>` : ''}</section>
    </div>
    <div class="stack">
      <section class="card"><div class="card__head"><h2>Progress</h2></div>
        <dl class="kv"><div><dt>Technician</dt><dd>${open ? `<button class="link" id="setMaster" data-act="setMaster" data-id="${r.id}">${r.master ? esc(master(r).name) : 'Assign'}</button>` : r.master ? esc(master(r).name) : '—'}</dd></div>
          <div><dt>Status</dt><dd>${s.name}</dd></div><div><dt>Next</dt><dd>${open ? STATUS[s.next].name : '—'}</dd></div></dl>
        ${open ? `<div class="row wrap">${prev ? `<button class="btn btn--sm" id="stepBack" data-act="stepBack" data-id="${r.id}">${ic('undo')}Back to “${STATUS[prev].name}”</button>` : ''}<button class="btn btn--sm btn--danger" id="cancelRepair" data-act="cancelRepair" data-id="${r.id}">${ic('ban')}Cancel repair</button></div>` : ''}</section>
      <section class="card"><div class="card__head"><h2>Payment</h2>${!sum && !paid(r) ? '' : r.status === 'cancel' ? (paid(r) > 0 ? '<span class="tag is-red">Refund due</span>' : '') : debt <= 0 ? '<span class="tag is-green">Paid</span>' : paid(r) ? '<span class="tag is-orange">Partly paid</span>' : '<span class="tag">Unpaid</span>'}</div>
        <dl class="kv"><div><dt>Estimate</dt><dd>${sum ? money(sum) : '—'}</dd></div>${r.payments.map((p) => `<div><dt>${p.sum < 0 ? 'Refund' : 'Payment'} ${stamp(p.at)}, ${p.way}</dt><dd>${money(p.sum)}</dd></div>`).join('')}
          <div><dt>${r.status === 'cancel' || debt < 0 ? 'To refund' : 'Balance due'}</dt><dd class="strong">${r.status === 'cancel' ? money(paid(r)) : money(Math.abs(debt))}</dd></div></dl>
        ${open && debt > 0 && !pay ? `<div><button class="btn btn--sm" id="payBtn" data-act="pay" data-id="${r.id}">${ic('card')}Take payment</button></div>` : ''}
        ${(r.status === 'cancel' && paid(r) > 0) || (open && debt < 0) ? `<div><button class="btn btn--sm" id="refundBtn" data-act="refund" data-id="${r.id}">${ic('undo')}Issue refund</button></div>` : ''}</section>
      <section class="card"><div class="card__head"><span class="avatar">${initials(c.name)}</span><h2><a class="link" href="#/clients/${c.id}">${esc(c.name)}</a></h2></div>
        <dl class="kv"><div><dt>Phone</dt><dd><a class="link" href="tel:${c.phone.replace(/[^+\d]/g, '')}">${esc(c.phone)}</a></dd></div><div><dt>Email</dt><dd>${c.email || '—'}</dd></div><div><dt>Total repairs</dt><dd>${REPAIRS.filter((x) => x.client === c.id).length}</dd></div></dl>
        ${c.note ? `<div class="note">${ic('info')}<span>${esc(c.note)}</span></div>` : ''}</section>
    </div>
  </div>`;
  $('#note').oninput = (e) => { noteDraft[r.id] = e.target.value; };
  $('#noteForm').onsubmit = (e) => {
    e.preventDefault();
    const text = $('#note').value.trim();
    if (!text) return $('#note').focus();
    log(r, 'Note: ' + text); noteDraft[r.id] = ''; drawCard(r); $('#note').focus();
  };
  const more = $('#logMore');
  if (more) more.onclick = () => { logOpen = !logOpen; drawCard(r); };
  renderIcons();
});

const of = (el) => byId(REPAIRS, el.dataset.id);
ACT.setMaster = (el) => assign([of(el)]);

ACT.next = (el) => {
  const r = of(el);
  if (r.status === 'new' && !r.master) return assign([r], 0, () => moveOn(r));
  if (r.status === 'diag' && !r.lines.length) { estimateError = 'The estimate is empty. Add at least one work item or part.'; drawCard(r); return $('#addLine').focus(); }
  moveOn(r);
  refresh();
};
const moveOn = (r) => {
  r.status = STATUS[r.status].next;
  const sms = { approve: NOTIFY.approve, ready: NOTIFY.ready }[r.status] ? ', client notified by SMS' : '';
  log(r, { diag: 'Diagnosis started', approve: 'Estimate for ' + money(total(r)) + ' awaiting approval', work: 'Client approved, repair started', ready: 'Repair finished', done: 'Device handed over' }[r.status] + sms);
  if (r.status === 'done') r.closed = NOW;
  toast('ok', `Repair ${r.id}: ${STATUS[r.status].name.toLowerCase()}`, sms ? 'The client will get an SMS' : '');
};
ACT.stepBack = (el) => {
  const r = of(el);
  r.status = FLOW[FLOW.indexOf(r.status) - 1];
  log(r, 'Status moved back to “' + STATUS[r.status].name + '”');
  refresh();
  toast('info', `Repair ${r.id}: ${STATUS[r.status].name.toLowerCase()}`);
};

ACT.cancelRepair = (el) => cancelRepair(of(el));
const cancelRepair = (r) => dialog({
  title: `Cancel repair ${r.id}?`, cls: 'modal--sm', danger: true, submit: 'Cancel repair', cancel: 'Keep repair',
  text: `${esc(r.device)}, ${esc(client(r).name)}. A canceled repair can’t be reopened. Parts from the estimate go back to stock.${paid(r) > 0 ? ` You will need to refund ${money(paid(r))} to the client.` : ''}`,
  onSubmit: () => {
    r.lines.forEach((l) => { if (l.kind === 'part') PARTS.find((p) => p.sku === l.sku).stock += l.qty; });
    r.status = 'cancel'; r.closed = NOW;
    log(r, 'Repair canceled');
    refresh();
    toast('ok', 'Repair canceled', '#' + r.id);
  },
});

ACT.addLine = (el) => {
  const r = of(el), fit = (p) => (p.type === r.type ? 0 : 1);
  const parts = [...PARTS].sort((a, b) => fit(a) - fit(b)).map((p) => [p.sku, `${p.name}, ${money(p.price)}, ${p.stock ? pcs(p.stock) : 'out of stock'}`]);
  const isWork = (v) => v.kind === 'work';
  dialog({
    title: 'Add to estimate', submit: 'Add',
    body: `<div class="row" role="radiogroup" aria-label="What to add" style="gap:20px"><label class="row"><input class="check" type="radio" name="kind" value="work" checked> Work</label><label class="row"><input class="check" type="radio" name="kind" value="part"> Part from stock</label></div>
      <div class="grid" data-for="work">${field({ id: 'name', label: 'Work', attrs: 'placeholder="e.g. Display replacement"' })}<div class="tiles">${field({ id: 'price', label: 'Price, $', attrs: 'inputmode="numeric" placeholder="0"' })}</div></div>
      <div class="grid" data-for="part" hidden>${field({ id: 'sku', label: 'Part', options: parts })}<div class="tiles">${field({ id: 'qty', label: 'Quantity', value: 1, attrs: 'inputmode="numeric"' })}</div></div>`,
    rules: {
      name: (v, all) => (isWork(all) && !v ? 'Enter the work name' : ''),
      price: (v, all) => (isWork(all) && !(parseSum(v) > 0) ? 'The price must be more than 0' : ''),
      qty: (v, all) => { if (isWork(all)) return ''; const n = Number(v), left = PARTS.find((p) => p.sku === all.sku).stock; return !Number.isInteger(n) || n < 1 ? 'Enter a whole number, at least 1' : n > left ? (left ? `Only ${pcs(left)} in stock` : 'Out of stock. Receive a delivery in Parts') : ''; },
    },
    onOpen: (form) => form.addEventListener('change', (e) => {
      if (e.target.name === 'kind') form.querySelectorAll('[data-for]').forEach((b) => { b.hidden = b.dataset.for !== e.target.value; });
      if (e.target.name === 'sku') showError(form, 'qty', '');
    }),
    onSubmit: (v) => {
      if (isWork(v)) r.lines.push({ kind: 'work', name: v.name, price: Math.round(parseSum(v.price)), qty: 1 });
      else {
        const p = PARTS.find((x) => x.sku === v.sku), same = r.lines.find((l) => l.sku === p.sku && l.price === p.price);
        p.stock -= +v.qty;
        same ? (same.qty += +v.qty) : r.lines.push({ kind: 'part', sku: p.sku, name: p.name, price: p.price, qty: +v.qty });
      }
      estimateError = '';
      log(r, 'Added to estimate: ' + (isWork(v) ? v.name : PARTS.find((x) => x.sku === v.sku).name + ', ' + pcs(+v.qty)));
      refresh();
    },
  });
};
ACT.dropLine = (el) => {
  const r = of(el), [l] = r.lines.splice(+el.dataset.line, 1);
  if (l.kind === 'part') PARTS.find((p) => p.sku === l.sku).stock += l.qty;
  log(r, 'Removed from estimate: ' + l.name);
  refresh();
  toast('info', 'Removed from estimate', l.name + (l.kind === 'part' ? ', returned to stock' : ''));
  $('#addLine')?.focus({ preventScroll: true });
};

const WAYS = ['Card', 'Bank transfer', 'Cash'].map((w) => [w, w]);
ACT.pay = (el) => {
  const r = of(el), debt = total(r) - paid(r);
  dialog({
    title: `Payment for repair ${r.id}`, cls: 'modal--sm', submit: 'Take payment',
    body: field({ id: 'sum', label: 'Amount, $', value: debt.toLocaleString('en-US'), attrs: 'inputmode="numeric"', hint: 'Balance due ' + money(debt) }) + field({ id: 'way', label: 'Method', options: WAYS }),
    rules: { sum: (v) => (!(parseSum(v) > 0) ? 'The amount must be more than 0' : parseSum(v) > debt ? 'More than the balance due, ' + money(debt) : '') },
    onSubmit: (v) => {
      const sum = Math.round(parseSum(v.sum));
      r.payments.push({ at: NOW, sum, way: v.way });
      log(r, `Payment ${money(sum)}, ${v.way}`);
      refresh();
      toast('ok', 'Payment taken', `${money(sum)} for repair ${r.id}`);
    },
  });
};
ACT.refund = (el) => {
  const r = of(el), sum = r.status === 'cancel' ? paid(r) : paid(r) - total(r);
  dialog({
    title: `Refund ${money(sum)}?`, cls: 'modal--sm', danger: true, submit: 'Issue refund', text: `${esc(client(r).name)}, repair ${r.id}. A refund can’t be undone.`,
    body: field({ id: 'way', label: 'Method', options: WAYS }),
    onSubmit: (v) => { r.payments.push({ at: NOW, sum: -sum, way: v.way }); log(r, `Refund ${money(sum)}, ${v.way}`); refresh(); toast('ok', 'Refund issued', money(sum)); },
  });
};
ACT.editRepair = (el) => {
  const r = of(el);
  dialog({
    title: `Edit repair ${r.id}`, submit: 'Save',
    body: `<div class="grid grid--4">${field({ id: 'device', label: 'Model', value: r.device })}${field({ id: 'type', label: 'Type', options: TYPES.map((t) => [t, t]), value: r.type })}</div>${field({ id: 'fault', label: 'Issue', type: 'area', value: r.fault })}
      <div class="grid grid--4">${field({ id: 'kit', label: 'Accessories', value: r.kit === '—' ? '' : r.kit, optional: true })}${field({ id: 'due', label: 'Due', type: 'date', value: isoDay(r.due) })}</div>
      <label class="row"><input class="check" type="checkbox" name="urgent" ${r.urgent ? 'checked' : ''}> Urgent repair</label>`,
    rules: { device: need('Enter the device model'), fault: need('Describe the issue'), due: (v) => (!v ? 'Choose a date' : v < isoDay(NOW) && v !== isoDay(r.due) ? 'The due date can’t be in the past' : '') },
    onSubmit: (v) => {
      const [y, m, d] = v.due.split('-').map(Number), due = new Date(y, m - 1, d, 19);
      if (isoDay(due) !== isoDay(r.due)) log(r, `Due date moved: ${day(r.due)} → ${day(due)}`);
      Object.assign(r, { device: v.device, type: v.type, fault: v.fault, kit: v.kit || '—', due, urgent: v.urgent });
      refresh();
      toast('ok', 'Repair saved', '#' + r.id);
    },
  });
};
