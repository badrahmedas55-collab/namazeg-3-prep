/* النماذج الاسترشادية — تالتة إعدادي
   كل البيانات في data.json — مفيش أي حاجة بتتبعت لأي مكان. */

const AR = '٠١٢٣٤٥٦٧٨٩';
const ar = n => String(n).replace(/\d/g, d => AR[+d]);
const STORE = 'namazeg3.answers.v1';

const SVG = {
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>',
  doc: '<svg viewBox="0 0 24 24"><path d="M6.5 3.5h7l5 5v12a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-16a1 1 0 0 1 1-1z"/><path d="M13.5 3.5v5h5M9 13h6M9 16.5h4"/></svg>',
  check: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.2l2.6 2.6 5-5.2"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.9"/></svg>'
};
function tile(s) {
  return `<span class="tile" style="background:${s.color}1f;color:${s.color}">${s.tile || s.short}</span>`;
}

let DATA = null;
const main = document.getElementById('main');
const appTitle = document.getElementById('appTitle');
const appSub = document.getElementById('appSub');
const backBtn = document.getElementById('backBtn');

/* ---------------- التخزين المحلي ---------------- */
function loadAll() {
  try { return JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { return {}; }
}
function saveAll(obj) {
  try { localStorage.setItem(STORE, JSON.stringify(obj)); return true; } catch (e) { return false; }
}
function recKey(sid, n) { return sid + '#' + n; }
function getRec(sid, n) { return loadAll()[recKey(sid, n)] || { a: {}, done: false }; }
function setRec(sid, n, rec) { const all = loadAll(); all[recKey(sid, n)] = rec; return saveAll(all); }

/* ---------------- أدوات ---------------- */
function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.hidden = true; }, 2200);
}
function findSubject(id) { return DATA.subjects.find(s => s.id === id); }
function allModels() {
  const out = [];
  DATA.subjects.forEach((s, si) => s.models.forEach(m => out.push({ s, m, si })));
  return out;
}

/* ---------------- الرئيسية ---------------- */
function homeHTML(scrollTo) {
  const ready = DATA.subjects.filter(s => s.status === 'ready');
  const total = ready.reduce((a, s) => a + s.models.length, 0);

  const latest = allModels()
    .slice()
    .sort((x, y) => (y.m.added || '').localeCompare(x.m.added || '') || y.si - x.si || y.m.n - x.m.n)
    .slice(0, 10);

  const chips = latest.map(({ s, m }) => `
    <a class="chip" href="#/s/${s.id}/${m.n}">
      <b><span class="dot" style="background:${s.color}"></span>${s.name} · نموذج ${ar(m.n)}</b>
      <small>${m.answer ? 'النموذج + الإجابة' : 'النموذج بس'}</small>
    </a>`).join('');

  const cards = DATA.subjects.map(s => {
    const pending = s.status !== 'ready' || s.models.length === 0;
    const count = pending ? 'تحت الإضافة' : `${ar(s.models.length)} نموذج`;
    return `
    <a class="subj ${pending ? 'pending' : ''}" href="#/s/${s.id}">
      <span class="bar" style="background:${pending ? '#d6ddd9' : s.color}"></span>
      ${tile(s)}
      <span class="nm">${s.name}</span>
      <span class="ct">${pending ? '<span class="badge">تحت الإضافة</span>' : `<span class="badge ok">${count}</span>`}</span>
    </a>`;
  }).join('');

  return `
  <div class="search">
    <span class="sicon">${SVG.search}</span>
    <input id="q" type="search" placeholder="دوّر على مادة أو نموذج…" autocomplete="off">
  </div>
  <div id="searchOut"></div>
  <div id="homeBody">
    <section class="sec" id="latestSec">
      <div class="sec-head"><h2>آخر ما أضفت</h2><span>${ar(total)} نموذج في ${ar(ready.length)} مواد</span></div>
      <div class="strip">${chips}</div>
    </section>
    <section class="sec" id="subjectsSec">
      <div class="sec-head"><h2>المواد</h2><span>اضغط على المادة تشوف النماذج</span></div>
      <div class="grid">${cards}</div>
    </section>
  </div>`;
}

function renderHome(scrollTo) {
  appTitle.textContent = DATA.app.title;
  appSub.textContent = `${DATA.app.grade} · ${DATA.app.year} · ${DATA.app.term}`;
  backBtn.hidden = true;
  main.innerHTML = homeHTML();
  markTab(scrollTo === 'latest' ? 'latest' : scrollTo === 'subjects' ? 'subjects' : 'home');

  const q = document.getElementById('q');
  q.addEventListener('input', () => {
    const v = q.value.trim();
    document.getElementById('homeBody').style.display = v ? 'none' : '';
    const out = document.getElementById('searchOut');
    out.innerHTML = v ? searchHTML(v) : '';
  });

  if (scrollTo) {
    const target = document.getElementById(scrollTo === 'latest' ? 'latestSec' : 'subjectsSec');
    if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  }
}

