/* Fictional shop data. Everything on screen is computed from these arrays,
   so counters and totals always add up. "Now" is fixed and the random numbers use a constant seed. */
const NOW = new Date(2026, 11, 24, 16, 40);
const DAY = 864e5;
const at = (daysAgo, h = 12, m = 0) => new Date(2026, 11, 24 - daysAgo, h, m);

let seed = 20261224;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = (list) => list[Math.floor(rnd() * list.length)];

const SHOP = { name: 'Fixpoint', phone: '+1 555 010 1010', address: '12 Example St, Springfield', hours: '10:00–19:00', days: 5, warranty: 90 };
const NOTIFY = { accepted: true, approve: true, ready: true };

const MASTERS = [
  { id: 1, name: 'Arthur Gibbs', skill: 'Phones and tablets', types: ['Phone', 'Tablet'], limit: 6, on: true },
  { id: 2, name: 'Nina Bell', skill: 'Phones, board soldering', types: ['Phone'], limit: 5, on: true },
  { id: 3, name: 'Vera Clarke', skill: 'Laptops', types: ['Laptop'], limit: 6, on: true },
  { id: 4, name: 'Tim Archer', skill: 'TVs and monitors', types: ['TV'], limit: 4, on: true },
  { id: 5, name: 'Ryan Zeller', skill: 'Laptops and tablets', types: ['Laptop', 'Tablet'], limit: 5, on: false },
];

const PARTS = [
  ['DS-S7', 'Orbita S7 display', 'Phone', 95, 6, 3], ['DS-S9', 'Orbita S9 display', 'Phone', 145, 1, 2],
  ['BT-S7', 'Orbita S7 battery', 'Phone', 29, 9, 4], ['CM-S9', 'Orbita S9 camera', 'Phone', 55, 3, 1],
  ['PR-UC', 'USB-C charging port', 'Phone', 9, 14, 5], ['BT-K14', 'Kvant Book 14 battery', 'Laptop', 79, 2, 2],
  ['KB-K14', 'Kvant Book 14 keyboard', 'Laptop', 52, 0, 1], ['FN-K14', 'Kvant Book 14 fan', 'Laptop', 22, 4, 2],
  ['SD-512', '512 GB SSD', 'Laptop', 85, 5, 2], ['RM-16', '16 GB memory', 'Laptop', 72, 4, 2],
  ['TP-01', 'Thermal paste, 4 g', 'Laptop', 6, 18, 5], ['GL-T10', 'Lumo Tab 10 glass', 'Tablet', 62, 3, 2],
  ['BT-T10', 'Lumo Tab 10 battery', 'Tablet', 38, 0, 1], ['PS-43', 'Sever 43 power supply', 'TV', 56, 1, 1],
  ['LD-43', 'Sever 43 backlight', 'TV', 48, 4, 2],
].map(([sku, name, type, price, stock, min]) => ({ sku, name, type, price, stock, min }));

const TYPES = ['Phone', 'Laptop', 'Tablet', 'TV'];
// type, device, fault, work, labor price, part
const CASES = [
  ['Phone', 'Orbita S7', 'Cracked screen', 'Display replacement', 45, 'DS-S7'],
  ['Phone', 'Orbita S9', 'Lines on the screen', 'Display replacement', 55, 'DS-S9'],
  ['Phone', 'Orbita S7', 'Battery drains fast', 'Battery replacement', 25, 'BT-S7'],
  ['Phone', 'Orbita S9', 'Not charging', 'Charging port replacement', 35, 'PR-UC'],
  ['Phone', 'Orbita S9', 'Camera not working', 'Camera replacement', 35, 'CM-S9'],
  ['Phone', 'Orbita S7', 'Water damage', 'Board cleaning', 60, null],
  ['Laptop', 'Kvant Book 14', 'Overheating and noisy', 'Cleaning and new thermal paste', 45, 'TP-01'],
  ['Laptop', 'Kvant Book 14', 'Not holding a charge', 'Battery replacement', 30, 'BT-K14'],
  ['Laptop', 'Kvant Book 14', 'Slow to start', 'SSD installation and data transfer', 45, 'SD-512'],
  ['Laptop', 'Kvant Pro 16', 'Not enough memory', 'Memory installation', 20, 'RM-16'],
  ['Laptop', 'Kvant Book 14', 'Keys not working', 'Keyboard replacement', 40, 'KB-K14'],
  ['Tablet', 'Lumo Tab 10', 'Cracked glass', 'Glass replacement', 45, 'GL-T10'],
  ['Tablet', 'Lumo Tab 10', 'Not turning on', 'Battery replacement', 35, 'BT-T10'],
  ['TV', 'Sever 43', 'No picture', 'Backlight replacement', 65, 'LD-43'],
  ['TV', 'Sever 43', 'Not turning on', 'Power supply replacement', 45, 'PS-43'],
];

