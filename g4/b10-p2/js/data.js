// ===== כיתה ד' ספר 10 חלק 2 – "מנווטים למטרה!" (content) =====
// The rocket is already in space. Each chapter is a moving target that has to be intercepted.
const CFG = {
  id: 'g4-b10-p2',
  name: "כיתה ד' ספר 10 חלק 2",
  key: 'mm_progress_g4b10p2',
  unit: 'מטרה',
  doneTitle: 'פגיעה במטרה! 💥',
  homeLabel: 'למפת הטיסה 🚀',
  quizDoneHTML: (st) => `<p class="sub" style="font-size:1.2rem">${st.mission} יורטה מחוץ לאטמוספירה!</p><div class="finale-burst small"></div>`
};

// ---------- target 1: angles & clock ----------
const angleQuestions = [
  () => { const deg = pick([30, 45, 60, 90, 90, 110, 135, 150, 180]); const rot = rnd(0, 80);
    return { prompt: 'איזו זווית זו?', extra: `<div class="center">${angleSVG(deg, rot, 170)}</div>`, options: ANGLE_TYPES.map(o => ({ html: o.name, correct: o.k === angleType(deg) })) }; },
  () => { const [h, m] = pick([[3, 0], [9, 0], [6, 0], [2, 0], [1, 0], [4, 0], [5, 0], [10, 0], [11, 0], [8, 0], [7, 0]]); const deg = handsAngle(h, m);
    return { prompt: `איזו זווית יש בין המחוגים בשעה <span class="ltr">${clockTime(h, m)}</span>?`, extra: `<div class="center">${clockSVG(h, m, 160)}</div>`, options: ANGLE_TYPES.map(o => ({ html: o.name, correct: o.k === angleType(deg) })) }; },
  () => { const right = pick(['3:00', '9:00']);
    return { prompt: 'באיזו שעה יש זווית <b>ישרה</b> בין המחוגים?', options: shuffle([right, '2:00', '5:00', '6:00']).map(x => ({ html: `<span class="ltr">${x}</span>`, correct: x === right })) }; },
  () => ({ prompt: 'באיזו שעה המחוגים יוצרים זווית <b>שטוחה</b>?', options: shuffle(['6:00', '3:00', '4:00', '9:00']).map(x => ({ html: `<span class="ltr">${x}</span>`, correct: x === '6:00' })) }),
  () => ({ prompt: 'כמה מעלות יש בזווית ישרה?', options: numOpts(90, [45, 180, 100]) }),
  () => ({ prompt: 'מהי זווית קהה?', options: shuffle([['גדולה מ־90° וקטנה מ־180°', true], ['קטנה מ־90°', false], ['בדיוק 90°', false], ['בדיוק 180°', false]]).map(([h, c]) => ({ html: h, correct: c })) }),
  () => ({ prompt: 'בשעה <span class="ltr">4:35</span> – איפה נמצא המחוג הקטן?', options: shuffle([['בין 4 ל־5', true], ['בדיוק על 4', false], ['על 7', false], ['בין 3 ל־4', false]]).map(([h, c]) => ({ html: h, correct: c })) }),
  () => ({ prompt: 'כמה מעלות יש בין המספר 12 למספר 1 בשעון?', options: numOpts(30, [12, 60, 15]) })
];

