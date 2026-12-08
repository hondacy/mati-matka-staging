// ===== Game round types =====
// Each type: html(R) -> markup inside the game card
//            bind(card, R, api) -> wire up controls (api.check() to grade, api.setAnswer(v) for choice types)
//            check(card, R, tries, answer) -> { ok, hint, msg }
//            choice: true  -> no "check" button; tapping an option grades it

const fmt = (n) => n.toLocaleString('en-US');
const PLACES = [
  { v: 100000, name: 'מאות אלפים', color: '#7c5cd6' },
  { v: 10000, name: 'עשרות אלפים', color: '#f05478' },
  { v: 1000, name: 'אלפים', color: '#ff8a3d' },
  { v: 100, name: 'מאות', color: '#22a6b3' },
  { v: 10, name: 'עשרות', color: '#3cb371' },
  { v: 1, name: 'אחדות', color: '#e0a800' }
];
const GEM = { 'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9, 'י': 10, 'כ': 20, 'ל': 30, 'מ': 40, 'נ': 50, 'ס': 60, 'ע': 70, 'פ': 80, 'צ': 90, 'ק': 100, 'ר': 200, 'ש': 300, 'ת': 400,
  'ך': 20, 'ם': 40, 'ן': 50, 'ף': 80, 'ץ': 90 };
const gemValue = (w) => [...w].reduce((s, ch) => s + (GEM[ch] || 0), 0);
function gemWrite(n) { // standard writing, big -> small, with טו / טז
  let s = '';
  while (n >= 400) { s += 'ת'; n -= 400; }
  for (const [ch, v] of [['ש', 300], ['ר', 200], ['ק', 100]]) if (n >= v) { s += ch; n -= v; }
  if (n === 15) return s + 'טו';
  if (n === 16) return s + 'טז';
  for (const [ch, v] of [['צ', 90], ['פ', 80], ['ע', 70], ['ס', 60], ['נ', 50], ['מ', 40], ['ל', 30], ['כ', 20], ['י', 10]]) if (n >= v) { s += ch; n -= v; break; }
  const ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
  return s + ones[n];
}
const LIGHT = { blue: '#3a6fc4', orange: '#ff8a3d', red: '#f05478', yellow: '#ffc83c', green: '#3cb371', purple: '#7c5cd6' };
const LIGHT_NAME = { blue: 'כחולה', orange: 'כתומה', red: 'אדומה', yellow: 'צהובה', green: 'ירוקה', purple: 'סגולה' };
function lightHTML(c, num, big = false) {
  return `<span class="light ${big ? 'big' : ''}"><i style="background:${LIGHT[c]}"></i>${num != null ? `<small>${num}</small>` : ''}</span>`;
}
function hexHTML(n, cls = '') { return `<button class="hexpart ${cls}" data-n="${n}"><span>${fmt(n)}</span></button>`; }
function choiceHTML(opts) {
  return `<div class="options">${opts.map((o, k) => `<button class="opt" data-k="${k}">${o.html}</button>`).join('')}</div>`;
}