const CLIENTS = (() => {
  const men = ['Andrew', 'Dennis', 'Edward', 'Ian', 'Kyle', 'Max', 'Oliver', 'Paul', 'Simon', 'Frank'];
  const women = ['Alice', 'Valerie', 'Daisy', 'Helen', 'Kate', 'Mary', 'Olivia', 'Pauline', 'Susan', 'Julia'];
  const last = ['Sanders', 'Osborne', 'Dawson', 'Carter', 'Hayes', 'Foster', 'Crawford', 'Lambert', 'Turner', 'Marsh', 'Ellis', 'Brooks', 'Reed', 'Sawyer', 'Walker'];
  const all = [];
  for (let i = 0; i < 150; i++) {
    const woman = i % 2, first = (woman ? women : men)[(i >> 1) % 10], surname = last[(i * 7 + (i / 30 | 0)) % 15];
    const n = String(i + 1).padStart(4, '0');
    all.push({ id: i + 1, name: first + ' ' + surname, phone: `+1 555 010 ${n}`, email: i % 3 ? `client${i + 1}@example.com` : '', source: pick(['Website', 'Maps', 'Referral', 'Walk-in']), note: '' });
  }
  all[2].note = 'Prefers calls after 18:00.';
  return all;
})();

const lineItems = ([, , , work, price, sku]) => {
  const part = PARTS.find((p) => p.sku === sku);
  return [{ kind: 'work', name: work, price, qty: 1 }, ...(part ? [{ kind: 'part', sku, name: part.name, price: part.price, qty: 1 }] : [])];
};
const total = (r) => r.lines.reduce((s, l) => s + l.price * l.qty, 0);
const paid = (r) => r.payments.reduce((s, p) => s + p.sum, 0);

