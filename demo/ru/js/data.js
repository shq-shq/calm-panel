/* Вымышленные данные мастерской. Всё на экранах считается из этих массивов,
   поэтому счётчики и суммы сходятся. Время «сейчас» зафиксировано, случайность с постоянным зерном. */
const NOW = new Date(2026, 11, 24, 16, 40);
const DAY = 864e5;
const at = (daysAgo, h = 12, m = 0) => new Date(2026, 11, 24 - daysAgo, h, m);

let seed = 20261224;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = (list) => list[Math.floor(rnd() * list.length)];

const SHOP = { name: 'Контакт', phone: '+7 900 000-10-10', address: 'Калуга, ул. Примерная, 12', hours: '10:00–19:00', days: 5, warranty: 90 };
const NOTIFY = { accepted: true, approve: true, ready: true };

const MASTERS = [
  { id: 1, name: 'Артём Гусев', skill: 'Смартфоны и планшеты', types: ['Смартфон', 'Планшет'], limit: 6, on: true },
  { id: 2, name: 'Нина Белова', skill: 'Смартфоны, пайка плат', types: ['Смартфон'], limit: 5, on: true },
  { id: 3, name: 'Вера Климова', skill: 'Ноутбуки', types: ['Ноутбук'], limit: 6, on: true },
  { id: 4, name: 'Тимур Ахметов', skill: 'Телевизоры и мониторы', types: ['Телевизор'], limit: 4, on: true },
  { id: 5, name: 'Роман Зуев', skill: 'Ноутбуки и планшеты', types: ['Ноутбук', 'Планшет'], limit: 5, on: false },
];

const PARTS = [
  ['DS-S7', 'Дисплей Orbita S7', 'Смартфон', 4900, 6, 3], ['DS-S9', 'Дисплей Orbita S9', 'Смартфон', 7200, 1, 2],
  ['BT-S7', 'Аккумулятор Orbita S7', 'Смартфон', 1400, 9, 4], ['CM-S9', 'Камера Orbita S9', 'Смартфон', 2700, 3, 1],
  ['PR-UC', 'Разъём зарядки USB-C', 'Смартфон', 450, 14, 5], ['BT-K14', 'Аккумулятор Kvant Book 14', 'Ноутбук', 3900, 2, 2],
  ['KB-K14', 'Клавиатура Kvant Book 14', 'Ноутбук', 2600, 0, 1], ['FN-K14', 'Вентилятор Kvant Book 14', 'Ноутбук', 1100, 4, 2],
  ['SD-512', 'Накопитель SSD 512 ГБ', 'Ноутбук', 4200, 5, 2], ['RM-16', 'Память 16 ГБ', 'Ноутбук', 3600, 4, 2],
  ['TP-01', 'Термопаста, 4 г', 'Ноутбук', 300, 18, 5], ['GL-T10', 'Стекло Lumo Tab 10', 'Планшет', 3100, 3, 2],
  ['BT-T10', 'Аккумулятор Lumo Tab 10', 'Планшет', 1900, 0, 1], ['PS-43', 'Блок питания Sever 43', 'Телевизор', 2800, 1, 1],
  ['LD-43', 'Подсветка Sever 43', 'Телевизор', 2400, 4, 2],
].map(([sku, name, type, price, stock, min]) => ({ sku, name, type, price, stock, min }));