function searchHTML(v) {
  const t = v.toLowerCase();
  const subs = DATA.subjects.filter(s => s.name.toLowerCase().includes(t) || (s.short || '').toLowerCase().includes(t));
  const hits = [];
  DATA.subjects.forEach(s => s.models.forEach(m => {
    if (String(m.n) === t || ('نموذج ' + m.n).includes(v) || ('نموذج ' + ar(m.n)).includes(v)) hits.push({ s, m });
  }));
  let html = '';
  if (subs.length) {
    html += `<section class="sec"><div class="sec-head"><h2>مواد</h2></div><div class="mlist">` +
      subs.map(s => `<a class="mrow" href="#/s/${s.id}"><span class="name">${tile(s)} ${s.name}</span>
        <span class="acts"><span class="btn ghost">${s.status === 'ready' ? ar(s.models.length) + ' نموذج' : 'تحت الإضافة'}</span></span></a>`).join('') +
      `</div></section>`;
  }
  if (hits.length) {
    html += `<section class="sec"><div class="sec-head"><h2>نماذج</h2></div><div class="mlist">` +
      hits.slice(0, 40).map(({ s, m }) => `<a class="mrow" href="#/s/${s.id}/${m.n}"><span class="name">${s.name} — نموذج ${ar(m.n)}</span>
        <span class="acts"><span class="btn ghost">افتح</span></span></a>`).join('') +
      `</div></section>`;
  }
  if (!html) html = `<div class="empty" style="margin-top:14px">مفيش نتيجة لـ «${v}»</div>`;
  return html;
}

/* ---------------- صفحة المادة ---------------- */
function renderSubject(sid) {
  const s = findSubject(sid);
  if (!s) return renderHome();
  appTitle.textContent = s.name;
  appSub.textContent = `${DATA.app.grade} · ${DATA.app.term}`;
  backBtn.hidden = false;
  markTab('');

  const done = loadAll();
  let body;
  if (!s.models.length) {
    body = `<div class="empty">${s.note || 'تحت الإضافة'}<br><br>فضلنا نسيبها فاضية بدل ما نحط ملف مش متأكدين منه. أول ما نلاقي نموذج متحقق هيتضاف هنا على طول.</div>`;
  } else {
    body = `<div class="mlist">` + s.models.map(m => {
      const rec = done[recKey(s.id, m.n)];
      return `<div class="mrow">
        <span class="name">نموذج ${ar(m.n)}</span>
        ${rec && rec.done ? '<span class="done">تم الحل ✓</span>' : ''}
        <span class="acts">
          <a class="btn" href="${m.paper}" target="_blank" rel="noopener">النموذج</a>
          ${m.answer
            ? `<a class="btn ghost" href="${m.answer}" target="_blank" rel="noopener">الإجابة</a>`
            : `<span class="btn off" title="الإجابة لسه">الإجابة لسه</span>`}
          <a class="btn ghost" href="#/s/${s.id}/${m.n}">اكتب</a>
        </span>
      </div>`;
    }).join('') + `</div>`;
  }

  main.innerHTML = `
    <div class="subhead">
      <div class="row">${tile(s)}
        <div><h2>${s.name}</h2>
        <div class="meta">${s.models.length ? ar(s.models.length) + ' نموذج' : 'تحت الإضافة'}</div></div>
      </div>
      ${s.source ? `<div class="src">المصدر: ${s.source_url ? `<a href="${s.source_url}" target="_blank" rel="noopener">${s.source}</a>` : s.source}</div>` : ''}
      ${s.original ? `<div class="src">الملف الأصلي: <a href="${s.original.path}" target="_blank" rel="noopener">${s.original.label}</a></div>` : ''}
    </div>
    ${body}`;
}

