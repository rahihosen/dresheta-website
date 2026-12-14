
/* ---------- Language toggle (EN / বাংলা) ---------- */
(function(){
  const nodes = document.querySelectorAll('[data-bn]');
  nodes.forEach(n => n.setAttribute('data-en', n.innerHTML));
  function setLang(l){
    document.documentElement.lang = l;
    nodes.forEach(n => { n.innerHTML = n.getAttribute(l === 'bn' ? 'data-bn' : 'data-en'); });
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
    try{ localStorage.setItem('lang', l); }catch(e){}
    buildWeek(); updateToday();
  }
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
  window.__setLang = setLang;
})();

/* ---------- Weekly schedule + "today" highlight (Asia/Dhaka) ---------- */
const DAYS = [ // Saturday-first, Bangladeshi week
  {k:'Sat', en:'Saturday', bn:'শনিবার', loc:'L'},
  {k:'Sun', en:'Sunday',   bn:'রবিবার', loc:'L'},
  {k:'Mon', en:'Monday',   bn:'সোমবার', loc:'P'},
  {k:'Tue', en:'Tuesday',  bn:'মঙ্গলবার', loc:'L'},
  {k:'Wed', en:'Wednesday',bn:'বুধবার', loc:'L'},
  {k:'Thu', en:'Thursday', bn:'বৃহস্পতিবার', loc:'P'},
  {k:'Fri', en:'Friday',   bn:'শুক্রবার', loc:'P'}
];
const INFO = {
  L:{en:'Laser Center', bn:'লেজার সেন্টার', t:{en:'5 – 9 PM', bn:'বিকেল ৫ – রাত ৯টা'}, cls:'laser'},
  P:{en:'Parkview',     bn:'পার্কভিউ',      t:{en:'6 – 10 PM',bn:'সন্ধ্যা ৬ – রাত ১০টা'}, cls:'park'}
};
function dhakaNow(){
  const parts = new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Dhaka',weekday:'short',hour:'numeric',hour12:false}).formatToParts(new Date());
  const get = t => parts.find(p => p.type === t).value;
  return {day:get('weekday'), hour:parseInt(get('hour'),10) % 24};
}
function buildWeek(){
  if(!document.getElementById('weekGrid')) return;
  const l = document.documentElement.lang === 'bn' ? 'bn' : 'en';
  const today = dhakaNow().day;
  document.getElementById('weekGrid').innerHTML = DAYS.map(d => {
    const i = INFO[d.loc];
    return `<div class="day ${i.cls}${d.k===today?' today':''}">
      <b>${d[l]}</b><em>${i[l]}</em><small>${i.t[l]}</small></div>`;
  }).join('');
}
function updateToday(){
  if(!document.getElementById('todayText')) return;
  const l = document.documentElement.lang === 'bn' ? 'bn' : 'en';
  const {day} = dhakaNow();
  const d = DAYS.find(x => x.k === day); const i = INFO[d.loc];
  document.getElementById('todayText').textContent = l === 'bn'
    ? `আজ ${d.bn}: ${i.bn}, ${i.t.bn}`
    : `Today, ${d.en}: ${i.en}, ${i.t.en}`;
}
buildWeek(); updateToday();
try{ const s = localStorage.getItem('lang'); if(s === 'bn') window.__setLang('bn'); }catch(e){}

/* ---------- Procedure tabs ---------- */
(function(){
  const tabs = [...document.querySelectorAll('.tab')];
  function show(t){
    tabs.forEach(x => {
      const on = x === t;
      x.setAttribute('aria-selected', on);
      x.tabIndex = on ? 0 : -1;
      const p = document.getElementById(x.getAttribute('aria-controls'));
      p.classList.toggle('active', on); p.hidden = !on;
    });
  }
  tabs.forEach((t,i) => {
    t.tabIndex = i === 0 ? 0 : -1;
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', e => {
      let n = null;
      if(e.key === 'ArrowDown' || e.key === 'ArrowRight') n = tabs[(i+1) % tabs.length];
      if(e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = tabs[(i-1+tabs.length) % tabs.length];
      if(n){ e.preventDefault(); n.focus(); show(n); }
    });
  });
})();

/* ---------- Mobile menu ---------- */
(function(){
  const b = document.getElementById('menuBtn'), n = document.getElementById('navLinks');
  if(!b||!n) return;
  b.addEventListener('click', () => { const o = n.classList.toggle('open'); b.setAttribute('aria-expanded', o); });
  n.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { n.classList.remove('open'); b.setAttribute('aria-expanded', false); }));
})();

/* ---------- Scroll reveal ---------- */
(function(){
  const els = document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){ els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.12, rootMargin:'0px 0px -40px 0px'});
  els.forEach(e => io.observe(e));
})();
const yr=document.getElementById('yr'); if(yr) yr.textContent = new Date().getFullYear();

/* ---------- Scroll-spy for the conditions table of contents ---------- */
(function(){
  const links = [...document.querySelectorAll('.toc-in > a')];
  if(!links.length || !('IntersectionObserver' in window)) return;
  const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if(e.isIntersecting){ links.forEach(l => l.classList.remove('on')); const a = map.get(e.target.id); if(a) a.classList.add('on'); }
  }), {rootMargin:'-20% 0px -65% 0px'});
  map.forEach((_, id) => { const el = document.getElementById(id); if(el) io.observe(el); });
})();