// ---------- target 2: number line, rounding & estimation ----------
const roundQuestions = [
  () => { const to = pick([10, 100, 1000]); let n; do { n = rnd(1000, 98999); } while (n % to === 0);
    const lo = Math.floor(n / to) * to, v = n - lo >= to / 2 ? lo + to : lo, name = { 10: 'לעשרות', 100: 'למאות', 1000: 'לאלפים' }[to];
    return { prompt: `עגלו ${name}: ${NUM(n)}`, options: numOpts(v, [v === lo ? lo + to : lo, Math.round(n / (to * 10)) * to * 10, v + to * 2]) }; },
  () => { const k = rnd(10, 95) * 1000; return { prompt: `איזה מספר נמצא בדיוק באמצע בין ${NUM(k)} ל־${NUM(k + 1000)}?`, options: numOpts(k + 500, [k + 50, k + 100, k + 5000]) }; },
  () => { const [step, base] = pick([[10, 22200], [100, 41000], [1000, 30000], [1, 5440]]);
    return { prompt: `בין ${NUM(base)} ל־${NUM(base + step * 10)} יש 10 קפיצות שוות. כמה כל קפיצה?`, options: numOpts(step, [step * 10, step === 1 ? 2 : step / 10, step * 100]) }; },
  () => { const a = rnd(2, 6) * 1000 - rnd(5, 40), b = rnd(2, 3) * 1000 + rnd(5, 40), est = Math.round(a / 1000) * 1000 + Math.round(b / 1000) * 1000;
    return { prompt: `בערך, כמה זה <span class="ltr">${fmt(a)} + ${fmt(b)}</span>?`, options: numOpts(est, [est - 1000, est + 1000, est * 10]) }; },
  () => { const k = rnd(2, 9); const right = (k - 1) * 1000 + 500 + rnd(0, 999);
    return { prompt: `איזה מספר מתעגל ל־${NUM(k * 1000)} (עיגול לאלפים)?`, options: numOpts(right, [(k - 1) * 1000 + rnd(100, 499), k * 1000 + 500 + rnd(0, 400), (k - 2) * 1000 + rnd(500, 999)]) }; },
  () => { const k = rnd(10, 98); return { prompt: `עגלו לאלפים: ${NUM(k * 1000 + 500)} (בדיוק באמצע!)`, options: numOpts((k + 1) * 1000, [k * 1000, k * 1000 + 500, (k + 10) * 1000]) }; },
  () => { const n = rnd(101, 989) * 100 + rnd(1, 99); return { prompt: `עגלו למאות: ${NUM(n)}`, options: numOpts(Math.round(n / 100) * 100, [Math.floor(n / 100) * 100 === Math.round(n / 100) * 100 ? Math.ceil(n / 100) * 100 : Math.floor(n / 100) * 100, Math.round(n / 1000) * 1000, Math.round(n / 10) * 10]) }; },
  () => { const ticks = 4, base = rnd(20, 80) * 1000, at = rnd(1, 3);
    return { prompt: 'איזה מספר מסמן החץ?', extra: `<div class="center">${numlineSVG(base, base + 1000, ticks, [0, ticks], at)}</div>`, options: numOpts(base + 250 * at, [base + 25 * at, base + 100 * at, base + 250 * at + 250]) }; }
];

// ---------- target 3: addition & subtraction with regrouping ----------
const noCarry = (a, b, op) => +String(a).padStart(6, '0').split('').map((d, i) => { const e = +String(b).padStart(6, '0')[i]; return op === '+' ? (+d + e) % 10 : Math.abs(+d - e); }).join('');
const regroupQuestions = [
  () => { const th = rnd(3, 8), hu = rnd(10, 19), te = rnd(10, 19); const v = th * 1000 + hu * 100 + te * 10;
    return { prompt: `${th} אלפים, ${hu} מאות ו־${te} עשרות – כמה זה?`, options: numOpts(v, [th * 1000 + (hu % 10) * 100 + (te % 10) * 10, v + 1000, th * 10000 + hu * 100 + te]) }; },
  () => { let a, b; do { a = rnd(10000, 69999); b = rnd(1000, 29999); } while (noCarry(a, b, '+') === a + b);
    return { prompt: `<span class="ltr">${fmt(a)} + ${fmt(b)} = ?</span>`, options: numOpts(a + b, [noCarry(a, b, '+'), a + b + 1000, a + b - 10]) }; },
  () => { let a, b; do { a = rnd(20000, 99999); b = rnd(1000, 19999); } while (noCarry(a, b, '-') === a - b);
    return { prompt: `<span class="ltr">${fmt(a)} − ${fmt(b)} = ?</span>`, options: numOpts(a - b, [noCarry(a, b, '-'), a - b + 1000, a - b - 100]) }; },
  () => { const k = rnd(2, 9) * 10000; return { prompt: `<span class="ltr">${fmt(k)} − 1 = ?</span>`, options: numOpts(k - 1, [k - 10, k - 1000 - 1, k / 10 - 1]) }; },
  () => { const k = rnd(11, 98) * 100; return { prompt: `<span class="ltr">${fmt(k)} − 10 = ?</span>`, options: numOpts(k - 10, [k - 100, k - 1, k + 10]) }; },
  () => { const t = pick([10000, 20000, 50000]), b = rnd(11, 89) * 100; return { prompt: `<span class="ltr">? + ${fmt(b)} = ${fmt(t)}</span>`, options: numOpts(t - b, [t - b + 100, t - b - 1000, t + b]) }; },
  () => { const a = rnd(30, 60) * 1000 + rnd(1, 9) * 100 + rnd(10, 99), b = rnd(5, 9) * 1000 + rnd(5, 9) * 100;
    return { prompt: `במכל של הטיל יש ${NUM(a)} ליטר. השתמשו ב־${NUM(b)} ליטר. כמה נשאר?`, options: numOpts(a - b, [noCarry(a, b, '-'), a + b, a - b + 1000]) }; },
  () => ({ prompt: 'כמה עשרות יש באלף?', options: numOpts(100, [10, 1000, 1]) })
];

