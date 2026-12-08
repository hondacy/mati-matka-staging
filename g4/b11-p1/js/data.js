// ===== כיתה ד' ספר 11 חלק 1 – "בונים בסיס על הירח!" (content) =====
// After the interception, the team lands on the Moon and builds a base. Each chapter of book 11 builds one module.
const CFG = {
  id: 'g4-b11-p1',
  name: "כיתה ד' ספר 11 חלק 1",
  key: 'mm_progress_g4b11p1',
  unit: 'משימה',
  doneTitle: 'המודול נבנה! 🏗️',
  homeLabel: 'לבסיס שלי 🌙',
  plainBars: true,                       // fraction bars are plain panels here (no rocket)
  routes: {},                            // filled by part3.js (the moon tour)
  quizDoneHTML: (st) => `<p class="sub" style="font-size:1.2rem">${st.mission} נבנה בבסיס הירח!</p><div class="center">${baseBadge(st)}</div>`
};

const FRAC_COLORS = ['#22a6b3', '#ff8a3d', '#7c5cd6', '#f05478', '#3cb371'];
const fOpts = (right, wrongs) => { // options that are fractions [n,d]; distinct VALUES
  const seen = new Set([right[0] / right[1]]), out = [{ html: F(...right), correct: true }];
  for (const w of wrongs) { const v = w[0] / w[1]; if (w[0] < 0 || w[1] <= 0 || seen.has(v)) continue; seen.add(v); out.push({ html: F(...w) }); if (out.length === 4) break; }
  return shuffle(out);
};
const cmpOpts = (l, r) => { const right = l > r ? '>' : l < r ? '<' : '=';
  return ['>', '=', '<'].map(s => ({ html: `<span class="cmp">${s}</span>`, correct: s === right })); };

// ---------- mission 1: comparing fractions ----------
const compareQuestions = [
  () => { const d = rnd(5, 12); let a = rnd(1, d - 1), b = rnd(1, d - 1); while (b === a) b = rnd(1, d - 1);
    return { prompt: `איזה סימן מתאים? <span class="ltr">${F(a, d)} ? ${F(b, d)}</span>`, options: cmpOpts(a, b) }; },
  () => { const n = rnd(1, 3); let d1 = rnd(n + 1, 10), d2 = rnd(n + 1, 10); while (d2 === d1) d2 = rnd(n + 1, 10);
    return { prompt: `איזה סימן מתאים? <span class="ltr">${F(n, d1)} ? ${F(n, d2)}</span>`, options: cmpOpts(n / d1, n / d2) }; },
  () => { const ds = shuffle([2, 3, 4, 5, 6, 8, 10]).slice(0, 4), mx = Math.min(...ds);
    return { prompt: 'איזה שבר הכי <b>גדול</b>?', options: shuffle(ds.map(d => ({ html: F(1, d), correct: d === mx }))) }; },
  () => { const ds = shuffle([2, 3, 4, 5, 6, 8, 10]).slice(0, 4), mn = Math.max(...ds);
    return { prompt: 'איזה שבר הכי <b>קטן</b>?', options: shuffle(ds.map(d => ({ html: F(1, d), correct: d === mn }))) }; },
  () => { const d = pick([4, 6, 8, 10]); const big = rnd(d / 2 + 1, d - 1); const smalls = shuffle([...Array(d / 2).keys()].map(x => x + 1).slice(0, d / 2 - 1)).slice(0, 2);
    return { prompt: `איזה שבר <b>גדול מחצי</b>?`, options: shuffle([{ html: F(big, d), correct: true }, { html: F(d / 2, d) }, ...smalls.map(s => ({ html: F(s, d) }))]) }; },
  () => { const [a, b] = pick([[1, 2], [1, 3], [2, 3], [3, 4], [1, 4], [2, 5]]); const k = rnd(2, 4);
    return { prompt: `איזה שבר <b>שווה</b> ל־${F(a, b)}?`, options: fOpts([a * k, b * k], [[a * k + 1, b * k], [a + k, b + k], [a * k, b * k + 1], [a, b * k]]) }; },
  () => { const d = rnd(5, 9); return { prompt: `לאיזה שבר <b>חסר הכי מעט</b> כדי להיות שלם?`, options: fOpts([d - 1, d], [[d - 2, d], [1, d], [d - 3, d]]) }; },
  () => { const d = rnd(3, 8), n = d + rnd(1, 3); return { prompt: `איזה סימן מתאים? <span class="ltr">${F(n, d)} ? 1</span>`, options: cmpOpts(n / d, 1) }; }
];

