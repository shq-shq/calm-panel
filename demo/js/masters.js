/* Technicians: card grid */
const MastersView = () => {
  const draw = () => keepFocus(() => {
    $('#masters').innerHTML = MASTERS.map((m) => {
      const now = loadOf(m), late = REPAIRS.filter((r) => r.master === m.id && isLate(r)).length, done = REPAIRS.filter((r) => r.master === m.id && r.status === 'done' && r.closed >= +NOW - 30 * DAY).length;
      return `<section class="card card--master"><div class="card__head"><span class="avatar">${initials(m.name)}</span><div class="two" style="flex:1"><h2>${esc(m.name)}</h2><span>${esc(m.skill)}</span></div>${late ? `<span class="tag is-red">${late} overdue</span>` : ''}</div>
        <div class="meter"><div><span class="muted">Workload</span><span>${now} of ${m.limit}</span></div><div class="bar" role="progressbar" aria-valuenow="${now}" aria-valuemin="0" aria-valuemax="${m.limit}" aria-label="Workload: ${esc(m.name)}"><i style="width:${Math.min(100, now / m.limit * 100)}%${now >= m.limit ? ';background:var(--orange)' : ''}"></i></div></div>
        <div class="tiles"><div class="tile"><span>Awaiting pickup</span><b>${REPAIRS.filter((r) => r.master === m.id && r.status === 'ready').length}</b></div><div class="tile"><span>Picked up, 30 days</span><b>${done}</b></div></div>
        <div class="card__foot"><a class="btn btn--sm" href="#/repairs?master=${m.id}">Repairs</a><span class="spacer"></span><label class="row small"><input class="toggle" type="checkbox" role="switch" data-master="${m.id}" data-fk="on-${m.id}" ${m.on ? 'checked' : ''}> Accepting repairs</label></div></section>`;
    }).join('') + `<button class="drop drop--card" id="addMaster" data-act="addMaster">${ic('userPlus', 18)}Add technician</button>`;
    renderIcons();
  });
  return {
    title: 'Technicians', nav: 'masters',
    html: head('Technicians', 'Who has how much work and who can take a new repair.') + '<section class="grid grid--3" id="masters"></section>',
    mount: () => {
      draw();
      $('#main').onchange = (e) => {
        const m = byId(MASTERS, e.target.dataset.master ?? 0);
        if (!m) return;
        m.on = e.target.checked;
        toast(m.on ? 'ok' : 'info', m.name, m.on ? 'Can be assigned to repairs again' : 'Can’t be given new repairs, current ones stay');
      };
    },
    redraw: draw,
  };
};
ACT.addMaster = () => dialog({
  title: 'New technician', submit: 'Add',
  body: `<div class="grid grid--4">${field({ id: 'name', label: 'Full name', attrs: 'placeholder="e.g. Oliver Turner"' })}${field({ id: 'skill', label: 'What they repair', attrs: 'placeholder="e.g. Laptops"' })}</div><div class="grid grid--4">${field({ id: 'limit', label: 'Repairs at a time', value: 5, attrs: 'inputmode="numeric"', hint: 'The workload bar turns orange at the limit' })}</div>`,
  rules: { name: need('Enter the technician’s name'), skill: need('Enter what the technician repairs'), limit: (v) => (Number.isInteger(+v) && +v > 0 && +v <= 30 ? '' : 'Enter a number from 1 to 30') },
  onSubmit: (v) => { MASTERS.push({ id: MASTERS.length + 1, name: v.name, skill: v.skill, types: TYPES, limit: +v.limit, on: true }); refresh(); toast('ok', 'Technician added', v.name + ' can now be assigned to repairs'); },
});
