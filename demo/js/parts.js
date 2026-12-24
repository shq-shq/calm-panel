/* Parts stock. Quantities change both here and from a repair estimate. */
PARTS.forEach((p, i) => { p.id = i + 1; });
const stockState = (p) => (p.stock === 0 ? 'none' : p.stock <= p.min ? 'low' : 'ok');
const STOCK = { ok: ['In stock', 'green'], low: ['Running low', 'orange'], none: ['Out of stock', 'red'] };
const partList = makeList({
  items: () => PARTS,
  tabsLabel: 'Availability',
  tabs: [['all', 'All', () => true], ...Object.entries(STOCK).map(([k, v]) => [k, v[0], (p) => stockState(p) === k])],
  placeholder: 'Search by SKU or name…',
  text: (p) => `${p.sku} ${p.name}`,
  sort: 3, dir: 1,
  kpi: () => {
    const n = (k) => PARTS.filter((p) => stockState(p) === k).length;
    return [['Out of stock', n('none'), 'order from supplier', n('none') ? 'red' : ''], ['Running low', n('low'), 'at or below the minimum', n('low') ? 'orange-text' : ''], ['Stock value', money(PARTS.reduce((s, p) => s + p.stock * p.price, 0)), 'at client prices']];
  },
  columns: [
    { name: 'SKU', sort: (p) => p.sku, fit: true, cell: (p) => `<span class="mono">${p.sku}</span>` },
    { name: 'Part', sort: (p) => p.name, cell: (p) => `<div class="two"><b>${esc(p.name)}</b><span>${p.type}</span></div>` },
    { name: 'Price', cls: 'num', sort: (p) => p.price, cell: (p) => money(p.price) },
    { name: 'On hand', cls: 'num', sort: (p) => p.stock, cell: (p) => `<span class="strong">${pcs(p.stock)}</span>` },
    { name: 'Minimum', cls: 'num', sort: (p) => p.min, cell: (p) => pcs(p.min) },
    { name: 'Availability', cell: (p) => `<span class="status is-${STOCK[stockState(p)][1]}">${STOCK[stockState(p)][0]}</span>` },
    { name: '<span class="sr-only">Actions</span>', fit: true, cell: (p) => `<button class="icon-btn" data-menu="#partMenu" data-row="${p.id}" data-fk="more-${p.id}" aria-haspopup="menu" aria-expanded="false" aria-label="Actions: ${esc(p.name)}">${ic('more')}</button>` },
  ],
  none: { icon: 'box', title: 'Parts will appear here', text: 'Receive your first delivery, then you can add parts to estimates.', button: `<button class="btn btn--primary" data-act="partIn">${ic('plus')}Receive delivery</button>` },
});
const PartsView = (params) => ({
  title: 'Parts', nav: 'parts',
  html: head('Parts', 'What’s in stock. A part is deducted when you add it to an estimate.', `<button class="btn btn--primary" id="supply" data-act="partIn">${ic('plus')}Receive delivery</button>`) + partList.html(),
  mount: () => { if (params.has('tab')) { partList.st.tab = params.get('tab') in STOCK ? params.get('tab') : 'all'; partList.st.q = ''; } partList.mount(params.get('state') ?? ''); }, redraw: partList.draw,
});
let partRow = null;
$('#partMenu').addEventListener('menu:open', (e) => { partRow = byId(PARTS, e.detail.dataset.row); $('[data-act=partOut]').disabled = !partRow.stock; });
const whole = (v) => (Number.isInteger(Number(v)) && Number(v) > 0 ? '' : 'Enter a whole number, at least 1');
ACT.partIn = (el) => {
  const p = el.closest('.menu') ? partRow : null;
  const d = dialog({
    title: p ? 'Add to stock' : 'Receive delivery', cls: 'modal--sm', submit: 'Take',
    body: field({ id: 'sku', label: 'Part', options: PARTS.map((x) => [x.sku, `${x.name}, ${pcs(x.stock)} now`]), value: p?.sku }) + field({ id: 'qty', label: 'Quantity, pcs', attrs: 'inputmode="numeric" placeholder="0"' }),
    rules: { qty: whole },
    onSubmit: (v) => { const x = PARTS.find((y) => y.sku === v.sku); x.stock += +v.qty; refresh(); toast('ok', 'Added to stock', `${x.name}, now ${pcs(x.stock)}`); },
  });
  if (p) $('#qty', d).focus();
};
ACT.partOut = () => {
  const p = partRow;
  dialog({
    title: 'Write off stock', cls: 'modal--sm', submit: 'Write off', text: `${esc(p.name)}, ${pcs(p.stock)} now.`,
    body: field({ id: 'qty', label: 'Quantity, pcs', attrs: 'inputmode="numeric" placeholder="0"' }) + field({ id: 'why', label: 'Reason', options: ['Defective', 'Damaged during repair', 'Stock count mismatch'].map((x) => [x, x]) }),
    rules: { qty: (v) => whole(v) || (+v > p.stock ? `Only ${pcs(p.stock)} in stock` : '') },
    onSubmit: (v) => { p.stock -= +v.qty; refresh(); toast('ok', 'Written off', `${p.name}, ${pcs(p.stock)} left`); },
  });
};