// ---------- mission 2: adding & subtracting fractions ----------
const addsubQuestions = [
  () => { const d = rnd(5, 12), a = rnd(1, d - 2), b = rnd(1, d - 1 - a);
    return { prompt: `<span class="ltr">${F(a, d)} + ${F(b, d)} = ?</span>`, options: fOpts([a + b, d], [[a + b, d + d], [a + b + 1, d], [a * b, d], [a + b - 1, d]]) }; },
  () => { const d = rnd(5, 12), a = rnd(3, d - 1), b = rnd(1, a - 1);
    return { prompt: `<span class="ltr">${F(a, d)} − ${F(b, d)} = ?</span>`, options: fOpts([a - b, d], [[b, d], [a + b, d], [a - b + 1, d], [a - b, d - b]]) }; },
  () => { const d = rnd(3, 10), a = rnd(1, d - 1);
    return { prompt: `<span class="ltr">1 − ${F(a, d)} = ?</span>`, options: fOpts([d - a, d], [[a, d], [d - a + 1, d], [1, d], [d - a, d + 1]]) }; },
  () => { const d = rnd(3, 9); return { prompt: `מספר שלם אחד = <span class="ltr">${F('?', d)}</span>`, options: numOpts(d, [1, d + 1, 10]) }; },
  () => { const d = rnd(4, 10), a = rnd(1, d - 1), b = d - a;
    return { prompt: `<span class="ltr">${F(a, d)} + ${F(b, d)} = ?</span>`, options: shuffle([{ html: '1', correct: true }, { html: F(d, d + d) }, { html: F(a + b - 1, d) }, { html: '2' }]) }; },
  () => { const d = pick([3, 4, 5, 6]), a = rnd(1, d - 1);
    return { prompt: `<span class="ltr">1 + ${F(a, d)} = ?</span>`, options: shuffle([{ html: M(1, a, d), correct: true }, { html: F(a + 1, d) }, { html: F(1 + a, d + 1) }, { html: M(2, a, d) }]) }; },
  () => { const d = 8, a = rnd(1, 4), b = rnd(1, 3);
    return { prompt: `האסטרונאוטית אכלה ${F(a, d)} מפיצת הירח, והאסטרונאוט אכל ${F(b, d)}. איזה חלק מהפיצה הם אכלו ביחד?`, options: fOpts([a + b, d], [[a + b, d + d], [a * b, d], [a + b + 1, d], [d - a - b, d]]) }; },
  () => { const d = rnd(5, 10), a = rnd(1, d - 2);
    return { prompt: `כמה חסר ל־${F(a, d)} כדי להגיע לשלם?`, options: fOpts([d - a, d], [[a, d], [d - a - 1, d], [1, d], [d, a]]) }; }
];

