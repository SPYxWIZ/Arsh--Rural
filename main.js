// Sticky header shadow on scroll
const header = document.getElementById('siteHeader');
const onScroll = () => {
  if (window.scrollY > 4) header.classList.add('is-scrolled');
  else header.classList.remove('is-scrolled');
};
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// Mobile menu toggle
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

navToggle.addEventListener('click', () => {
  const open = navMenu.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(open));
});

// Dropdowns (click-to-open on mobile, hover works on desktop)
const dropdownParents = document.querySelectorAll('.has-dropdown');
dropdownParents.forEach((li) => {
  const btn = li.querySelector('.dropdown-toggle');
  const dd = li.querySelector('.dropdown');

  // mark expanded for CSS caret on desktop hover too
  li.addEventListener('mouseenter', () => li.setAttribute('aria-expanded', 'true'));
  li.addEventListener('mouseleave', () => li.setAttribute('aria-expanded', 'false'));

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    // mobile accordion toggle
    const isOpen = li.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(isOpen));
  });
});

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
  const withinHeader = e.target.closest('.header');
  if (!withinHeader && navMenu.classList.contains('open')) {
    navMenu.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }
});


/* ===== Simple, modern slider ===== */
(function(){
  const root = document.getElementById('slider');
  if (!root) return;

  const slidesWrap = document.getElementById('slides');
  const slides = Array.from(slidesWrap.querySelectorAll('.slide'));
  const prev = document.getElementById('prevBtn');
  const next = document.getElementById('nextBtn');
  const dotsWrap = document.getElementById('dots');
  const cap = document.getElementById('sliderCaption');
  const bar = document.getElementById('progressBar');

  const AUTOPLAY_MS = 5200; // time per slide
  const TRANSITION_MS = 600; // matches CSS .6s
  let i = 0, timer = null, playing = true, touch = {x:0, y:0, t:0};

  // Create dots
  slides.forEach((_, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Go to slide ${idx+1}`);
    b.addEventListener('click', () => go(idx, true));
    dotsWrap.appendChild(b);
  });

  function setCaption(idx){
    const s = slides[idx];
    cap.querySelector('.cap-title').textContent = s.dataset.captionTitle || '';
    cap.querySelector('.cap-sub').textContent = s.dataset.captionSub || '';
  }

  function updateUI(){
    slidesWrap.style.transform = `translateX(${-i*100}%)`;
    slides.forEach((s, idx)=> s.classList.toggle('is-active', idx === i));
    dotsWrap.querySelectorAll('button').forEach((d, idx)=>{
      d.setAttribute('aria-current', idx===i ? 'true' : 'false');
    });
    setCaption(i);
  }

  // Autoplay progress bar
  function startBar(){
    bar.style.transitionDuration = '0ms';
    bar.style.width = '0%';
    requestAnimationFrame(()=> {
      requestAnimationFrame(()=> {
        bar.style.transitionDuration = `${AUTOPLAY_MS}ms`;
        bar.style.width = '100%';
      });
    });
  }

  function nextSlide(){ go((i+1) % slides.length); }
  function prevSlide(){ go((i-1+slides.length) % slides.length); }

  function go(idx, stopAuto){
    if (idx === i) return;
    if (stopAuto) pause();
    i = idx;
    updateUI();
    startBar();
  }

  function play(){
    playing = true;
    clearInterval(timer);
    startBar();
    timer = setInterval(nextSlide, AUTOPLAY_MS);
  }
  function pause(){
    playing = false;
    clearInterval(timer);
    bar.style.transitionDuration = '200ms';
    bar.style.width = '0%';
  }

  // Init
  updateUI(); play();

  // Controls
  next.addEventListener('click', nextSlide);
  prev.addEventListener('click', prevSlide);

  // Pause on hover/focus for accessibility
  root.addEventListener('mouseenter', pause);
  root.addEventListener('mouseleave', ()=> playing ? play() : play()); // resume
  root.addEventListener('focusin', pause);
  root.addEventListener('focusout', ()=> play());

  // Keyboard arrows
  root.setAttribute('tabindex', '0');
  root.addEventListener('keydown', (e)=>{
    if (e.key === 'ArrowRight') nextSlide();
    if (e.key === 'ArrowLeft') prevSlide();
  });

  // Touch / swipe
  root.addEventListener('touchstart', (e)=>{
    const t = e.touches[0];
    touch = {x:t.clientX, y:t.clientY, t:Date.now()};
    pause();
  }, {passive:true});

  root.addEventListener('touchend', (e)=>{
    const dt = Date.now() - touch.t;
    const dx = (e.changedTouches[0].clientX - touch.x);
    const adx = Math.abs(dx);
    if (dt < 600 && adx > 40) {
      if (dx < 0) nextSlide(); else prevSlide();
    } else {
      // if not a swipe, resume
      play();
    }
  });

  // Resize fix (in case fonts/images shift)
  window.addEventListener('resize', ()=>{
    slidesWrap.style.transition = 'none';
    slidesWrap.style.transform = `translateX(${-i*100}%)`;
    setTimeout(()=> slidesWrap.style.transition = '', 0);
  });
})();
/* ===== About section: simple reveal on scroll ===== */
(function(){
  const els = document.querySelectorAll('#about .reveal');
  if (!els.length) return;

  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if (e.isIntersecting){
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });

  els.forEach(el => io.observe(el));
})();

/* ===== Client logos: set speeds and respect prefers-reduced-motion ===== */
(function(){
  const rows = document.querySelectorAll('.logo-row');
  if (!rows.length) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  rows.forEach(row => {
    const speed = row.getAttribute('data-speed') || 30; // seconds for one loop
    // If user prefers reduced motion, stop auto-scroll
    row.style.setProperty('--speed', reduce ? '0s' : `${speed}s`);
    if (reduce) row.querySelector('.logo-track').style.animation = 'none';
  });
})();

/* ===== OUR SERVICES: data + rendering + modal ===== */
(function(){
  const elGrid = document.getElementById('servicesGrid');
  const modal = document.getElementById('svcModal');
  const mImg = document.getElementById('svcModalImg');
  const mTitle = document.getElementById('svcModalTitle');
  const mLead = document.getElementById('svcModalLead');
  const mBullets = document.getElementById('svcModalBullets');
  const mDetail = document.getElementById('svcModalDetail');

  if (!elGrid) return;

  // --- 9 services (sample copy — tune freely)
  const SVCS = [
    {
      id:'Content Moderation',
      title:'Content Moderation',
      img:'pic/backOfficeImg.jpeg',   
      lead:'Creative content development, moderation, and management across digital platforms.      ',
      bullets:['Content Creation','Content Moderation','Translation Services','Digital Marketing Support'],
      details:`Content monitoring and tagging for a social media platform. Content localisation (Catalogues and User Generated Content) translation and transliteration and training the Machine Learning model for a leading e-commerce client.`,
    },
    {
      id:'Data Annotation (AI/ML)',
      title:'Data Annotation (AI/ML)',
      img:'pic/analyticImg.jpeg',
      badge:'AI/ML',
      lead:'Accurate and efficient data entry, processing, and management services.',
      bullets:['Data Entry & Conversion','Document Processing','Data Mining','Quality Validation'],
      details:`Data tagging (products and attributes) of text, image, audio, video etc for a leading e-Commerce client.`,
    },
    {
      id:'back-office',
      title:'Back Office Support',
      img:'pic/contentImg.jpeg',
      badge:'Ops',
      lead:'Administrative and operational support to streamline your processes.',
      bullets:['Administrative Support','Document Management','Process Optimization','Workflow Automation'],
      details:`From reconciliations to content updates and order ops, we build SOPs that reduce
               turnaround and increase consistency.`,
    },
    {
      id:'content-moderation',
      title:'Content Moderation',
      img:'pic/customersupportimg.jpg',
      badge:'Trust & Safety',
      lead:'Scaled moderation to keep platforms safe, compliant, and brand-suitable.',
      bullets:['Text/Image/Video Review','Policy Design Support','Escalation Handling','Multilingual Coverage'],
      details:`We operate clear policy trees, reviewer coaching, and appeals handling with privacy
               and mental wellness protocols.`,
    },
    {
      id:'social-monitoring',
      title:'ururur',
      img:'pic/dataProcessingImg.jpeg',
      badge:'Social',
      lead:'Monitor brand mentions, community health, and competitor activity.',
      bullets:['Listening & Alerts','Response Playbooks','Influencer & Trend Tracking','Reporting Dashboards'],
      details:`Sentiment tagging with weekly insights and crisis response alignment to your comms team.`,
    },
    {
      id:'data-annotation',
      title:'Data Annotation (AI/ML)',
      img:'pic/financeImg.jpg',
      badge:'AI/ML',
      lead:'High-quality labeled datasets for training and evaluation.',
      bullets:['Image/Video/Audio/Text','BBox/Segmentation/NLP','QC & Gold Standards','Secure Workflows'],
      details:`Multi-stage QC and consensus scoring. Secure VDI and audit logs for enterprise datasets.`,
    },
    {
      id:'rpa',
      title:'Robotic Process Automation (RPA)',
      img:'pic/skillDevImg.jpeg',
      badge:'RPA',
      lead:'Automate repetitive tasks to cut costs and improve accuracy.',
      bullets:['Process Discovery','Bot Development','Bot Ops & Monitoring','Change Management'],
      details:`Tooling across UiPath, Automation Anywhere, and custom scripts with governance and ROI tracking.`,
    },
    {
      id:'data-mgmt',
      title:'Data Management & Validation',
      img:'pic/skillDevImg.jpeg',
      badge:'Quality',
      lead:'Govern, clean, and validate data for reliable analytics and ops.',
      bullets:['Master Data Mgmt','De-duplication','Standards & Taxonomy','Ongoing Stewardship'],
      details:`We implement standards, golden records, and continuous validation pipelines.`,
    },
    {
      id:'finance-accounting',
      title:'Finance & Accounting',
      img:'pic/skillDevImg.jpeg',
      badge:'F&A',
      lead:'Transaction processing and reporting with strong controls.',
      bullets:['AP/AR Processing','Reconciliations','Expense Audits','MIS & Reporting'],
      details:`Segregation of duties, maker–checker, and audit-ready documentation aligned to your policies.`,
    },
  ];

  // --- Render cards
  const makeBulletList = (arr) =>
    arr.map(txt => `<li><span class="svccard__dot"></span><span>${txt}</span></li>`).join('');

  const cardsHTML = SVCS.map(s => `
    <article class="svccard" data-svc="${s.id}">
      <div class="svccard__media">
        <img src="${s.img}" alt="${s.title}" loading="lazy" />
        ${s.badge ? `<span class="svccard__badge">${s.badge}</span>` : ''}
      </div>
      <div class="svccard__body">
        <h3 class="svccard__title">${s.title}</h3>
        <p class="svccard__desc">${s.lead}</p>
        <ul class="svccard__list">
          ${makeBulletList(s.bullets)}
        </ul>
        <div class="svccard__footer">
          <button class="svccard__btn" type="button" data-open="${s.id}" aria-label="More about ${s.title}">
            Learn more
          </button>
        </div>
      </div>
    </article>
  `).join('');

  elGrid.innerHTML = cardsHTML;

  // --- Modal open/close
  let lastFocus = null;

  function openModal(svcId){
    const s = SVCS.find(x => x.id === svcId);
    if (!s) return;

    // Fill content
    mImg.src = s.img; mImg.alt = s.title;
    mTitle.textContent = s.title;
    mLead.textContent = s.lead;
    mBullets.innerHTML = s.bullets.map(b => `<li>${b}</li>`).join('');
    mDetail.innerHTML = `<p>${s.details}</p>`;

    // Show
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden','false');

    // focus management
    lastFocus = document.activeElement;
    const closeBtn = modal.querySelector('.svcmodal__close');
    closeBtn.focus();

    // prevent page scroll beneath
    document.documentElement.style.overflow = 'hidden';
  }

  function closeModal(){
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden','true');
    document.documentElement.style.overflow = '';

    // restore focus
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  // Open handlers (card click or button)
  elGrid.addEventListener('click', (e)=>{
    const btn = e.target.closest('[data-open]');
    const card = e.target.closest('[data-svc]');
    if (btn) {
      openModal(btn.getAttribute('data-open'));
    } else if (card) {
      openModal(card.getAttribute('data-svc'));
    }
  });

  // Close handlers
  modal.addEventListener('click', (e)=>{
    if (e.target.matches('[data-close-modal]')) closeModal();
  });
  window.addEventListener('keydown', (e)=>{
    if (!modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeModal();
  });

})();

/* ===== Leadership: data + render ===== */
(function(){
  const grid = document.getElementById('leadersGrid');
  if (!grid) return;

  // 5 leaders (sample data)
  const LEADERS = [
    {
      name: 'Murali Vullaganti',
      role: 'Co-Founder,  Director and Chief Mentor',
      photo: 'pic/Leadership Content.avif',
      linkedin: 'https://www.linkedin.com/in/murali-vullaganti-a578371a/'
    },
    {
      name: 'G Srinivasan',
      role: 'Co- Founder and Director',
      photo: 'pic/ShrinivasanCEO.jpeg',
      linkedin: 'https://www.linkedin.com/in/srinivasan-g-6b1616/'
    },
    {
      name: 'Mohamed Amersi',
      role: 'Director',
      photo: 'pic/Leadership content (1).avif',
      linkedin: 'https://www.linkedin.com/in/mohamed-amersi/'
    },
    {
      name: 'Arshad Sayyad',
      role: ' Director',
      photo: 'pic/ArshadCEO.jpeg',
      linkedin: 'https://www.linkedin.com/in/arshadsayyad/'
    },
    {
      name: 'Shobhna Gupta',
      role: 'Director',
      photo: 'pic/Leadership Ruralshores Mar 17 2023.avif',
      linkedin: 'https://www.linkedin.com/in/shobhna-gupta-99022310/'
    },
  ];

  const liIcon = `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M4.98 3.5C4.98 4.88 3.86 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8h4V23h-4V8zM8 8h3.8v2.05h.05c.53-1 1.83-2.05 3.77-2.05C19.4 8 21 10.17 21 13.94V23h-4v-7.83c0-1.87-.03-4.28-2.61-4.28-2.61 0-3.01 2.04-3.01 4.15V23H7.99L8 8z"/>
    </svg>
  `;

  const markup = LEADERS.map(m => `
    <article class="leadcard">
      <img class="leadcard__photo" src="${m.photo}" alt="${m.name}" loading="lazy" />
      <h3 class="leadcard__name">${m.name}</h3>
      <p class="leadcard__role">${m.role}</p>
      <div class="leadcard__links">
        <a class="btn-linkedin" href="${m.linkedin}" target="_blank" rel="noopener noreferrer" aria-label="View ${m.name} on LinkedIn">
          ${liIcon}
          <span>LinkedIn</span>
        </a>
      </div>
    </article>
  `).join('');

  grid.innerHTML = markup;
})();

/* ===== KPI counters (scroll into view → count up) ===== */
(function(){
  const cards = document.querySelectorAll('#stats .kpi');
  if (!cards.length) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function countUp(el, to, {duration=1400, prefix='', suffix=''}={}){
    if (reduce) { el.textContent = `${prefix}${to}${suffix}`; return; }
    const start = 0;
    const startTime = performance.now();
    const fmt = new Intl.NumberFormat('en-IN');

    function tick(now){
      const t = Math.min(1, (now - startTime) / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(start + (to - start) * eased);
      el.textContent = `${prefix}${fmt.format(val)}${suffix}`;
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if (!entry.isIntersecting) return;
      const card = entry.target;
      const numEl = card.querySelector('.kpi__num');
      const to = Number(numEl.getAttribute('data-count-to')) || 0;
      const prefix = numEl.getAttribute('data-prefix') || '';
      const suffix = numEl.getAttribute('data-suffix') || '';

      card.classList.add('is-visible');
      countUp(numEl, to, { duration: 1400, prefix, suffix });

      io.unobserve(card);
    });
  }, { threshold: 0.35 });

  cards.forEach(c => io.observe(c));
})();

/* ===== BLOG MAG CAROUSEL ===== */
(function(){
  const viewport = document.getElementById('blogViewport');
  const track = document.getElementById('blogTrack');
  const btnPrev = document.getElementById('blogPrev');
  const btnNext = document.getElementById('blogNext');
  const dotsWrap = document.getElementById('blogDots');

  // Modal refs
  const modal = document.getElementById('blog2Modal');
  const mImg = document.getElementById('blog2ModalImg');
  const mTitle = document.getElementById('blog2ModalTitle');
  const mMeta = document.getElementById('blog2ModalMeta');
  const mContent = document.getElementById('blog2ModalContent');
  const mLink = document.getElementById('blog2ModalLink');

  if (!viewport || !track) return;

  // Replace with your real posts
  const POSTS = [
    { id:'cs1', title:'Breathe Easy with Cool Air', date:'2025-05-12', author:'Team', comments:3, tags:['Tips'], image:'pic/dataProcessingImg.jpeg', excerpt:'Beat the heat with simple maintenance for efficient cooling.', url:'#', content:'<p>Cleaning filters and ensuring proper airflow keeps systems efficient.</p>' },
    { id:'cs2', title:'Maintenance tasks for AC', date:'2025-05-10', author:'Admin', comments:8, tags:['How-To'], image:'pic/dataProcessingImg.jpeg', excerpt:'DIY steps to improve performance and lifespan.', url:'#', content:'<p>Coils, fins, and condensate drains—simple checks that matter.</p>' },
    { id:'cs3', title:'Cool Solutions for Warm Days', date:'2025-05-09', author:'Team', comments:8, tags:['News'], image:'pic/dataProcessingImg.jpeg', excerpt:'Keep operations smooth in peak summer.', url:'#', content:'<p>Smart thermostats and scheduled maintenance pay dividends.</p>' },
    { id:'cs4', title:'Building Rural Impact at Scale', date:'2025-04-24', author:'Editorial', comments:6, tags:['Impact'], image:'pic/dataProcessingImg.jpeg', excerpt:'Skilling and jobs that uplift communities.', url:'#', content:'<p>Our centers enable inclusive growth with stable employment.</p>' },
    { id:'cs5', title:'Trust & Safety in Practice', date:'2025-04-12', author:'Ops', comments:12, tags:['Insights'], image:'pic/dataProcessingImg.jpeg', excerpt:'Operationalizing moderation policies across languages.', url:'#', content:'<p>Clear policy trees and wellness protocols matter.</p>' },
    { id:'cs6', title:'High-Quality AI Annotation', date:'2025-03-30', author:'AI Team', comments:5, tags:['AI/ML'], image:'pic/dataProcessingImg.jpeg', excerpt:'Gold standards and audit trails.', url:'#', content:'<p>Consensus scoring and QC for reliable datasets.</p>' },
    { id:'cs7', title:'RPA Ops: Keeping Bots Healthy', date:'2025-03-12', author:'Automation', comments:2, tags:['RPA'], image:'pic/dataProcessingImg.jpeg', excerpt:'Monitoring, alerting, and change management.', url:'#', content:'<p>Define SLAs and fallback paths for resilience.</p>' },
  ];

  // Helpers
  const pad2 = n => String(n).padStart(2,'0');
  const dateParts = iso => {
    const d = new Date(iso);
    return {
      day: pad2(d.getDate()),
      mon: d.toLocaleString('en-GB', { month:'short' })
    };
  };

  // Render cards
  track.innerHTML = POSTS.map(p=>{
    const {day, mon} = dateParts(p.date);
    return `
      <article class="blog2__card" role="listitem" data-id="${p.id}">
        <div class="blog2__media">
          <img src="${p.image}" alt="${p.title}" loading="lazy">
          <div class="blog2__grad"></div>
          <div class="badge"><strong>${day}</strong>${mon}</div>
        </div>
        <div class="blog2__body">
          <p class="meta">By ${p.author} • ${pad2(p.comments)} comments</p>
          <h3 class="blog2__title">${p.title}</h3>
          <p class="blog2__excerpt">${p.excerpt}</p>
          <div class="blog2__tags">
            ${p.tags.map(t=>`<span class="tag">${t}</span>`).join('')}
          </div>
          <div class="blog2__footer">
            <button class="link-more" type="button" data-open="${p.id}">Read More →</button>
            <span class="meta">${day} ${mon}</span>
          </div>
        </div>
      </article>
    `;
  }).join('');

  // Pagination dots (by viewport "page")
  function pageSize(){ // how many cards fit
    const card = track.querySelector('.blog2__card');
    if (!card) return 1;
    const vw = viewport.clientWidth;
    const cw = card.getBoundingClientRect().width + 16; // card + gap
    return Math.max(1, Math.floor(vw / cw));
  }
  function pagesTotal(){
    const count = POSTS.length;
    const per = pageSize();
    return Math.max(1, Math.ceil(count / per));
  }
  function currentPage(){
    const x = viewport.scrollLeft;
    const vw = viewport.clientWidth;
    return Math.round(x / vw) + 1;
  }
  function renderDots(){
    const total = pagesTotal();
    dotsWrap.innerHTML = Array.from({length: total}, (_,i)=>`<button type="button" data-page="${i+1}" aria-current="${i===0?'true':'false'}"></button>`).join('');
  }
  function updateDots(){
    const cur = currentPage();
    dotsWrap.querySelectorAll('button').forEach((b,i)=> b.setAttribute('aria-current', String(i+1===cur)));
  }

  // Scrolling
  function scrollByPage(dir){
    const x = viewport.scrollLeft;
    const vw = viewport.clientWidth;
    viewport.scrollTo({ left: x + dir*vw, behavior: 'smooth' });
  }

  btnPrev.addEventListener('click', ()=> scrollByPage(-1));
  btnNext.addEventListener('click', ()=> scrollByPage(1));
  viewport.addEventListener('scroll', ()=> updateDots());
  window.addEventListener('resize', ()=> { renderDots(); updateDots(); });

  // Dots click
  dotsWrap.addEventListener('click', (e)=>{
    const btn = e.target.closest('button[data-page]');
    if (!btn) return;
    const page = Number(btn.dataset.page);
    const vw = viewport.clientWidth;
    viewport.scrollTo({ left: (page-1)*vw, behavior:'smooth' });
  });

  // Drag / swipe
  let dragging = false, startX = 0, startScroll = 0;
  viewport.addEventListener('pointerdown', (e)=>{ dragging=true; startX=e.clientX; startScroll=viewport.scrollLeft; viewport.setPointerCapture(e.pointerId); });
  viewport.addEventListener('pointermove', (e)=>{ if(!dragging) return; const dx=e.clientX-startX; viewport.scrollLeft=startScroll-dx; });
  viewport.addEventListener('pointerup', ()=> dragging=false);
  viewport.addEventListener('pointercancel', ()=> dragging=false);

  // Autoplay (pause on hover)
  let auto = null;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function play(){
    if (reduce) return;
    stop();
    auto = setInterval(()=> {
      const vw = viewport.clientWidth;
      const max = track.scrollWidth - vw - 2;
      if (viewport.scrollLeft >= max) viewport.scrollTo({ left: 0, behavior: 'smooth' });
      else scrollByPage(1);
    }, 4500);
  }
  function stop(){ if (auto) clearInterval(auto); }
  viewport.addEventListener('mouseenter', stop);
  viewport.addEventListener('mouseleave', play);

  // Modal (quick-read)
  let lastFocus = null;
  function openModal(postId){
    const p = POSTS.find(x=>x.id===postId);
    if(!p) return;
    mImg.src = p.image; mImg.alt = p.title;
    mTitle.textContent = p.title;
    mMeta.textContent = `By ${p.author} • ${pad2(p.comments)} comments`;
    mContent.innerHTML = p.content;
    mLink.href = p.url || '#';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden','false');
    lastFocus = document.activeElement;
    modal.querySelector('.blog2modal__close').focus();
    document.documentElement.style.overflow='hidden';
  }
  function closeModal(){
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden','true');
    document.documentElement.style.overflow='';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  track.addEventListener('click', (e)=>{
    const btn = e.target.closest('[data-open]');
    const card = e.target.closest('.blog2__card');
    if (btn) openModal(btn.getAttribute('data-open'));
    else if (card) openModal(card.getAttribute('data-id'));
  });
  modal.addEventListener('click', (e)=>{ if (e.target.matches('[data-close-modal]')) closeModal(); });
  window.addEventListener('keydown', (e)=>{ if (modal.classList.contains('is-open') && e.key==='Escape') closeModal(); });

  // Init
  renderDots(); updateDots(); play();
})();


/* ===== Blog2: parallax & tilt (eye-candy) ===== */
(function(){
  const track = document.getElementById('blogTrack');
  if (!track) return;

  const maxTilt = 6;      // degrees
  const imgParallax = 10; // px

  function applyTilt(card, e){
    const rect = card.getBoundingClientRect();
    const cx = e.clientX ?? (e.touches && e.touches[0].clientX);
    const cy = e.clientY ?? (e.touches && e.touches[0].clientY);
    if (cx == null) return;
    const x = (cx - rect.left) / rect.width;   // 0..1
    const y = (cy - rect.top) / rect.height;   // 0..1
    const rx = (0.5 - y) * maxTilt;
    const ry = (x - 0.5) * maxTilt;
    card.style.transform = `translateY(-4px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    const img = card.querySelector('.blog2__media img');
    if (img) img.style.transform = `translate(${(0.5 - x) * imgParallax}px, ${(0.5 - y) * imgParallax}px) scale(1.08)`;
  }
  function resetTilt(card){
    card.style.transform = '';
    const img = card.querySelector('.blog2__media img');
    if (img) img.style.transform = 'scale(1.05)';
  }

  track.addEventListener('pointermove', (e)=>{
    const card = e.target.closest('.blog2__card');
    if (!card) return;
    applyTilt(card, e);
  });
  ['pointerleave','pointercancel'].forEach(evt=>{
    track.addEventListener(evt, (e)=>{
      const card = e.target.closest?.('.blog2__card') || track.querySelector('.blog2__card:hover');
      if (card) resetTilt(card);
    });
  });

  // Respect reduced-motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    track.querySelectorAll('.blog2__card').forEach(resetTilt);
  }
})();


// ===== Contact Form: validation + demo submit + toast =====
(() => {
    const form = document.getElementById('contactForm');
    if (!form) return;
  
    const btn  = document.getElementById('sendBtn');
    const toast = document.getElementById('cToast');
    const toastText = document.getElementById('cToastText');
  
    const fields = {
      fullName:  form.querySelector('#fullName'),
      email:     form.querySelector('#email'),
      phone:     form.querySelector('#phone'),
      company:   form.querySelector('#company'),
      service:   form.querySelector('#service'),
      message:   form.querySelector('#message'),
      consent:   form.querySelector('#consent')
    };
  
    function setError(input, msg){
      const wrap = input.closest('.field') || form.querySelector('[data-for="consent"]')?.parentElement;
      if (wrap) {
        wrap.classList.add('invalid');
        const err = wrap.querySelector('.error') || form.querySelector(`[data-for="${input.id}"]`);
        if (err) err.textContent = msg || 'Required';
      }
    }
    function clearError(input){
      const wrap = input.closest('.field') || form.querySelector('[data-for="consent"]')?.parentElement;
      if (wrap){
        wrap.classList.remove('invalid');
        const err = wrap.querySelector('.error') || form.querySelector(`[data-for="${input.id}"]`);
        if (err) err.textContent = '';
      }
    }
    function emailOK(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
    function phoneOK(v){ return !v || /^[\d+\-\s()]{7,20}$/.test(v); }
  
    // floating labels need :placeholder-shown trick
    Object.values(fields).forEach(el => {
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.setAttribute('placeholder',' ');
    });
  
    form.addEventListener('input', e => {
      const el = e.target;
      if (el.matches('input, textarea, select')) clearError(el);
    });
  
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
  
      let ok = true;
      if (!fields.fullName.value.trim()){ setError(fields.fullName, 'Please enter your full name'); ok = false; }
      if (!emailOK(fields.email.value.trim())){ setError(fields.email, 'Enter a valid email'); ok = false; }
      if (!phoneOK(fields.phone.value.trim())){ setError(fields.phone, 'Enter a valid phone'); ok = false; }
      if (!fields.service.value){ setError(fields.service, 'Select a service'); ok = false; }
      if (!fields.message.value.trim()){ setError(fields.message, 'Please tell us about your requirements'); ok = false; }
      if (!fields.consent.checked){ form.querySelector('[data-for="consent"]').textContent = 'Please agree before sending'; ok = false; }
      else form.querySelector('[data-for="consent"]').textContent = '';
  
      if (!ok) return;
  
      // Demo async submit — replace URL with your backend or Formspree/Netlify endpoint
      btn.disabled = true; btn.style.opacity = .8; btn.textContent = 'Sending…';
      try{
        // Example payload
        const payload = {
          fullName: fields.fullName.value.trim(),
          email: fields.email.value.trim(),
          phone: fields.phone.value.trim(),
          company: fields.company.value.trim(),
          service: fields.service.value,
          message: fields.message.value.trim()
        };
  
        // Replace with your endpoint:
        // await fetch('/api/contact', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
  
        await new Promise(r => setTimeout(r, 900)); // demo delay
  
        toastText.textContent = 'Thanks! We’ve received your message.';
        toast.classList.add('show');
        setTimeout(()=> toast.classList.remove('show'), 3200);
        form.reset();
      }catch(err){
        toastText.textContent = 'Oops! Something went wrong. Please try again.';
        toast.classList.add('show');
        setTimeout(()=> toast.classList.remove('show'), 3200);
      }finally{
        btn.disabled = false; btn.style.opacity = 1; btn.textContent = 'Send Message';
      }
    });
  })();

  