const TYPES = ['Смартфон', 'Ноутбук', 'Планшет', 'Телевизор'];
// тип, устройство, неисправность, работа, цена работы, запчасть
const CASES = [
  ['Смартфон', 'Orbita S7', 'Разбит экран', 'Замена дисплея', 1800, 'DS-S7'],
  ['Смартфон', 'Orbita S9', 'Полосы на экране', 'Замена дисплея', 2200, 'DS-S9'],
  ['Смартфон', 'Orbita S7', 'Быстро садится', 'Замена аккумулятора', 900, 'BT-S7'],
  ['Смартфон', 'Orbita S9', 'Не заряжается', 'Замена разъёма зарядки', 1400, 'PR-UC'],
  ['Смартфон', 'Orbita S9', 'Не работает камера', 'Замена камеры', 1300, 'CM-S9'],
  ['Смартфон', 'Orbita S7', 'Попала вода', 'Чистка платы', 2400, null],
  ['Ноутбук', 'Kvant Book 14', 'Греется и шумит', 'Чистка и замена термопасты', 1700, 'TP-01'],
  ['Ноутбук', 'Kvant Book 14', 'Не держит заряд', 'Замена аккумулятора', 1200, 'BT-K14'],
  ['Ноутбук', 'Kvant Book 14', 'Долго загружается', 'Установка SSD и перенос данных', 1900, 'SD-512'],
  ['Ноутбук', 'Kvant Pro 16', 'Не хватает памяти', 'Установка памяти', 700, 'RM-16'],
  ['Ноутбук', 'Kvant Book 14', 'Не работают клавиши', 'Замена клавиатуры', 1500, 'KB-K14'],
  ['Планшет', 'Lumo Tab 10', 'Трещина на стекле', 'Замена стекла', 1900, 'GL-T10'],
  ['Планшет', 'Lumo Tab 10', 'Не включается', 'Замена аккумулятора', 1300, 'BT-T10'],
  ['Телевизор', 'Sever 43', 'Нет изображения', 'Замена подсветки', 2600, 'LD-43'],
  ['Телевизор', 'Sever 43', 'Не включается', 'Замена блока питания', 1800, 'PS-43'],
];