// ---------- mission 3: multiplication & division (distributive law, vertical) ----------
const muldiv2Questions = [
  () => { const n = rnd(12, 99), k = pick([10, 100]); return { prompt: `<span class="ltr">${n} × ${k} = ?</span>`, options: numOpts(n * k, [n * k / 10, n * k * 10, n + k]) }; },
  () => { const a = rnd(2, 9) * 10 + rnd(1, 9), b = rnd(3, 9), t = Math.floor(a / 10) * 10, u = a % 10;
    return { prompt: `<span class="ltr">${a} × ${b} = ${t} × ${b} + ?</span>`, options: shuffle([[`${u} × ${b}`, true], [`${u} + ${b}`, false], [`${a} × ${u}`, false], [`${t} × ${u}`, false]]).map(([h, c]) => ({ html: `<span class="ltr">${h}</span>`, correct: c })) }; },
  () => { const a = rnd(11, 19), b = rnd(11, 19), v = a * b;
    return { prompt: `<span class="ltr">${a} × ${b} = ?</span>`, extra: `<p class="sub">רמז: <span class="ltr">${a} × 10 + ${a} × ${b - 10}</span></p>`, options: numOpts(v, [a * 10 + b, v + 10, a * 10 + (b - 10)]) }; },
  () => { const a = rnd(102, 432), b = rnd(2, 4), v = a * b;
    return { prompt: `<span class="ltr">${a} × ${b} = ?</span>`, options: numOpts(v, [v + 10, v - 100, a * (b + 1)]) }; },
  () => { const q = rnd(11, 49), d = pick([2, 3, 4, 5]), n = q * d;
    return { prompt: `<span class="ltr">${n} : ${d} = ?</span>`, options: numOpts(q, [q + 1, q - 10 > 0 ? q - 10 : q + 10, n - d]) }; },
  () => { const n = rnd(2, 90) * 10; return { prompt: `<span class="ltr">${n} : 10 = ?</span>`, options: numOpts(n / 10, [n * 10, n - 10, n / 100 > 0 && Number.isInteger(n / 100) ? n / 100 : n / 10 + 1]) }; },
  () => { const r = pick([4, 6, 8]), c = rnd(12, 25); return { prompt: `בחממה ${c} שורות של ${r} שתילים. כמה שתילים יש בחממה?`, options: numOpts(c * r, [c + r, c * r + r, c * (r + 1) + 1]) }; },
  () => { const x = pick([20, 30, 40, 50]), y = pick([3, 4, 6]); return { prompt: `<span class="ltr">? × ${y} = ${x * y}</span>`, options: numOpts(x, [x * y - y, x / 10, x + 10]) }; }
];

// ---------- mission 4: divisibility by 3, 6, 9 ----------
const digitSum = (n) => String(n).split('').reduce((s, d) => s + +d, 0);
const divQuestions = [
  () => { let n; do { n = rnd(100, 9999); } while (false); const ok = n % 3 === 0;
    return { prompt: `האם ${NUM(n)} מתחלק ב־3? (סכום הספרות: ${digitSum(n)})`, options: [{ html: 'כן', correct: ok }, { html: 'לא', correct: !ok }] }; },
  () => { const right = rnd(12, 111) * 9; const wr = []; while (wr.length < 3) { const x = rnd(100, 999); if (x % 9 && !wr.includes(x)) wr.push(x); }
    return { prompt: 'איזה מספר מתחלק ב־9?', options: numOpts(right, wr) }; },
  () => { const right = rnd(20, 160) * 6; const odd3 = rnd(20, 160) * 6 + 3; const even = (() => { let x; do { x = rnd(50, 500) * 2; } while (x % 3 === 0); return x; })(); const other = (() => { let x; do { x = rnd(100, 999); } while (x % 2 === 0 || x % 3 === 0); return x; })();
    return { prompt: 'איזה מספר מתחלק ב־6?', why: 'מתחלק ב־6 = זוגי וגם מתחלק ב־3', options: numOpts(right, [odd3, even, other]) }; },
  () => { const n = rnd(100, 99999); return { prompt: `מה סכום הספרות של ${NUM(n)}?`, options: numOpts(digitSum(n), [digitSum(n) + 1, digitSum(n) - 1 > 0 ? digitSum(n) - 1 : digitSum(n) + 2, String(n).length]) }; },
  () => { const a = rnd(1, 9), c = rnd(0, 9); const okD = [...Array(10).keys()].filter(dg => (a + dg + c) % 3 === 0);
    const right = pick(okD), wr = shuffle([...Array(10).keys()].filter(dg => !okD.includes(dg))).slice(0, 3);
    return { prompt: `איזו ספרה אפשר לשים במקום ה־? כדי שהמספר <span class="ltr">${a}?${c}</span> יתחלק ב־3?`, options: numOpts(right, wr) }; },
  () => { const n = pick([84, 96, 108, 126, 150, 174, 90, 72]), ok = n % 6 === 0, n2 = n + 3;
    const use = Math.random() < 0.5 ? n : n2;
    return { prompt: `במחסן הקרח יש ${use} דגימות. אפשר לארוז אותן בדיוק בארגזים של 6, בלי שארית?`, options: [{ html: 'כן', correct: use % 6 === 0 }, { html: 'לא', correct: use % 6 !== 0 }] }; },
  () => { const n = rnd(11, 99) * 9; return { prompt: `${NUM(n)} מתחלק ב־9. האם הוא בטוח מתחלק גם ב־3?`, options: [{ html: 'כן – כל מספר שמתחלק ב־9 מתחלק גם ב־3', correct: true }, { html: 'לא – רק לפעמים', correct: false }] }; },
  () => { const n = rnd(34, 333) * 3; const ok9 = n % 9 === 0;
    return { prompt: `${NUM(n)} מתחלק ב־3. האם הוא מתחלק גם ב־9?`, options: [{ html: 'כן', correct: ok9 }, { html: 'לא', correct: !ok9 }] }; }
];