// ---------- target 4: multiplication & division up to 200 ----------
const muldivQuestions = [
  () => { let a, b; do { a = rnd(11, 49); b = rnd(2, 9); } while (a * b > 200); const v = a * b;
    return { prompt: `<span class="ltr">${a} × ${b} = ?</span>`, options: numOpts(v, [v + b, v - 10, a + b]) }; },
  () => { let a, b; do { a = rnd(11, 50); b = rnd(2, 9); } while (a * b > 200); const v = a * b;
    return { prompt: `<span class="ltr">${v} : ${b} = ?</span>`, options: numOpts(a, [a + 1, a - 2, b]) }; },
  () => { const [x, y] = pick([[25, 4], [50, 2], [20, 5], [40, 5], [50, 4], [25, 8]]); const v = x * y;
    return { prompt: `<span class="ltr">? × ${y} = ${v}</span>`, options: numOpts(x, [x + 5, x * 2, v - y]) }; },
  () => { const a = rnd(11, 19), b = rnd(3, 9);
    return { prompt: `<span class="ltr">${a} × ${b} = 10 × ${b} + ? </span>`, options: shuffle([[`${a - 10} × ${b}`, true], [`${a} × 10`, false], [`${b} × 10`, false], [`${a - 10} + ${b}`, false]]).map(([h, c]) => ({ html: `<span class="ltr">${h}</span>`, correct: c })) }; },
  () => { const r = pick([6, 8, 12]), n = pick([4, 6, 8, 9, 12]) * r; return { prompt: `יש ${n} כיסאות בתא הצוות. כמה שורות של ${r} כיסאות אפשר לסדר?`, options: numOpts(n / r, [n / r + 1, n - r, r]) }; },
  () => ({ prompt: 'איזה מספר <b>אי אפשר</b> לקבל בתרגיל ? × 4?', options: numOpts(35, [36, 40, 48]), why: '35 אי־זוגי – וכל מספר כפול 4 הוא זוגי' }),
  () => { const d = pick([3, 4, 5, 6]), q = rnd(5, 15), r = rnd(1, d - 1), n = d * q + r;
    return { prompt: `<span class="ltr">${n} : ${d}</span> = ${q} ושארית ?`, options: numOpts(r, [r + 1, d, 0]) }; },
  () => { const b = pick([2, 4, 5, 8]), v = 200 / b; return { prompt: `<span class="ltr">200 : ${b} = ?</span>`, options: numOpts(v, [v * 2, v + 10, 200 - b]) }; }
];