const CLIENTS = (() => {
  const men = ['Андрей', 'Денис', 'Егор', 'Илья', 'Кирилл', 'Максим', 'Олег', 'Павел', 'Сергей', 'Фёдор'];
  const women = ['Алина', 'Валерия', 'Дарья', 'Елена', 'Ксения', 'Марина', 'Ольга', 'Полина', 'Светлана', 'Юлия'];
  const last = ['Соколов', 'Орлов', 'Денисов', 'Котов', 'Зайцев', 'Фомин', 'Крылов', 'Лебедев', 'Титов', 'Маслов', 'Ершов', 'Жуков', 'Рябов', 'Савин', 'Уваров'];
  const all = [];
  for (let i = 0; i < 150; i++) {
    const woman = i % 2, first = (woman ? women : men)[(i >> 1) % 10], surname = last[(i * 7 + (i / 30 | 0)) % 15] + (woman ? 'а' : '');
    const n = String(i + 1).padStart(4, '0');
    all.push({ id: i + 1, name: first + ' ' + surname, phone: `+7 900 000-${n.slice(0, 2)}-${n.slice(2)}`, email: i % 3 ? `client${i + 1}@example.com` : '', source: pick(['Сайт', 'Карты', 'Рекомендация', 'Вывеска']), note: '' });
  }
  all[2].note = 'Просит звонить после 18:00.';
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
    const r = { client, type: c[0], device: c[1], fault: c[2], status, created, due, master, urgent: false, kit: pick(['Без комплекта', ...(c[0] === 'Телевизор' ? ['С пультом'] : ['С зарядкой', 'С чехлом'])]), lines: lineItems(c), payments: [], closed: null, log: [{ at: created, text: 'Заявка принята' }], ...extra };
    all.push(r);
    return r;
  };
  // закрытые заявки за полгода
  for (let d = 185; d >= 0; d--) {
    const n = Math.floor(rnd() * 3.2 + (185 - d) / 220) + (d % 7 === 5 ? 1 : 0);
    for (let k = 0; k < n; k++) {
      const c = pick(CASES), took = 1 + Math.floor(rnd() * 6), closed = at(d, 10 + Math.floor(rnd() * 6), Math.floor(rnd() * 60));
      const master = pick(MASTERS.filter((m) => m.types.includes(c[0]))).id, cancel = rnd() < 0.08;
      const created = at(d + took, 10 + Math.floor(rnd() * 8), Math.floor(rnd() * 60));
      const r = add(c, 1 + Math.floor(rnd() * rnd() * 150), cancel ? 'cancel' : 'done', created, new Date(created.getTime() + 5 * DAY), master, { closed });
      r.log.push({ at: new Date(created.getTime() + 2 * 36e5), text: 'Диагностика: ' + r.fault.toLowerCase() });
      if (cancel) r.log.push({ at: closed, text: 'Заявка отменена: клиент отказался от ремонта' });
      else {
        r.payments.push({ at: closed, sum: total(r), way: pick(['Карта', 'СБП', 'Наличные']) });
        r.log.push({ at: closed, text: 'Оплата получена, устройство выдано' });
      }
    }
  }
  // открытые: статус, дней назад, час, минуты, клиент, случай, мастер, срок через дней, предоплата, срочно
  [
    ['new', 0, 16, 12, 131, 0, null, 5, 0, 1], ['new', 0, 15, 48, 142, 6, null, 5, 0, 0], ['new', 0, 14, 5, 37, 13, null, 5, 0, 0], ['new', 0, 11, 30, 118, 3, 2, 5, 0, 0], ['new', 1, 18, 20, 99, 11, null, 4, 0, 0],
    ['diag', 1, 12, 40, 12, 5, 2, 4, 0, 1], ['diag', 1, 10, 15, 104, 8, 3, 4, 0, 0], ['diag', 2, 17, 0, 77, 14, 4, 3, 0, 0], ['diag', 6, 13, 25, 58, 12, 1, -1, 0, 0],
    ['approve', 2, 11, 10, 3, 1, 1, 3, 0, 0], ['approve', 3, 16, 30, 126, 7, 3, 2, 0, 0], ['approve', 3, 12, 0, 45, 13, 4, 2, 0, 0], ['approve', 7, 15, 45, 88, 10, 3, -2, 0, 0],
    ['work', 2, 10, 50, 5, 0, 1, 1, 2000, 1], ['work', 3, 18, 5, 64, 8, 3, 2, 3000, 0], ['work', 3, 14, 35, 110, 2, 2, 2, 0, 0], ['work', 4, 11, 20, 21, 11, 1, 1, 1500, 0], ['work', 4, 10, 40, 139, 14, 4, 0, 2000, 0], ['work', 5, 13, 0, 71, 9, 3, 0, 0, 0], ['work', 8, 12, 15, 93, 4, 2, -3, 1000, 0],
    ['ready', 4, 15, 10, 8, 2, 1, 1, 0, 0], ['ready', 5, 16, 45, 122, 6, 3, 0, 0, 0], ['ready', 5, 11, 55, 50, 0, 2, 0, 3000, 0], ['ready', 9, 17, 30, 84, 13, 4, -4, 5000, 0],
  ].forEach(([status, d, h, m, client, ci, master, due, pre, urgent]) => {
    const early = status === 'new' || status === 'diag', c = CASES[ci];
    const r = add(c, client, status, at(d, h, m), at(-due, 19), master, { urgent: !!urgent });
    if (early) r.lines = [];
    const step = (n, text) => r.log.push({ at: new Date(r.created.getTime() + n * 9e5), text });
    if (master) step(1, 'Назначен мастер: ' + MASTERS.find((x) => x.id === master).name);
    if (!early || status === 'diag') step(3, 'Начата диагностика');
    if (!early) step(8, 'Смета отправлена клиенту на согласование');
    if (status === 'work' || status === 'ready') step(12, 'Клиент согласен, ремонт начат');
    if (pre) { const when = new Date(r.created.getTime() + 13 * 9e5); r.payments.push({ at: when, sum: pre, way: 'СБП' }); step(13, 'Предоплата ' + pre.toLocaleString('ru-RU') + ' ₽, СБП'); }
    if (status === 'ready') r.log.push({ at: at(Math.max(1, d - 3), 14, 20), text: 'Ремонт закончен, клиенту отправлено SMS' });
  });
  all.sort((a, b) => a.created - b.created).forEach((r, i) => { r.id = 1001 + i; });
  return all;
})();