// ---------- mission 5: two-step word problems ----------
const twoStepQuestions = [
  () => { const c = rnd(3, 6), per = pick([12, 15, 20, 25]), used = rnd(1, c * per - 5);
    return { prompt: `בבסיס ${c} ארגזים ובכל אחד ${per} בקבוקי מים. האסטרונאוטים שתו ${used} בקבוקים. כמה בקבוקים נשארו?`, options: numOpts(c * per - used, [c * per, c * per + used, per - used > 0 ? per - used : c + per]) }; },
  () => { const a = rnd(12, 48) * 10, b = rnd(8, 30) * 10, k = pick([2, 3, 4]);
    return { prompt: `כל יום הרובר נוסע ${a} מטר בבוקר ו־${b} מטר בערב. כמה מטרים הוא נוסע ב־${k} ימים?`, options: numOpts((a + b) * k, [a + b, a + b * k, (a + b) * (k + 1)]) }; },
  () => { const n = pick([24, 36, 48, 60]), g = pick([2, 3, 4]), give = rnd(1, n / g - 1);
    return { prompt: `${n} פאנלים סולריים חולקו שווה בשווה ל־${g} מודולים. מכל מודול לקחו ${give} פאנלים לתיקון. כמה פאנלים נשארו בכל מודול?`, options: numOpts(n / g - give, [n / g, n - give, n / g + give]) }; },
  () => { const price = pick([15, 25, 35]), q = rnd(3, 6), paid = 200;
    return { prompt: `כרטיס לסרט על הירח עולה ${price} ש״ח. קנו ${q} כרטיסים ושילמו ב־${paid} ש״ח. כמה עודף קיבלו?`, options: numOpts(paid - price * q, [price * q, paid - price, paid - price * (q - 1)]) }; },
  () => { const a = rnd(3, 8) * 10, b = rnd(2, 5) * 10, c = rnd(10, a + b - 10);
    return { prompt: `בחממה גדלו ${a} עגבניות ו־${b} מלפפונים. קטפו ${c} ירקות. כמה ירקות נשארו?`, options: numOpts(a + b - c, [a + b, a - c > 0 ? a - c : a + c, a + b + c]) }; },
  () => { const w = pick([6, 8, 10]), d = rnd(3, 5), extra = rnd(5, 15);
    return { prompt: `כל אסטרונאוט צריך ${w} ליטר מים ביום. יש ${d} אסטרונאוטים, ועוד ${extra} ליטר לחממה. כמה ליטר צריך ביום?`, options: numOpts(w * d + extra, [w * d, w + d + extra, (w + extra) * d]) }; },
  () => { const total = pick([90, 120, 150]), done = rnd(2, 5) * 10, days = pick([2, 3, 5]);
    return { prompt: `צריך לבנות ${total} מטר של צינור. כבר בנו ${done} מטר. את השאר בונים שווה בשווה ב־${days} ימים. כמה מטר בכל יום?`, options: numOpts((total - done) / days, [total / days, total - done, (total + done) / days]) }; },
  () => { const a = rnd(25, 60), k = pick([2, 3]), b = rnd(10, 40);
    return { prompt: `לסלע אחד יש ${a} גרם. מצאו ${k} סלעים כאלה ועוד סלע של ${b} גרם. כמה הם שוקלים ביחד?`, options: numOpts(a * k + b, [a + b, (a + b) * k, a * k]) }; }
];