// ---------- target 5: numbers beyond a million ----------
const NAMES = [[1000000, 'מיליון'], [2500000, 'שני מיליון וחמש מאות אלף'], [3200000, 'שלושה מיליון ומאתיים אלף'], [1050000, 'מיליון וחמישים אלף'], [4000000, 'ארבעה מיליון'], [1100000, 'מיליון ומאה אלף']];
const bigQuestions = [
  () => { const n = rnd(1, 9) * 1000000 + pick([0, 100000, 990000]) - 1; const after = Math.random() < 0.5;
    return { prompt: `איזה מספר בא ${after ? 'אחרי' : 'לפני'} ${NUM(n + (after ? 0 : 2))}?`, options: numOpts(n + 1, [n + 10, n + 100000, n - 1000]) }; },
  () => { const arr = shuffle([rnd(900000, 999999), rnd(1000000, 1999999), rnd(100000, 899999), rnd(2000000, 9000000)]), mx = Math.max(...arr);
    return { prompt: 'איזה מספר הכי גדול?', options: arr.map(x => ({ html: `<span class="ltr">${fmt(x)}</span>`, correct: x === mx })) }; },
  () => { const [n, name] = pick(NAMES); const others = shuffle(NAMES.filter(x => x[0] !== n)).slice(0, 3);
    return { prompt: `איך קוראים את המספר ${NUM(n)}?`, options: shuffle([[name, true], ...others.map(o => [o[1], false])]).map(([h, c]) => ({ html: h, correct: c })) }; },
  () => { const [n, name] = pick(NAMES); return { prompt: `כתבו במספרים: <b>${name}</b>`, options: numOpts(n, [n / 10, n + 1000000, n - 50000 > 0 ? n * 10 : n + 5]) }; },
  () => { const a = rnd(10, 29) * 100000, b = rnd(2, 5) * 100000; return { prompt: `<span class="ltr">${fmt(a)} + ${fmt(b)} = ?</span>`, options: numOpts(a + b, [a + b / 10, a + b + 1000000, a * 2]) }; },
  () => { const z = rnd(6, 9), n = 10 ** z; return { prompt: `כמה ספרות יש במספר ${NUM(n)}?`, options: numOpts(z + 1, [z, z + 2, z - 1]) }; },
  () => ({ prompt: 'האם יש מספר שהוא הגדול ביותר?', options: [{ html: 'לא – תמיד אפשר להוסיף 1', correct: true }, { html: 'כן – מיליון', correct: false }, { html: 'כן – מיליארד', correct: false }] }),
  () => { const s = rnd(5, 9) * 100000; const seq = [0, 1, 2].map(i => s + i * 100000);
    return { prompt: `המשיכו: <span class="ltr">${seq.map(fmt).join(', ')}, ?</span>`, options: numOpts(s + 300000, [s + 210000, s + 400000, s + 30000]) }; }
];

