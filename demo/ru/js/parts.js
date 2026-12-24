/* Склад запчастей. Остаток меняется и отсюда, и из сметы заявки. */
PARTS.forEach((p, i) => { p.id = i + 1; });
const stockState = (p) => (p.stock === 0 ? 'none' : p.stock <= p.min ? 'low' : 'ok');
const STOCK = { ok: ['В наличии', 'green'], low: ['Заканчивается', 'orange'], none: ['Нет', 'red'] };
const partList = makeList({
  items: () => PARTS,
  tabsLabel: 'Наличие',
  tabs: [['all', 'Все', () => true], ...Object.entries(STOCK).map(([k, v]) => [k, v[0], (p) => stockState(p) === k])],
  placeholder: 'Поиск по артикулу или названию…',
  text: (p) => `${p.sku} ${p.name}`,
  sort: 3, dir: 1,
  kpi: () => {
    const n = (k) => PARTS.filter((p) => stockState(p) === k).length;
    return [['Закончились', n('none'), 'заказать у поставщика', n('none') ? 'red' : ''], ['Заканчиваются', n('low'), 'остаток на минимуме или ниже', n('low') ? 'orange-text' : ''], ['На складе', money(PARTS.reduce((s, p) => s + p.stock * p.price, 0)), 'по цене для клиента']];
  },
  columns: [
    { name: 'Артикул', sort: (p) => p.sku, fit: true, cell: (p) => `<span class="mono">${p.sku}</span>` },
    { name: 'Запчасть', sort: (p) => p.name, cell: (p) => `<div class="two"><b>${esc(p.name)}</b><span>${p.type}</span></div>` },
    { name: 'Цена', cls: 'num', sort: (p) => p.price, cell: (p) => money(p.price) },
    { name: 'Остаток', cls: 'num', sort: (p) => p.stock, cell: (p) => `<span class="strong">${p.stock} шт</span>` },
    { name: 'Минимум', cls: 'num', sort: (p) => p.min, cell: (p) => p.min + ' шт' },
    { name: 'Наличие', cell: (p) => `<span class="status is-${STOCK[stockState(p)][1]}">${STOCK[stockState(p)][0]}</span>` },
    { name: '<span class="sr-only">Действия</span>', fit: true, cell: (p) => `<button class="icon-btn" data-menu="#partMenu" data-row="${p.id}" data-fk="more-${p.id}" aria-haspopup="menu" aria-expanded="false" aria-label="Действия: ${esc(p.name)}">${ic('more')}</button>` },
  ],
  none: { icon: 'box', title: 'Здесь появятся запчасти', text: 'Примите первую поставку, и запчасти можно будет добавлять в сметы.', button: `<button class="btn btn--primary" data-act="partIn">${ic('plus')}Принять поставку</button>` },
});
const PartsView = (params) => ({
  title: 'Запчасти', nav: 'parts',
  html: head('Запчасти', 'Остатки на складе. Запчасть списывается, когда её добавляют в смету.', `<button class="btn btn--primary" id="supply" data-act="partIn">${ic('plus')}Принять поставку</button>`) + partList.html(),
  mount: () => { if (params.has('tab')) { partList.st.tab = params.get('tab') in STOCK ? params.get('tab') : 'all'; partList.st.q = ''; } partList.mount(params.get('state') ?? ''); }, redraw: partList.draw,
});
let partRow = null;
$('#partMenu').addEventListener('menu:open', (e) => { partRow = byId(PARTS, e.detail.dataset.row); $('[data-act=partOut]').disabled = !partRow.stock; });
const whole = (v) => (Number.isInteger(Number(v)) && Number(v) > 0 ? '' : 'Введите целое число от 1');
ACT.partIn = (el) => {
  const p = el.closest('.menu') ? partRow : null;
  const d = dialog({
    title: p ? 'Принять на склад' : 'Принять поставку', cls: 'modal--sm', submit: 'Принять',
    body: field({ id: 'sku', label: 'Запчасть', options: PARTS.map((x) => [x.sku, `${x.name}, сейчас ${x.stock} шт`]), value: p?.sku }) + field({ id: 'qty', label: 'Количество, шт', attrs: 'inputmode="numeric" placeholder="0"' }),
    rules: { qty: whole },
    onSubmit: (v) => { const x = PARTS.find((y) => y.sku === v.sku); x.stock += +v.qty; refresh(); toast('ok', 'Принято на склад', `${x.name}, теперь ${x.stock} шт`); },
  });
  if (p) $('#qty', d).focus();
};
ACT.partOut = () => {
  const p = partRow;
  dialog({
    title: 'Списать со склада', cls: 'modal--sm', submit: 'Списать', text: `${esc(p.name)}, сейчас ${p.stock} шт.`,
    body: field({ id: 'qty', label: 'Количество, шт', attrs: 'inputmode="numeric" placeholder="0"' }) + field({ id: 'why', label: 'Причина', options: ['Брак', 'Повреждена при ремонте', 'Не сошлось при пересчёте'].map((x) => [x, x]) }),
    rules: { qty: (v) => whole(v) || (+v > p.stock ? `На складе только ${p.stock} шт` : '') },
    onSubmit: (v) => { p.stock -= +v.qty; refresh(); toast('ok', 'Списано', `${p.name}, осталось ${p.stock} шт`); },
  });
};