/* ---------------- صفحة النموذج ---------------- */
function renderModel(sid, n) {
  const s = findSubject(sid);
  const m = s && s.models.find(x => x.n === +n);
  if (!m) return renderSubject(sid);

  appTitle.textContent = `${s.name} — نموذج ${ar(m.n)}`;
  appSub.textContent = `${DATA.app.grade} · ${DATA.app.term}`;
  backBtn.hidden = false;
  markTab('');

  const rec = getRec(s.id, m.n);
  const qs = m.questions || s.questions || 20;

  const rows = Array.from({ length: qs }, (_, i) => {
    const k = i + 1;
    const val = (rec.a && rec.a[k]) || '';
    return `<div class="qrow"><span class="qnum">${ar(k)}</span>
      <input type="text" inputmode="text" autocomplete="off" data-q="${k}" value="${escapeAttr(val)}" placeholder="إجابتك…"></div>`;
  }).join('');

  main.innerHTML = `
    <div class="papercards">
      <a class="papercard" href="${m.paper}" target="_blank" rel="noopener">
        <span class="pcico">${SVG.doc}</span><b>افتح النموذج</b><small>PDF</small>
      </a>
      ${m.answer
        ? `<a class="papercard" href="${m.answer}" target="_blank" rel="noopener"><span class="pcico">${SVG.check}</span><b>افتح الإجابة</b><small>الإجابة النموذجية</small></a>`
        : `<div class="papercard dis"><span class="pcico">${SVG.clock}</span><b>الإجابة لسه</b><small>مش متحققة بعد</small></div>`}
    </div>

    <div class="sheet">
      <div class="sheet-head">
        <h2>ورقة الإجابة</h2>
        <button class="btn ${rec.done ? '' : 'ghost'}" id="doneBtn">${rec.done ? 'تم الحل ✓' : 'علّم كـ تم الحل'}</button>
      </div>
      <p class="hint">اكتب إجابتك جنب رقم السؤال. كل حاجة بتتحفظ على الموبايل لوحدها.</p>
      <div class="qlist">${rows}</div>
      <div class="sheet-actions">
        <button class="btn ghost" id="saveBtn">حفظ نسخة</button>
        <button class="btn warn" id="clearBtn">مسح</button>
      </div>
      <p class="saved-note" id="savedNote">محفوظ على الموبايل</p>
    </div>`;

  const note = document.getElementById('savedNote');
  let timer = null;
  const persist = () => {
    const r = getRec(s.id, m.n);
    r.a = {};
    main.querySelectorAll('input[data-q]').forEach(inp => { if (inp.value.trim()) r.a[inp.dataset.q] = inp.value; });
    setRec(s.id, m.n, r);
    note.textContent = 'اتحفظ ✓ ' + new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  };
  main.querySelectorAll('input[data-q]').forEach(inp => {
    inp.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(persist, 350); });
    inp.addEventListener('blur', () => { clearTimeout(timer); persist(); });
  });

  document.getElementById('doneBtn').addEventListener('click', e => {
    const r = getRec(s.id, m.n);
    r.done = !r.done;
    r.a = r.a || {};
    main.querySelectorAll('input[data-q]').forEach(inp => { if (inp.value.trim()) r.a[inp.dataset.q] = inp.value; });
    setRec(s.id, m.n, r);
    e.currentTarget.className = 'btn ' + (r.done ? '' : 'ghost');
    e.currentTarget.textContent = r.done ? 'تم الحل ✓' : 'علّم كـ تم الحل';
    toast(r.done ? 'اتعلم إنك حليته ✓' : 'شيلنا علامة الحل');
  });

  document.getElementById('clearBtn').addEventListener('click', () => {
    if (!confirm('تمسح كل إجابات النموذج ده؟')) return;
    const r = getRec(s.id, m.n); r.a = {}; setRec(s.id, m.n, r);
    main.querySelectorAll('input[data-q]').forEach(inp => { inp.value = ''; });
    note.textContent = 'اتمسحت';
  });

  document.getElementById('saveBtn').addEventListener('click', async () => {
    persist();
    const r = getRec(s.id, m.n);
    const lines = [`النماذج الاسترشادية — ${DATA.app.grade} ${DATA.app.year}`,
      `${s.name} — نموذج ${ar(m.n)}`,
      `التاريخ: ${new Date().toLocaleDateString('ar-EG')}`, ''];
    for (let k = 1; k <= qs; k++) lines.push(`${ar(k)}) ${(r.a && r.a[k]) || '—'}`);
    const text = lines.join('\n');
    const fname = `اجابات-${s.short || s.id}-نموذج-${m.n}.txt`;
    try {
      const file = new File([text], fname, { type: 'text/plain' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: `${s.name} — نموذج ${ar(m.n)}` });
        return;
      }
      if (navigator.share) {
        await navigator.share({ title: `${s.name} — نموذج ${ar(m.n)}`, text });
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = fname; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    toast('اتحفظت نسخة على جهازك');
  });
}

function escapeAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

/* ---------------- التنقل ---------------- */
function markTab(name) {
  document.querySelectorAll('.tabbar a').forEach(a => a.classList.toggle('on', a.dataset.tab === name));
}

function route() {
  const h = (location.hash || '#/').replace(/^#\/?/, '');
  const parts = h.split('/').filter(Boolean);
  window.scrollTo({ top: 0 });
  if (parts[0] === 'latest' || parts[0] === 'subjects') return renderHome(parts[0]);
  if (parts[0] === 's' && parts[1] && parts[2]) return renderModel(parts[1], parts[2]);
  if (parts[0] === 's' && parts[1]) return renderSubject(parts[1]);
  return renderHome();
}

/* ---------------- الإقلاع ---------------- */
async function boot() {
  main.innerHTML = '<div class="loading">لحظة…</div>';
  try {
    const res = await fetch('data.json', { cache: 'no-cache' });
    DATA = await res.json();
  } catch (e) {
    main.innerHTML = `<div class="empty">مش قادر أقرا <b>data.json</b>.<br><br>
      لو فاتح الملف من غير سيرفر، شغّله بسيرفر بسيط أو انشره على الإنترنت الأول.</div>`;
    return;
  }
  appSub.textContent = `${DATA.app.grade} · ${DATA.app.year} · ${DATA.app.term}`;
  window.addEventListener('hashchange', route);
  route();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}
boot();