const STATIONS = [
  {
    id: 'angles', title: 'זוויות ושעון', mission: 'מטרת הזוויות', part: 't1', emoji: '📐', color: '#22a6b3',
    intro: 'כדי לפגוע במטרה צריך לכוון בזווית הנכונה! נכיר זוויות ישרות, חדות, קהות ושטוחות – גם בשעון.',
    video: { src: 'videos/target1-angles.mp4', poster: 'videos/target1-angles.jpg', title: 'זוויות ושעון' },
    game: { title: 'מכוונים את הטיל', sub: 'מזהים זוויות ומחוגים', done: 'הכוונת מכוילת!',
      rounds: [
        { type: 'angle', deg: 90, rot: 0 }, { type: 'angle', deg: 40, rot: 20 }, { type: 'angle', deg: 130, rot: 10 }, { type: 'angle', deg: 90, rot: 35 },
        { type: 'clock', h: 3, m: 0 }, { type: 'clock', h: 2, m: 0 }, { type: 'clock', h: 6, m: 0 }, { type: 'angle', deg: 180, rot: 15 },
        { type: 'clock', h: 4, m: 0 }, { type: 'mc', gen: () => angleQuestions[6]() }
      ] },
    quiz: { title: 'בדיקת הכוונת', count: 8, generators: angleQuestions }
  },
  {
    id: 'rounding', title: 'עיגול ואומדן', mission: 'מטרת האומדן', part: 't2', emoji: '🎯', color: '#ff8a3d',
    intro: 'המטרה זזה – צריך לאמוד איפה היא תהיה! נלמד ישר מספרים, אמצע ועיגול.',
    video: { src: 'videos/target2-rounding.mp4', poster: 'videos/target2-rounding.jpg', title: 'עיגול ואומדן' },
    game: { title: 'מסלול על ישר המספרים', sub: 'קפיצות, אמצע ועיגול', done: 'המסלול חושב!',
      rounds: [
        { type: 'numline', from: 22200, to: 22300, ticks: 10, at: 3 }, { type: 'numline', from: 0, to: 1000, ticks: 10, at: 7 },
        { type: 'round', n: 30982, to: 1000 }, { type: 'round', n: 45499, to: 1000 }, { type: 'round', n: 45500, to: 1000 },
        { type: 'numline', from: 45000, to: 46000, ticks: 4, at: 1 }, { type: 'round', n: 7849, to: 100 }, { type: 'round', n: 125, to: 10 },
        { type: 'mc', gen: () => roundQuestions[3]() }, { type: 'round', n: 62717, to: 10000 }
      ] },
    quiz: { title: 'בדיקת האומדן', count: 8, generators: roundQuestions }
  },
  {
    id: 'regroup', title: 'חיבור וחיסור עם המרה', mission: 'מטרת ההמרה', part: 't3', emoji: '🔄', color: '#7c5cd6',
    intro: 'הטיל צריך לחשב דלק בדיוק – גם כשיש המרות. נחבר ונחסר עד 100,000, בעל פה ובמאונך.',
    video: { src: 'videos/target3-regroup.mp4', poster: 'videos/target3-regroup.jpg', title: 'חיבור וחיסור עם המרה' },
    game: { title: 'מחשב הדלק', sub: 'חיבור וחיסור במאונך', done: 'החישובים נכונים!',
      rounds: [
        { type: 'mc', gen: () => regroupQuestions[0]() }, { type: 'digits', a: 27486, b: 5738, op: '+' }, { type: 'digits', a: 21714, b: 36, op: '-' },
        { type: 'mc', gen: () => regroupQuestions[3]() }, { type: 'digits', a: 15076, b: 8945, op: '+' }, { type: 'digits', a: 50302, b: 1876, op: '-' },
        { type: 'mc', gen: () => regroupQuestions[6]() }, { type: 'digits', a: 63950, b: 8050, op: '+' }
      ] },
    quiz: { title: 'בדיקת מחשב הדלק', count: 8, generators: regroupQuestions }
  },
  {
    id: 'muldiv', title: 'כפל וחילוק עד 200', mission: 'מטרת הכפל', part: 't4', emoji: '✖️', color: '#f05478',
    intro: 'מטח מהיר! פותרים כפל וחילוק עד 200 בעל פה – כמו טייסים אמיתיים.',
    video: { src: 'videos/target4-muldiv.mp4', poster: 'videos/target4-muldiv.jpg', title: 'כפל וחילוק עד 200' },
    game: { title: 'מטח בעל פה', sub: 'כפל וחילוק מהירים', done: 'המטח הצליח!',
      rounds: [0, 1, 2, 3, 0, 1, 4, 5, 6, 7].map(i => ({ type: 'mc', gen: () => muldivQuestions[i]() })) },
    quiz: { title: 'בדיקת המטח', count: 8, generators: muldivQuestions }
  },
  {
    id: 'beyond-million', title: 'מספרים גדולים ממיליון', mission: 'מטרת המיליונים', part: 't5', emoji: '🌌', color: '#3cb371',
    intro: 'המטרה האחרונה רחוקה מאוד – מיליוני קילומטרים! נכיר מספרים גדולים ממיליון.',
    video: { src: 'videos/target5-beyond-million.mp4', poster: 'videos/target5-beyond-million.jpg', title: 'מספרים גדולים ממיליון' },
    game: { title: 'מרחקים בחלל', sub: 'קוראים, משווים ומסדרים', done: 'המרחקים מחושבים!',
      rounds: [
        { type: 'sort', nums: [999999, 1000000, 99999, 1100000] }, { type: 'mc', gen: () => bigQuestions[2]() }, { type: 'mc', gen: () => bigQuestions[0]() },
        { type: 'sort', nums: [2500000, 2050000, 250000, 2005000], prompt: 'סדרו את המרחקים מהקרוב לרחוק' }, { type: 'mc', gen: () => bigQuestions[3]() },
        { type: 'mc', gen: () => bigQuestions[4]() }, { type: 'mc', gen: () => bigQuestions[7]() }, { type: 'sort', nums: [3000000, 300000, 3300000, 330000, 3030000] }
      ] },
    quiz: { title: 'בדיקה אחרונה לפני הפגיעה', count: 8, generators: bigQuestions }
  }
];

