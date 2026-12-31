// "Own donation": two tabs of small tiles. Perks for 30 days (prices and checkout stay in index.html) and an own kit paid with golden lemons.
(() => {
  const L = (ru, en) => (typeof LANG !== 'undefined' && LANG === 'en' ? en : ru);
  let tab = 'perks', group = 0, sending = false;
  const cart = {};
  const SLOTS = 6, STORE = 'lima_own_kits';
  const readSaved = () => { try { const v = JSON.parse(localStorage.getItem(STORE)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  // ready sets by purpose; the server kits come from own-kits.js
  const BASES = [
    { name: '🎒 Сет', items: { 'pistol.revolver': 1, 'ammo.pistol': 32, hoodie: 1, pants: 1, 'shoes.boots': 1, 'roadsign.jacket': 1, 'syringe.medical': 5, bandage: 10 } },
    { name: '🏠 База', items: { wood: 4000, stones: 4000, 'metal.fragments': 1000, 'door.hinged.metal': 1, 'lock.code': 2, 'box.wooden.large': 3, furnace: 1, 'cupboard.tool': 1 } },
    { name: '🪵 Ресурсы', items: { wood: 4000, stones: 4000, 'metal.fragments': 2000, cloth: 200, lowgradefuel: 200, scrap: 200 } },
    { name: '⚙️ Компоненты', items: { gears: 5, metalpipe: 5, metalspring: 5, metalblade: 10, roadsigns: 5, sewingkit: 5, tarp: 5, rope: 10 } },
  ];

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
  .ot img{width:64px;height:64px}.ogrid:not(.items) .ot img{width:92px;height:92px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.55))}
  .obase{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin:0 0 14px}.obase .lbl{color:var(--mute);font-size:13px}
  .oqty{display:flex;align-items:center;gap:8px;margin-top:auto}.oqty b{min-width:1.4em}
  .oqty button{width:30px;height:30px;border-radius:8px;border:1px solid var(--line);background:var(--panel3);color:var(--fg);font:700 17px var(--f-ui);cursor:pointer}
  .oqty button:disabled{opacity:.35;cursor:default}
  .obar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-top:16px}
  .omax{flex:1 1 180px;height:8px;border-radius:9px;background:var(--panel3);overflow:hidden}.omax i{display:block;height:100%;background:linear-gradient(90deg,var(--lime),var(--orange))}
  .omore{margin-top:2px;border:0;background:none;color:var(--lime);font:600 12px var(--f-ui);text-decoration:underline;cursor:pointer;padding:4px 8px}
  .oown input{width:100%;box-sizing:border-box;padding:7px;text-align:center;border-radius:8px;border:1px solid var(--line);background:var(--panel3);color:var(--fg);font:700 14px var(--f-ui)}
  #ohint span,#ohint small{display:block}
  .ogrid:not(.items) .ot img.ocow,.oabout img.ocow{width:100%;height:92px;object-fit:cover;border-radius:10px}.oabout img.ocow{height:200px}
  .oinside.big{justify-content:center}.oinside.big span{width:84px}.oinside.big img{width:72px;height:72px}
  .oabout{text-align:center}.oabout img{width:110px;height:110px}.oinside{display:flex;flex-wrap:wrap;gap:6px}.oinside span{display:flex;flex-direction:column;align-items:center;width:62px;padding:6px 2px;border:1px solid var(--line);border-radius:10px}.oinside img{width:44px;height:44px}`;
  document.head.appendChild(css);

  const rules = () => (LIVE.custom || {}).kit;
  const allItems = () => (rules() ? rules().groups.flatMap((g) => g.items) : []);
  const chosen = () => allItems().filter((i) => cart[i.id]);
  const cost = () => chosen().reduce((sum, i) => sum + i.price * cart[i.id], 0);
  const guns = () => chosen().filter((i) => i.gun).length;
  const canAdd = (i) => {
    const n = cart[i.id] || 0;
    if (i.gun && guns() >= rules().maxGuns) return false;
    return n < i.max && cost() + i.price <= rules().maxCost && (n > 0 || chosen().length < rules().maxKinds);
  };
  // the long labels of the catalogue do not fit a small button
  const short = (label) => label.replace(/^(киты|кит|быстрее на|короче на) /, '').replace(/ вместо \d+$/, '');

  // what each perk does on this server: [text, screenshot from img/screens]
  const INFO = {
    kit: ['Три кита выбранного уровня: боевой набор, ресурсы и компоненты. Действуют месяц, боевой набор и компоненты берутся раз в день, ресурсы раз в 2 дня, в меню сервера, раздел «Киты». Через месяц можно взять снова.', 'kits'],
    tag: ['Значок ★ перед ником в чате, чтобы тебя замечали. Выглядит так: <b style="color:#D4E85A">[★]</b> Ник: всем привет'],
    queue: ['Сервер полон, а ты заходишь сразу, без очереди.'],
    tickets: ['Твой тикет в Discord получает пометку ⭐ ПРИОРИТЕТ и встаёт первым в списке. Нужен привязанный Discord.'],
    priority: ['Два в одном. Сервер полон, а ты заходишь сразу. Твой тикет в Discord получает пометку ⭐ ПРИОРИТЕТ и стоит первым в списке.'],
    tagcolor: ['Свой цвет для значка [★] и для ника в чате. Палитра: выбираешь готовый цвет. Свой код: ставишь любой цвет, например #FF8800.'],
    autolock: ['Поставил код на замок один раз, и следующие замки закрываются этим же кодом. Во время рейда на новую дверь замок ставится сам, если он есть в инвентаре. Союзники по команде открывают твои замки с ключом без ключа. Выключить: /lockcode off'],
    homes: ['Больше точек дома для телепорта (у всех 2). В игре: /sethome имя и /home имя.'],
    tp: ['Короче ожидание перед телепортом и пауза после него.'],
    spin: ['Бесплатную рулетку можно крутить чаще.'],
    bonus: ['Лимоны за игру начисляются с выбранным множителем.'],
    stack: ['В твоём шкафу ресурсы лежат большими стопками: при ×2 в одну ячейку помещается вдвое больше.'],
    demolish: ['Дольше можно сносить и переделывать свои постройки после установки.'],
    turrets: ['Столько твоих автотурелей стреляют без электричества.'],
    bed: ['Кровать и спальник снова готовы для возрождения быстрее.'],
    upgrade: ['Открываешь свой шкаф, нажимаешь улучшение построек, и ресурсов списывается меньше на 5% или 10%. Пример: вместо 1000 камня уйдёт 900 при скидке 10%.'],
    attack: ['На твоём ударном вертолёте появляются мешки для вещей.'],
    cargo: ['На твоём грузовом вертолёте («корове») появляются ящики для вещей.'],
    kits: ['Ждать следующего кита нужно меньше.', 'kits'],
    outfit: ['Все готовые сеты скинов: 10 камуфляжей (белый, лес, пустыня, цифра, арктика, алмаз, разведка, бархан, спецназ, метель) и цветные сеты. Новые сеты добавляются сами. Пляжный и городской образы в китах бесплатны.'],
  };

  // what to do in the game once it is bought
  const HOW = {
    kit: 'Открой меню сервера, раздел «Киты», вкладка привилегий, и нажми «Получить».',
    tag: 'Ничего нажимать не надо: значок сам появится в чате.',
    tagcolor: 'Открой меню, раздел «Профиль», и нажми на цвет. Или напиши в чат /color. Со «своим кодом»: /color #FF8800.',
    priority: 'Очередь пропускается сама при входе. Для тикета привяжи Discord в кабинете на сайте и открой тикет на нашем Discord.',
    homes: 'Встань там, где нужна точка, напиши /sethome дом. Вернуться: /home дом.',
    tp: 'Телепортируйся как обычно, ждать будешь меньше.',
    spin: 'Открой меню, рулетку, и крути, когда пауза прошла.',
    bonus: 'Просто играй: лимоны начисляются сами.',
    stack: 'Клади ресурсы в шкаф, который поставил ты.',
    demolish: 'Возьми киянку, наведи на свою стену и выбери снос.',
    turrets: 'Поставь турель, заряди оружие и патроны и включи её без провода.',
    bed: 'После смерти выбирай кровать на экране возрождения.',
    upgrade: 'Подойди к своему шкафу и нажми улучшение построек.',
    attack: 'Открой тайник на своём ударном вертолёте.',
    cargo: 'Открой ящик на своём грузовом вертолёте.',
    kits: 'Бери киты в меню как обычно, таймер будет короче.',
    outfit: 'Напиши в чат /sets и нажми нужный сет: скины наденутся на твои вещи.',
  };

  function about(id) {
    const g = LIVE.custom.groups.find((x) => x.id === id), [text, shot] = INFO[id] || [''];
    const chosenOption = g.options.find((o) => o.pkg === ownPicked[id]);
    let content = '';
    if (id === 'kit' && typeof OWN_READY !== 'undefined') {
      const tier = (chosenOption || g.options[0]).label.replace('киты ', '');
      content = ['Сет', 'Ресурсы', 'Компоненты'].map((part) => OWN_READY.find((k) => k.name === tier + ' · ' + part)).filter(Boolean).map((kit) => `<h4 style="margin:14px 0 6px">${esc(kit.name)}</h4><div class="oinside">${Object.entries(kit.items).map(([item, n]) => `<span>${itemImg(item)}<small>×${n}</small></span>`).join('')}</div>`).join('');
    }
    if (id === 'outfit' && typeof OWN_CAMO !== 'undefined') content = OWN_CAMO.filter((k) => k.pics.length).map((k) => `<h4 style="margin:14px 0 6px;color:${esc(k.color)}">${esc(k.name)}</h4><div class="oinside big">${k.pics.map((url) => `<span><img src="${esc(url)}" alt="" loading="lazy"></span>`).join('')}</div>`).join('')
      + '<h4 style="margin:14px 0 6px">Цветные сеты</h4><div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">' + OWN_CAMO.filter((k) => !k.pics.length).map((k) => `<span style="border:1px solid ${esc(k.color)};border-radius:8px;padding:2px 8px;font-size:12px">${esc(k.name)}</span>`).join('') + '</div>';
    if (id === 'spin') content = `<img src="img/spin.jpg" alt="" loading="lazy" style="width:100%;border-radius:10px;margin-top:12px">`;
    if (id === 'tagcolor') content += '<div class="ohex" style="margin-top:14px;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center">'
      + '<b style="width:100%">Свой код цвета</b><input type="color" value="#ff8800" aria-label="Цвет"><input type="text" value="#FF8800" maxlength="7" size="9">'
      + '<button type="button" data-hex="name">На ник</button><button type="button" data-hex="tag">На значок</button><small style="width:100%"></small></div>';
    modal(`<div class="oabout">${id === 'spin' ? '' : art(id)}<h3>${esc(g.title)}</h3><p>${text}</p>${HOW[id] ? `<p><b>Как пользоваться:</b> ${HOW[id]}</p>` : ''}</div>${content}
    ${shot ? `<img src="img/screens/${shot}.jpg" alt="Как это выглядит в игре" loading="lazy" style="width:100%;border-radius:10px;margin-top:12px">` : ''}
    <hr style="border-color:#3a4226">${g.options.map((o) => ownLine(esc(o.label === 'есть' ? g.title : o.label), ownMoney(o.price))).join('')}`);
  }

  const AMOUNT = 'lima_own_lemons';
  const lastAmount = () => { try { return localStorage.getItem(AMOUNT) || ''; } catch (e) { return ''; } };
  function amountHint(n) {
    const packs = LIVE.goldPacks || [], deal = ownLemons(n, packs);
    if (!deal) return '<small>от 10 до 5000</small>';
    const more = packs.find((p) => p.gold > n && p.eur === deal.eur);
    return `<span class="pr">${ownMoney(deal.eur)}</span>${more ? `<small>столько же стоят ${more.gold} ЗЛ</small>` : ''}`;
  }
  function amountTile(packs) {
    const n = Number(lastAmount()), on = n && ownGold === n && !packs.some((p) => p.gold === n);
    return `<div class="ot oown${on ? ' on' : ''}"><button type="button" class="pick" data-own="amount" aria-pressed="${!!on}"><img src="img/emblems/coins-220.png" alt=""><b>Своё количество</b></button>
    <input id="oamount" type="number" inputmode="numeric" min="10" max="5000" placeholder="сколько ЗЛ" value="${esc(lastAmount())}" aria-label="Сколько золотых лимонов"><div id="ohint">${amountHint(n)}</div></div>`;
  }

  // golden lemons bought together with the set
  function lemonPacks() {
    const packs = LIVE.goldPacks || [];
    if (!packs.length) return '';
    return `<h3 style="text-align:center;margin:24px 0 10px">🍋 Докупить золотые лимоны</h3><div class="ogrid items">${packs.map((p) => `<div class="ot${ownGold === p.gold ? ' on' : ''}"><button type="button" class="pick" data-own="gold" data-n="${p.gold}" aria-pressed="${ownGold === p.gold}"><img src="img/emblems/coins-${p.gold}.png" alt="" loading="lazy" onerror="this.style.display='none'"><b>${p.gold} ЗЛ</b><span class="pr">${ownMoney(p.eur)}</span></button></div>`).join('')}${amountTile(packs)}</div>`;
  }

  // a real game item for every perk group
  const PICS = {"kit":"largebackpack","tag":"sign.wooden.small","queue":"door.hinged.toptier","tickets":"note","autolock":"lock.code","priority":"door.hinged.toptier","tagcolor":"spraycan","homes":"sleepingbag","tp":"map","spin":"spinner.wheel","bonus":"supply.signal","stack":"cupboard.tool","demolish":"hammer","turrets":"autoturret","bed":"bed","upgrade":"building.planner","attack":"attackhelicopter","cargo":"scraptransportheli","kits":"smallbackpack","outfit":"hoodie"};
  // the transport helicopter is shown with a photo from the game, not with its item icon
  const art = (id) => (id === 'attack' ? '<img class="ocow" src="img/heli-s.jpg" alt="">' : id === 'outfit' ? '<img class="ocow" src="img/outfits-s.jpg" alt="">' : id === 'spin' ? '<img class="ocow" src="img/spin-s.jpg" alt="">' : id === 'cargo' ? '<img class="ocow" src="img/cow-s.jpg" alt="">' : PICS[id] ? itemImg(PICS[id]) : ownArt(id));

  function perkTiles(c) {
    return `<div class="ogrid">${c.groups.map((g) => {
      const o = g.options.find((x) => x.pkg === ownPicked[g.id]), many = g.options.length > 1;
      return `<div class="ot${o ? ' on' : ''}"><button type="button" class="pick" data-own="toggle" data-g="${esc(g.id)}" aria-pressed="${!!o}">${art(g.id)}<b>${esc(g.title)}</b></button>`
        + (many ? `<div class="olv">${g.options.map((x) => `<button type="button" class="${x === o ? 'on' : ''}" data-own="level" data-g="${esc(g.id)}" data-p="${esc(x.pkg)}">${esc(short(x.label))}</button>`).join('')}</div>` : '')
        + `<span class="pr" style="margin-top:auto">${o ? ownMoney(o.price) : `<small>от ${ownMoney(g.options[0].price)}</small>`}</span><button type="button" class="omore" data-own="about" data-g="${esc(g.id)}">Подробнее</button></div>`;
    }).join('')}</div>
    ${lemonPacks()}
    <div class="card dnote obar"><b id="ownTotal">${ownTotalText()}</b><button type="button" class="btn org sm" onclick="ownCheckout()">К оплате</button></div>`;
  }

  // puts what the builder has from a kit into the cart, within all the limits
  function load(items) {
    Object.keys(cart).forEach((k) => delete cart[k]);
    const known = new Map(allItems().map((i) => [i.id, i]));
    let skipped = 0;
    for (const [id, amount] of Object.entries(items)) {
      const item = known.get(id);
      if (!item) { skipped++; continue; }
      let packs = Math.min(item.max, Math.max(1, Math.round(amount / item.amount)));
      while (packs && !canAdd(item)) packs = 0;
      for (let n = 0; n < packs && canAdd(item); n++) cart[id] = (cart[id] || 0) + 1;
      if (!cart[id]) skipped++;
    }
    toast(skipped ? `Перенесено. Не вошло вещей: ${skipped}` : 'Перенесено');
  }

  // six places; the newest goes first and the oldest drops out
  function save() {
    const items = Object.fromEntries(chosen().map((i) => [i.id, i.amount * cart[i.id]]));
    if (!Object.keys(items).length) return;
    const same = JSON.stringify(items), list = readSaved().filter((k) => JSON.stringify(k.items) !== same);
    const full = list.length >= SLOTS;
    list.unshift({ items, cost: cost() });
    try { localStorage.setItem(STORE, JSON.stringify(list.slice(0, SLOTS))); } catch (e) { return; }
    toast(full ? 'Сохранено, самый старый кит удалён' : 'Кит сохранён');
  }

  function bases() {
    const saved = readSaved();
    return `<div class="ocats obase"><span class="lbl">Взять за основу:</span>${BASES.map((b, n) => `<button type="button" data-own="base" data-n="${n}">${esc(b.name)}</button>`).join('')}
    ${typeof OWN_READY !== 'undefined' ? `<select id="oready" aria-label="Из действующих китов"><option value="">Из действующих китов…</option>${OWN_READY.map((k, n) => `<option value="${n}">${esc(k.name)}</option>`).join('')}</select>` : ''}</div>
    <div class="ocats obase"><span class="lbl">Мои (${saved.length} из ${SLOTS}):</span>${saved.map((k, n) => `<button type="button" data-own="mine" data-n="${n}" title="${esc(Object.keys(k.items).join(', '))}">Кит ${n + 1} · ${Number(k.cost) || 0} ЗЛ</button>`).join('') || '<span class="lbl">пока пусто</span>'}</div>`;
  }

  function kitTiles() {
    const r = rules();
    if (!r) return '<p class="mut" style="text-align:center">Свой кит скоро заработает.</p>';
    const total = cost();
    return `${bases()}<div class="ocats">${r.groups.map((g, n) => `<button type="button" class="${n === group ? 'on' : ''}" data-own="cat" data-n="${n}">${esc(g.title)}</button>`).join('')}</div>
    <div class="ogrid items">${r.groups[group].items.map((i) => {
      const n = cart[i.id] || 0;
      return `<div class="ot${n ? ' on' : ''}">${itemImg(i.id)}<b>${esc(i.name)}</b><small>×${i.amount}</small><span class="pr">${i.price} ЗЛ</span>
      <div class="oqty"><button type="button" data-own="less" data-i="${esc(i.id)}" aria-label="Меньше: ${esc(i.name)}"${n ? '' : ' disabled'}>−</button><b>${n}</b><button type="button" data-own="more" data-i="${esc(i.id)}" aria-label="Больше: ${esc(i.name)}"${canAdd(i) ? '' : ' disabled'}>+</button></div></div>`;
    }).join('')}</div>
    <div class="card dnote obar"><b>${total} из ${r.maxCost} ЗЛ · ${chosen().length} из ${r.maxKinds}</b><span class="omax"><i style="width:${Math.min(100, (total / r.maxCost) * 100)}%"></i></span>
    <button type="button" class="btn sm" data-own="clear"${total ? '' : ' disabled'}>Очистить</button><button type="button" class="btn sm" data-own="save"${total ? '' : ' disabled'}>Сохранить</button><button type="button" class="btn org sm" data-own="buy"${total ? '' : ' disabled'}>Купить кит</button></div>
    <p class="mut" style="text-align:center;font-size:13px">Разовый кит, забрать в игре: /mykit. До ${r.perWeek} в неделю. Один огнестрел в ките (выдаётся через сутки после вайпа), без взрывчатки.</p>`;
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
    const why = { gold: 'Не хватает лимонов', waiting: 'Прошлый кит ещё выдаётся', week: 'Лимит китов на эту неделю', cost: 'Кит слишком дорогой', kinds: 'Слишком много разных вещей', guns: 'Только один огнестрел в ките' };
    try {
      const r = await api('/api/custom/buy-kit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cart: Object.fromEntries(chosen().map((i) => [i.id, cart[i.id]])) }) });
      if (r.ok) { save(); Object.keys(cart).forEach((k) => delete cart[k]); closeM(); redraw(); toast('Готово. В игре напиши /mykit'); }
      else toast(why[r.error] || 'Не получилось');
    } catch (e) { toast('Не получилось, попробуй позже'); }
    sending = false;
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-own]');
    if (!b) return;
    const d = b.dataset, item = d.i && allItems().find((i) => i.id === d.i);
    if (d.own === 'pay') return pay();
    if (d.own === 'about') return about(d.g);
    if (d.own === 'buy') return confirmKit();
    if (d.own === 'save') { save(); return redraw(); }
    if (d.own === 'base') { load(BASES[d.n].items); return redraw(); }
    if (d.own === 'mine') { const k = readSaved()[d.n]; if (k) load(k.items); return redraw(); }
    if (d.own === 'tab') tab = d.t;
    else if (d.own === 'gold') ownGold = ownGold === Number(d.n) ? 0 : Number(d.n);
    else if (d.own === 'amount') {
      const n = Number(lastAmount());
      if (!ownLemons(n, LIVE.goldPacks || [])) return document.getElementById('oamount').focus();
      ownGold = ownGold === n ? 0 : n;
    }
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

  // the price follows the typing; the tiles are not drawn again, so the field keeps the cursor
  document.addEventListener('input', (e) => {
    if (e.target.id !== 'oamount') return;
    const n = Number(e.target.value), valid = !!ownLemons(n, LIVE.goldPacks || []);
    try { localStorage.setItem(AMOUNT, e.target.value); } catch (err) { /* private window */ }
    ownGold = valid ? n : 0;
    document.getElementById('ohint').innerHTML = amountHint(n);
    document.querySelectorAll('#own [data-own="gold"]').forEach((b) => {
      const same = Number(b.dataset.n) === ownGold;
      b.setAttribute('aria-pressed', same);
      b.parentElement.classList.toggle('on', same);
    });
    e.target.parentElement.classList.toggle('on', valid);
    ownRefresh();
  });

  document.addEventListener('change', (e) => {
    if (e.target.id !== 'oready' || e.target.value === '') return;
    load(OWN_READY[e.target.value].items);
    redraw();
  });

  SEC.own = page;
  if (location.hash.slice(1).split(/[\/?]/)[0] === 'own') redraw();
})();

document.addEventListener('input', (e) => {
  const box = e.target.closest?.('.ohex'); if (!box) return;
  const [pick, text] = box.querySelectorAll('input');
  if (e.target === pick) text.value = pick.value.toUpperCase();
  else if (/^#?[0-9a-f]{6}$/i.test(text.value)) pick.value = '#' + text.value.replace('#', '').toLowerCase();
});
document.addEventListener('click', async (e) => {
  const button = e.target.closest?.('.ohex [data-hex]'); if (!button) return;
  const box = button.closest('.ohex'), note = box.querySelector('small');
  note.textContent = 'Отправляю…';
  try {
    const r = await api('/api/custom/color', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: button.dataset.hex, hex: box.querySelectorAll('input')[1].value }) });
    note.textContent = r.ok ? 'Отправлено на сервер. Цвет появится в течение минуты, если у тебя куплен «свой код».'
      : r.error === 'often' ? 'Слишком часто, попробуй через час.' : 'Проверь код: шесть знаков, например #FF8800.';
  } catch { note.textContent = 'Сначала войди через Steam.'; }
});
