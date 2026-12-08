// ===== The hub ("תרגול מתמטיקה"): the worlds (one per grade folder – the grade is never shown), each with a card per part =====
(function () {
  const app = document.getElementById('app');
  let total = 0, i = 0;
  const card = (p) => {
    const pr = partProgress(p); total += pr.stars;
    const status = pr.done >= p.total ? `הושלם! ${pr.stars} ⭐` : pr.started ? `בדרך: ${pr.done} מתוך ${p.total} · ${pr.stars} ⭐` : 'עוד לא התחלנו';
    return `<a class="part-card" href="${p.path}" style="--i:${i++}">
      <img class="part-icon" src="${p.icon}" alt="">
      <div class="part-info">
        <div class="part-label">${p.label}</div>
        <h2 class="part-title">${p.title}</h2>
        <div class="part-sub">${p.sub}</div>
        <div class="part-topics">${p.topics.join(' · ')}</div>
        <div class="part-book">${p.review ? `<b>${p.book}</b> – אימון בלי סוף` : `מקביל ל<b>${p.book}</b> ${p.series === false ? '(ספר נפרד)' : `בסדרת "${SERIES}"`}`}</div>
        <div class="part-status ${pr.done >= p.total ? 'done' : ''}">${status}</div>
      </div>
    </a>`;
  };
  const worlds = COLLECTIONS.map(c => {
    const parts = PARTS.filter(p => p.coll === c.id);
    return `<section class="world" id="${c.id}">
      <div class="world-head"><img src="${c.icon}" alt=""><div><h2>${c.title}</h2><p>${c.sub} · ${parts.length} חלקים</p></div></div>
      <div class="parts-list">${parts.map(card).join('')}</div>
    </section>`;
  }).join('');
  app.innerHTML = `<div class="hub-hero"><img src="img/mascot.svg" alt=""><h1 class="hub-title">${HUB_TITLE}</h1></div>
    <p class="sub">בחרו חלק והתחילו לשחק!</p>
    ${worlds}
    <p class="sub hub-more">עוד חלקים ועולמות בדרך… 🚧</p>
    <a class="feedback-link" href="${typeof FEEDBACK_URL !== 'undefined' ? FEEDBACK_URL : 'mailto:devforops@gmail.com?subject=%D7%9C%D7%92%D7%91%D7%99+%D7%90%D7%A4%D7%9C%D7%99%D7%A7%D7%A6%D7%99%D7%99%D7%AA+%D7%9E%D7%AA%D7%99+%D7%9E%D7%98%D7%A7%D7%94'}">✉️ שליחת משוב על האפליקציה (פיילוט)</a>
    ${donateLine()}`;
  document.getElementById('starCount').textContent = '⭐ ' + total;
})();
