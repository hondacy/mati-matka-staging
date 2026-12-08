// ===== Shared helpers for all parts (fractions HTML, random, multiple-choice options) =====
// helpers to write fractions as HTML
function F(n, d) { return `<span class="frac"><span>${n}</span><span>${d}</span></span>`; }
function M(w, n, d) { return `<span class="mixed"><span class="whole">${w}</span>${F(n, d)}</span>`; }
function LTR(html) { return `<span class="ltr">${html}</span>`; }

const WORDS = { 2: 'חצי', 3: 'שליש', 4: 'רבע', 5: 'חמישית', 6: 'שישית', 8: 'שמינית', 10: 'עשירית', 12: 'שתים־עשרה' };
const COLORS = { 2: '#7c5cd6', 3: '#ff8a3d', 4: '#f05478', 5: '#3cb371', 6: '#22a6b3', 8: '#e0a800', 12: '#8a6d3b' };

function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }


const NUM = (n) => `<span class="ltr num-big">${n.toLocaleString('en-US')}</span>`;
function numOpts(right, wrongs) {
  const set = [...new Set([right, ...wrongs.filter(x => x !== right && x >= 0)])].slice(0, 4);
  return shuffle(set).map(x => ({ html: `<span class="ltr">${x.toLocaleString('en-US')}</span>`, correct: x === right }));
}
