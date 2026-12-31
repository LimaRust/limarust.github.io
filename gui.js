// Game-menu look for the site: a side rail (desktop) or a bottom dock (phone), a quick search (Ctrl+K), panel styling and the new emblem.
// Everything is added on top of the page: removing the <script src="gui.js"> line brings the old look back.
(() => {
  const en = () => typeof LANG !== 'undefined' && LANG === 'en';
  const L = (ru, e) => (en() ? e : ru);
  // [hash, icon, ru, en, in the phone dock]
  const PAGES = [
    ['home', '🏠', 'Главная', 'Home', true],
    ['info', '📘', 'О сервере', 'About', false],
    ['kits', '🎒', 'Киты', 'Kits', true],
    ['donate', '💎', 'Донат', 'Donate', true],
    ['news', '📰', 'Новости', 'News', false],
    ['updates', '🆕', 'Обновления', 'Updates', false],
    ['wipe', '⏰', 'Вайпы', 'Wipes', false],
    ['help', '🚨', 'Жалобы', 'Reports', true],
    ['support', '💬', 'Поддержка', 'Support', false],
  ];
  // only found through the search
  const MORE = [['screens', '🖼️', 'Скриншоты', 'Screenshots'], ['ranks', '🎖️', 'Ранги', 'Ranks'], ['rules', '📜', 'Правила', 'Rules'], ['map', '🗺️', 'Карта', 'Map'], ['faq', '❓', 'Вопросы', 'FAQ'], ['perks', '👑', 'Возможности', 'Perks'], ['blocks', '🧱', 'Вайп-блоки', 'Wipe blocks'], ['wishes', '💡', 'Пожелания', 'Wishes'], ['top', '🏆', 'Топ игроков', 'Leaderboard'], ['discord', '🎧', 'Discord', 'Discord'], ['cabinet', '👤', 'Кабинет', 'Account']];

  const css = document.createElement('style');
  css.textContent = `
  :root{--rail:92px}
  #gp{position:fixed;left:0;top:0;height:3px;z-index:9500;background:linear-gradient(90deg,var(--lime),var(--orange));width:0;pointer-events:none}
  #gr{position:fixed;z-index:45;left:10px;top:84px;bottom:12px;width:74px;display:flex;flex-direction:column;gap:4px;padding:8px 6px;overflow-y:auto;scrollbar-width:none;background:linear-gradient(180deg,rgba(34,37,28,.94),rgba(16,18,12,.94));border:1px solid var(--line);border-radius:18px;box-shadow:0 14px 40px rgba(0,0,0,.45),inset 0 0 0 1px rgba(212,232,90,.05)}
  #gr a,#gr button{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 2px;border:1px solid transparent;border-radius:12px;background:none;color:var(--mute);font:600 10.5px var(--f-ui);text-decoration:none;cursor:pointer;transition:.16s}
  #gr i{font-style:normal;font-size:21px;line-height:1.2;transition:transform .16s}
  #gr a:hover,#gr button:hover{color:var(--fg);background:var(--panel3)}
  #gr a:hover i,#gr button:hover i{transform:scale(1.18)}
  #gr a.on{color:var(--lime-d);background:linear-gradient(160deg,#e9f98a,var(--lime));border-color:#f4ffc0;box-shadow:0 0 18px rgba(212,232,90,.35)}
  @media(min-width:1100px){body{padding-left:var(--rail)}header nav#nav{display:none}header #donbtn{margin-left:auto}#lsb,#lsp:not(.big){left:calc(var(--rail) + 12px)!important}}
  @media(max-width:1099px){
    #gr{left:8px;right:8px;top:auto;bottom:calc(8px + env(safe-area-inset-bottom,0px));width:auto;flex-direction:row;justify-content:space-around;padding:6px;overflow:visible}
    #gr a,#gr button{flex:1 1 0;min-width:0;padding:6px 2px}#gr .wide{display:none}
    body{padding-bottom:84px}#lsb{bottom:84px!important;left:auto!important;right:10px;width:48px;height:48px;padding:0!important;overflow:hidden;white-space:nowrap;font-size:22px!important;text-indent:11px;text-align:left}
  }
  /* panels */
  main .card,main .tl{position:relative;background:linear-gradient(165deg,rgba(46,51,36,.92),rgba(24,26,19,.95));box-shadow:0 8px 24px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.04);transition:transform .18s,border-color .18s,box-shadow .18s}
  main .card::before,main .tl::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .2s;background:radial-gradient(220px circle at var(--mx,50%) var(--my,0),rgba(212,232,90,.13),transparent 70%)}
  main .card:hover,main .tl:hover{border-color:rgba(212,232,90,.55);box-shadow:0 14px 34px rgba(0,0,0,.4),0 0 0 1px rgba(212,232,90,.12)}
  main .card:hover::before,main .tl:hover::before{opacity:1}
  main .ttl h2{text-transform:uppercase;letter-spacing:1.5px;text-shadow:0 0 22px rgba(212,232,90,.25)}
  main .ttl i{height:2px;position:relative}
  main textarea:focus,main input:focus{outline:2px solid var(--lime);outline-offset:1px}
  @media(prefers-reduced-motion:no-preference){main>section{animation:gin .35s ease both}@keyframes gin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}}
  .gl{object-fit:contain;display:block;border-radius:50%;box-shadow:0 0 18px rgba(212,232,90,.3)}
  /* quick search */
  #gk{position:fixed;inset:0;z-index:9600;display:none;align-items:flex-start;justify-content:center;padding:12vh 14px 0;background:rgba(5,6,3,.7);backdrop-filter:blur(5px)}
  #gk.on{display:flex}
  #gk .box{width:min(520px,100%);background:#1b1e15;border:1px solid var(--lime);border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.6)}
  #gk input{width:100%;box-sizing:border-box;background:#12140f;color:var(--fg);border:0;border-bottom:1px solid var(--line);padding:15px 18px;font:600 17px var(--f-ui);outline:0}
  #gk ul{list-style:none;margin:0;padding:6px;max-height:46vh;overflow:auto}
  #gk li a{display:flex;gap:12px;padding:10px 12px;border-radius:10px;color:var(--fg);text-decoration:none;font-weight:600}
  #gk li a.sel,#gk li a:hover{background:var(--lime);color:var(--lime-d)}`;
  css.textContent += `
  #gk ul{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px;max-height:60vh;padding:10px}
  #gk li a{flex-direction:column;align-items:center;justify-content:center;gap:4px;height:100%;box-sizing:border-box;padding:10px 4px;text-align:center;font-size:12px;border:1px solid var(--line)}
  #gk li a span{font-size:22px;line-height:1.1}`;
  // less text: descriptions are hidden, long lists open on a click
  css.textContent += `
  #home .wrap>p.mut,#tiles .tl small,#why .card p,.rank .rsub,#map .vmon,#map .vmeta .mc:first-child,#map .mapg b+.mut,#discord .dis p{display:none}
  #tiles .tgrid{grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}#tiles .tl{padding:16px 18px}#why .card{text-align:center}
  .dc.priv:not(.open) .pst>div:nth-child(n+4),.dc.priv:not(.open) .pft{display:none}
  #faq .ftab,#faq .ftab tbody,#faq .ftab tr,#faq .ftab th,#faq .ftab td{display:block;width:auto!important;text-align:left}
  #faq .ftab th{cursor:pointer}#faq .ftab th::after{content:" +";color:var(--lime)}#faq .ftab tr.open th::after{content:" −"}#faq .ftab tr:not(.open) td{display:none}
  #discord .card:not(.open)>ul{display:none}
  #screens .ttl{margin-top:34px}.shots{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
  .shots figure{margin:0;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:rgba(0,0,0,.25)}
  .shots img{display:block;width:100%;height:auto;transition:transform .2s}.shots a:hover img{transform:scale(1.03)}.shots a{display:block;overflow:hidden}
  .shots figcaption{padding:8px 12px;font:600 14px var(--f-ui)}.shots.plate .big{grid-column:span 2;grid-row:span 3}@media(max-width:600px){.shots.plate .big{grid-column:auto;grid-row:auto}}
  .tgm{margin:16px auto 0;max-width:420px;padding:14px 18px;border-radius:14px;background:#182533;color:#fff}.tgm b{color:#6ab3f3}.tgm pre{margin:6px 0 0;white-space:pre-wrap;font:15px/1.5 var(--f-ui)}
  #lbx{position:fixed;inset:0;z-index:10000;background:rgba(5,6,3,.93);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px}
  #lbx img{max-width:100%;max-height:82vh;border-radius:10px}#lbx div{display:flex;gap:10px;align-items:center;color:#fff;font:600 15px var(--f-ui)}
  #lbx button{background:var(--lime);color:#171a10;border:0;border-radius:8px;padding:8px 16px;font:700 15px var(--f-ui);cursor:pointer}
  .gm{background:none;border:0;padding:6px 0;color:var(--lime);font:600 13px var(--f-ui);cursor:pointer;text-decoration:underline}`;
  document.head.appendChild(css);

  const bar = document.createElement('div'); bar.id = 'gp';
  const rail = document.createElement('nav'); rail.id = 'gr';
  const find = document.createElement('div'); find.id = 'gk';
  find.innerHTML = '<div class="box" role="dialog" aria-modal="true"><input type="text" autocomplete="off"><ul></ul></div>';
  document.body.append(bar, rail, find);
  const input = find.querySelector('input'), list = find.querySelector('ul');

  const current = () => location.hash.slice(1).split(/[\/?]/)[0] || 'home';
  function draw() {
    const now = current();
    rail.setAttribute('aria-label', L('Разделы', 'Sections'));
    rail.innerHTML = PAGES.map(([h, i, ru, e, dock]) => `<a href="#${h}" class="${h === now ? 'on' : ''}${dock ? '' : ' wide'}"><i>${i}</i>${L(ru, e)}</a>`).join('')
      + `<button type="button" id="gs" title="Ctrl+K"><i>🔍</i>${L('Ещё', 'More')}</button>`;
    input.placeholder = L('Куда перейти? Например: правила', 'Where to? For example: rules');
  }
  let pick = 0;
  function search() {
    const q = input.value.trim().toLowerCase();
    const found = PAGES.concat(MORE).filter((p) => `${p[2]} ${p[3]} ${p[0]}`.toLowerCase().includes(q));
    pick = Math.min(pick, Math.max(0, found.length - 1));
    list.innerHTML = found.map((p, n) => `<li><a href="#${p[0]}" class="${n === pick ? 'sel' : ''}"><span>${p[1]}</span>${L(p[2], p[3])}</a></li>`).join('') || `<li style="padding:12px">${L('Ничего не найдено', 'Nothing found')}</li>`;
  }
  const open = () => { find.classList.add('on'); input.value = ''; pick = 0; search(); input.focus(); };
  const close = () => find.classList.remove('on');

  input.addEventListener('input', () => { pick = 0; search(); });
  addEventListener('keydown', (e) => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '');
    if (((e.ctrlKey || e.metaKey) && e.code === 'KeyK') || (e.key === '/' && !typing)) { e.preventDefault(); open(); return; }
    if (!find.classList.contains('on')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowDown') { e.preventDefault(); pick++; search(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); pick = Math.max(0, pick - 1); search(); }
    else if (e.key === 'Enter') { const a = list.querySelector('a.sel'); if (a) { location.hash = a.getAttribute('href'); close(); } }
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('#gs')) open();
    else if (e.target === find || e.target.closest('#gk li a')) close();
  });
  // the glow follows the mouse over a panel
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('main .card, main .tl');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`); card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });
  addEventListener('scroll', () => { const max = document.documentElement.scrollHeight - innerHeight; bar.style.width = max > 0 ? `${(scrollY / max) * 100}%` : '0'; }, { passive: true });

  // the new emblem wherever the page draws the old lemon slice (header, front page, footer); the page redraws itself, so it is watched
  const emblem = () => document.querySelectorAll('svg[aria-label="Lima Rust"]').forEach((svg) => {
    const img = document.createElement('img'), size = Math.round((Number(svg.getAttribute('width')) || 34) * 1.25);
    img.src = 'img/lemon2.png'; img.alt = 'Lima Rust'; img.className = 'gl'; img.style.width = img.style.height = `${size}px`;
    if (size > 60) img.style.margin = '0 auto';
    svg.replaceWith(img);
  });
  // a "more" button for the privilege cards and the Telegram card, and questions that open on a click
  const more = () => {
    document.querySelectorAll('.dc.priv, #discord .card').forEach((card) => {
      if (card.querySelector(':scope>.gm') || !card.querySelector('.pst, :scope>ul')) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'gm'; b.textContent = card.matches('.dc') ? L('Всё, что входит', 'Everything included') : L('Как подключить', 'How to connect');
      card.insertBefore(b, card.querySelector(':scope>.pbtn'));
    });
    document.querySelectorAll('#faq .ftab th:not([tabindex])').forEach((th) => { th.tabIndex = 0; th.setAttribute('role', 'button'); });
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.gm'), th = e.target.closest('#faq .ftab th');
    if (b) { const card = b.parentElement, on = card.classList.toggle('open'); b.setAttribute('aria-expanded', on); }
    else if (th) th.parentElement.classList.toggle('open');
  });
  addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('#faq .ftab th')) { e.preventDefault(); e.target.click(); } });

  // screenshots open large over the page; arrows move between them, Esc closes
  let shots = [], at = 0, box = null;
  const show = (i) => {
    at = (i + shots.length) % shots.length;
    box.querySelector('img').src = shots[at].getAttribute('href');
    box.querySelector('img').alt = box.querySelector('span').textContent = shots[at].querySelector('img').alt;
  };
  const hide = () => { if (box) { box.remove(); box = null; } };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a.shot');
    if (a) {
      e.preventDefault(); hide();
      shots = [...document.querySelectorAll('a.shot')];
      box = document.createElement('div'); box.id = 'lbx'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
      box.innerHTML = '<img><div><button type="button" data-l="-1" aria-label="prev">‹</button><span></span><button type="button" data-l="1" aria-label="next">›</button><button type="button" data-l="0" aria-label="close">✕</button></div>';
      document.body.appendChild(box); show(shots.indexOf(a)); box.querySelector('[data-l="0"]').focus();
    } else if (box && e.target.closest('#lbx')) {
      const b = e.target.closest('button');
      if (!b || b.dataset.l === '0') { if (b || e.target === box) hide(); } else show(at + Number(b.dataset.l));
    }
  });
  addEventListener('keydown', (e) => { if (!box) return; if (e.key === 'Escape') hide(); else if (e.key === 'ArrowRight') show(at + 1); else if (e.key === 'ArrowLeft') show(at - 1); });
  addEventListener('hashchange', hide);

  new MutationObserver(() => { emblem(); more(); }).observe(document.body, { childList: true, subtree: true });
  emblem(); more();

  addEventListener('hashchange', () => { draw(); close(); });
  document.addEventListener('change', (e) => { if (e.target.id === 'langsel') setTimeout(draw, 0); });
  draw();
})();
