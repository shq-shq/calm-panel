/* Сводка: всё считается из заявок за выбранный период и такой же период до него */
let period = 30;
const StatsView = () => {
  const draw = () => keepFocus(() => {
    const end = +dayStart(NOW) + DAY, start = end - period * DAY, before = start - period * DAY;
    const closed = (a, b, status) => REPAIRS.filter((r) => r.status === status && r.closed >= a && r.closed < b);
    const now = closed(start, end, 'done'), old = closed(before, start, 'done'), off = closed(start, end, 'cancel').length, offOld = closed(before, start, 'cancel').length;
    const sum = (l) => l.reduce((s, r) => s + total(r), 0), avg = (l) => (l.length ? sum(l) / l.length : 0);
    const days = (l) => (l.length ? l.reduce((s, r) => s + (r.closed - r.created) / DAY, 0) / l.length : 0);
    const change = (a, b, upGood = true) => {
      if (!b) return '';
      const p = Math.round((a - b) / b * 100);
      return `<span class="tag ${p === 0 ? '' : (p > 0) === upGood ? 'is-green' : 'is-red'}">${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p)}%</span>`;
    };
    const note = `к прошлым ${period} дням`;
    $('#kpi').innerHTML = kpis([
      ['Выручка', money(sum(now)), note, '', change(sum(now), sum(old))],
      ['Выдано устройств', now.length, note, '', change(now.length, old.length)],
      ['Средний чек', now.length ? money(avg(now)) : '—', note, '', change(avg(now), avg(old))],
      ['Средний срок ремонта', now.length ? days(now).toFixed(1).replace('.', ',') + ' дн.' : '—', note, '', change(days(now), days(old), false)],
      ['Отменено', off, note, '', change(off, offOld, false)],
    ]);
    $('#periods').innerHTML = [7, 30, 90].map((p) => `<button role="tab" data-period="${p}" data-fk="period-${p}" aria-selected="${p === period}">${p} дней</button>`).join('');

    // столбец — день, а для 90 дней — неделя (первая неполная: 90 = 12×7 + 6)
    const step = period === 90 ? 7 : 1, bars = [];
    for (let b = end; b > start; b -= step * DAY) { const a = Math.max(start, b - step * DAY), l = now.filter((r) => r.closed >= a && r.closed < b); bars.unshift({ a: new Date(a), b: new Date(b - 1), sum: sum(l), n: l.length }); }
    const top = Math.max(...bars.map((b) => b.sum), 1), pow = 10 ** Math.floor(Math.log10(top / 4)), tick = [1, 2, 2.5, 5, 10].map((k) => k * pow).find((k) => k * 4 >= top);
    const short = (d) => day(d).slice(0, 5), name = (b) => (step === 1 ? short(b.a) : `${short(b.a)}–${short(b.b)}`), each = Math.ceil(bars.length / (innerWidth < 760 ? 5 : 10));
    $('#plot').innerHTML = `<div class="plot__y">${[4, 3, 2, 1, 0].map((k) => `<span>${(tick * k).toLocaleString('ru-RU')}</span>`).join('')}</div>
      <div class="plot__area">${bars.map((b, i) => `<div class="plot__col ${i < bars.length * .15 ? 'is-start' : i > bars.length * .85 - 1 ? 'is-end' : ''}" data-tip="${name(b)}: ${money(b.sum)}"><i style="height:${b.sum / tick / 4 * 100}%"></i></div>`).join('')}</div>
      <div class="plot__x">${bars.map((b, i) => `<span>${(bars.length - 1 - i) % each ? '' : short(b.a)}</span>`).join('')}</div>`;
    $('#plotTitle').textContent = step === 1 ? 'Выручка по дням, ₽' : 'Выручка по неделям, ₽';
    $('#numbers').innerHTML = `<table class="table"><thead><tr><th>${step === 1 ? 'День' : 'Неделя'}</th><th class="num">Выдано</th><th class="num">Выручка</th></tr></thead><tbody>${[...bars].reverse().map((b) => `<tr><td>${name(b)}</td><td class="num">${b.n}</td><td class="num"><span class="strong">${money(b.sum)}</span></td></tr>`).join('')}</tbody></table>`;

    const share = (rows) => { const max = Math.max(...rows.map((r) => r[1]), 1); return rows.map(([t, v, s]) => `<div class="meter"><div><span>${esc(t)}</span><span><b class="strong">${s}</b></span></div><div class="bar" aria-hidden="true"><i style="width:${v / max * 100}%"></i></div></div>`).join('') || '<p class="muted">За этот период ничего не выдано.</p>'; };
    const groupBy = (key) => Object.values(now.reduce((o, r) => { const k = key(r); (o[k] ??= { k, n: 0, sum: 0 }).n++; o[k].sum += total(r); return o; }, {}));
    $('#types').innerHTML = share(groupBy((r) => r.type).sort((a, b) => b.sum - a.sum).map((g) => [g.k, g.sum, `${money(g.sum)}, ${Math.round(g.sum / sum(now) * 100)}%`]));
    $('#faults').innerHTML = share(groupBy((r) => r.fault).sort((a, b) => b.n - a.n).slice(0, 5).map((g) => [g.k, g.n, g.n]));
    $('#best').innerHTML = `<table class="table table--plain"><thead><tr><th>Мастер</th><th class="num">Выдано</th><th class="num">Средний срок</th><th class="num">Выручка</th></tr></thead><tbody>${MASTERS.map((m) => ({ m, l: now.filter((r) => r.master === m.id) })).sort((a, b) => sum(b.l) - sum(a.l)).map(({ m, l }) => `<tr><td><a class="two" href="#/repairs?master=${m.id}"><b>${esc(m.name)}</b><span>${esc(m.skill)}</span></a></td><td class="num">${l.length}</td><td class="num">${l.length ? days(l).toFixed(1).replace('.', ',') + ' дн.' : '—'}</td><td class="num"><span class="strong">${money(sum(l))}</span></td></tr>`).join('')}</tbody></table>`;
    renderIcons();
  });
  return {
    title: 'Сводка', nav: 'stats',
    html: head('Сводка', 'Выручка считается по выданным заявкам.', '<div class="tabs" role="tablist" aria-label="Период" id="periods"></div>') + `
      <section class="grid grid--4" id="kpi" aria-label="Показатели"></section>
      <div class="split split--stats"><section class="card"><div class="card__head"><h2 id="plotTitle"></h2></div><div class="plot" id="plot" aria-hidden="true"></div><details><summary>Показать числами</summary><div class="scroll" id="numbers" tabindex="0" aria-label="Выручка числами"></div></details></section>
        <section class="card" style="gap:16px"><div class="card__head"><h2>По типам устройств</h2></div><div class="stack" id="types"></div></section></div>
      <div class="split split--stats"><section class="panel"><div class="panel__head"><h2>Мастера</h2></div><div class="table-wrap" id="best"></div></section>
        <section class="card" style="gap:16px"><div class="card__head"><h2>Частые неисправности</h2></div><div class="stack" id="faults"></div></section></div>`,
    mount: () => { draw(); $('#periods').onclick = (e) => { const b = e.target.closest('[data-period]'); if (b) { period = +b.dataset.period; draw(); } }; },
    redraw: draw,
  };
};
