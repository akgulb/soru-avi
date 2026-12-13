'use strict';
/* Soru Avı — 3. sınıf soru oyunu. Veriler yalnızca bu cihazda (localStorage) saklanır. */

const SUBJ = {
  tr:  {name:'Türkçe',        emo:'📖', col:'var(--tr)'},
  mat: {name:'Matematik',     emo:'➗', col:'var(--mat)'},
  fen: {name:'Fen Bilimleri', emo:'🔬', col:'var(--fen)'},
  hb:  {name:'Hayat Bilgisi', emo:'🏡', col:'var(--hb)'},
  ing: {name:'İngilizce',     emo:'🇬🇧', col:'var(--ing)'},
};
const ORDER = ['tr','mat','fen','hb','ing'];
const AVATARS = ['🦊','🐼','🐯','🐸','🦄','🐙','🐧','🦁','🐨','🐶','🐱','🐵','🦖','🐝','🚀','⚽'];
const MAXWEEK = 37;
const LS = 'soruavi.v1';

/* ---------- okul haftası (2026-2027 MEB takvimi) ---------- */
function schoolWeekNow(d = new Date()){
  const start = new Date(2026, 8, 14);           // 14 Eylül 2026 Pazartesi
  const end = new Date(2027, 5, 25);             // 25 Haziran 2027
  const holidays = ['2026-11-16','2027-01-25','2027-02-01','2027-03-08'];
  if (d < start || d > end) return MAXWEEK;
  let n = 0;
  for (let m = new Date(start); m <= d; m.setDate(m.getDate()+7)){
    const k = m.getFullYear()+'-'+String(m.getMonth()+1).padStart(2,'0')+'-'+String(m.getDate()).padStart(2,'0');
    if (!holidays.includes(k)) n++;
  }
  return Math.max(1, Math.min(MAXWEEK, n));
}

/* ---------- kalıcı veri ---------- */
let DB = load();
function load(){
  try { return JSON.parse(localStorage.getItem(LS)) || {players:[], cur:null}; }
  catch(e){ return {players:[], cur:null}; }
}
function save(){ try { localStorage.setItem(LS, JSON.stringify(DB)); } catch(e){} }
function player(){ return DB.players.find(p => p.id === DB.cur); }
function newPlayer(name, av){
  return {id: Date.now().toString(36), name, av, week:1, done:{}, wrong:[], hist:[],
          set:{min:10, subj:['tr','mat','fen','hb','ing'], wmax:null}};
}

/* ---------- soru verisi ---------- */
let Q = [], QI = {};
const packs = {};               // ad -> Promise<ArrayBuffer>
async function loadQuestions(){
  const r = await fetch('data/questions.json');
  Q = await r.json();
  Q.forEach((q, i) => { QI[q.id] = q; q.ix = i; });
}
function getPack(name){
  if (!packs[name]) packs[name] = fetch('data/'+name+'.txt?v=3').then(r => { if(!r.ok) throw new Error(name); return r.text(); }).then(t => { const s = atob(t.trim()); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; })
    .catch(e => { delete packs[name]; throw e; });
  return packs[name];
}
const FILES = !!window.SORU_FILES;     // görseller ayrı dosya olarak (web yayını)
async function prefetch(names, onProg){
  if (FILES) return;
  let done = 0;
  await Promise.all(names.map(n => getPack(n).then(() => onProg && onProg(++done, names.length))));
}
function packsFor(subj){ return [...new Set(Q.filter(q => subj.includes(q.s)).map(q => q.p))]; }
const urlCache = new Map();
async function imgURL(q){
  if (FILES) return 'i/' + q.ix + '.webp';
  if (urlCache.has(q.id)) return urlCache.get(q.id);
  const buf = await getPack(q.p);
  const u = URL.createObjectURL(new Blob([buf.slice(q.f, q.f + q.l)], {type:'image/webp'}));
  urlCache.set(q.id, u);
  if (urlCache.size > 80){ const k = urlCache.keys().next().value; URL.revokeObjectURL(urlCache.get(k)); urlCache.delete(k); }
  return u;
}