// ---------- helpers for part 2 (angles, clock, number line) ----------
const ANGLE_TYPES = [{ k: 'right', name: 'ישרה' }, { k: 'acute', name: 'חדה' }, { k: 'obtuse', name: 'קהה' }, { k: 'straight', name: 'שטוחה' }];
const angleType = (deg) => deg === 90 ? 'right' : deg === 180 ? 'straight' : deg < 90 ? 'acute' : 'obtuse';
function angleSVG(deg, rot = 0, size = 220) {
  const L = 90, c = 110, rad = (x) => x * Math.PI / 180;
  const p = (a) => [c + L * Math.cos(rad(a)), c - L * Math.sin(rad(a))];
  const [x1, y1] = p(rot), [x2, y2] = p(rot + deg);
  let mark;
  if (deg === 90) {
    const s = 18, q1 = [c + s * Math.cos(rad(rot)), c - s * Math.sin(rad(rot))], q3 = [c + s * Math.cos(rad(rot + 90)), c - s * Math.sin(rad(rot + 90))];
    mark = `<path d="M${q1} L${q1[0] + q3[0] - c},${q1[1] + q3[1] - c} L${q3}" fill="none" stroke="#22a6b3" stroke-width="4"/>`;
  } else {
    const r = 28, a1 = [c + r * Math.cos(rad(rot)), c - r * Math.sin(rad(rot))], a2 = [c + r * Math.cos(rad(rot + deg)), c - r * Math.sin(rad(rot + deg))];
    mark = `<path d="M${a1} A${r},${r} 0 ${deg > 180 ? 1 : 0},0 ${a2}" fill="none" stroke="#ff8a3d" stroke-width="5"/>`;
  }
  return `<svg class="geo" viewBox="0 0 220 220" width="${size}" height="${size}"><path d="M${x1},${y1} L${c},${c} L${x2},${y2}" fill="none" stroke="#2d3454" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>${mark}<circle cx="${c}" cy="${c}" r="6" fill="#f05478"/></svg>`;
}
const handsAngle = (h, m) => { let a = Math.abs((h % 12) * 30 + m * 0.5 - m * 6) % 360; return a > 180 ? 360 - a : a; };
function clockSVG(h, m, size = 220) {
  const c = 110, R = 100, rad = (x) => x * Math.PI / 180;
  let nums = '';
  for (let i = 1; i <= 12; i++) nums += `<text x="${c + 78 * Math.sin(rad(i * 30))}" y="${c - 78 * Math.cos(rad(i * 30)) + 6}" text-anchor="middle" font-size="17" font-weight="800" fill="#2d3454">${i}</text>`;
  let ticks = '';
  for (let i = 0; i < 60; i++) { const r1 = i % 5 ? 94 : 90; ticks += `<line x1="${c + r1 * Math.sin(rad(i * 6))}" y1="${c - r1 * Math.cos(rad(i * 6))}" x2="${c + 98 * Math.sin(rad(i * 6))}" y2="${c - 98 * Math.cos(rad(i * 6))}" stroke="#2d3454" stroke-width="${i % 5 ? 1.5 : 3}"/>`; }
  const ma = m * 6, ha = (h % 12) * 30 + m * 0.5;
  return `<svg class="geo" viewBox="0 0 220 220" width="${size}" height="${size}"><circle cx="${c}" cy="${c}" r="${R}" fill="#fff" stroke="#2d3454" stroke-width="6"/>${ticks}${nums}
    <line x1="${c}" y1="${c}" x2="${c + 72 * Math.sin(rad(ma))}" y2="${c - 72 * Math.cos(rad(ma))}" stroke="#22a6b3" stroke-width="6" stroke-linecap="round"/>
    <line x1="${c}" y1="${c}" x2="${c + 48 * Math.sin(rad(ha))}" y2="${c - 48 * Math.cos(rad(ha))}" stroke="#f05478" stroke-width="9" stroke-linecap="round"/>
    <circle cx="${c}" cy="${c}" r="7" fill="#2d3454"/></svg>`;
}
const clockTime = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
function numlineSVG(from, to, ticks, labels, arrowAt = null, mid = false, marker = null) {
  // left = small, right = big (numbers grow to the right)
  const x0 = 24, x1 = 336, y = 60, X = (v) => x0 + (x1 - x0) * (v - from) / (to - from);
  let s = `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="#2d3454" stroke-width="4"/>`;
  for (let i = 0; i <= ticks; i++) {
    const v = from + (to - from) * i / ticks, x = X(v), big = labels.includes(i);
    s += `<line x1="${x}" y1="${y - (big ? 14 : 8)}" x2="${x}" y2="${y + (big ? 14 : 8)}" stroke="#2d3454" stroke-width="${big ? 3 : 2}"/>`;
    if (big) s += `<text x="${x}" y="${y + 36}" text-anchor="middle" font-size="14" font-weight="800" fill="#22a6b3">${fmt(v)}</text>`;
  }
  if (mid) { const xm = X((from + to) / 2); s += `<line x1="${xm}" y1="${y - 20}" x2="${xm}" y2="${y + 20}" stroke="#f05478" stroke-width="3" stroke-dasharray="4 3"/><text x="${xm}" y="${y - 26}" text-anchor="middle" font-size="12" font-weight="800" fill="#f05478">אמצע</text>`; }
  if (arrowAt !== null) { const xa = X(from + (to - from) * arrowAt / ticks); s += `<path d="M${xa},${y - 14} l-9,-16 h18 z" fill="#ff8a3d"/>`; }
  if (marker !== null) { const xm = X(marker); s += `<g transform="translate(${xm},${y - 22})"><path d="M0,14 L-7,0 H7 Z" fill="#ff8a3d"/><text y="-6" text-anchor="middle" font-size="14" font-weight="800" fill="#ff8a3d">${fmt(marker)}</text></g>`; }
  return `<svg class="geo numline" viewBox="0 0 360 110" direction="ltr">${s}</svg>`;
}