const STATIONS = [
  {
    id: 'compare', title: 'השוואת שברים', mission: 'כיפת המגורים', part: 'dome', emoji: '🏠', color: '#22a6b3',
    intro: 'נוחתים על הירח! קודם כל צריך כיפה לגור בה. נשווה שברים כדי לבחור את החלקים הנכונים.',
    video: { src: 'videos/moon1-compare.mp4', poster: 'videos/moon1-compare.jpg', title: 'השוואת שברים' },
    game: { title: 'בונים את כיפת המגורים', sub: 'משווים שברים', done: 'כיפת המגורים עומדת!',
      rounds: [
        { type: 'fcompare', a: [3, 7], b: [5, 7] }, { type: 'fcompare', a: [1, 3], b: [1, 5] }, { type: 'fcompare', a: [2, 4], b: [1, 2] },
        { type: 'fcompare', a: [5, 8], b: [1, 2] }, { type: 'fcompare', a: [2, 3], b: [2, 9] }, { type: 'mc', gen: () => compareQuestions[2]() },
        { type: 'fcompare', a: [3, 6], b: [2, 3] }, { type: 'fcompare', a: [7, 8], b: [5, 6], prompt: 'למי חסר פחות כדי להיות שלם? איזה סימן מתאים?' },
        { type: 'mc', gen: () => compareQuestions[5]() }, { type: 'fcompare', a: [9, 10], b: [4, 5], bars: false }
      ] },
    quiz: { title: 'בדיקת הכיפה', count: 8, generators: compareQuestions }
  },
  {
    id: 'addsub', title: 'חיבור וחיסור שברים', mission: 'חממת הירח', part: 'greenhouse', emoji: '🌱', color: '#3cb371',
    intro: 'בלי אוכל אין בסיס! בונים חממה, ומחברים ומחסרים שברים של ערוגות.',
    video: { src: 'videos/moon2-addsub.mp4', poster: 'videos/moon2-addsub.jpg', title: 'חיבור וחיסור שברים' },
    game: { title: 'שותלים בחממה', sub: 'מחברים ומחסרים שברים', done: 'החממה פורחת!',
      rounds: [
        { type: 'fill', parts: 7, n: 5, prompt: `שתלו <span class="ltr">${F(2, 7)} + ${F(3, 7)}</span> מהערוגה`, label: 'הערוגה מחולקת ל־7 חלקים שווים. לחצו כדי לשתול.' },
        { type: 'fill', parts: 8, n: 5, prompt: `שתלו <span class="ltr">1 − ${F(3, 8)}</span> מהערוגה`, label: 'הערוגה מחולקת ל־8 חלקים שווים.' },
        { type: 'mc', gen: () => addsubQuestions[0]() }, { type: 'mc', gen: () => addsubQuestions[1]() },
        { type: 'fill', parts: 5, n: 5, prompt: `שתלו <span class="ltr">${F(2, 5)} + ${F(3, 5)}</span> – כמה זה?`, label: 'הערוגה מחולקת ל־5 חלקים שווים.' },
        { type: 'mc', gen: () => addsubQuestions[2]() }, { type: 'mc', gen: () => addsubQuestions[5]() },
        { type: 'fill', parts: 10, n: 4, prompt: `שתלו <span class="ltr">${F(9, 10)} − ${F(5, 10)}</span> מהערוגה`, label: 'הערוגה מחולקת ל־10 חלקים שווים.' },
        { type: 'mc', gen: () => addsubQuestions[7]() }
      ] },
    quiz: { title: 'בדיקת החממה', count: 8, generators: addsubQuestions }
  },
  {
    id: 'muldiv', title: 'כפל וחילוק – חוק הפילוג', mission: 'הפאנלים הסולריים', part: 'solar', emoji: '☀️', color: '#ffc83c',
    intro: 'הבסיס צריך חשמל מהשמש! מסדרים פאנלים בשורות – ומחשבים עם כפל, חילוק וחוק הפילוג.',
    video: { src: 'videos/moon3-muldiv.mp4', poster: 'videos/moon3-muldiv.jpg', title: 'כפל וחילוק' },
    game: { title: 'מתקינים פאנלים סולריים', sub: 'כפל במאונך וחוק הפילוג', done: 'יש חשמל בבסיס!',
      rounds: [
        { type: 'mc', gen: () => muldiv2Questions[0]() }, { type: 'mc', gen: () => muldiv2Questions[1]() },
        { type: 'digits', a: 213, b: 3, op: '×', prompt: 'כפל במאונך – לחצו על כל ספרה בתוצאה' }, { type: 'mc', gen: () => muldiv2Questions[2]() },
        { type: 'digits', a: 154, b: 4, op: '×' }, { type: 'mc', gen: () => muldiv2Questions[4]() },
        { type: 'digits', a: 1207, b: 5, op: '×' }, { type: 'mc', gen: () => muldiv2Questions[6]() }, { type: 'mc', gen: () => muldiv2Questions[7]() }
      ] },
    quiz: { title: 'בדיקת החשמל', count: 8, generators: muldiv2Questions }
  },
  {
    id: 'divisibility', title: 'סימני התחלקות ב־3, ב־6 וב־9', mission: 'מחסן הקרח', part: 'ice', emoji: '🧊', color: '#7c5cd6',
    intro: 'מצאנו קרח בירח! אורזים דגימות בארגזים של 3, 6 ו־9 – ובודקים מהר אם יש שארית.',
    video: { src: 'videos/moon4-divisibility.mp4', poster: 'videos/moon4-divisibility.jpg', title: 'סימני התחלקות' },
    game: { title: 'אורזים קרח', sub: 'סכום הספרות מגלה הכל', done: 'כל הקרח ארוז!',
      rounds: [
        { type: 'group', cond: 'מספרים שמתחלקים ב־3', test: n => n % 3 === 0, nums: [12, 25, 51, 74, 102, 133] },
        { type: 'mc', gen: () => divQuestions[3]() },
        { type: 'group', cond: 'מספרים שמתחלקים ב־9', test: n => n % 9 === 0, nums: [81, 99, 108, 119, 270, 345] },
        { type: 'mc', gen: () => divQuestions[4]() },
        { type: 'group', cond: 'מספרים שמתחלקים ב־6', test: n => n % 6 === 0, nums: [36, 46, 54, 63, 90, 124] },
        { type: 'mc', gen: () => divQuestions[5]() }, { type: 'mc', gen: () => divQuestions[1]() },
        { type: 'group', cond: 'מתחלקים ב־3 וגם זוגיים', test: n => n % 6 === 0, nums: [1002, 1005, 2010, 3333, 4446, 5000] }
      ] },
    quiz: { title: 'בדיקת המחסן', count: 8, generators: divQuestions }
  },
  {
    id: 'twostep', title: 'בעיות מילוליות דו־שלביות', mission: 'תחנת התקשורת', part: 'antenna', emoji: '📡', color: '#f05478',
    intro: 'המודול האחרון: אנטנה ששולחת הודעות לכדור הארץ! פותרים בעיות בשני שלבים – בדיוק כמו מהנדסים.',
    video: { src: 'videos/moon5-twostep.mp4', poster: 'videos/moon5-twostep.jpg', title: 'בעיות דו־שלביות' },
    game: { title: 'מכוונים את האנטנה', sub: 'פותרים שלב אחרי שלב', done: 'יש קשר עם כדור הארץ!',
      rounds: [
        { type: 'twostep', story: 'בבסיס 4 ארגזים, ובכל ארגז 12 בקבוקי מים. האסטרונאוטים שתו 15 בקבוקים. כמה בקבוקים נשארו?',
          steps: [{ q: 'כמה בקבוקים היו בהתחלה?', answer: 48, options: [48, 16, 40, 52] }, { q: 'כמה בקבוקים נשארו?', answer: 33, options: [33, 63, 35, 48] }] },
        { type: 'twostep', story: 'הרובר נסע 250 מטר בבוקר ו־170 מטר בערב. כמה מטרים חסרים לו כדי להגיע ל־1,000 מטר?',
          steps: [{ q: 'כמה מטרים הוא נסע ביום?', answer: 420, options: [420, 80, 320, 410] }, { q: 'כמה מטרים חסרים עד 1,000?', answer: 580, options: [580, 1420, 680, 600] }] },
        { type: 'twostep', story: '36 פאנלים חולקו שווה בשווה ל־3 מודולים. בכל מודול הוסיפו עוד 5 פאנלים. כמה פאנלים יש בכל מודול?',
          steps: [{ q: 'כמה פאנלים קיבל כל מודול בהתחלה?', answer: 12, options: [12, 33, 108, 9] }, { q: 'כמה פאנלים יש עכשיו בכל מודול?', answer: 17, options: [17, 7, 41, 12] }] },
        { type: 'mc', gen: () => twoStepQuestions[3]() },
        { type: 'twostep', story: 'בחממה 6 שורות של 8 עגבניות. קטפו 19 עגבניות. כמה עגבניות נשארו?',
          steps: [{ q: 'כמה עגבניות היו בחממה?', answer: 48, options: [48, 14, 54, 42] }, { q: 'כמה עגבניות נשארו?', answer: 29, options: [29, 67, 31, 19] }] },
        { type: 'mc', gen: () => twoStepQuestions[5]() },
        { type: 'twostep', story: 'צריך 120 מטר כבל לאנטנה. כבר חיברו 30 מטר. את השאר מחברים שווה בשווה ב־3 ימים. כמה מטר בכל יום?',
          steps: [{ q: 'כמה מטר כבל נשאר לחבר?', answer: 90, options: [90, 150, 40, 80] }, { q: 'כמה מטר בכל יום?', answer: 30, options: [30, 40, 270, 90] }] },
        { type: 'mc', gen: () => twoStepQuestions[6]() }
      ] },
    quiz: { title: 'בדיקת הקשר', count: 8, generators: twoStepQuestions }
  }
];

