/* Карточка заявки: смета, оплата, ход работы, история */
let logOpen = false, estimateError = '', noteDraft = {};

const RepairView = (id) => {
  const r = byId(REPAIRS, id);
  if (!r) return NotFoundView('Заявки № ' + esc(id) + ' нет', 'Проверьте номер или найдите заявку в списке.', '#/repairs', 'К заявкам', 'repairs');
  return { title: 'Заявка ' + r.id, nav: 'repairs', html: '<div id="card" style="display:contents"></div>', mount: () => { logOpen = false; estimateError = ''; drawCard(r); }, redraw: () => drawCard(r) };
};

const drawCard = (r) => keepFocus(() => {
  const c = client(r), s = STATUS[r.status], sum = total(r), debt = sum - paid(r), open = isOpen(r), editable = ['new', 'diag', 'approve', 'work'].includes(r.status);
  const pay = r.status === 'ready' && debt > 0;
  const main = !open ? '' : `<button class="btn btn--primary" id="next" data-act="${pay ? 'pay' : 'next'}" data-id="${r.id}">${ic(pay ? 'card' : s.icon)}${pay ? 'Принять ' + money(debt) : s.act}</button>`;
  const events = [...r.log].reverse(), shown = logOpen ? events : events.slice(0, 5), prev = FLOW[FLOW.indexOf(r.status) - 1];
  $('#card').innerHTML = head(`Заявка ${r.id} ${badge(r)}`, `Принята ${stamp(r.created)} • ${r.closed ? 'закрыта ' + stamp(r.closed) : `срок ${day(r.due)}${isLate(r) ? `, <span class="late">просрочена на ${plural(lateDays(r), 'день', 'дня', 'дней')}</span>` : ''}`}`,
    (open ? `<button class="btn" id="editRepair" data-act="editRepair" data-id="${r.id}">${ic('edit')}Изменить</button>` : '') + main,
    `<a class="back" href="#/repairs">${ic('arrowLeft')}Назад к заявкам</a>`) + `
  <div class="split">
    <div class="stack">
      <section class="card"><div class="card__head"><h2>${esc(r.device)}</h2>${r.urgent ? '<span class="tag is-orange">Срочно</span>' : ''}<span class="tag">${r.type}</span></div>
        <dl class="kv"><div><dt>Что не работает</dt><dd>${esc(r.fault)}</dd></div><div><dt>Комплект</dt><dd>${esc(r.kit)}</dd></div>${r.status === 'done' ? `<div><dt>Гарантия до</dt><dd>${day(new Date(+r.closed + SHOP.warranty * DAY))}</dd></div>` : ''}</dl></section>
      <section class="panel"><div class="panel__head"><h2>Смета</h2>${editable ? `<button class="btn btn--sm" id="addLine" data-act="addLine" data-id="${r.id}" ${estimateError ? 'aria-describedby="estErr"' : ''}>${ic('plus')}Добавить</button>` : ''}</div>
        ${estimateError ? `<p class="error panel__msg" id="estErr" role="alert">${estimateError}</p>` : ''}
        ${r.lines.length ? `<div class="table-wrap"><table class="table table--plain"><thead><tr><th>Работа или запчасть</th><th class="num">Кол-во</th><th class="num">Цена</th><th class="num">Сумма</th>${editable ? '<th class="fit"><span class="sr-only">Действия</span></th>' : ''}</tr></thead>
          <tbody>${r.lines.map((l, i) => `<tr><td><div class="two"><b>${esc(l.name)}</b><span>${l.kind === 'part' ? 'Запчасть, ' + esc(l.sku) : 'Работа'}</span></div></td><td class="num">${l.qty}</td><td class="num">${money(l.price)}</td><td class="num"><span class="strong">${money(l.price * l.qty)}</span></td>${editable ? `<td><button class="icon-btn" data-act="dropLine" data-id="${r.id}" data-line="${i}" aria-label="Убрать из сметы: ${esc(l.name)}">${ic('trash')}</button></td>` : ''}</tr>`).join('')}</tbody>
          <tfoot><tr><td colspan="3">Итого</td><td class="num">${money(sum)}</td>${editable ? '<td></td>' : ''}</tr></tfoot></table></div>`
    : `<div class="note">${ic('info')}<span>${open ? 'Добавьте работы и запчасти, чтобы отправить смету клиенту.' : 'Смету не составляли.'}</span></div>`}</section>
      <section class="card"><div class="card__head"><h2>История</h2></div>
        <form class="row" id="noteForm"><label class="sr-only" for="note">Заметка</label><input class="input" id="note" placeholder="Заметка для коллег" autocomplete="off" value="${esc(noteDraft[r.id] ?? '')}"><button class="btn">Добавить</button></form>
        <ul class="log">${shown.map((e) => `<li><time>${stamp(e.at)}</time><div>${esc(e.text)}</div></li>`).join('')}</ul>
        ${events.length > 5 ? `<div><button class="btn btn--sm" id="logMore" aria-expanded="${logOpen}">${logOpen ? 'Свернуть' : `Показать все (${events.length})`}</button></div>` : ''}</section>
    </div>
    <div class="stack">
      <section class="card"><div class="card__head"><h2>Ход работы</h2></div>
        <dl class="kv"><div><dt>Мастер</dt><dd>${open ? `<button class="link" id="setMaster" data-act="setMaster" data-id="${r.id}">${r.master ? esc(master(r).name) : 'Назначить'}</button>` : r.master ? esc(master(r).name) : '—'}</dd></div>
          <div><dt>Статус</dt><dd>${s.name}</dd></div><div><dt>Дальше</dt><dd>${open ? STATUS[s.next].name : '—'}</dd></div></dl>
        ${open ? `<div class="row wrap">${prev ? `<button class="btn btn--sm" id="stepBack" data-act="stepBack" data-id="${r.id}">${ic('undo')}Вернуть: ${STATUS[prev].name.toLowerCase()}</button>` : ''}<button class="btn btn--sm btn--danger" id="cancelRepair" data-act="cancelRepair" data-id="${r.id}">${ic('ban')}Отменить заявку</button></div>` : ''}</section>
      <section class="card"><div class="card__head"><h2>Оплата</h2>${!sum && !paid(r) ? '' : r.status === 'cancel' ? (paid(r) > 0 ? '<span class="tag is-red">Нужен возврат</span>' : '') : debt <= 0 ? '<span class="tag is-green">Оплачено</span>' : paid(r) ? '<span class="tag is-orange">Частично</span>' : '<span class="tag">Не оплачено</span>'}</div>
        <dl class="kv"><div><dt>По смете</dt><dd>${sum ? money(sum) : '—'}</dd></div>${r.payments.map((p) => `<div><dt>${p.sum < 0 ? 'Возврат' : 'Оплата'} ${stamp(p.at)}, ${p.way}</dt><dd>${money(p.sum)}</dd></div>`).join('')}
          <div><dt>${r.status === 'cancel' || debt < 0 ? 'К возврату' : 'Осталось'}</dt><dd class="strong">${r.status === 'cancel' ? money(paid(r)) : money(Math.abs(debt))}</dd></div></dl>
        ${open && debt > 0 && !pay ? `<div><button class="btn btn--sm" id="payBtn" data-act="pay" data-id="${r.id}">${ic('card')}Принять оплату</button></div>` : ''}
        ${(r.status === 'cancel' && paid(r) > 0) || (open && debt < 0) ? `<div><button class="btn btn--sm" id="refundBtn" data-act="refund" data-id="${r.id}">${ic('undo')}Оформить возврат</button></div>` : ''}</section>
      <section class="card"><div class="card__head"><span class="avatar">${initials(c.name)}</span><h2><a class="link" href="#/clients/${c.id}">${esc(c.name)}</a></h2></div>
        <dl class="kv"><div><dt>Телефон</dt><dd><a class="link" href="tel:${c.phone.replace(/[^+\d]/g, '')}">${esc(c.phone)}</a></dd></div><div><dt>Почта</dt><dd>${c.email || '—'}</dd></div><div><dt>Заявок всего</dt><dd>${REPAIRS.filter((x) => x.client === c.id).length}</dd></div></dl>
        ${c.note ? `<div class="note">${ic('info')}<span>${esc(c.note)}</span></div>` : ''}</section>
    </div>
  </div>`;
  $('#note').oninput = (e) => { noteDraft[r.id] = e.target.value; };
  $('#noteForm').onsubmit = (e) => {
    e.preventDefault();
    const text = $('#note').value.trim();
    if (!text) return $('#note').focus();
    log(r, 'Заметка: ' + text); noteDraft[r.id] = ''; drawCard(r); $('#note').focus();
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
  if (r.status === 'diag' && !r.lines.length) { estimateError = 'Смета пустая. Добавьте хотя бы одну работу или запчасть.'; drawCard(r); return $('#addLine').focus(); }
  moveOn(r);
  refresh();
};
const moveOn = (r) => {
  r.status = STATUS[r.status].next;
  const sms = { approve: NOTIFY.approve, ready: NOTIFY.ready }[r.status] ? ', клиенту отправлено SMS' : '';
  log(r, { diag: 'Начата диагностика', approve: 'Смета на ' + money(total(r)) + ' ждёт согласия', work: 'Клиент согласен, ремонт начат', ready: 'Ремонт закончен', done: 'Устройство выдано' }[r.status] + sms);
  if (r.status === 'done') r.closed = NOW;
  toast('ok', `Заявка ${r.id}: ${STATUS[r.status].name.toLowerCase()}`, sms ? 'Клиент получит SMS' : '');
};
ACT.stepBack = (el) => {
  const r = of(el);
  r.status = FLOW[FLOW.indexOf(r.status) - 1];
  log(r, 'Статус возвращён: ' + STATUS[r.status].name.toLowerCase());
  refresh();
  toast('info', `Заявка ${r.id}: ${STATUS[r.status].name.toLowerCase()}`);
};

ACT.cancelRepair = (el) => cancelRepair(of(el));
const cancelRepair = (r) => dialog({
  title: `Отменить заявку ${r.id}?`, cls: 'modal--sm', danger: true, submit: 'Отменить заявку', cancel: 'Не отменять',
  text: `${esc(r.device)}, ${esc(client(r).name)}. Открыть заявку снова будет нельзя. Запчасти из сметы вернутся на склад.${paid(r) > 0 ? ` Клиенту нужно вернуть ${money(paid(r))}.` : ''}`,
  onSubmit: () => {
    r.lines.forEach((l) => { if (l.kind === 'part') PARTS.find((p) => p.sku === l.sku).stock += l.qty; });
    r.status = 'cancel'; r.closed = NOW;
    log(r, 'Заявка отменена');
    refresh();
    toast('ok', 'Заявка отменена', '№ ' + r.id);
  },
});

ACT.addLine = (el) => {
  const r = of(el), fit = (p) => (p.type === r.type ? 0 : 1);
  const parts = [...PARTS].sort((a, b) => fit(a) - fit(b)).map((p) => [p.sku, `${p.name}, ${money(p.price)}, ${p.stock ? p.stock + ' шт' : 'нет на складе'}`]);
  const isWork = (v) => v.kind === 'work';
  dialog({
    title: 'Добавить в смету', submit: 'Добавить',
    body: `<div class="row" role="radiogroup" aria-label="Что добавить" style="gap:20px"><label class="row"><input class="check" type="radio" name="kind" value="work" checked> Работа</label><label class="row"><input class="check" type="radio" name="kind" value="part"> Запчасть со склада</label></div>
      <div class="grid" data-for="work">${field({ id: 'name', label: 'Работа', attrs: 'placeholder="Напр: Замена дисплея"' })}<div class="tiles">${field({ id: 'price', label: 'Цена, ₽', attrs: 'inputmode="numeric" placeholder="0"' })}</div></div>
      <div class="grid" data-for="part" hidden>${field({ id: 'sku', label: 'Запчасть', options: parts })}<div class="tiles">${field({ id: 'qty', label: 'Количество', value: 1, attrs: 'inputmode="numeric"' })}</div></div>`,
    rules: {
      name: (v, all) => (isWork(all) && !v ? 'Введите название работы' : ''),
      price: (v, all) => (isWork(all) && !(parseSum(v) > 0) ? 'Цена должна быть больше 0' : ''),
      qty: (v, all) => { if (isWork(all)) return ''; const n = Number(v), left = PARTS.find((p) => p.sku === all.sku).stock; return !Number.isInteger(n) || n < 1 ? 'Введите целое число от 1' : n > left ? (left ? `На складе только ${left} шт` : 'На складе нет. Примите поставку в разделе «Запчасти»') : ''; },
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
      log(r, 'В смету добавлено: ' + (isWork(v) ? v.name : PARTS.find((x) => x.sku === v.sku).name + ', ' + v.qty + ' шт'));
      refresh();
    },
  });
};
ACT.dropLine = (el) => {
  const r = of(el), [l] = r.lines.splice(+el.dataset.line, 1);
  if (l.kind === 'part') PARTS.find((p) => p.sku === l.sku).stock += l.qty;
  log(r, 'Из сметы убрано: ' + l.name);
  refresh();
  toast('info', 'Убрано из сметы', l.name + (l.kind === 'part' ? ', вернулось на склад' : ''));
  $('#addLine')?.focus({ preventScroll: true });
};

const WAYS = ['Карта', 'СБП', 'Наличные'].map((w) => [w, w]);
ACT.pay = (el) => {
  const r = of(el), debt = total(r) - paid(r);
  dialog({
    title: `Оплата по заявке ${r.id}`, cls: 'modal--sm', submit: 'Принять оплату',
    body: field({ id: 'sum', label: 'Сумма, ₽', value: debt.toLocaleString('ru-RU'), attrs: 'inputmode="numeric"', hint: 'Осталось ' + money(debt) }) + field({ id: 'way', label: 'Способ', options: WAYS }),
    rules: { sum: (v) => (!(parseSum(v) > 0) ? 'Сумма должна быть больше 0' : parseSum(v) > debt ? 'Больше остатка: ' + money(debt) : '') },
    onSubmit: (v) => {
      const sum = Math.round(parseSum(v.sum));
      r.payments.push({ at: NOW, sum, way: v.way });
      log(r, `Оплата ${money(sum)}, ${v.way}`);
      refresh();
      toast('ok', 'Оплата принята', `${money(sum)} по заявке ${r.id}`);
    },
  });
};
ACT.refund = (el) => {
  const r = of(el), sum = r.status === 'cancel' ? paid(r) : paid(r) - total(r);
  dialog({
    title: `Вернуть ${money(sum)}?`, cls: 'modal--sm', danger: true, submit: 'Оформить возврат', text: `Клиент ${esc(client(r).name)}, заявка ${r.id}. Возврат нельзя отменить.`,
    body: field({ id: 'way', label: 'Способ', options: WAYS }),
    onSubmit: (v) => { r.payments.push({ at: NOW, sum: -sum, way: v.way }); log(r, `Возврат ${money(sum)}, ${v.way}`); refresh(); toast('ok', 'Возврат оформлен', money(sum)); },
  });
};
ACT.editRepair = (el) => {
  const r = of(el);
  dialog({
    title: `Изменить заявку ${r.id}`, submit: 'Сохранить',
    body: `<div class="grid grid--4">${field({ id: 'device', label: 'Модель', value: r.device })}${field({ id: 'type', label: 'Тип', options: TYPES.map((t) => [t, t]), value: r.type })}</div>${field({ id: 'fault', label: 'Что не работает', type: 'area', value: r.fault })}
      <div class="grid grid--4">${field({ id: 'kit', label: 'Комплект', value: r.kit === '—' ? '' : r.kit, optional: true })}${field({ id: 'due', label: 'Срок', type: 'date', value: isoDay(r.due) })}</div>
      <label class="row"><input class="check" type="checkbox" name="urgent" ${r.urgent ? 'checked' : ''}> Срочный ремонт</label>`,
    rules: { device: need('Введите модель устройства'), fault: need('Опишите, что не работает'), due: (v) => (!v ? 'Выберите дату' : v < isoDay(NOW) && v !== isoDay(r.due) ? 'Срок не может быть в прошлом' : '') },
    onSubmit: (v) => {
      const [y, m, d] = v.due.split('-').map(Number), due = new Date(y, m - 1, d, 19);
      if (isoDay(due) !== isoDay(r.due)) log(r, `Срок перенесён: ${day(r.due)} → ${day(due)}`);
      Object.assign(r, { device: v.device, type: v.type, fault: v.fault, kit: v.kit || '—', due, urgent: v.urgent });
      refresh();
      toast('ok', 'Заявка сохранена', '№ ' + r.id);
    },
  });
};
