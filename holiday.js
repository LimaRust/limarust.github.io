// Holiday decorations: a greeting line and a few falling signs, on by themselves around each holiday.
// To look at one at any time: add ?holiday=newyear (or valentine, spring, easter, halloween) to the address.
(() => {
  // Easter Sunday of the year (Gregorian calendar, Meeus algorithm)
  const easter = (y) => {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100;
    const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    return new Date(y, month - 1, ((h + l - 7 * m + 114) % 31) + 1);
  };
  const HOLIDAYS = {
    newyear: { sign: '❄', color: '#fff', bar: '#7a1f2b,#1f5a3a', ru: '🎄 С наступающим Новым годом!', en: '🎄 Happy holidays!', on: (m, d) => m === 12 || (m === 1 && d <= 14) },
    valentine: { sign: '❤', color: '#ff7a9c', bar: '#8a1f4d,#c2386b', ru: '💝 С Днём святого Валентина!', en: '💝 Happy Valentine’s Day!', on: (m, d) => m === 2 && d >= 10 && d <= 15 },
    spring: { sign: '✿', color: '#ffc3da', bar: '#3f7d4e,#b9577f', ru: '🌷 С 8 Марта!', en: '🌷 Happy Women’s Day!', on: (m, d) => m === 3 && d >= 6 && d <= 9 },
    easter: { sign: '✿', color: '#ffe27a', bar: '#4a7d3f,#a98b2b', ru: '🐣 Со светлой Пасхой!', en: '🐣 Happy Easter!', on: (m, d, now) => Math.abs(new Date(now.getFullYear(), m - 1, d) - easter(now.getFullYear())) <= 3 * 864e5 },
    halloween: { sign: '🎃', color: '#ff9a3c', bar: '#3a1c5c,#b35412', ru: '🎃 Счастливого Хэллоуина!', en: '🎃 Happy Halloween!', on: (m, d) => (m === 10 && d >= 24) || (m === 11 && d === 1) },
  };
  const now = new Date(), month = now.getMonth() + 1, day = now.getDate();
  const asked = new URLSearchParams(location.search).get('holiday');
  const holiday = Object.hasOwn(HOLIDAYS, asked) ? HOLIDAYS[asked] : Object.values(HOLIDAYS).find((h) => h.on(month, day, now));
  if (!holiday) return;
  const style = document.createElement('style');
  style.textContent = '.hd-bar{text-align:center;padding:8px 12px;font-weight:700;color:#fff;font-size:14px}'
    + '.hd-flake{position:fixed;top:-24px;z-index:40;pointer-events:none;opacity:.55;animation:hd-fall linear infinite}'
    + '@keyframes hd-fall{to{transform:translate3d(24px,105vh,0) rotate(360deg)}}'
    + '@media (prefers-reduced-motion:reduce){.hd-flake{display:none}}';
  document.head.appendChild(style);
  const [left, right] = holiday.bar.split(',');
  const bar = document.createElement('div');
  bar.className = 'hd-bar';
  bar.style.background = `linear-gradient(90deg,${left},${right},${left})`;
  bar.textContent = `${document.documentElement.lang === 'en' ? holiday.en : holiday.ru} Lima Rust 🍋`;
  const header = document.querySelector('header');
  if (header) header.after(bar); else document.body.prepend(bar);
  for (let i = 0; i < 18; i++) {
    const f = document.createElement('span');
    f.className = 'hd-flake';
    f.textContent = holiday.sign;
    f.setAttribute('aria-hidden', 'true');
    f.style.cssText = `color:${holiday.color};left:${Math.random() * 98}vw;font-size:${9 + Math.random() * 12}px;animation-duration:${8 + Math.random() * 10}s;animation-delay:-${Math.random() * 14}s`;
    document.body.appendChild(f);
  }
})();
