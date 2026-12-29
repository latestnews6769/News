/* Gyan — shared data helpers for the home and progress pages.
   Everything is read from this browser's saved progress (the same site as the reports). */
(function () {
  const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v } catch (e) { return d } };
  const S = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } };
  const day = (t = new Date()) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') };
  const FAM = {
    sd: 'System Design', sdi: 'System Design', sda: 'System Design', sdr: 'System Design', sdeb: 'System Design', sder: 'System Design', sdg: 'System Design',
    py: 'Python', csb: 'C#', cv2: 'C#', cv3: 'C#', csa: 'C#', cv5: 'C#', cv6: 'C#', csl: 'C#', csd: 'C#', cst: 'C#', csy: 'C#', csm: 'C#', csp: 'C#', csh: 'C#', dp: 'Design Patterns', dpp: 'Design Patterns', dpg: 'Design Patterns', ml: 'Machine Learning', dsa: 'DSA',
    kf: 'Kafka', cas: 'Cassandra', dk: 'Docker', cl: 'Claude & AI', ms: 'Microsoft & Azure',
    nw: '.NET Web', wb: 'Web', jv: 'Java', dbs: 'Databases', kb: 'Kubernetes',
    hs: 'History', gg: 'Geography', cty: 'Countries', sci: 'Science', ew: 'English words', gk: 'GK', ca: 'Current affairs',
    itd: 'Today in History', sp: 'Stotras', bk: 'Bhaktamar', pu: 'Puranas', dh: 'Dharam', nv: 'Navkar Mantra'
  };
  const SKIP = new Set(['front', 'quiz', 'library', 'progress', 'sdall', 'summary', 'revise']);
  const REPORTS = [{ key: 'tech', name: 'Tech', url: '../tech/' }, { key: 'nontech', name: 'Non-tech', url: '../nontech/' }, { key: 'spiritual', name: 'Spiritual', url: '../spiritual/' }];
  const clean = el => { if (!el) return ''; const c = el.cloneNode(true); c.querySelectorAll('.rd,.en,input,.entg,.sdn,.cz,button,.ewhi').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim() };

  function parse(html, rep) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const panes = [], topics = [];
    const isNew = new Set();
    doc.querySelectorAll('#report article[data-new]').forEach(a => isNew.add(a.id));
    doc.querySelectorAll('#report>.pane').forEach(p => {
      const key = p.dataset.pane; if (SKIP.has(key)) return;
      const arts = [...p.querySelectorAll(':scope>article[id]')].filter(a => a.querySelector('h2'));
      if (!arts.length) return;
      const pn = { key, rep: rep.key, name: clean(p.querySelector('.secband h2')) || key, fam: FAM[key] || clean(p.querySelector('.secband h2')) || key, ids: [] };
      arts.forEach(a => {
        const l = a.querySelector('.rd[data-pdf]'); const n = a.querySelector('h2 .sdn');
        const words = +a.dataset.words || (a.textContent || '').split(/\s+/).length;
        const t = { id: a.id, pdf: l ? l.dataset.pdf : a.id, num: n ? n.textContent.trim() : '', title: clean(a.querySelector('h2')), pg: +a.dataset.npg || 0, min: Math.max(1, Math.round(words / 180 + (+a.dataset.pics || a.querySelectorAll('img.cspage').length) * 1.2)), rep: rep.key, pane: key, fam: pn.fam, url: rep.url + (key === 'ew' ? 'english.html' : '') + '#' + a.id, isNew: isNew.has(a.id) };
        topics.push(t); pn.ids.push(a.id);
      });
      panes.push(pn);
    });
    return { panes, topics };
  }

  async function catalog(onUpdate) {
    const cached = J('tg-cat-v5', null);
    const fresh = async () => {
      const out = { at: Date.now(), panes: [], topics: [] };
      for (const r of REPORTS) {
        try { const res = await fetch(r.url, { cache: 'no-cache' }); if (!res.ok) throw 0; const p = parse(await res.text(), r); out.panes.push(...p.panes); out.topics.push(...p.topics) } catch (e) { if (cached) { out.panes.push(...cached.panes.filter(x => x.rep === r.key)); out.topics.push(...cached.topics.filter(x => x.rep === r.key)) } }
      }
      S('tg-cat-v5', out); return out;
    };
    if (cached && cached.topics && cached.topics.length) { fresh().then(c => { if (onUpdate) onUpdate(c) }); return cached }
    return fresh();
  }

  /* until 29 Dec 2026 the daily log kept only 5 of every 30 seconds; the time per topic (tg-time-v1) was right, so those older entries are scaled up to it when shown (at most 6 times). Saved data is not changed. New days have v:2; on a day begun by the old log, f holds the correctly counted part. */
  const fixDays = function(days,time){const N={},O={},out={};for(const k in days){const o=days[k]||{},a=o.a||{};for(const id in a){const f=o.v===2?a[id]:Math.min(a[id],(o.f||{})[id]||0);N[id]=(N[id]||0)+f;O[id]=(O[id]||0)+a[id]-f}}
 for(const k in days){const o=days[k]||{},a=o.a||{},b={};let x=0,y=0;for(const id in a){const f=o.v===2?a[id]:Math.min(a[id],(o.f||{})[id]||0),m=O[id]>0?Math.min(6,Math.max(1,((+time[id]||0)-N[id])/O[id])):1;b[id]=Math.round(f+(a[id]-f)*m);x+=a[id];y+=b[id]}const q=x?y/x:1,r={};for(const z in (o.r||{}))r[z]=o.r[z]*q;out[k]=Object.assign({},o,{a:b,s:(o.s||0)*q,r})}return out};
  function state() {
    return { read: J('tg-read-v1', {}), time: J('tg-time-v1', {}), qc: J('tg-qc-v1', {}), days: fixDays(J('tg-day-v1', {}), J('tg-time-v1', {})), done: J('tg-done-v1', {}), goal: Object.assign({ tech: 1, nontech: 2 }, J('tg-goal-v1', {})), pct: J('tg-pct-v1', {}) };
  }
  function status(t, st) {
    if (st.read[t.pdf]) return 'd';
    let s = st.time[t.id] || 0; if (!s) for (const k in st.days) { const a = st.days[k].a; if (a && a[t.id]) s += a[t.id] }
    if (s >= 60 || st.qc[t.id]) return 'r';
    return 'n';
  }
  /* pages: total and read. A ticked topic counts as fully read */
  const pgRead = (t, st) => st.read[t.pdf] ? t.pg || 0 : Math.min(t.pg || 0, Object.keys((st.pct[t.id] || {}).p || {}).length);
  function pages(ts, st) { const s = new Set(); let r = 0, n = 0; ts.forEach(t => { const k = t.rep + '|' + t.id; if (s.has(k)) return; s.add(k); r += pgRead(t, st); n += t.pg || 0 }); return { r, n, text: r.toLocaleString('en-IN') + ' of ' + n.toLocaleString('en-IN') + ' pages read' } }
  /* her private books: only titles and page counts are public */
  const BOOKS = [{ f: '../tools/books.json', name: 'Puranas (private books)', url: '../spiritual/books.html', rep: 'spiritual' }, { f: '../tools/ncert.json', name: 'NCERT Hindi + English (private books)', url: '../nontech/books.html', rep: 'nontech' }];
  async function books() { const o = []; for (const b of BOOKS) { try { const L = await (await fetch(b.f, { cache: 'no-cache' })).json(); o.push({ name: b.name, url: b.url, rep: b.rep, topics: L.flatMap(k => k.ch.map(c => ({ title: c.t, part: k.t, url: b.url + '#' + c.id, id: c.id, pdf: c.id.replace(/^pv-(.+)-(\d+)$/, 'pv:$1:$2'), pg: c.n || 0, rep: 'books' }))) }) } catch (e) { } } return o }
  /* date a topic was finished (local day) */
  function doneDay(t, st) { const r = st.read[t.pdf]; if (!r) return null; if (st.done[t.pdf] && st.done[t.pdf].d) return st.done[t.pdf].d; const d = r.at ? new Date(r.at) : null; return d && !isNaN(d) ? day(d) : null }

  function counts(cat, st, k) { const c = { tech: 0, nontech: 0 }; const seen = new Set(); cat.topics.forEach(t => { if (seen.has(t.pdf)) return; if (doneDay(t, st) === k) { seen.add(t.pdf); c[t.rep === 'tech' ? 'tech' : 'nontech']++ } }); for (const id in st.read) if (id.startsWith('pv:') && doneDay({ pdf: id }, st) === k) c[st.done[id] && st.done[id].r === 'tech' ? 'tech' : 'nontech']++; /* chapters of her private books, and private course files on the tech page */ return c } /* spiritual topics count towards the non-tech goal */
  function goalMet(cat, st, k) { const c = counts(cat, st, k), g = st.goal; const gt = +g.tech || 0, gn = +g.nontech || 0; return (gt + gn) > 0 && c.tech >= gt && c.nontech >= gn }
  function streak(cat, st) { let n = 0; const d = new Date(); const today = goalMet(cat, st, day(d)); if (today) n = 1; d.setDate(d.getDate() - 1); for (let i = 0; i < 1000; i++) { if (!goalMet(cat, st, day(d))) break; n++; d.setDate(d.getDate() - 1) } return { n, today } }
  function minutes(st, k, rep) { const o = st.days[k]; if (!o) return 0; if (rep === 'tech' && o.r) return (o.r.tech || 0) / 60; if (rep && o.r) { /* until 28 Dec 2026 spiritual reading was saved under nontech */ let a = 0; for (const id in (o.a || {})) if (/^(pb\d+|sp-.+|bk\d+|mangal)$/.test(id)) a += o.a[id]; const w = o.r.spiritual || 0, old = Math.min(o.r.nontech || 0, Math.max(0, a - w)); return (rep === 'spiritual' ? w + old : (o.r.nontech || 0) - old) / 60 } if (rep) { return 0 } return (o.s || 0) / 60 }

  /* ---- backup / move progress between devices ---- */
  const SYNC_KEYS = ['tg-read-v1', 'tg-time-v1', 'tg-qc-v1', 'tg-day-v1', 'tg-done-v1', 'tg-goal-v1', 'tg-hl-v1', 'tg-cm-v1', 'tg-mem-v1', 'tg-pct-v1', 'tg-rev', 'tg-cz-v1', 'gs-read', 'tg-queue-v1'];
  function snapshot() { const o = {}; SYNC_KEYS.forEach(k => { const v = localStorage.getItem(k); if (v != null) o[k] = v }); return o }
  function mergeVal(a, b) {
    if (a === undefined) return b; if (b === undefined) return a;
    if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
    if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) { const o = Object.assign({}, a); for (const k in b) o[k] = mergeVal(a[k], b[k]); return o }
    if (Array.isArray(a) && Array.isArray(b)) { const seen = new Set(), out = []; [...a, ...b].forEach(x => { const s = JSON.stringify(x); if (!seen.has(s)) { seen.add(s); out.push(x) } }); return out }
    return b;
  }
  function applySnapshot(snap) {
    let n = 0;
    for (const k in snap) { if (!SYNC_KEYS.includes(k)) continue; let mine = null, theirs = null; try { mine = JSON.parse(localStorage.getItem(k) || 'null') } catch (e) { } try { theirs = JSON.parse(snap[k]) } catch (e) { continue }
      if (k === 'tg-queue-v1' && mine && window.tgQueue) { window.tgQueue.merge(mine, theirs); theirs = null } /* reading lists: the newer change wins */
      const m = mine == null ? theirs : theirs == null ? mine : mergeVal(mine, theirs); localStorage.setItem(k, JSON.stringify(m)); n++ }
    return n;
  }
  async function pack(obj) {
    const txt = JSON.stringify(obj);
    if (window.CompressionStream) { const cs = new Blob([txt]).stream().pipeThrough(new CompressionStream('gzip')); const buf = new Uint8Array(await new Response(cs).arrayBuffer()); let s = ''; buf.forEach(b => s += String.fromCharCode(b)); return 'GZ1.' + btoa(s) }
    return 'TX1.' + btoa(unescape(encodeURIComponent(txt)));
  }
  async function unpack(code) {
    code = code.trim();
    if (code.startsWith('GZ1.')) { const bin = atob(code.slice(4)); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++)u[i] = bin.charCodeAt(i); const ds = new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip')); return JSON.parse(await new Response(ds).text()) }
    if (code.startsWith('TX1.')) return JSON.parse(decodeURIComponent(escape(atob(code.slice(4)))));
    throw new Error('not a Gyan backup code');
  }
  const fmtMin = m => m < 1 ? '0 min' : m < 60 ? Math.round(m) + ' min' : (m / 60).toFixed(1) + ' h';
  window.Gyan = { J, S, day, FAM, REPORTS, catalog, state, status, doneDay, counts, goalMet, streak, minutes, snapshot, applySnapshot, pack, unpack, fmtMin, pages, pgRead, books };
})();
