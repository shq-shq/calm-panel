/* Настройки: поля сохраняются кнопкой, переключатели сразу */
const SECTIONS = { shop: ['Мастерская', 'store'], terms: ['Сроки и гарантия', 'clock'], notify: ['SMS клиентам', 'bell'], bank: ['Реквизиты', 'bank'] };
const drafts = {}; // несохранённое остаётся, если уйти в другой раздел и вернуться
const settingsForm = (key, title, fields, rules, done) => ({
  html: `<form class="card" id="setForm" novalidate><div class="card__head"><h2>${title}</h2></div>${fields}<div class="row"><button class="btn btn--primary" id="saveSet">Сохранить</button><span class="muted small" id="unsaved" hidden>Есть несохранённые изменения</span></div></form>`,
  mount: () => {
    const form = $('#setForm'), saved = JSON.stringify(values(form));
    Object.entries(drafts[key] ?? {}).forEach(([n, v]) => { form.elements[n].value = v; });
    const mark = () => { const v = values(form), changed = JSON.stringify(v) !== saved; $('#unsaved').hidden = !changed; changed ? (drafts[key] = v) : delete drafts[key]; };
    mark();
    liveCheck(form, rules);
    form.addEventListener('input', mark);
    form.onsubmit = (e) => {
      e.preventDefault();
      const v = checkForm(form, rules), button = $('#saveSet');
      if (!v || button.getAttribute('aria-busy') === 'true') return;
      button.setAttribute('aria-busy', 'true');
      button.innerHTML = ic('loader') + 'Сохраняем…';
      renderIcons(button);
      setTimeout(() => { done(v); delete drafts[key]; refresh(); toast('ok', 'Настройки сохранены', title); }, 500);
    };
  },
});
const settingsBody = (section) => ({
  shop: () => settingsForm('shop', 'Мастерская', `<div class="grid grid--4">${field({ id: 'name', label: 'Название', value: SHOP.name, hint: 'Видно в меню панели' })}${field({ id: 'phone', label: 'Телефон', type: 'tel', value: SHOP.phone })}</div>${field({ id: 'address', label: 'Адрес', value: SHOP.address })}<div class="grid grid--4">${field({ id: 'hours', label: 'Часы работы', value: SHOP.hours })}</div>`,
    { name: need('Введите название'), phone: phoneRule, address: need('Введите адрес') }, (v) => Object.assign(SHOP, v)),
  terms: () => settingsForm('terms', 'Сроки и гарантия', `<div class="grid grid--4">${field({ id: 'days', label: 'Срок ремонта, дней', value: SHOP.days, attrs: 'inputmode="numeric"', hint: 'Подставляется в новую заявку' })}${field({ id: 'warranty', label: 'Гарантия, дней', value: SHOP.warranty, attrs: 'inputmode="numeric"', hint: 'Считается со дня выдачи' })}</div>`,
    { days: (v) => (Number.isInteger(+v) && +v >= 1 && +v <= 60 ? '' : 'Введите число от 1 до 60'), warranty: (v) => (v && Number.isInteger(+v) && +v >= 0 && +v <= 730 ? '' : 'Введите число от 0 до 730') }, (v) => Object.assign(SHOP, { days: +v.days, warranty: +v.warranty })),
  notify: () => ({
    html: `<section class="card" id="notify"><div class="card__head"><h2>SMS клиентам</h2></div><div>${[['accepted', 'Заявка принята', 'Номер заявки и телефон мастерской'], ['approve', 'Смета готова', 'Сумма и просьба подтвердить ремонт'], ['ready', 'Можно забирать', 'Адрес, часы работы и остаток к оплате']].map(([k, t, s]) => `<label class="option"><span class="two"><b>${t}</b><span>${s}</span></span><input class="toggle" type="checkbox" role="switch" name="${k}" ${NOTIFY[k] ? 'checked' : ''}></label>`).join('')}</div></section>`,
    mount: () => { $('#notify').onchange = (e) => { NOTIFY[e.target.name] = e.target.checked; toast('ok', e.target.checked ? 'SMS включено' : 'SMS выключено', $('b', e.target.closest('label')).textContent); }; },
  }),
  bank: () => ({
    html: `<section class="card">${empty({ icon: 'lock', title: 'Реквизиты видит только владелец', text: 'У роли «Администратор» нет права на этот раздел. Попросите владельца мастерской открыть его.' })}</section>`,
    mount: () => {},
  }),
}[section]());
const SettingsView = (section) => {
  if (!SECTIONS[section]) return NotFoundView();
  const body = settingsBody(section);
  return {
    title: 'Настройки: ' + SECTIONS[section][0], nav: 'settings',
    html: head('Настройки', 'Данные мастерской, сроки и сообщения клиентам.') + `<div class="settings"><nav aria-label="Разделы настроек">${Object.entries(SECTIONS).map(([k, [t, i]]) => `<a class="nav" href="#/settings/${k}" data-fk="set-${k}" ${k === section ? 'aria-current="page"' : ''}>${ic(i)}<span>${t}</span></a>`).join('')}</nav><div class="stack">${body.html}</div></div>`,
    mount: body.mount, redraw: () => open(true),
  };
};
