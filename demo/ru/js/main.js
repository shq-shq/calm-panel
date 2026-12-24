/* Адреса, меню, уведомления */
const NotFoundView = (title = 'Такой страницы нет', text = 'Возможно, ссылка устарела или в адресе ошибка.', href = '#/repairs', label = 'К заявкам', nav = '') => ({
  title: 'Не найдено', nav,
  html: `<header class="head">${menuButton}<h1 class="sr-only" tabindex="-1">Не найдено</h1></header><section class="panel">${empty({ icon: 'search', title, text, button: `<a class="btn btn--primary" href="${href}">${label}</a>` })}</section>`,
  mount: () => {}, redraw: () => {},
});
const ROUTES = [
  [/^repairs$/, (m, p) => RepairsView(p)], [/^repairs\/(\w+)$/, (m) => RepairView(m[1])],
  [/^clients$/, (m, p) => ClientsView(p)], [/^clients\/(\w+)$/, (m) => ClientView(m[1])],
  [/^parts$/, (m, p) => PartsView(p)], [/^masters$/, () => MastersView()], [/^stats$/, () => StatsView()],
  [/^settings(?:\/(\w+))?$/, (m) => SettingsView(m[1] ?? 'shop')],
];
let view = null, alertsSeen = false;

const open = (again = false) => {
  const [path, query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  if (!path) return location.replace('#/repairs');
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  const params = new URLSearchParams(query), found = ROUTES.map(([re, make]) => [path.match(re), make]).find(([m]) => m);
  const first = !view, key = focusKey(), main = $('#main');
  view = found ? found[1](found[0], params) : NotFoundView();
  main.onclick = main.onchange = null;
  main.innerHTML = view.html;
  view.mount();
  renderIcons();
  document.querySelectorAll('[data-nav]').forEach((a) => (a.dataset.nav === view.nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  frame();
  $('.app').classList.remove('is-open');
  const back = key.startsWith('[data-fk="set-') && $(key);
  if (again) return ($('#saveSet') ?? $('#main h1')).focus({ preventScroll: true });
  scrollTo(0, 0);
  if (!first) (back || $('#main h1'))?.focus({ preventScroll: true });
};

const alerts = () => [
  ...REPAIRS.filter(isLate).sort((a, b) => a.due - b.due).map((r) => ['clock', `Просрочена заявка ${r.id}`, `${r.device}, на ${plural(lateDays(r), 'день', 'дня', 'дней')}`, '#/repairs/' + r.id]),
  ...REPAIRS.filter((r) => r.status === 'new' && !r.master && r.urgent).map((r) => ['flag', `Срочная заявка ${r.id} без мастера`, r.device, '#/repairs/' + r.id]),
  ...(PARTS.some((p) => !p.stock) ? [['box', 'Закончились запчасти', PARTS.filter((p) => !p.stock).map((p) => p.name).join(', '), '#/parts?tab=none']] : []),
];
// то, что видно вокруг экрана: счётчик новых, касса, название, колокольчик
const frame = () => {
  const fresh = REPAIRS.filter((r) => r.status === 'new').length, today = +dayStart(NOW);
  $('#navNew').hidden = !fresh; $('#navNew').textContent = fresh; $('#navNew').title = 'Новые заявки';
  $('#cash').textContent = money(REPAIRS.flatMap((r) => r.payments).filter((p) => p.at >= today).reduce((s, p) => s + p.sum, 0));
  $('#shopName').textContent = SHOP.name; $('#shopLogo').textContent = SHOP.name[0].toUpperCase() + '.';
  document.title = `${view.title} — ${SHOP.name}`;
  const n = alerts().length, dot = n > 0 && !alertsSeen;
  $('#bell').classList.toggle('has-dot', dot);
  $('#bell').setAttribute('aria-label', 'Уведомления' + (dot ? `, новых: ${n}` : ''));
};
const refresh = () => { view.redraw(); frame(); };

ACT.alerts = () => {
  const list = alerts();
  alertsSeen = true;
  frame();
  dialog({
    title: 'Уведомления', cls: 'drawer', foot: '',
    body: list.length ? list.map(([icon, t, s, href]) => `<a class="alert" href="${href}">${ic(icon)}<span class="two"><b>${esc(t)}</b><span>${esc(s)}</span></span></a>`).join('') : empty({ icon: 'bell', title: 'Всё спокойно', text: 'Здесь появятся просроченные заявки и закончившиеся запчасти.' }),
    onOpen: (form, d) => d.addEventListener('click', (e) => { if (e.target.closest('a')) d.close(); }),
  });
};

addEventListener('hashchange', () => open());
open();