// ---------- the astronaut bunny's jokes: 10 per target ----------
const JOKES = {
  angles: [
    ['למה הזווית הישרה תמיד צודקת?', 'כי היא… ישרה! 📐'],
    ['מה אמרה הזווית החדה לזווית הקהה?', '"תתחדדי קצת!" 😜'],
    ['למה השעון לא יוצא לחלל?', 'כי שם אין "למעלה" – והמחוגים מתבלבלים לאן ללכת ⏰'],
    ['איזו שעה הכי ישרה?', '3:00 – וגם 9:00 היא לא רעה בכלל! 🕒'],
    ['למה הזווית השטוחה תמיד רגועה?', 'כי היא לגמרי… שטוחה ולא מתרגשת 😌'],
    ['מה עושה אסטרונאוט כשהוא עייף?', 'מחפש זווית נוחה לנחות 🛌'],
    ['למה המחוג הקטן תמיד מאחר?', 'כי הוא זז לאט – רק 30 מעלות בשעה! 🐢'],
    ['מה אמר הכוכב לטיל?', '"תכוון אליי בזווית הנכונה ואני אנצנץ לך!" ✨'],
    ['איך ארנב מודד זוויות בחלל?', 'עם האוזניים – אחת ישרה ואחת חדה! 🐰'],
    ['מה ההבדל בין זווית קהה לארנב עייף?', 'אין הבדל – שניהם רחבים ופתוחים לפיהוק 🥱']
  ],
  rounding: [
    ['למה אסטרונאוטים אוהבים לעגל מספרים?', 'כי בחלל הכל עגול – כוכבים, ירחים ופלנטות! 🪐'],
    ['מה אמר 45,500 כשעיגלו אותו למעלה?', '"תודה! תמיד רציתי להיות 46,000!" 😄'],
    ['כמה גזרים אכלתי היום?', 'בערך 10… אם מעגלים את 9.5 כלפי מעלה 🥕'],
    ['למה האמצע של ישר המספרים כל כך חשוב?', 'כי הוא מחליט לאן כולם מתעגלים! ⚖️'],
    ['מה אמר המספר 499 כשעיגלו אותו?', '"מה? רק עוד 1 והייתי 500!" 😩'],
    ['למה הירח לא מעגל מספרים?', 'כי הוא כבר עגול מספיק 🌕'],
    ['כמה כוכבים יש בשמיים?', 'בערך… הרבה מאוד! זה אומדן מצוין 🌌'],
    ['למה הקפיצה על ישר המספרים לא עייפה?', 'כי היא תמיד באותו גודל – עקבית! 🦘'],
    ['מה ההבדל בין ארנב לישר מספרים?', 'שניהם קופצים – אבל רק אחד אוהב גזר 🥕'],
    ['למה הטייס אומד מרחקים?', 'כי לספור כל מטר לחלל זה לוקח יותר מדי זמן! 🚀']
  ],
  regroup: [
    ['למה עשר עשרות עברו דירה?', 'כי הן הפכו למאה אחת – וצריך בית גדול יותר! 🏠'],
    ['מה אמרה הספרה שפרטה עשרת?', '"תמיד נעים לקבל עודף!" 💰'],
    ['למה האפס לא נותן כלום כשפורטים?', 'כי הוא באמת לא יכול – אז השכנה עוזרת לו 🤝'],
    ['מה אמר 40,000 כשהורידו ממנו 1?', '"פתאום יש לי ארבע תשיעיות!" 😮'],
    ['למה האסטרונאוט אוהב חיבור במאונך?', 'כי בחלל הכל צף – אז לפחות התרגיל עומד ישר! 🧑‍🚀'],
    ['איך יודעים שהמספרים התחברו טוב?', 'כשהם מעבירים "1" אחד לשני כמו חברים! ✋'],
    ['מה אמר הדלק לטיל?', '"אל תחסר אותי – אני צריך להגיע עד המטרה!" ⛽'],
    ['כמה גזרים יש ב־8 אלפים, 11 מאות ו־10 עשרות?', '9,200 – מספיק לי לשבוע! 🥕'],
    ['למה העשרות התווכחו עם המאות?', 'כי מישהו לקח להן עשרת בלי לשאול 🙄'],
    ['מה אמרה החפרפרת כששמעה שאני בחלל?', '"תחבר אותי לשם – אני אחסיר את עצמי מהאדמה!" 🐾']
  ],
  muldiv: [
    ['למה 25 ו־4 כל כך שמחים?', 'כי ביחד הם 100 אחוז חברים! 💯'],
    ['כמה אוזניים יש ל־50 ארנבים?', '100 – ועדיין אנחנו לא שומעים כשקוראים לנו לישון 🐰'],
    ['למה סימן החילוק תמיד הוגן?', 'כי הוא מחלק לכולם בדיוק אותו דבר ⚖️'],
    ['מה אמר 7 ל־16?', '"בוא נתפרק ל־10 ו־6 – יהיה לנו יותר קל!" 🧩'],
    ['למה הטיל לא מתחלק ל־0?', 'כי גם במתמטיקה יש דברים שאסור לעשות! 🚫'],
    ['כמה כוכבים רואים ב־12 שורות של 12?', '144 – ועוד אחד שקרץ לי 😉'],
    ['למה הכפל מהיר יותר מהחיבור?', 'כי הוא מדלג על החזרות – כמו טיל! 🚀'],
    ['מה אמר 200 ל־4?', '"אתה נכנס בי 50 פעמים – תפסיק לדגדג!" 😂'],
    ['למה ארנבים מצוינים בכפל?', 'כי משפחה של ארנבים תמיד מתרבה מהר! 🐇🐇🐇'],
    ['איזה מספר אי אפשר לקבל בכפל ב־4?', 'מספר אי־זוגי – הוא תמיד בורח מהקבוצה! 🏃']
  ],
  'beyond-million': [
    ['כמה כוכבים יש בגלקסיה שלנו?', 'מאות מיליארדים – יותר ממספר הגזרים שאי פעם אכלתי! 🥕'],
    ['מה אמר מיליון למיליון ואחד?', '"תמיד יש מישהו גדול ממך!" 😅'],
    ['למה המספרים הגדולים צריכים פסיקים?', 'כדי לנשום בין האפסים! 😮‍💨'],
    ['מה אמר מיליארד למיליון?', '"אתה חמוד – פי אלף פחות ממני" 😎'],
    ['למה אין מספר שהוא הגדול ביותר?', 'כי תמיד מישהו בא ואומר "ועוד אחד!" ☝️'],
    ['כמה קילומטרים עד הירח?', 'בערך 384,000 – קפיצה קטנה לארנב, קפיצה גדולה לגזר! 🌙'],
    ['איך קוראים לארנב שספר עד מיליון?', 'עייף. מאוד עייף 😴'],
    ['למה השמש לא סופרת עד מיליון?', 'כי היא חמה מדי בשביל לחשוב ☀️'],
    ['מה אמר 9,999,999 כשהוסיפו לו 1?', '"וואו! יש לי פתאום שבעה אפסים!" 🤩'],
    ['מה אמרה הטייסת אחרי שפגעה בכל המטרות?', '"משימה הושלמה – אפשר לחזור הביתה לארוחת גזר!" 🥕🚀']
  ]
};
