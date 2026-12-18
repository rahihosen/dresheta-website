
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
  L:{en:'Chamber 2', bn:'চেম্বার ২', pl:{en:'Laser Center', bn:'লেজার সেন্টার'}, t:{en:'5 – 9 PM', bn:'বিকেল ৫ – রাত ৯টা'}, cls:'laser'},
  P:{en:'Chamber 1', bn:'চেম্বার ১', pl:{en:'Parkview', bn:'পার্কভিউ'}, t:{en:'6 – 10 PM',bn:'সন্ধ্যা ৬ – রাত ১০টা'}, cls:'park'}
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
    ? `আজ ${d.bn}: ${i.bn} (${i.pl.bn}), ${i.t.bn}`
    : `Today, ${d.en}: ${i.en} (${i.pl.en}), ${i.t.en}`;
}
buildWeek(); updateToday();
try{ const s = localStorage.getItem('lang'); if(s === 'bn') window.__setLang('bn'); }catch(e){}

/* ---------- Procedures: tabs on desktop, accordion on phones ---------- */
(function(){
  const tabs = [...document.querySelectorAll('.tab')];
  if(!tabs.length) return;
  const list = tabs[0].parentElement;
  const box = document.getElementById('panelBox');
  const panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
  const mq = window.matchMedia('(max-width:900px)');
  let current = 0;

  function show(i){ // i = -1 closes everything (accordion only)
    if(i >= 0) current = i;
    tabs.forEach((t,n) => {
      const on = n === i;
      t.setAttribute('aria-selected', on);
      if(mq.matches){ t.setAttribute('aria-expanded', on); t.tabIndex = 0; }
      else { t.removeAttribute('aria-expanded'); t.tabIndex = on ? 0 : -1; }
      panels[n].classList.toggle('active', on); panels[n].hidden = !on;
    });
  }
  function layout(){
    if(mq.matches){
      list.removeAttribute('role');
      tabs.forEach((t,n) => { t.removeAttribute('role'); panels[n].setAttribute('role','region'); t.after(panels[n]); });
    }else{
      list.setAttribute('role','tablist');
      tabs.forEach((t,n) => { t.setAttribute('role','tab'); panels[n].setAttribute('role','tabpanel'); box.appendChild(panels[n]); });
    }
    box.hidden = mq.matches;
    show(current);
  }
  tabs.forEach((t,i) => {
    t.addEventListener('click', () => {
      if(!mq.matches) return show(i);
      const open = t.getAttribute('aria-expanded') === 'true';
      show(open ? -1 : i);
      // a panel closing above can push the tapped item off screen
      if(!open && t.getBoundingClientRect().top < 92) t.scrollIntoView({block:'start'});
    });
    t.addEventListener('keydown', e => {
      if(mq.matches) return;
      let n = null;
      if(e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i+1) % tabs.length;
      if(e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i-1+tabs.length) % tabs.length;
      if(n !== null){ e.preventDefault(); tabs[n].focus(); show(n); }
    });
  });
  mq.addEventListener('change', layout);
  layout();
  // care tiles jump straight to the matching procedure
  document.querySelectorAll('[data-open]').forEach(a => a.addEventListener('click', () => {
    const i = tabs.findIndex(t => t.id === a.dataset.open);
    if(i >= 0) show(i);
  }));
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

/* ---------- Back to top ---------- */
(function(){
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'to-top'; b.setAttribute('aria-label','Back to top');
  b.innerHTML = '<svg class="icon"><use href="#i-chev"/></svg>';
  b.addEventListener('click', () => window.scrollTo({top:0}));
  document.body.appendChild(b);
  const mq = window.matchMedia('(max-width:820px)');
  let last = window.scrollY, idle;
  const update = () => {
    const y = window.scrollY, deep = y > window.innerHeight * 1.5;
    if(!mq.matches){ b.classList.toggle('show', deep); last = y; return; }
    // phones: appear only while scrolling up, then tuck away so it never sits on text
    const d = y - last; if(Math.abs(d) > 6) last = y;
    if(deep && d < -6){ b.classList.add('show'); clearTimeout(idle); idle = setTimeout(() => b.classList.remove('show'), 2200); }
    else if(!deep || d > 6){ b.classList.remove('show'); }
  };
  window.addEventListener('scroll', update, {passive:true});
  update();
})();

/* ---------- Hero background video (large screens only, to save mobile data) ---------- */
(function(){
  const bg = document.querySelector('.hero-bg'), btn = document.getElementById('bgToggle');
  if(!bg) return;
  const still = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  const saving = navigator.connection && navigator.connection.saveData;
  if(still || saving || !window.matchMedia('(min-width:901px)').matches) return;
  const v = document.createElement('video');
  v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.src = bg.dataset.video;
  v.addEventListener('playing', () => { v.classList.add('ready'); btn.hidden = false; });
  bg.appendChild(v);
  v.play().catch(() => {});
  btn.addEventListener('click', () => {
    const paused = v.paused;
    paused ? v.play() : v.pause();
    btn.querySelector('use').setAttribute('href', paused ? '#i-pause' : '#i-play');
    btn.setAttribute('aria-label', paused ? 'Pause background video' : 'Play background video');
  });
})();

/* ---------- Treatment videos: tap to play, one at a time ---------- */
(function(){
  const boxes = [...document.querySelectorAll('.vbox')];
  boxes.forEach(box => {
    const v = box.querySelector('video'), b = box.querySelector('.vplay');
    const toggle = () => v.paused ? v.play().catch(() => {}) : v.pause();
    b.addEventListener('click', toggle);
    v.addEventListener('click', toggle);
    v.addEventListener('play', () => {
      box.classList.add('playing'); b.querySelector('use').setAttribute('href','#i-pause');
      boxes.forEach(o => { if(o !== box) o.querySelector('video').pause(); });
    });
    v.addEventListener('pause', () => { box.classList.remove('playing'); b.querySelector('use').setAttribute('href','#i-play'); });
    if('IntersectionObserver' in window) new IntersectionObserver(es => { if(!es[0].isIntersecting) v.pause(); }).observe(box);
  });
})();

/* ---------- Header: shadow once the page scrolls ---------- */
(function(){
  const h = document.querySelector('header.nav'); if(!h) return;
  const f = () => h.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', f, {passive:true}); f();
})();

/* ---------- Mobile menu: Esc and outside tap close it, focus returns to the button ---------- */
(function(){
  const b = document.getElementById('menuBtn'), n = document.getElementById('navLinks'); if(!b || !n) return;
  const close = (ret) => { if(!n.classList.contains('open')) return; n.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); if(ret) b.focus(); };
  document.addEventListener('keydown', e => { if(e.key === 'Escape') close(true); });
  document.addEventListener('click', e => { if(!n.contains(e.target) && !b.contains(e.target)) close(false); });
  window.matchMedia('(min-width:1041px)').addEventListener('change', () => close(false));
})();

/* ---------- Analytics hooks ----------
   Every call, WhatsApp, email, directions link and form carries data-track="…".
   A click fires a DOM event `clinic:track` on document (listen to it to wire up any analytics tool).
   If a Google Tag Manager-style window.dataLayer exists, the event is also pushed there.
   Nothing is sent anywhere until you add a tag — no tracking is configured in this project. */
function clinicTrack(type, el, extra){
  const area = el && el.closest ? (el.closest('header,.topbar,.hero,.chero,.lp-hero,.cta,.mbar,footer,.loc,.contact-cards,main') || document.body) : document.body;
  const pos = area.classList.contains('mbar') ? 'mobile-bar' : (area.tagName === 'HEADER' ? 'header' : area.tagName === 'FOOTER' ? 'footer' : (area.className || area.tagName).toString().split(' ')[0].toLowerCase());
  const detail = Object.assign({type, position:pos, page:location.pathname, target:(el && (el.getAttribute('href') || el.id)) || '', appointment:!!(el && el.dataset && el.dataset.cta === 'appointment')}, extra || {});
  document.dispatchEvent(new CustomEvent('clinic:track', {detail}));
  if(Array.isArray(window.dataLayer)) window.dataLayer.push(Object.assign({event:'clinic_' + type}, detail));
}
document.addEventListener('click', e => {
  const el = e.target.closest && e.target.closest('[data-track]');
  if(el && el.tagName !== 'FORM') clinicTrack(el.dataset.track, el);
});

/* ---------- Enquiry form: opens WhatsApp with the entered details (static site, no server) ---------- */
(function(){
  document.querySelectorAll('form[data-enquiry]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      if(!form.reportValidity()) return;
      const g = n => (form.elements[n] && form.elements[n].value || '').trim();
      const lines = ['Appointment enquiry', 'Name: ' + g('name'), 'Phone: ' + g('phone')];
      if(g('chamber')) lines.push('Preferred chamber: ' + g('chamber'));
      if(g('day')) lines.push('Preferred day: ' + g('day'));
      if(g('message')) lines.push('Message: ' + g('message'));
      clinicTrack('form_submit', form, {form:form.id || 'enquiry'});
      window.open('https://wa.me/8801325573737?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
      const ok = form.querySelector('.form-ok'); if(ok) ok.hidden = false;
    });
  });
})();


/* ---------- Phones: hide the bottom bar while the hero's own call button is visible ---------- */
(function(){
  const t = document.querySelector('.hero-cta a[href^="tel:"]');
  if(!t || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(es => document.body.classList.toggle('hero-cta-visible', es[0].isIntersecting), {threshold:.6}).observe(t);
})();

/* ---------- Phones: tap a map once before it can be moved (so it never traps page scroll) ---------- */
(function(){
  document.querySelectorAll('.map-embed').forEach(m => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'map-tap'; b.setAttribute('aria-label', 'Activate map');
    b.innerHTML = '<span data-bn="ম্যাপ নাড়াতে ট্যাপ করুন">Tap to move the map</span>';
    b.addEventListener('click', () => { m.classList.add('on'); b.remove(); });
    m.appendChild(b);
  });
})();