const GAME_TYPES = {
  // ---------- part 5 (space station, geometry) ----------
  // tiles: tap floor squares to tile an area. R: { w, h, target, rect?:[a,b], prompt? } – rect = must be an a×b rectangle
  tiles: {
    html: (R) => `<div class="prompt">${R.prompt || `רצפו ${R.target} משבצות`}</div>
      <div class="tile-grid" style="--cols:${R.w}">${Array.from({ length: R.w * R.h }, (_, i) => `<button class="tg" data-i="${i}" aria-label="משבצת"></button>`).join('')}</div>
      <div class="stick-label">מרוצף: <b class="tg-count">0</b> משבצות</div>`,
    bind: (card) => $$('.tg', card).forEach(t => t.onclick = () => { t.classList.toggle('on'); Sound.pop(); $('.tg-count', card).textContent = $$('.tg.on', card).length; }),
    check: (card, R, tries) => {
      const on = $$('.tg.on', card).map(t => +t.dataset.i), n = on.length;
      let ok = n === R.target, hint = n > R.target ? 'ריצפתם יותר מדי משבצות' : 'צריך לרצף עוד משבצות';
      if (ok && R.rect) {
        const xs = on.map(i => i % R.w), ys = on.map(i => Math.floor(i / R.w));
        const bw = Math.max(...xs) - Math.min(...xs) + 1, bh = Math.max(...ys) - Math.min(...ys) + 1;
        ok = bw * bh === n && ((bw === R.rect[0] && bh === R.rect[1]) || (bw === R.rect[1] && bh === R.rect[0]));
        hint = bw * bh !== n ? 'הרצפה צריכה להיות מלבן מלא – בלי חורים ובלי בליטות' : `המלבן צריך להיות ${R.rect[0]} על ${R.rect[1]}`;
      }
      if (!ok && tries >= 1 && R.rect) hint = `רמז: ${R.rect[1]} שורות, ובכל שורה ${R.rect[0]} משבצות`;
      return { ok, hint };
    }
  },
  // mirror: complete the symmetric window. R: { w (even), h, left:[indices of lit cells in the left half, as x + y*w], axis:'v', prompt? }
  mirror: {
    html: (R) => {
      const lit = new Set(R.left);
      return `<div class="prompt">${R.prompt || 'השלימו את החלון כך שיהיה סימטרי לפי הציר'}</div>
        <div class="mirror-grid" style="--cols:${R.w}">${Array.from({ length: R.w * R.h }, (_, i) => { const x = i % R.w, left = x < R.w / 2;
          return `<button class="mg ${left ? 'fixed' : ''} ${left && lit.has(i) ? 'on' : ''} ${x === R.w / 2 - 1 ? 'axis-l' : ''}" data-i="${i}" ${left ? 'disabled' : ''} aria-label="משבצת"></button>`; }).join('')}</div>
        <div class="stick-label">הקו המקווקו הוא ציר הסימטרייה. לחצו על משבצות בצד ימין של הציר.</div>`;
    },
    bind: (card) => $$('.mg:not(.fixed)', card).forEach(t => t.onclick = () => { t.classList.toggle('on'); Sound.pop(); }),
    check: (card, R, tries) => {
      const lit = new Set(R.left), want = new Set([...lit].map(i => { const x = i % R.w, y = Math.floor(i / R.w); return (R.w - 1 - x) + y * R.w; }));
      const on = new Set($$('.mg.on:not(.fixed)', card).map(t => +t.dataset.i));
      const ok = on.size === want.size && [...want].every(i => on.has(i));
      const extra = [...on].filter(i => !want.has(i)).length, missing = [...want].filter(i => !on.has(i)).length;
      let hint = extra ? 'יש משבצת צבועה שאין לה בת־זוג בצד השני' : 'חסרות עוד משבצות';
      if (tries >= 1) hint = `רמז: כל משבצת נמצאת באותו מרחק מהציר כמו בת־הזוג שלה (חסרות ${missing}, מיותרות ${extra})`;
      return { ok, hint };
    }
  },
  // calendar: tap the right day. R: { month, startDay (0=Sunday), days, prompt, answer, mark? }
  calendar: {
    choice: true,
    html: (R) => {
      const dn = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];
      const cells = Array.from({ length: R.startDay }, () => '<span></span>').concat(Array.from({ length: R.days }, (_, i) =>
        `<button class="cd opt ${R.mark === i + 1 ? 'mark' : ''}" data-k="${i + 1}">${i + 1}</button>`));
      return `<div class="prompt">${R.prompt}</div>
        <div class="cal"><div class="cal-title">${R.month}</div><div class="cal-grid">${dn.map(d => `<b>${d}</b>`).join('')}${cells.join('')}</div></div>`;
    },
    check: (card, R, tries, k) => {
      const ok = k === R.answer;
      let hint = k < R.answer ? 'מוקדם מדי – המשיכו לספור' : 'מאוחר מדי – ספרו שוב';
      if (tries >= 1) hint = R.hint || hint;
      return { ok, hint };
    }
  },

  // ---------- mission 1: fractions on the rocket body ----------
  fill: {
    html: (R) => {
      const msg = R.prompt ? R.prompt : R.n === R.parts ? `בנו את כל גוף הטיל – ${LTR(F(R.n, R.parts))}` : `בנו ${LTR(F(R.n, R.parts))} מגוף הטיל`;
      return `<div class="prompt">${msg}</div>${stickHTML({ parts: R.parts })}
        <div class="stick-label">${R.label || `גוף הטיל מחולק ל־${R.parts} חלקים שווים. לחצו על חלק כדי להרכיב אותו.`}</div>`;
    },
    bind: (card) => $$('.stick:not(.readonly)', card).forEach(bindStick),
    check: (card, R, tries) => {
      const c = countOn($('.stick:not(.readonly)', card));
      let hint = c > R.n ? 'הרכבתם יותר מדי חלקים' : 'צריך להרכיב עוד';
      if (tries >= 1) hint = `המונה הוא ${R.n} – הרכיבו ${R.n} חלקים בדיוק`;
      return { ok: c === R.n, hint };
    }
  },
  equal: {
    html: (R) => {
      const [tp, tn] = R.top;
      return `<div class="prompt">בנו בטיל התחתון חלק <u>שווה</u> למה שבנוי בטיל העליון</div>
        ${stickHTML({ parts: tp, filled: tn, readonly: true, small: true })}
        <div class="stick-label">${LTR(F(tn, tp))}</div>
        ${stickHTML({ parts: R.bottom })}
        <div class="stick-label">הטיל התחתון מחולק ל־${R.bottom} חלקים</div>`;
    },
    bind: (card) => $$('.stick:not(.readonly)', card).forEach(bindStick),
    check: (card, R, tries) => {
      const [tp, tn] = R.top; const c = countOn($('.stick:not(.readonly)', card));
      const ok = c * tp === tn * R.bottom;
      let hint = c * tp > tn * R.bottom ? 'יותר מדי – השוו לאורך הבנוי בטיל העליון' : 'עוד קצת – השוו לאורך הבנוי בטיל העליון';
      if (tries >= 1) hint = `רמז: צריך ${tn * R.bottom / tp} חלקים בנויים`;
      return { ok, hint, msg: ok ? LTR(F(tn, tp) + ' = ' + F(c, R.bottom)) : '' };
    }
  },

  // ---------- mission 2: fuel tanks (place value up to a million) ----------
  tanks: {
    html: (R) => {
      const start = R.start || 0;
      const digits = String(start).padStart(6, '0').split('').map(Number);
      return `<div class="prompt">${R.prompt || `מלאו בדיוק <span class="ltr num-big">${fmt(R.target)}</span> ליטר`}</div>
        <div class="fuel-total">במנוע: <b class="ltr" id="fuelTotal">${fmt(start)}</b> ליטר</div>
        <div class="tanks ltr-row">${PLACES.map((p, i) => `
          <div class="tankcol" data-i="${i}" style="--c:${p.color}">
            <button class="tbtn plus" aria-label="הוספת מכל של ${fmt(p.v)}">+</button>
            <div class="tankview"><div class="tankfill" style="height:${digits[i] * 10}%"></div><b>${digits[i]}</b></div>
            <button class="tbtn minus" aria-label="הורדת מכל של ${fmt(p.v)}">−</button>
            <div class="tlabel">${fmt(p.v)}</div>
          </div>`).join('')}
        </div>`;
    },
    bind: (card, R) => {
      const counts = String(R.start || 0).padStart(6, '0').split('').map(Number);
      card._counts = counts;
      const upd = () => {
        $$('.tankcol', card).forEach((col, i) => {
          $('b', col).textContent = counts[i];
          $('.tankfill', col).style.height = counts[i] * 10 + '%';
        });
        $('#fuelTotal', card).textContent = fmt(counts.reduce((s, c, i) => s + c * PLACES[i].v, 0));
      };
      $$('.tankcol', card).forEach((col, i) => {
        $('.plus', col).onclick = () => { if (counts[i] < 9) { counts[i]++; Sound.pop(); upd(); } else Sound.bad(); };
        $('.minus', col).onclick = () => { if (counts[i] > 0) { counts[i]--; Sound.unpop(); upd(); } };
      });
    },
    check: (card, R, tries) => {
      const counts = card._counts;
      const total = counts.reduce((s, c, i) => s + c * PLACES[i].v, 0);
      const want = String(R.target).padStart(6, '0').split('').map(Number);
      const wrong = want.findIndex((d, i) => d !== counts[i]);
      let hint = total > R.target ? 'יותר מדי דלק!' : 'חסר עוד דלק';
      if (wrong >= 0) hint += ` בדקו את מכלי ה${PLACES[wrong].name}` + (tries >= 1 ? ` – צריך ${want[wrong]}` : '');
      return { ok: total === R.target, hint };
    }
  },

  // ---------- mission 3: gematria launch code ----------
  letters: {
    html: (R) => `<div class="prompt">${R.prompt || `הקלידו את קוד השיגור: <span class="num-big">${R.target}</span>`}</div>
      <div class="codebox"><span id="codeStr" class="code-str">&nbsp;</span><span class="code-sum">= <b id="codeSum">0</b></span></div>
      <div class="keypad">${'אבגדהוזחטיכלמנסעפצקרשת'.split('').map(ch => `<button class="key" data-ch="${ch}"><b>${ch}</b><small>${GEM[ch]}</small></button>`).join('')}
        <button class="key del" data-del="1" aria-label="מחיקה">⌫</button></div>`,
    bind: (card) => {
      card._code = '';
      const upd = () => { $('#codeStr', card).innerHTML = card._code || '&nbsp;'; $('#codeSum', card).textContent = gemValue(card._code); };
      $$('.key', card).forEach(k => k.onclick = () => {
        if (k.dataset.del) { card._code = card._code.slice(0, -1); Sound.unpop(); }
        else if (card._code.length < 7) { card._code += k.dataset.ch; Sound.pop(); }
        upd();
      });
    },
    check: (card, R, tries) => {
      const code = card._code, v = gemValue(code), std = gemWrite(R.target);
      if (v !== R.target) {
        let hint = v > R.target ? `יצא ${v} – יותר מדי` : `יצא ${v} – חסר עוד ${R.target - v}`;
        if (tries >= 1) hint += ` (רמז: ${std})`;
        return { ok: false, hint };
      }
      if ((R.target === 15 || R.target === 16) && code !== std) return { ok: false, hint: `נכון בחשבון! אבל את ${R.target} כותבים ${std}` };
      const sorted = [...code].every((ch, i, a) => i === 0 || GEM[a[i - 1]] >= GEM[ch]);
      return { ok: true, msg: sorted ? `${code} = ${R.target}` : `נכון! טיפ: כותבים מהגדול לקטן – ${std}` };
    }
  },
  word: {
    choice: true,
    html: (R) => {
      const v = gemValue(R.word);
      const opts = shuffle([...new Set([v, v + 10, Math.max(1, v - 9), v + 100 > 999 ? v - 100 : v + 100, v + 1])].slice(0, 4));
      if (!opts.includes(v)) opts[0] = v;
      R._opts = shuffle(opts).map(x => ({ html: String(x), correct: x === v }));
      return `<div class="prompt">${R.prompt || 'מה הערך של המילה?'}</div>
        <div class="codebox big-word">${R.word}</div>${choiceHTML(R._opts)}`;
    },
    check: (card, R, tries, k) => ({ ok: R._opts[k].correct, hint: `חברו את ערכי כל האותיות: ${[...R.word].map(ch => GEM[ch]).join(' + ')}`, msg: `${R.word} = ${gemValue(R.word)}${R.note ? ' – ' + R.note : ''}` })
  },

  // ---------- mission 4: navigation lights & seats ----------
  beads: {
    choice: true,
    html: (R) => {
      const show = R.show || 9;
      let row = '';
      for (let i = 1; i <= show; i++) row += lightHTML(R.pattern[(i - 1) % R.pattern.length], i);
      const colors = [...new Set(R.pattern)];
      R._opts = colors.map(c => ({ html: `${lightHTML(c, null, true)} ${LIGHT_NAME[c]}`, correct: c === R.pattern[(R.ask - 1) % R.pattern.length] }));
      return `<div class="prompt">נורות הניווט נדלקות לפי דגם חוזר.<br>איזה צבע תהיה <b>נורה ${R.ask}</b>?</div>
        <div class="lights">${row}<span class="dots">…</span></div>${choiceHTML(R._opts)}`;
    },
    check: (card, R, tries, k) => {
      const L = R.pattern.length, base = Math.floor(R.ask / L) * L;
      return { ok: R._opts[k].correct, hint: `רמז: הדגם חוזר כל ${L} נורות. ${base} היא כפולה של ${L}…`,
        msg: `נורה ${R.ask} ${LIGHT_NAME[R.pattern[(R.ask - 1) % L]]}!` };
    }
  },
  seats: {
    choice: true,
    html: (R) => {
      let grid = '';
      for (let n = 1; n <= 12; n++) grid += `<div class="seat ${n % 3 === 0 ? 'win' : ''}">${n}</div>`;
      R._opts = [{ html: '🪟 ליד החלון', v: 0 }, { html: 'באמצע', v: 2 }, { html: '🚶 ליד המעבר', v: 1 }].map(o => ({ ...o, correct: R.ask % 3 === o.v }));
      return `<div class="prompt">בתא הצוות 3 מושבים בכל שורה.<br>איפה נמצא <b>מושב ${R.ask}</b>?</div>
        <div class="cabin"><span class="aisle-l">מעבר</span><div class="seats ltr-row">${grid}</div><span class="win-l">חלון</span></div>${choiceHTML(R._opts)}`;
    },
    check: (card, R, tries, k) => {
      const where = ['ליד החלון', 'ליד המעבר', 'באמצע'][R.ask % 3];
      return { ok: R._opts[k].correct, hint: 'רמז: המושבים ליד החלון הם כפולות של 3 (3, 6, 9…)', msg: `מושב ${R.ask} – ${where}` };
    }
  },


  // ---------- part 2: angles & clock ----------
  angle: {
    choice: true,
    html: (R) => { R._opts = ANGLE_TYPES.map(o => ({ html: o.name, correct: o.k === angleType(R.deg) }));
      return `<div class="prompt">${R.prompt || 'איזו זווית זו?'}</div><div class="center">${angleSVG(R.deg, R.rot || 0)}</div>${choiceHTML(R._opts)}`; },
    check: (card, R, tries, k) => ({ ok: R._opts[k].correct, hint: R.deg < 180 ? 'רמז: השוו לפינה של דף – זווית ישרה' : 'רמז: שתי הצלעות על קו אחד', msg: `זווית ${ANGLE_TYPES.find(o => o.k === angleType(R.deg)).name}` })
  },
  clock: {
    choice: true,
    html: (R) => { const deg = handsAngle(R.h, R.m); R._deg = deg;
      R._opts = ANGLE_TYPES.map(o => ({ html: o.name, correct: o.k === angleType(Math.round(deg)) }));
      return `<div class="prompt">השעה <span class="ltr num-big">${clockTime(R.h, R.m)}</span>. איזו זווית יש בין המחוגים?</div><div class="center">${clockSVG(R.h, R.m)}</div>${choiceHTML(R._opts)}`; },
    check: (card, R, tries, k) => ({ ok: R._opts[k].correct, hint: 'רמז: כל מספר בשעון שווה 30°. זווית ישרה = 3 מספרים', msg: `הזווית היא ${Math.round(R._deg)}°` })
  },

  // ---------- part 2: number line & rounding ----------
  numline: {
    choice: true,
    html: (R) => { const step = (R.to - R.from) / R.ticks, v = R.from + step * R.at;
      R._opts = shuffle([...new Set([v, v + step, v - step, R.from + step * 10 * R.at / R.ticks + (step === 1 ? 2 : step * 2)])].filter(x => x >= 0).slice(0, 4)).map(x => ({ html: `<span class="ltr">${fmt(x)}</span>`, correct: x === v }));
      if (!R._opts.some(o => o.correct)) R._opts[0] = { html: `<span class="ltr">${fmt(v)}</span>`, correct: true };
      return `<div class="prompt">איזה מספר מסמן החץ?</div><div class="center">${numlineSVG(R.from, R.to, R.ticks, [0, R.ticks], R.at)}</div>${choiceHTML(R._opts)}`; },
    check: (card, R, tries, k) => ({ ok: R._opts[k].correct, hint: `רמז: מ־${fmt(R.from)} עד ${fmt(R.to)} יש ${R.ticks} קפיצות. כמה כל קפיצה?`, msg: `כל קפיצה היא ${fmt((R.to - R.from) / R.ticks)}` }),
  },
  round: {
    choice: true,
    html: (R) => { const lo = Math.floor(R.n / R.to) * R.to, hi = lo + R.to, ans = R.n - lo >= R.to / 2 ? hi : lo;
      R._ans = ans;
      R._opts = [lo, hi].map(x => ({ html: `<span class="ltr">${fmt(x)}</span>`, correct: x === ans }));
      const name = { 10: 'לעשרות', 100: 'למאות', 1000: 'לאלפים', 10000: 'לעשרות אלפים' }[R.to];
      return `<div class="prompt">עגלו ${name}: <span class="ltr num-big">${fmt(R.n)}</span></div><div class="center">${numlineSVG(lo, hi, 10, [0, 10], null, true, R.n)}</div>${choiceHTML(R._opts)}`; },
    check: (card, R, tries, k) => ({ ok: R._opts[k].correct, hint: 'רמז: האם המספר לפני האמצע או אחריו? בדיוק באמצע – מעגלים למעלה', msg: `${fmt(R.n)} ≈ ${fmt(R._ans)}` })
  },

  // ---------- part 2: vertical addition / subtraction ----------
  digits: {
    html: (R) => {
      const res = R.op === '+' ? R.a + R.b : R.op === '×' ? R.a * R.b : R.a - R.b, len = String(Math.max(R.a, res)).length;
      R._res = res; R._len = len;
      const row = (n) => String(n).padStart(len, ' ').split('').map(ch => `<span>${ch.trim()}</span>`).join('');
      let wheels = ''; for (let i = 0; i < len; i++) wheels += `<button class="wheel" data-i="${i}"><b>?</b><small>▲</small></button>`;
      return `<div class="prompt">${R.prompt || 'פתרו במאונך – לחצו על כל ספרה כדי לשנות אותה'}</div>
        <div class="vert ltr-row" style="--n:${len}"><div class="vrow">${row(R.a)}</div><div class="vrow"><em>${R.op === '+' ? '+' : R.op === '×' ? '×' : '−'}</em>${row(R.b)}</div><div class="vline"></div><div class="vrow wheels">${wheels}</div></div>
        <div class="stick-label">לחיצה מעלה את הספרה ב־1 (אחרי 9 חוזרים ל־0)</div>`;
    },
    bind: (card, R) => {
      card._d = Array(R._len).fill(null);
      $$('.wheel', card).forEach(w => w.onclick = () => { const i = +w.dataset.i; card._d[i] = card._d[i] === null ? 0 : (card._d[i] + 1) % 10; $('b', w).textContent = card._d[i]; Sound.pop(); });
    },
    check: (card, R, tries) => {
      const want = String(R._res).padStart(R._len, '0').split('').map(Number);
      const got = card._d.map(x => x === null ? 0 : x);
      const wrong = [];
      want.forEach((dg, i) => { if (dg !== got[i]) wrong.push(R._len - 1 - i); });
      const names = ['האחדות', 'העשרות', 'המאות', 'האלפים', 'עשרות האלפים', 'מאות האלפים'];
      return { ok: !wrong.length, hint: wrong.length ? `בדקו את ספרת ${names[Math.min(...wrong)]}${tries >= 1 ? (R.op === '×' ? ' – אל תשכחו להוסיף את מה שהעברתם!' : ' – אל תשכחו המרה!') : ''}` : '', msg: `<span class="ltr">${fmt(R.a)} ${R.op === '+' ? '+' : R.op === '×' ? '×' : '−'} ${fmt(R.b)} = ${fmt(R._res)}</span>` };
    }
  },

  // ---------- part 2: generic multiple choice (generator) & sorting ----------
  mc: {
    choice: true,
    html: (R) => { const q = R.gen(); R._q = q;
      return `<div class="prompt">${q.prompt}</div>${q.extra || ''}${choiceHTML(q.options)}`; },
    check: (card, R, tries, k) => ({ ok: R._q.options[k].correct, hint: R._q.hint || 'נסו שוב – חשבו לאט', msg: R._q.why || '' })
  },
  sort: {
    html: (R) => { const card_nums = shuffle(R.nums);
      return `<div class="prompt">${R.prompt || 'לחצו על המספרים מהקטן לגדול'}</div>
        <div class="sorted" id="sorted"></div><div class="parts">${card_nums.map(n => `<button class="chip" data-n="${n}"><span class="ltr">${fmt(n)}</span></button>`).join('')}</div>
        <div class="row" style="margin-top:8px"><button class="btn ghost" id="sortReset" style="padding:8px 18px;font-size:1rem">התחלה מחדש</button></div>`; },
    bind: (card, R) => {
      card._seq = [];
      const upd = () => { $('#sorted', card).innerHTML = card._seq.map(n => `<span class="ltr">${fmt(n)}</span>`).join(' &lt; ') || '&nbsp;'; };
      $$('.chip', card).forEach(c => c.onclick = () => { if (c.disabled) return; c.disabled = true; card._seq.push(+c.dataset.n); Sound.pop(); upd(); });
      $('#sortReset', card).onclick = () => { card._seq = []; $$('.chip', card).forEach(c => c.disabled = false); upd(); };
      upd();
    },
    check: (card, R, tries) => {
      const want = [...R.nums].sort((a, b) => a - b);
      const ok = card._seq.length === want.length && card._seq.every((n, i) => n === want[i]);
      if (!ok) { card._seq = []; $$('.chip', card).forEach(c => c.disabled = false); $('#sorted', card).innerHTML = '&nbsp;'; }
      return { ok, hint: card._seq.length < want.length && !ok ? 'בחרו את כל המספרים, מהקטן לגדול' : 'רמז: קודם סופרים ספרות – למי יש פחות ספרות?', msg: `<span class="ltr">${want.map(fmt).join(' < ')}</span>` };
    }
  },


  // ---------- part 3: comparing fractions ----------
  fcompare: {
    choice: true,
    html: (R) => {
      const [a, b] = R.a, [c, d] = R.b, l = a * d, r = c * b;
      const right = l > r ? '>' : l < r ? '<' : '=';
      R._right = right;
      R._opts = ['>', '=', '<'].map(s => ({ html: `<span class="cmp">${s}</span>`, correct: s === right }));
      return `<div class="prompt">${R.prompt || 'איזה סימן מתאים?'}</div>
        <div class="fcmp ltr-row"><span class="big">${F(a, b)}</span><span class="qmark">?</span><span class="big">${F(c, d)}</span></div>
        ${R.bars === false ? '' : `<div class="cmp-bars">${stickHTML({ parts: b, filled: a, readonly: true, small: true, plain: true, color: '#22a6b3' })}<div class="stick-label">${LTR(F(a, b))}</div>${stickHTML({ parts: d, filled: c, readonly: true, small: true, plain: true, color: '#ff8a3d' })}<div class="stick-label">${LTR(F(c, d))}</div></div>`}
        <div class="options three">${R._opts.map((o, k) => `<button class="opt" data-k="${k}">${o.html}</button>`).join('')}</div>`;
    },
    check: (card, R, tries, k) => {
      const [a, b] = R.a, [c, d] = R.b;
      const hint = b === d ? 'רמז: אותו מכנה – משווים את המונים' : a === c ? 'רמז: אותו מונה – ככל שהמכנה גדול יותר, כל חלק קטן יותר' : 'רמז: השוו את האורכים של הפסים הצבועים';
      return { ok: R._opts[k].correct, hint, msg: `<span class="ltr">${F(a, b)} ${R._right} ${F(c, d)}</span>` };
    }
  },

  // ---------- part 3: two-step word problems (answer step 1, then step 2) ----------
  twostep: {
    selfDriven: true,
    html: (R) => {
      R._step = 0;
      return `<div class="prompt story">${R.story}</div><div id="tsBody"></div>`;
    },
    bind: (card, R, api) => {
      const show = () => {
        const s = R.steps[R._step];
        R._opts = shuffle(s.options.map(x => ({ html: `<span class="ltr">${fmt(x)}</span>`, correct: x === s.answer })));
        $('#tsBody', card).innerHTML = `<div class="ts-step"><b>שלב ${R._step + 1} מתוך ${R.steps.length}:</b> ${s.q}</div>
          ${R._step > 0 ? `<div class="ts-prev">✓ ${R.steps[0].q} – <span class="ltr">${fmt(R.steps[0].answer)}</span></div>` : ''}
          ${choiceHTML(R._opts)}`;
        $$('.opt', card).forEach(b => b.onclick = () => api.check(+b.dataset.k, b));
      };
      R._show = show; show();
    },
    check: (card, R, tries, k) => {
      const s = R.steps[R._step], ok = R._opts[k].correct;
      if (ok && R._step < R.steps.length - 1) { R._step++; Sound.good(); R._show(); return { ok: false, partial: true, hint: '✓ נכון! עכשיו השלב הבא' }; }
      return { ok, hint: s.hint || 'קראו שוב את השאלה – מה כבר ידוע ומה צריך למצוא?', msg: R.done || '' };
    }
  },

  // ---------- mission 5: quality check (groups, odd one out) ----------
  group: {
    html: (R) => `<div class="prompt">בדיקת איכות! סמנו את כל החלקים בקבוצה:<br><span class="cond">${R.cond}</span></div>
      <div class="parts">${R.nums.map(n => hexHTML(n)).join('')}</div>`,
    bind: (card) => $$('.hexpart', card).forEach(b => b.onclick = () => { b.classList.toggle('on'); b.classList.contains('on') ? Sound.pop() : Sound.unpop(); }),
    check: (card, R, tries) => {
      const chosen = $$('.hexpart.on', card).map(b => +b.dataset.n);
      const want = R.nums.filter(R.test);
      const extra = chosen.filter(n => !R.test(n)), missing = want.filter(n => !chosen.includes(n));
      let hint = extra.length ? `${fmt(extra[0])} לא עומד בתנאי` : `חסרים עוד ${missing.length} חלקים`;
      if (tries >= 1 && missing.length && !extra.length) hint += ` (למשל ${fmt(missing[0])})`;
      return { ok: !extra.length && !missing.length, hint, msg: `בקבוצה: ${want.map(fmt).join(', ')}` };
    }
  },
  odd: {
    choice: true,
    html: (R) => {
      R._opts = R.nums.map(n => ({ html: `<span class="ltr">${fmt(n)}</span>`, correct: n === R.odd }));
      return `<div class="prompt">איזה חלק <b>יוצא דופן</b>?</div>${choiceHTML(R._opts)}`;
    },
    check: (card, R, tries, k) => ({ ok: R._opts[k].correct, hint: R.hint || 'חפשו משהו שמשותף לשלושה מהם', msg: R.why })
  }
};