/* ---------- ekranlar ---------- */
function $(id){ return document.getElementById(id); }
function go(id){
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  window.scrollTo(0,0);
  if (id === 'home') renderHome();
  if (id === 'setup') renderSetup();
}
function closeOv(id){ $(id).classList.remove('on'); }

function renderHome(){
  const el = $('players'); el.innerHTML = '';
  DB.players.forEach(p => {
    const last = p.hist[p.hist.length-1];
    const b = document.createElement('button'); b.className = 'pcard';
    b.innerHTML = `<span class="av">${p.av}</span><span><b>${esc(p.name)}</b><small>${last ? `Son oyun: ${last.ok} doğru · ${last.bad} yanlış` : 'Henüz oynamadı'}</small></span>`;
    b.onclick = () => { DB.cur = p.id; save(); go('setup'); };
    el.appendChild(b);
  });
  const a = document.createElement('button'); a.className = 'pcard add'; a.textContent = '+ Oyuncu ekle';
  a.onclick = () => openPlayer(null); el.appendChild(a);
}
function esc(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

let editing = null, pickAv = AVATARS[0];
function openPlayer(p){
  editing = p; pickAv = p ? p.av : AVATARS[DB.players.length % AVATARS.length];
  $('potitle').textContent = p ? 'Oyuncuyu düzenle' : 'Yeni oyuncu';
  $('pname').value = p ? p.name : '';
  $('pdel').style.display = p ? '' : 'none';
  const box = $('pavs'); box.innerHTML = '';
  AVATARS.forEach(a => { const b = document.createElement('button'); b.textContent = a; if (a === pickAv) b.className = 'sel';
    b.onclick = () => { pickAv = a; [...box.children].forEach(c => c.classList.toggle('sel', c === b)); }; box.appendChild(b); });
  $('playerov').classList.add('on');
  setTimeout(() => $('pname').focus(), 50);
}
function savePlayer(){
  const name = $('pname').value.trim(); if (!name){ $('pname').focus(); return; }
  if (editing){ editing.name = name; editing.av = pickAv; }
  else { const p = newPlayer(name, pickAv); DB.players.push(p); DB.cur = p.id; }
  save(); closeOv('playerov'); go(editing ? 'setup' : 'home');
}
function editPlayer(){ openPlayer(player()); }
let delArmed = false;
function deletePlayer(){
  if (!editing) return;
  if (!delArmed){ delArmed = true; $('pdel').textContent = 'Emin misin? Silmek için tekrar bas'; setTimeout(() => { delArmed = false; $('pdel').textContent = 'Oyuncuyu sil'; }, 4000); return; }
  delArmed = false; $('pdel').textContent = 'Oyuncuyu sil';
  DB.players = DB.players.filter(p => p !== editing); DB.cur = null; save(); closeOv('playerov'); go('home');
}

function renderSetup(){
  const p = player(); if (!p){ go('home'); return; }
  $('who').textContent = p.av + ' ' + p.name;
  const mins = $('mins'); mins.innerHTML = '';
  [5,10,15,20].forEach(m => { const b = document.createElement('button'); b.className = 'chip' + (p.set.min === m ? ' sel' : '');
    b.textContent = m + ' dk'; b.onclick = () => { p.set.min = m; save(); renderSetup(); }; mins.appendChild(b); });
  $('minv').textContent = p.set.min + ' dk';
  const subs = $('subs'); subs.innerHTML = '';
  ORDER.forEach(s => { const on = p.set.subj.includes(s); const b = document.createElement('button');
    b.className = `chip subj ${s}` + (on ? ' sel' : ''); b.innerHTML = `<span>${SUBJ[s].emo}</span>${SUBJ[s].name}`;
    b.onclick = () => { if (on){ if (p.set.subj.length > 1) p.set.subj = p.set.subj.filter(x => x !== s); }
      else p.set.subj = ORDER.filter(x => x === s || p.set.subj.includes(x)); save(); renderSetup(); };
    subs.appendChild(b); });
  const now = schoolWeekNow();
  const wm = p.set.wmax || now;
  $('wmax').value = wm; $('wmaxv').textContent = wm;
  $('wmax').oninput = e => { p.set.wmax = +e.target.value; $('wmaxv').textContent = e.target.value; if (p.week > p.set.wmax) p.week = 1; save(); $('wcur').textContent = p.week; };
  $('wnote').textContent = `Okul takvimine göre bu hafta ${now}. hafta. 1–18. haftalar 1. dönem, 19–37. haftalar 2. dönem konuları.`;
  if (p.week > wm) p.week = 1;
  $('wcur').textContent = p.week;
  $('startb').disabled = false;
  // seçili derslerin soru paketlerini önceden indir
  prefetch(packsFor(p.set.subj)).catch(() => {});
}
function bumpMin(d){ const p = player(); p.set.min = Math.max(1, Math.min(60, p.set.min + d)); save(); renderSetup(); }
function resetWeek(){ const p = player(); p.week = 1; save(); renderSetup(); }

/* ---------- oyun ---------- */
let G = null, lastSession = null;

function pickQuestion(subj, week){
  const p = player(), wmax = p.set.wmax || schoolWeekNow();
  const fresh = q => q.s === subj && !p.done[q.id] && !G.asked.has(q.id);
  let c = Q.filter(q => fresh(q) && q.k === week);
  for (let w = week - 1; !c.length && w >= 1; w--) c = Q.filter(q => fresh(q) && q.k === w);   // geride kalan
  if (!c.length) c = Q.filter(q => fresh(q) && q.k <= wmax);
  if (!c.length) c = Q.filter(q => q.s === subj && q.k <= wmax && !G.asked.has(q.id));       // hepsi bitti: tekrar
  if (!c.length) return null;
  const unseen = c.filter(q => !(q.id in p.done));
  const pool = unseen.length ? unseen : c;
  return pool[Math.floor(Math.random() * pool.length)];
}
function nextQuestion(){
  const p = player(), wmax = p.set.wmax || schoolWeekNow();
  // her 5 soruda bir, daha önce yanlış yapılan bir soruyu tekrar sor
  if (G.count > 0 && G.count % 5 === 4){
    const w = p.wrong.filter(id => QI[id] && !G.asked.has(id) && p.set.subj.includes(QI[id].s));
    if (w.length) return {q: QI[w[Math.floor(Math.random()*w.length)]], again:true};
  }
  for (let guard = 0; guard < 80; guard++){
    if (!G.round.length){
      if (G.started){ p.week++; if (p.week > wmax) p.week = 1; }
      G.started = true;
      G.round = p.set.subj.slice();
    }
    const s = G.round.shift();
    const q = pickQuestion(s, p.week);
    if (q) return {q, again:false};
  }
  return null;
}

async function startGame(){
  const p = player();
  $('startb').disabled = true;
  $('loadbox').style.display = 'none';
  try { await prefetch(packsFor(p.set.subj)); }
  catch(e){ $('startb').textContent = 'Bağlantı yok — tekrar dene'; $('startb').disabled = false; return; }
  $('startb').textContent = 'BAŞLA! ▶';
  G = {round:[], started:false, asked:new Set(), count:0, ok:0, bad:0, pts:0, streak:0, best:0,
       log:[], wrongs:[], total: p.set.min * 60000, left: p.set.min * 60000, running:false, cur:null, locked:false};
  go('game');
  await countdown();
  G.running = true; G.t0 = performance.now(); G.left0 = G.left;
  tick(); G.iv = setInterval(tick, 250);
  showNext();
}
function countdown(){
  return new Promise(res => {
    const ov = $('cdov'); ov.classList.add('on'); let n = 3; $('cd').textContent = n; beep(520, .12);
    const iv = setInterval(() => { n--; if (n === 0){ $('cd').textContent = 'Başla!'; beep(880, .25); }
      else if (n < 0){ clearInterval(iv); ov.classList.remove('on'); res(); }
      else { $('cd').textContent = n; beep(520, .12); } }, 800);
  });
}
function tick(){
  if (!G || !G.running) return;
  G.left = Math.max(0, G.left0 - (performance.now() - G.t0));
  const frac = G.left / G.total, s = Math.ceil(G.left / 1000);
  $('tbar').style.width = (frac * 100) + '%';
  $('tlabel').textContent = Math.floor(s/60) + ':' + String(s%60).padStart(2,'0');
  $('timer').classList.toggle('low', s <= 30);
  if (s <= 10 && s !== G.lastBeep && s > 0){ G.lastBeep = s; beep(700, .05, .05); }
  if (G.left <= 0) endGame(false);
}
function pauseGame(){ if (!G || !G.running) return; G.running = false; G.left0 = G.left; $('pauseov').classList.add('on'); }
function resumeGame(){ $('pauseov').classList.remove('on'); G.t0 = performance.now(); G.left0 = G.left; G.running = true; }

async function showNext(){
  const n = nextQuestion();
  if (!n){ endGame(false, 'Seçilen haftalarda soru kalmadı!'); return; }
  const {q, again} = n;
  G.cur = q; G.again = again; G.asked.add(q.id); G.locked = true;
  $('qsub').textContent = SUBJ[q.s].emo + ' ' + SUBJ[q.s].name; $('qsub').style.background = SUBJ[q.s].col;
  $('qweek').textContent = q.k + '. hafta';
  $('qagain').style.display = again ? '' : 'none';
  const img = $('qimg'); img.style.opacity = .2;
  img.src = await imgURL(q);
  await img.decode().catch(() => {});
  img.style.opacity = 1;
  const box = $('answers'); box.innerHTML = '';
  'ABCD'.slice(0, q.o).split('').forEach(L => {
    const b = document.createElement('button'); b.className = 'ans ' + L; b.textContent = L;
    b.onclick = () => answer(L, b); box.appendChild(b);
  });
  G.locked = false; G.shownAt = performance.now();
}
function answer(L, btn){
  if (!G || G.locked || !G.running) return;
  G.locked = true;
  const p = player(), q = G.cur, ok = L === q.a;
  G.count++;
  [...$('answers').children].forEach(b => {
    if (b.textContent === q.a) b.classList.add('right'); else if (b === btn) b.classList.add('wrong'); else b.classList.add('dim');
  });
  if (ok){
    G.ok++; G.streak++; G.best = Math.max(G.best, G.streak);
    const bonus = G.streak >= 3 ? 5 : 0; G.pts += 10 + bonus;
    p.done[q.id] = 1; p.wrong = p.wrong.filter(id => id !== q.id);
    fx('ok'); confetti(btn); chime();
    $('combo').textContent = G.streak >= 3 ? `🔥 ${G.streak} doğru üst üste!` : '';
    $('combo').classList.toggle('on', G.streak >= 3);
  } else {
    G.bad++; G.streak = 0; $('combo').classList.remove('on');
    if (!(q.id in p.done)) p.done[q.id] = 0;
    if (!p.wrong.includes(q.id)) p.wrong.push(q.id);
    G.wrongs.push({id:q.id, given:L});
    fx('bad'); buzz();
  }
  G.log.push({id:q.id, s:q.s, ok});
  $('sok').textContent = G.ok; $('sbad').textContent = G.bad; $('spts').textContent = G.pts;
  save();
  setTimeout(() => { if (G && G.running) showNext(); }, ok ? 900 : 2200);
}
function endGame(manual, msg){
  if (!G) return;
  clearInterval(G.iv); G.running = false;
  $('pauseov').classList.remove('on'); closeOv('zoomov');
  const p = player();
  const played = Math.round((G.total - G.left) / 60000 * 10) / 10;
  const per = {};
  G.log.forEach(l => { per[l.s] = per[l.s] || {ok:0, bad:0}; per[l.s][l.ok ? 'ok' : 'bad']++; });
  const sess = {date: new Date().toISOString(), min: p.set.min, played, ok:G.ok, bad:G.bad, pts:G.pts, best:G.best, per, wrongs:G.wrongs, week:p.week};
  if (G.count > 0){ p.hist.push(sess); if (p.hist.length > 200) p.hist.shift(); }
  // bir sonraki oyunda kaldığı haftanın devamından başlasın
  if (G.round.length === 0 && G.started){ p.week++; if (p.week > (p.set.wmax || schoolWeekNow())) p.week = 1; }
  save();
  lastSession = sess; G = null;
  showResult(sess, msg || (manual ? 'Oyun bitti!' : 'Süre doldu! ⏰'));
}
function showResult(s, title){
  const tot = s.ok + s.bad, acc = tot ? s.ok / tot : 0;
  $('rtitle').textContent = title;
  const st = tot === 0 ? 0 : acc >= .9 ? 3 : acc >= .7 ? 2 : acc >= .5 ? 1 : 0;
  $('rstars').textContent = '★'.repeat(st) + '☆'.repeat(3 - st);
  $('rstars').style.color = '#f5a524';
  $('rtot').textContent = tot; $('rok').textContent = s.ok; $('rbad').textContent = s.bad;
  let h = '<tr><th>Ders</th><th>Doğru</th><th>Yanlış</th></tr>';
  ORDER.filter(k => s.per[k]).forEach(k => h += `<tr><td>${SUBJ[k].emo} ${SUBJ[k].name}</td><td style="color:var(--ok);font-weight:800">${s.per[k].ok}</td><td style="color:var(--bad);font-weight:800">${s.per[k].bad}</td></tr>`);
  $('rtable').innerHTML = h;
  $('rnote').textContent = `${s.played} dakikada ${tot} soru · ${s.pts} puan` + (s.best >= 3 ? ` · en uzun seri: ${s.best} doğru` : '');
  $('rwbtn').style.display = s.wrongs.length ? '' : 'none';
  go('result');
  if (st >= 2) setTimeout(() => confetti(null, 140), 300);
  fanfare();
}

/* ---------- listeler ---------- */
async function showWrongs(list, title, back = 'result'){
  $('ltitle').textContent = title;
  $('listback').onclick = () => go(back);
  const body = $('lbody'); body.innerHTML = list.length ? '' : '<p class="sub">Hiç yok, harika! 🎉</p>';
  go('list');
  for (const w of list){
    const q = QI[w.id]; if (!q) continue;
    const d = document.createElement('div'); d.className = 'item';
    d.innerHTML = `<div class="meta"><span class="pill" style="background:${SUBJ[q.s].col}">${SUBJ[q.s].name}</span>
      ${w.given ? `<span style="color:var(--bad)">Senin cevabın: ${w.given}</span>` : ''}
      <span style="color:var(--ok)">Doğru cevap: ${q.a}</span></div><img alt="">`;
    body.appendChild(d);
    imgURL(q).then(u => d.querySelector('img').src = u).catch(() => {});
  }
}
async function showWrongBank(){
  const p = player();
  try { await prefetch(packsFor(ORDER)); } catch(e){}
  showWrongs(p.wrong.slice().reverse().map(id => ({id})), 'Tekrar edilecek sorular (' + p.wrong.length + ')', 'setup');
}
function showHistory(){
  const p = player();
  $('ltitle').textContent = p.name + ' · geçmiş oyunlar';
  $('listback').onclick = () => go('setup');
  const body = $('lbody');
  if (!p.hist.length){ body.innerHTML = '<p class="sub">Henüz oyun yok.</p>'; go('list'); return; }
  const correctAll = Object.values(p.done).filter(v => v === 1).length;
  let h = `<div class="panel"><b>Toplam:</b> ${p.hist.length} oyun · ${correctAll} farklı soru doğru çözüldü · kaldığı yer ${p.week}. hafta</div>
    <div class="panel"><table><tr><th>Tarih</th><th>Süre</th><th>Soru</th><th>Doğru</th><th>Yanlış</th></tr>`;
  p.hist.slice().reverse().forEach(s => {
    const d = new Date(s.date);
    h += `<tr><td>${d.toLocaleDateString('tr-TR',{day:'numeric',month:'short'})} ${d.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})}</td>
      <td>${s.played} dk</td><td>${s.ok + s.bad}</td><td style="color:var(--ok);font-weight:800">${s.ok}</td><td style="color:var(--bad);font-weight:800">${s.bad}</td></tr>`;
  });
  body.innerHTML = h + '</table></div>';
  go('list');
}

/* ---------- büyütme ---------- */
function openZoom(){ const s = $('qimg').src; if (!s) return; $('zimg').src = s; $('zoomov').classList.add('on'); $('zoomov').scrollTo(0,0); }

/* ---------- ses ---------- */
let AC = null, muted = localStorage.getItem(LS + '.mute') === '1';
function ac(){ if (!AC){ try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function beep(f, d, v = .15, type = 'sine', when = 0){
  if (muted) return; const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f;
  const t = a.currentTime + when; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02);
}
function chime(){ beep(660,.12,.18,'triangle'); beep(990,.2,.18,'triangle',.1); }
function buzz(){ beep(180,.3,.15,'sawtooth'); }
function fanfare(){ [523,659,784,1047].forEach((f,i) => beep(f,.25,.15,'triangle',i*.12)); }
function toggleMute(){ muted = !muted; localStorage.setItem(LS + '.mute', muted ? '1' : '0'); $('mute').textContent = muted ? '🔇' : '🔊'; }
$('mute').textContent = muted ? '🔇' : '🔊';

/* ---------- efektler ---------- */
function fx(k){ const f = document.createElement('div'); f.className = 'flash ' + k; document.body.appendChild(f); setTimeout(() => f.style.opacity = 0, 250); setTimeout(() => f.remove(), 600); }
const cv = $('fx'), cx = cv.getContext('2d'); let parts = [], anim = false;
function confetti(el, n = 40){
  cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio;
  let x = innerWidth / 2, y = innerHeight / 3;
  if (el){ const r = el.getBoundingClientRect(); x = r.left + r.width/2; y = r.top + r.height/2; }
  const cols = ['#ef476f','#ffd166','#06d6a0','#118ab2','#7c5cff','#ff7a00'];
  for (let i = 0; i < n; i++) parts.push({x, y, vx:(Math.random()-.5)*14, vy:-Math.random()*14-4, g:.5, s:6+Math.random()*6, c:cols[i%cols.length], r:Math.random()*6, life:70});
  if (!anim){ anim = true; requestAnimationFrame(step); }
}
function step(){
  const d = devicePixelRatio; cx.clearRect(0,0,cv.width,cv.height);
  parts.forEach(p => { p.vy += p.g; p.x += p.vx; p.y += p.vy; p.r += .2; p.life--;
    cx.save(); cx.translate(p.x*d, p.y*d); cx.rotate(p.r); cx.fillStyle = p.c; cx.fillRect(-p.s*d/2, -p.s*d/4, p.s*d, p.s*d/2); cx.restore(); });
  parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 40);
  if (parts.length) requestAnimationFrame(step); else { anim = false; cx.clearRect(0,0,cv.width,cv.height); }
}

/* ---------- başlat ---------- */
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
(async function init(){
  if (!FILES && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  try { await loadQuestions(); }
  catch(e){ $('loadbox').style.display = ''; $('loadbox').textContent = 'Sorular yüklenemedi. İnternet bağlantısını kontrol edip sayfayı yenile.'; }
  if (!DB.players.length){ renderHome(); openPlayer(null); }
  else go(DB.cur && player() ? 'setup' : 'home');
})();
