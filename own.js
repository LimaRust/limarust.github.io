// "Own donation": two tabs of small tiles. Perks for 30 days (prices and checkout stay in index.html) and an own kit paid with golden lemons.
(() => {
  const L = (ru, en) => (typeof LANG !== 'undefined' && LANG === 'en' ? en : ru);
  let tab = 'perks', group = 0, sending = false;
  const cart = {};

  const css = document.createElement('style');
  css.textContent = `
  .otabs,.ocats{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 0 14px}
  .ocats button,.olv button{border:1px solid var(--line);background:var(--panel3);color:var(--fg);border-radius:999px;cursor:pointer;font:600 13px var(--f-ui)}
  .ocats button{padding:7px 14px}.olv button{padding:4px 9px;font-size:12px}
  .ocats button.on,.olv button.on{background:var(--lime);border-color:var(--lime);color:var(--lime-d)}
  .ogrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:10px}
  .ogrid.items{grid-template-columns:repeat(auto-fill,minmax(112px,1fr))}
  .ot{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:12px 8px;border:1px solid var(--line);border-radius:14px;background:linear-gradient(165deg,rgba(46,51,36,.92),rgba(24,26,19,.95));color:var(--fg);transition:.15s}
  .ot.on{border-color:var(--lime);box-shadow:0 0 16px rgba(212,232,90,.28)}
  .ot .pick{all:unset;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;width:100%}
  .ot .pick:focus-visible{outline:2px solid var(--lime);outline-offset:3px;border-radius:8px}
  .ot b{font:700 13px/1.25 var(--f-ui)}.ot small{color:var(--mute);font-size:12px}.ot .pr{font:700 14px var(--f-ui);color:var(--orange)}
  .olv{display:flex;flex-wrap:wrap;gap:4px;justify-content:center}
  .ot img{width:56px;height:56px}
  .oqty{display:flex;align-items:center;gap:8px;margin-top:auto}.oqty b{min-width:1.4em}
  .oqty button{width:30px;height:30px;border-radius:8px;border:1px solid var(--line);background:var(--panel3);color:var(--fg);font:700 17px var(--f-ui);cursor:pointer}
  .oqty button:disabled{opacity:.35;cursor:default}
  .obar{position:sticky;bottom:76px;z-index:5;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-top:16px}
  .omax{flex:1 1 180px;height:8px;border-radius:9px;background:var(--panel3);overflow:hidden}.omax i{display:block;height:100%;background:linear-gradient(90deg,var(--lime),var(--orange))}
  @media(min-width:1100px){.obar{bottom:12px}}`;
  document.head.appendChild(css);

  const rules = () => (LIVE.custom || {}).kit;
  const allItems = () => (rules() ? rules().groups.flatMap((g) => g.items) : []);
  const chosen = () => allItems().filter((i) => cart[i.id]);
  const cost = () => chosen().reduce((sum, i) => sum + i.price * cart[i.id], 0);
  const canAdd = (i) => {
    const n = cart[i.id] || 0;
    return n < i.max && cost() + i.price <= rules().maxCost && (n > 0 || chosen().length < rules().maxKinds);
  };
  // the long labels of the catalogue do not fit a small button
  const short = (label) => label.replace(/^(кит|быстрее на|короче на) /, '').replace(/ вместо \d+$/, '');

  // groups without their own drawing in index.html get a picture sign instead of the plain cross
  const SIGNS = { kit: '🎒', tag: '🏷️', queue: '🚪', tickets: '🎫', autolock: '🔒', attack: '🚁', cargo: '📦' };
  const art = (id) => (OWN_ART[id] || !SIGNS[id] ? ownArt(id) : `<span aria-hidden="true" style="font-size:34px;line-height:46px">${SIGNS[id]}</span>`);

  function perkTiles(c) {
    return `<div class="ogrid">${c.groups.map((g) => {
      const o = g.options.find((x) => x.pkg === ownPicked[g.id]), many = g.options.length > 1;
      return `<div class="ot${o ? ' on' : ''}"><button type="button" class="pick" data-own="toggle" data-g="${esc(g.id)}" aria-pressed="${!!o}">${art(g.id)}<b>${esc(g.title)}</b></button>`
        + (many ? `<div class="olv">${g.options.map((x) => `<button type="button" class="${x === o ? 'on' : ''}" data-own="level" data-g="${esc(g.id)}" data-p="${esc(x.pkg)}">${esc(short(x.label))}</button>`).join('')}</div>` : '')
        + `<span class="pr" style="margin-top:auto">${o ? ownMoney(o.price) : `<small>от ${ownMoney(g.options[0].price)}</small>`}</span></div>`;
    }).join('')}</div>
    <div class="card dnote obar"><b id="ownTotal">${ownTotalText()}</b><select onchange="ownGold=+this.value;ownRefresh()" aria-label="Добавить лимоны"><option value="0">+ лимоны: не нужно</option>${(LIVE.goldPacks || []).map((p) => `<option value="${p.gold}"${ownGold === p.gold ? ' selected' : ''}>+ ${p.gold} ЗЛ · ${ownMoney(p.eur)}</option>`).join('')}</select><button type="button" class="btn org sm" onclick="ownCheckout()">К оплате</button></div>`;
  }

  function kitTiles() {
    const r = rules();
    if (!r) return '<p class="mut" style="text-align:center">Свой кит скоро заработает.</p>';
    const total = cost();
    return `<div class="ocats">${r.groups.map((g, n) => `<button type="button" class="${n === group ? 'on' : ''}" data-own="cat" data-n="${n}">${esc(g.title)}</button>`).join('')}</div>
    <div class="ogrid items">${r.groups[group].items.map((i) => {
      const n = cart[i.id] || 0;
      return `<div class="ot${n ? ' on' : ''}">${itemImg(i.id)}<b>${esc(i.name)}</b><small>×${i.amount}</small><span class="pr">${i.price} ЗЛ</span>
      <div class="oqty"><button type="button" data-own="less" data-i="${esc(i.id)}" aria-label="Меньше: ${esc(i.name)}"${n ? '' : ' disabled'}>−</button><b>${n}</b><button type="button" data-own="more" data-i="${esc(i.id)}" aria-label="Больше: ${esc(i.name)}"${canAdd(i) ? '' : ' disabled'}>+</button></div></div>`;
    }).join('')}</div>
    <div class="card dnote obar"><b>${total} из ${r.maxCost} ЗЛ · ${chosen().length} из ${r.maxKinds}</b><span class="omax"><i style="width:${Math.min(100, (total / r.maxCost) * 100)}%"></i></span>
    <button type="button" class="btn sm" data-own="clear"${total ? '' : ' disabled'}>Очистить</button><button type="button" class="btn org sm" data-own="buy"${total ? '' : ' disabled'}>Купить кит</button></div>
    <p class="mut" style="text-align:center;font-size:13px">Разовый кит, забрать в игре: /mykit. До ${r.perWeek} в неделю. Без оружия и взрывчатки.</p>`;
  }

  function page() {
    const c = LIVE.custom;
    if (!c || !c.groups) return `<section id="own"><div class="wrap">${ttl('Свой донат')}<p class="mut">Свой набор скоро заработает. Пока можно посмотреть <a href="#donate">готовые привилегии</a>.</p></div></section>`;
    return `<section id="own"><div class="wrap">${ttl('Свой донат')}
    <div class="otabs"><button type="button" class="btn sm${tab === 'perks' ? ' pri' : ''}" data-own="tab" data-t="perks">🧩 Привилегии</button><button type="button" class="btn sm${tab === 'kit' ? ' pri' : ''}" data-own="tab" data-t="kit">🎒 Свой кит</button><a class="btn sm" href="#donate">👑 Готовые</a></div>
    ${tab === 'kit' ? kitTiles() : `<p class="mut" style="text-align:center;font-size:13px">${c.days} дней · 3 пункта −10%, 5 пунктов −20% · сборка +${ownMoney(c.fee || 0)}</p>${perkTiles(c)}`}</div></section>`;
  }

  function redraw() {
    const old = document.getElementById('own');
    if (old) old.outerHTML = page();
  }

  function confirmKit() {
    const total = cost(), signed = ACC && ACC.steamId;
    modal(`<h3>Свой кит</h3>${chosen().map((i) => ownLine(`${esc(i.name)} ×${i.amount * cart[i.id]}`, `${i.price * cart[i.id]} ЗЛ`)).join('')}<hr style="border-color:#3a4226">${ownLine('Итого', `${total} ЗЛ`)}
    <div style="margin-top:14px">${signed ? '<button type="button" class="btn org" data-own="pay">🍋 Купить за лимоны</button>' : '<button type="button" class="btn pri" onclick="loginM()">Войти через Steam</button>'}</div>${signed ? ownBalance(total) : ''}`);
  }

  async function pay() {
    if (sending) return;
    sending = true;
    const why = { gold: 'Не хватает лимонов', waiting: 'Прошлый кит ещё выдаётся', week: 'Лимит китов на эту неделю', cost: 'Кит слишком дорогой', kinds: 'Слишком много разных вещей' };
    try {
      const r = await api('/api/custom/buy-kit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cart: Object.fromEntries(chosen().map((i) => [i.id, cart[i.id]])) }) });
      if (r.ok) { Object.keys(cart).forEach((k) => delete cart[k]); closeM(); redraw(); toast('Готово. В игре напиши /mykit'); }
      else toast(why[r.error] || 'Не получилось');
    } catch (e) { toast('Не получилось, попробуй позже'); }
    sending = false;
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-own]');
    if (!b) return;
    const d = b.dataset, item = d.i && allItems().find((i) => i.id === d.i);
    if (d.own === 'pay') return pay();
    if (d.own === 'buy') return confirmKit();
    if (d.own === 'tab') tab = d.t;
    else if (d.own === 'cat') group = Number(d.n);
    else if (d.own === 'clear') Object.keys(cart).forEach((k) => delete cart[k]);
    else if (d.own === 'more' && item && canAdd(item)) cart[item.id] = (cart[item.id] || 0) + 1;
    else if (d.own === 'less' && item && cart[item.id] && --cart[item.id] === 0) delete cart[item.id];
    else if (d.own === 'toggle' || d.own === 'level') {
      const g = LIVE.custom.groups.find((x) => x.id === d.g), p = d.p || g.options[0].pkg;
      ownPicked[d.g] = d.own === 'toggle' ? (ownPicked[d.g] ? '' : p) : (ownPicked[d.g] === p ? '' : p);
    }
    // the same button keeps the focus after the tiles are drawn again
    const key = ['own', 'g', 'p', 'i', 'n', 't'].filter((k) => d[k] !== undefined).map((k) => `[data-${k}="${d[k]}"]`).join('');
    redraw();
    document.querySelector(`#own ${key}`)?.focus({ preventScroll: true });
  });

  SEC.own = page;
  if (location.hash.slice(1).split(/[\/?]/)[0] === 'own') redraw();
})();