const REPAIRS = (() => {
  const all = [];
  const add = (c, client, status, created, due, master, extra = {}) => {
    const r = { client, type: c[0], device: c[1], fault: c[2], status, created, due, master, urgent: false, kit: pick(['None', ...(c[0] === 'TV' ? ['Remote'] : ['Charger', 'Case'])]), lines: lineItems(c), payments: [], closed: null, log: [{ at: created, text: 'Repair created' }], ...extra };
    all.push(r);
    return r;
  };
  // closed repairs over the last six months
  for (let d = 185; d >= 0; d--) {
    const n = Math.floor(rnd() * 3.2 + (185 - d) / 220) + (d % 7 === 5 ? 1 : 0);
    for (let k = 0; k < n; k++) {
      const c = pick(CASES), took = 1 + Math.floor(rnd() * 6), closed = at(d, 10 + Math.floor(rnd() * 6), Math.floor(rnd() * 60));
      const master = pick(MASTERS.filter((m) => m.types.includes(c[0]))).id, cancel = rnd() < 0.08;
      const created = at(d + took, 10 + Math.floor(rnd() * 8), Math.floor(rnd() * 60));
      const r = add(c, 1 + Math.floor(rnd() * rnd() * 150), cancel ? 'cancel' : 'done', created, new Date(created.getTime() + 5 * DAY), master, { closed });
      r.log.push({ at: new Date(created.getTime() + 2 * 36e5), text: 'Diagnosis: ' + r.fault.toLowerCase() });
      if (cancel) r.log.push({ at: closed, text: 'Repair canceled: client declined the repair' });
      else {
        r.payments.push({ at: closed, sum: total(r), way: pick(['Card', 'Bank transfer', 'Cash']) });
        r.log.push({ at: closed, text: 'Payment received, device handed over' });
      }
    }
  }
  // open ones: status, days ago, hour, minute, client, case, technician, due in days, deposit, urgent
  [
    ['new', 0, 16, 12, 131, 0, null, 5, 0, 1], ['new', 0, 15, 48, 142, 6, null, 5, 0, 0], ['new', 0, 14, 5, 37, 13, null, 5, 0, 0], ['new', 0, 11, 30, 118, 3, 2, 5, 0, 0], ['new', 1, 18, 20, 99, 11, null, 4, 0, 0],
    ['diag', 1, 12, 40, 12, 5, 2, 4, 0, 1], ['diag', 1, 10, 15, 104, 8, 3, 4, 0, 0], ['diag', 2, 17, 0, 77, 14, 4, 3, 0, 0], ['diag', 6, 13, 25, 58, 12, 1, -1, 0, 0],
    ['approve', 2, 11, 10, 3, 1, 1, 3, 0, 0], ['approve', 3, 16, 30, 126, 7, 3, 2, 0, 0], ['approve', 3, 12, 0, 45, 13, 4, 2, 0, 0], ['approve', 7, 15, 45, 88, 10, 3, -2, 0, 0],
    ['work', 2, 10, 50, 5, 0, 1, 1, 40, 1], ['work', 3, 18, 5, 64, 8, 3, 2, 60, 0], ['work', 3, 14, 35, 110, 2, 2, 2, 0, 0], ['work', 4, 11, 20, 21, 11, 1, 1, 30, 0], ['work', 4, 10, 40, 139, 14, 4, 0, 40, 0], ['work', 5, 13, 0, 71, 9, 3, 0, 0, 0], ['work', 8, 12, 15, 93, 4, 2, -3, 20, 0],
    ['ready', 4, 15, 10, 8, 2, 1, 1, 0, 0], ['ready', 5, 16, 45, 122, 6, 3, 0, 0, 0], ['ready', 5, 11, 55, 50, 0, 2, 0, 60, 0], ['ready', 9, 17, 30, 84, 13, 4, -4, 100, 0],
  ].forEach(([status, d, h, m, client, ci, master, due, pre, urgent]) => {
    const early = status === 'new' || status === 'diag', c = CASES[ci];
    const r = add(c, client, status, at(d, h, m), at(-due, 19), master, { urgent: !!urgent });
    if (early) r.lines = [];
    const step = (n, text) => r.log.push({ at: new Date(r.created.getTime() + n * 9e5), text });
    if (master) step(1, 'Assigned to ' + MASTERS.find((x) => x.id === master).name);
    if (!early || status === 'diag') step(3, 'Diagnosis started');
    if (!early) step(8, 'Estimate sent to client for approval');
    if (status === 'work' || status === 'ready') step(12, 'Client approved, repair started');
    if (pre) { const when = new Date(r.created.getTime() + 13 * 9e5); r.payments.push({ at: when, sum: pre, way: 'Bank transfer' }); step(13, 'Deposit $' + pre + ', Bank transfer'); }
    if (status === 'ready') r.log.push({ at: at(Math.max(1, d - 3), 14, 20), text: 'Repair finished, client notified by SMS' });
  });
  all.sort((a, b) => a.created - b.created).forEach((r, i) => { r.id = 1001 + i; });
  return all;
})();
