{
  const $ = i => document.getElementById(i), still = matchMedia('(prefers-reduced-motion:reduce)');
  const ICON = { s: '<path d="M1 1h10v7H1zM3 10h6v1H3z"/>', c: '<path d="M1 1h4v10H1zM7 1h4v10H7z"/>', t: '<path d="M3 1h6v5H7v2H5V5h2V3H5v1H3zM5 9h2v2H5z"/>', m: '<path d="M1 2h7v3l3-2v6L8 7v3H1z"/>', r: '<path d="M1 1h10v7H6l-3 3V8H1z"/>' };
  const tag = k => `<span class="tag ${k}"><svg viewBox="0 0 12 12" aria-hidden="true">${ICON[k]}</svg>${TAG[k]}</span>`;
  const short = k => SRC[k][0].split(':')[0], src = ks => ks.length ? `<span class="src">${ks.map(k => `<a href="${SRC[k][2]}" target="_blank" rel="noopener">${short(k)}</a>`).join('')}</span>` : '';
  const facts = l => `<ul class="facts">${l.map(([k, x, ...s]) => `<li>${tag(k)}<span>${x}</span>${src(s)}</li>`).join('')}</ul>`;
  const COLOR = { hero: '#2f86e8', keeper: '#1aa57f', office: '#8a63e0', family: '#e0a800', threat: '#e23b28', held: '#7f8f96' };
  const VER = { a: 'Answered', p: 'Partly answered', n: 'No answer yet' };

  $('line').innerHTML = SCENES.map((s, i) => `<button type="button" data-i="${i}"><i></i><span>${s.nav}</span><small>${s.year}</small></button>`).join('');
  $('flow').innerHTML = FLOW.map(([id, x], i) => `<li><a href="#${id}"><span class="num">${i + 1}</span>${x}</a></li>`).join('');
  $('key').innerHTML = `<span>${tag('s')} in a released film or show</span><span>${tag('c')} from the original books</span><span>${tag('t')} a fan or writer’s guess</span><span>${tag('m')} interviews with the film’s team</span><span>${tag('r')} what critics noticed</span>`;
  $('cards').innerHTML = HOLES.map(h => `<article class="hole" data-v="${h.v}"><span class="v ${h.v}"><i></i>${VER[h.v]}</span><h3>${h.q}</h3><p>${h.a}</p><details><summary>Theories and proof</summary>${facts(h.l)}</details><a class="go" href="#${h.go}">See it in the scene</a></article>`).join('');
  const n = v => HOLES.filter(h => h.v === v).length;
  $('filters').innerHTML = [['', `All ${HOLES.length}`], ['a', `Answered ${n('a')}`], ['p', `Partly answered ${n('p')}`], ['n', `No answer yet ${n('n')}`]].map(([v, x], i) => `<button type="button" data-v="${v}" aria-pressed="${!i}">${x}</button>`).join('');
  $('filters').onclick = e => { const b = e.target.closest('button'); if (!b) return; for (const x of $('filters').children) x.setAttribute('aria-pressed', x === b); for (const c of $('cards').children) c.hidden = b.dataset.v && c.dataset.v !== b.dataset.v; };
  $('roots').innerHTML = ROOTS.map(([y, t, x, s]) => `<li><span class="num">${y}</span><br><b>${t}</b><p>${x}</p>${src([s])}</li>`).join('');
  $('vs').innerHTML = VERSUS.map(([a, b, c]) => `<tr><th scope="row">${a}</th><td data-l="Comic">${b}</td><td data-l="Film">${c}</td></tr>`).join('');
  $('srcs').innerHTML = Object.values(SRC).map(([a, b, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${a}</a><small>${b}</small></li>`).join('');

  if (matchMedia('(min-width:900px)').matches) $('more').open = true;
  let st = null, cur = -1, tags = [], seen = new Set(), names = '';
  try { st = new Stage($('cv')); } catch (e) { $('nogl').hidden = false; $('cv').hidden = true; }

  const SETS = { setHouse, setRail, setOffice, setTree, setWorlds, setGlasses, setTowns, setLab, setVault, setRoof, setBattle };
  const make = k => { const [, f, v] = k.match(/(\w+)\((.*)\)/); return v ? SETS[f](JSON.parse(v)) : SETS[f](); }; // 'setTree(1)' -> setTree(1)
  const build = () => { // labels follow the set, and change while the slider moves
    const who = st.set.who || {}, key = Object.keys(who).join('|'); if (key === names) return; names = key;
    $('labels').innerHTML = Object.keys(who).map(k => `<button type="button" aria-pressed="false" data-k="${k}"><span style="--d:${COLOR[who[k][3]] || '#0b2f39'}"><i></i>${k}</span></button>`).join('');
    tags = [...$('labels').children].map(el => ({ el, k: el.dataset.k, w: el.offsetWidth, h: el.offsetHeight }));
  };
  const place = () => {
    build(); const done = [], W = st.w, H = st.h - ($('slide').hidden ? 0 : 74);
    const list = tags.map(t => { const p = st.set.who[t.k], [x, y] = st.where([p[0], p[1] + (p[3] ? 2.7 : .4), p[2]]); return { t, x: Math.max(4, Math.min(W - t.w - 4, x - t.w / 2)), y: Math.max(0, Math.min(H - t.h, y - t.h + 8)) }; }).sort((a, b) => b.y - a.y);
    for (const q of list) { for (let g = 0; g < 9; g++) { const hit = done.find(d => q.x < d.x + d.w + 2 && q.x + q.t.w + 2 > d.x && q.y + 6 < d.y + d.h - 6 && q.y + q.t.h - 6 > d.y + 6); if (!hit) break; q.y = hit.y - q.t.h + 11; } if (q.y < 0) { q.y = 0; while (done.some(d => q.x < d.x + d.w && q.x + q.t.w > d.x && Math.abs(q.y - d.y) < 28) && q.y < H - 40) q.y += 14; } done.push({ x: q.x, y: q.y, w: q.t.w, h: q.t.h }); const o = q.t; o.px = !(o.px >= 0) ? q.x : o.px + (q.x - o.px) * .5; o.py = !(o.py >= 0) ? q.y : o.py + (q.y - o.py) * .5; o.el.style.transform = `translate(${o.px.toFixed(1)}px,${o.py.toFixed(1)}px)`; }
  };
  $('labels').onclick = e => { const b = e.target.closest('button'); if (!b) return; const on = b.getAttribute('aria-pressed') !== 'true'; for (const x of $('labels').children) x.setAttribute('aria-pressed', x === b && on); $('whois').textContent = on ? `${b.dataset.k}: ${WHO[b.dataset.k] || ''}` : ''; };

  let dirty = true, vis = true, last = 0, raf = 0;
  const frame = now => { raf = requestAnimationFrame(frame); if (!vis || document.hidden) { last = now; return; } if (now - last < 30) return; const dt = Math.min(.1, (now - last) / 1000); last = now; if (still.matches && !dirty) return; dirty = false; st.draw(dt, still.matches); place(); };
  const show = (i, move) => {
    i = Math.max(0, Math.min(SCENES.length - 1, i)); if (i === cur) return; cur = i; const s = SCENES[i]; seen.add(i);
    $('when').textContent = s.phase + ', ' + s.year; $('ttl').textContent = s.title; $('say').textContent = s.say; $('tagline').innerHTML = tag(s.tag); $('whois').textContent = '';
    $('deep').innerHTML = `<div class="pair"><p>${s.real}</p><p><b>Where to watch it</b>${s.watch}</p></div><br>${facts(s.more)}`;
    $('count').textContent = `${i + 1} of ${SCENES.length}`; $('prev').disabled = !i; $('next').textContent = i === SCENES.length - 1 ? 'To the loopholes' : 'Next scene';
    [...$('line').children].forEach((b, k) => { b.toggleAttribute('aria-current', k === i); b.classList.toggle('done', seen.has(k) && k !== i); });
    const L = $('line'), b = L.children[i]; L.scrollTo({ left: b.offsetLeft - L.offsetLeft - L.clientWidth / 2 + b.offsetWidth / 2, behavior: still.matches || !move ? 'auto' : 'smooth' });
    $('cap').scrollTop = 0;
    if (st) { st.use(s.set, () => make(s.set)); names = ''; const sl = s.f != null; if (st.set.slider && !sl) st.set.setF(1); $('slide').hidden = !sl; if (sl) { $('mix').value = s.f * 100; st.set.setF(s.f); } dirty = true; }
    if (move) try { history.replaceState(null, '', '#' + s.id); } catch (e) { }
  };
  const route = () => { const i = SCENES.findIndex(s => '#' + s.id === location.hash); if (i < 0) return false; show(i); $('player').scrollIntoView(); return true; };

  $('prev').onclick = () => show(cur - 1, 1);
  $('next').onclick = () => cur === SCENES.length - 1 ? $('loopholes').scrollIntoView() : show(cur + 1, 1);
  $('line').onclick = e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i, 1); };
  $('mix').oninput = e => { if (st && st.set.setF) { st.set.setF(e.target.value / 100); dirty = true; } };
  addEventListener('keydown', e => { if (e.target.matches('input') || !$('gate').hidden || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'ArrowRight') show(cur + 1, 1); if (e.key === 'ArrowLeft') show(cur - 1, 1); });
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash) { e.preventDefault(); route() || document.querySelector(a.hash)?.scrollIntoView(); } });
  addEventListener('hashchange', route);

  if (st) {
    const S = $('stage'); let x0 = null, t0 = 0;
    st.size(S.clientWidth, S.clientHeight);
    new ResizeObserver(() => { st.size(S.clientWidth, S.clientHeight); dirty = true; tags.forEach(t => { t.px = null; }); }).observe(S);
    new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(S);
    S.addEventListener('pointerdown', e => { if (e.target.closest('#slide')) return; x0 = e.clientX; t0 = e.timeStamp; st.vy = 0; });
    addEventListener('pointermove', e => { if (x0 == null) return; const d = e.clientX - x0; x0 = e.clientX; st.yaw -= d * .009; st.vy = -d * .009 / Math.max(.008, (e.timeStamp - t0) / 1000); st.vy = Math.max(-3, Math.min(3, st.vy)); t0 = e.timeStamp; dirty = true; });
    for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { x0 = null; });
    $('cv').addEventListener('webglcontextlost', e => { e.preventDefault(); });
    $('cv').addEventListener('webglcontextrestored', () => { st.sets = {}; const i = cur; cur = -1; show(i); });
  }
  const start = d => {
    let ok = !!d?.ok; try { ok = ok || localStorage.getItem('after-endgame-ok') === '1'; } catch (e) { }
    if (!route()) show(d?.i ?? 0); if (d?.seen) d.seen.forEach(k => seen.add(k));
    if (ok) $('gate').hidden = true; else $('g1').focus({ preventScroll: true });
    if (st) raf = requestAnimationFrame(frame);
  };
  const enter = id => { $('gate').hidden = true; try { localStorage.setItem('after-endgame-ok', '1'); } catch (e) { } if (id) show(SCENES.findIndex(s => s.id === id), 1); $('ttl').focus({ preventScroll: true }); };
  $('g1').onclick = () => enter(location.hash ? '' : 'steve'); $('g2').onclick = () => enter('gate');
  $('gate').addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === $('g1') ? $('g2') : $('g1')).focus(); } });
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ i: cur, ok: $('gate').hidden, seen: [...seen] }));
  hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
