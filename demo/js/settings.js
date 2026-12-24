/* Settings: fields are saved with the button, switches right away */
const SECTIONS = { shop: ['Shop', 'store'], terms: ['Terms and warranty', 'clock'], notify: ['SMS to clients', 'bell'], bank: ['Bank details', 'bank'] };
const drafts = {}; // unsaved input is kept when you open another section and come back
const settingsForm = (key, title, fields, rules, done) => ({
  html: `<form class="card" id="setForm" novalidate><div class="card__head"><h2>${title}</h2></div>${fields}<div class="row"><button class="btn btn--primary" id="saveSet">Save</button><span class="muted small" id="unsaved" hidden>You have unsaved changes</span></div></form>`,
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
      button.innerHTML = ic('loader') + 'Saving…';
      renderIcons(button);
      setTimeout(() => { done(v); delete drafts[key]; refresh(); toast('ok', 'Settings saved', title); }, 500);
    };
  },
});
const settingsBody = (section) => ({
  shop: () => settingsForm('shop', 'Shop', `<div class="grid grid--4">${field({ id: 'name', label: 'Name', value: SHOP.name, hint: 'Shown in the panel menu' })}${field({ id: 'phone', label: 'Phone', type: 'tel', value: SHOP.phone })}</div>${field({ id: 'address', label: 'Address', value: SHOP.address })}<div class="grid grid--4">${field({ id: 'hours', label: 'Opening hours', value: SHOP.hours })}</div>`,
    { name: need('Enter a name'), phone: phoneRule, address: need('Enter an address') }, (v) => Object.assign(SHOP, v)),
  terms: () => settingsForm('terms', 'Terms and warranty', `<div class="grid grid--4">${field({ id: 'days', label: 'Repair time, days', value: SHOP.days, attrs: 'inputmode="numeric"', hint: 'Pre-filled in new repairs' })}${field({ id: 'warranty', label: 'Warranty, days', value: SHOP.warranty, attrs: 'inputmode="numeric"', hint: 'Counted from the pickup date' })}</div>`,
    { days: (v) => (Number.isInteger(+v) && +v >= 1 && +v <= 60 ? '' : 'Enter a number from 1 to 60'), warranty: (v) => (v && Number.isInteger(+v) && +v >= 0 && +v <= 730 ? '' : 'Enter a number from 0 to 730') }, (v) => Object.assign(SHOP, { days: +v.days, warranty: +v.warranty })),
  notify: () => ({
    html: `<section class="card" id="notify"><div class="card__head"><h2>SMS to clients</h2></div><div>${[['accepted', 'Repair created', 'Repair number and shop phone'], ['approve', 'Estimate ready', 'Total and a request to approve the repair'], ['ready', 'Ready for pickup', 'Address, opening hours and balance due']].map(([k, t, s]) => `<label class="option"><span class="two"><b>${t}</b><span>${s}</span></span><input class="toggle" type="checkbox" role="switch" name="${k}" ${NOTIFY[k] ? 'checked' : ''}></label>`).join('')}</div></section>`,
    mount: () => { $('#notify').onchange = (e) => { NOTIFY[e.target.name] = e.target.checked; toast('ok', e.target.checked ? 'SMS on' : 'SMS off', $('b', e.target.closest('label')).textContent); }; },
  }),
  bank: () => ({
    html: `<section class="card">${empty({ icon: 'lock', title: 'Only the owner can see bank details', text: 'The Administrator role has no access to this section. Ask the shop owner to open it for you.' })}</section>`,
    mount: () => {},
  }),
}[section]());
const SettingsView = (section) => {
  if (!SECTIONS[section]) return NotFoundView();
  const body = settingsBody(section);
  return {
    title: 'Settings: ' + SECTIONS[section][0], nav: 'settings',
    html: head('Settings', 'Shop details, terms and messages to clients.') + `<div class="settings"><nav aria-label="Settings sections">${Object.entries(SECTIONS).map(([k, [t, i]]) => `<a class="nav" href="#/settings/${k}" data-fk="set-${k}" ${k === section ? 'aria-current="page"' : ''}>${ic(i)}<span>${t}</span></a>`).join('')}</nav><div class="stack">${body.html}</div></div>`,
    mount: body.mount, redraw: () => open(true),
  };
};