// ---------- the alien's jokes: 10 per mission (topic or the Moon) ----------
const JOKES = {
  compare: [
    ['למה חצי תמיד מרגיש גדול ליד רבע?', 'כי הוא באמת גדול ממנו – פי שניים! 😎'],
    ['מה אמר השבר 1/9 ל־1/2?', '"המכנה שלי גדול יותר – אז למה אני קטן?!" 😩'],
    ['למה הירח לא משווה את עצמו לשמש?', 'כי הוא יודע שהוא רק… ירח מלא 🌕'],
    ['איזה שבר הכי אוהב לבקר בירח?', 'שליש – כי הוא אוהב לקפוץ בשלוש קפיצות ענק! 🦘'],
    ['מה ההבדל בין 3/7 ל־5/7?', 'שתי שביעיות – ופיצה אחת שמחה יותר 🍕'],
    ['למה 2/4 ו־1/2 לא רבים אף פעם?', 'כי הם שווים – אין על מה לריב! 🤝'],
    ['כמה ירחים צריך כדי לעשות חצי ירח?', 'אחד – פשוט מחכים שבוע 🌓'],
    ['למה המכנה עצוב כשהוא גדל?', 'כי ככה כל חלק שלו נהיה קטן יותר 🥲'],
    ['מה אמרתי כשראיתי את כדור הארץ מהירח?', '"וואו, הוא גדול ממני בערך פי 4!" 🌍'],
    ['איזה שבר נוחת הכי רך על הירח?', 'שבר קטן מאוד – 1/100, כמעט לא מרגישים אותו 🪶']
  ],
  addsub: [
    ['למה הירקות בחממה צוחקים?', 'כי שתלו להם 2/7 ועוד 3/7 – ויצא להם 5/7 של כיף! 🌱'],
    ['מה עושה עגבנייה על הירח?', 'קופצת לגובה – כי שם היא שוקלת שישית! 🍅'],
    ['מה אמר 1/4 ל־3/4?', '"ביחד אנחנו שלמים!" ❤️'],
    ['למה חיסור שברים קל כשיש אותו מכנה?', 'כי רק המונים צריכים להתווכח 😄'],
    ['כמה זה 1 פחות 1/2?', 'חצי – וזה בדיוק כמה עוגה נשאר לי אחרי שאחי עבר במטבח 🍰'],
    ['למה המכנה לא משתתף בחיבור?', 'כי הוא אומר: "אני רק קובע את הגודל – תחברו בלעדיי" 🙅'],
    ['מה השותלים בירח הכי אוהבים לגדל?', 'גזר! … רגע, אולי הארנב מחלק ב׳ השאיר כאן? 🥕'],
    ['כמה רבעים צריך כדי לעשות שלם?', 'ארבעה – כמו ארבע רגליים לחללית! 🚀'],
    ['למה החממה בירח תמיד חמה?', 'כי היא מחוברת לשמש בחשבון מדויק ☀️'],
    ['מה אמר השלם כשהורידו ממנו שליש?', '"נשארו לי עוד שני שלישים – אני עדיין בסדר!" 💪']
  ],
  muldiv: [
    ['למה 10 הוא החבר הכי טוב של הכפל?', 'כי הוא רק מוסיף אפס – והכל מוכן! 0️⃣'],
    ['מה אמר חוק הפילוג לתרגיל קשה?', '"בוא נפרק אותך לחלקים קטנים!" 🧩'],
    ['למה הפאנלים הסולריים מסודרים בשורות?', 'כדי שיהיה קל לכפול אותם! ☀️'],
    ['כמה פאנלים יש ב־12 שורות של 6?', '72 – ועוד אחד ששכחנו בחללית 😅'],
    ['למה החילוק הוא הכי הוגן בבסיס?', 'כי כולם מקבלים בדיוק אותו מספר עוגיות! 🍪'],
    ['מה אמר 23 כשכפלו אותו ב־4?', '"תפרקו אותי ל־20 ו־3 – זה פחות כואב!" 😂'],
    ['למה אין צל לפאנל סולרי בירח?', 'יש! אבל הוא מתחבא מאחורי עצמו 🌑'],
    ['כמה שעות שמש יש ביום ירח?', 'המון! יום על הירח נמשך כמעט שבועיים 🌞'],
    ['מה אמר המספר 0 בכפל?', '"מה שתכפילו בי – יהיה כלום!" 🤷'],
    ['למה החייזר לומד את לוח הכפל?', 'כדי לספור כוכבים מהר – שורה כפול טור! ✨']
  ],
  divisibility: [
    ['איך יודעים מהר אם מספר מתחלק ב־3?', 'מחברים את הספרות – והן מגלות את הסוד! 🤫'],
    ['למה 9 כל כך גאה?', 'כי מי שמתחלק בו – מתחלק גם ב־3! 😎'],
    ['מה אמר 6 ל־3?', '"אני כמוך – רק זוגי!" 👯'],
    ['למה הקרח בירח לא נמס?', 'כי הוא מתחבא במכתשים שהשמש לא מגיעה אליהם 🧊'],
    ['כמה ארגזים של 9 צריך ל־81 דגימות?', '9 – ואף דגימה לא בוכה לבד בחוץ 🥲'],
    ['למה המספר 111 שמח?', 'כי 1+1+1 = 3 – והוא מתחלק ב־3! 🎉'],
    ['מה אמר 12 כשחילקו אותו ב־6?', '"נשארתי בלי שארית – כמו שאני אוהב!" ✨'],
    ['למה החייזר אורז הכל בשלשות?', 'כי לכל החברים שלו יש 3 עיניים! 👀'],
    ['איזה מספר הכי אוהב לשחק בקרח?', '999 – כי הוא מתחלק ב־9, ב־3, וגם בכיף! ⛸️'],
    ['למה 5 לא מתחלק ב־3?', 'כי הוא מעדיף להיות חצי של 10 🖐️']
  ],
  twostep: [
    ['למה הבעיה הדו־שלבית לא ממהרת?', 'כי היא יודעת שעולים שלב אחרי שלב 🪜'],
    ['מה אמרה האנטנה לכדור הארץ?', '"שומעים אותי? פה ירח, מעבר!" 📡'],
    ['כמה זמן לוקח לאור להגיע מהירח לכדור הארץ?', 'קצת יותר משנייה – הכי מהר בעולם! ⚡'],
    ['למה האסטרונאוטים אוהבים בעיות מילוליות?', 'כי יש בהן סיפור – ובחלל קצת משעמם בלילה 🌌'],
    ['מה עושים קודם בבעיה דו־שלבית?', 'מבינים מה שואלים – ורק אחר כך מחשבים 🧠'],
    ['למה החייזר תמיד מצליח בשלב השני?', 'כי בשלב הראשון הוא כבר הבין הכל 😉'],
    ['כמה הודעות שולחים מהירח ביום?', 'תלוי כמה בדיחות אני מספר! 😂'],
    ['מה אמר השלב הראשון לשלב השני?', '"תסמוך עליי – הכנתי לך את כל המספרים!" 🤝'],
    ['למה הבסיס מוכן עכשיו?', 'כי בניתם אותו מודול אחרי מודול – כל הכבוד! 🏗️'],
    ['מה אמרתי כשהבסיס הושלם?', '"סוף סוף יש לי שכנים על הירח!" 👽❤️']
  ]
};
