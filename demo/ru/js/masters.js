/* Мастера: сетка карточек */
const MastersView = () => {
  const draw = () => keepFocus(() => {
    $('#masters').innerHTML = MASTERS.map((m) => {
      const now = loadOf(m), late = REPAIRS.filter((r) => r.master === m.id && isLate(r)).length, done = REPAIRS.filter((r) => r.master === m.id && r.status === 'done' && r.closed >= +NOW - 30 * DAY).length;
      return `<section class="card card--master"><div class="card__head"><span class="avatar">${initials(m.name)}</span><div class="two" style="flex:1"><h2>${esc(m.name)}</h2><span>${esc(m.skill)}</span></div>${late ? `<span class="tag is-red">Просрочено: ${late}</span>` : ''}</div>
        <div class="meter"><div><span class="muted">Загрузка</span><span>${now} из ${m.limit}</span></div><div class="bar" role="progressbar" aria-valuenow="${now}" aria-valuemin="0" aria-valuemax="${m.limit}" aria-label="Загрузка: ${esc(m.name)}"><i style="width:${Math.min(100, now / m.limit * 100)}%${now >= m.limit ? ';background:var(--orange)' : ''}"></i></div></div>
        <div class="tiles"><div class="tile"><span>Ждут выдачи</span><b>${REPAIRS.filter((r) => r.master === m.id && r.status === 'ready').length}</b></div><div class="tile"><span>Выдано за 30 дней</span><b>${done}</b></div></div>
        <div class="card__foot"><a class="btn btn--sm" href="#/repairs?master=${m.id}">Заявки</a><span class="spacer"></span><label class="row small"><input class="toggle" type="checkbox" role="switch" data-master="${m.id}" data-fk="on-${m.id}" ${m.on ? 'checked' : ''}> Принимает заявки</label></div></section>`;
    }).join('') + `<button class="drop drop--card" id="addMaster" data-act="addMaster">${ic('userPlus', 18)}Добавить мастера</button>`;
    renderIcons();
  });
  return {
    title: 'Мастера', nav: 'masters',
    html: head('Мастера', 'Кто сколько взял в работу и кому можно отдать новую заявку.') + '<section class="grid grid--3" id="masters"></section>',
    mount: () => {
      draw();
      $('#main').onchange = (e) => {
        const m = byId(MASTERS, e.target.dataset.master ?? 0);
        if (!m) return;
        m.on = e.target.checked;
        toast(m.on ? 'ok' : 'info', m.name, m.on ? 'Снова в списке при назначении' : 'Новые заявки назначить нельзя, текущие остаются');
      };
    },
    redraw: draw,
  };
};
ACT.addMaster = () => dialog({
  title: 'Новый мастер', submit: 'Добавить',
  body: `<div class="grid grid--4">${field({ id: 'name', label: 'Имя и фамилия', attrs: 'placeholder="Напр: Олег Титов"' })}${field({ id: 'skill', label: 'Что ремонтирует', attrs: 'placeholder="Напр: Ноутбуки"' })}</div><div class="grid grid--4">${field({ id: 'limit', label: 'Заявок одновременно', value: 5, attrs: 'inputmode="numeric"', hint: 'При достижении предела полоса загрузки станет оранжевой' })}</div>`,
  rules: { name: need('Введите имя мастера'), skill: need('Укажите, что ремонтирует мастер'), limit: (v) => (Number.isInteger(+v) && +v > 0 && +v <= 30 ? '' : 'Введите число от 1 до 30') },
  onSubmit: (v) => { MASTERS.push({ id: MASTERS.length + 1, name: v.name, skill: v.skill, types: TYPES, limit: +v.limit, on: true }); refresh(); toast('ok', 'Мастер добавлен', v.name + ' уже в списке при назначении'); },
});
