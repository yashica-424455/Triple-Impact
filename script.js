// ============================================================
// VESTRA AI — script.js (Final Frontend Version)
// ============================================================

const state = {
  currentSlide: 0,
  totalSlides: 8,
  isTransitioning: false,
  isMusicPlaying: false,
  userName: 'Guest',
  selections: {
    userType: null,
    category: null,
    style: null,
    occasion: '',
    budget: ''
  }
};

const wait = ms => new Promise(res => setTimeout(res, ms));

// ── CURSOR ──
(function initCursor() {
  const dot   = document.getElementById('cursor');
  const trail = document.getElementById('cursor-trail');
  if (!dot || !trail) return;
  let mx = 0, my = 0, tx = 0, ty = 0;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px'; dot.style.top = my + 'px';
  });
  (function animTrail() {
    tx += (mx - tx) * 0.1; ty += (my - ty) * 0.1;
    trail.style.left = tx + 'px'; trail.style.top = ty + 'px';
    requestAnimationFrame(animTrail);
  })();
  document.addEventListener('mouseover', e => {
    if (e.target.matches('button,a,.gcard,.slink,input,.drop-zone,.social-link')) {
      trail.style.width = '56px'; trail.style.height = '56px'; trail.style.opacity = '0.3';
    }
  });
  document.addEventListener('mouseout', e => {
    if (e.target.matches('button,a,.gcard,.slink,input,.drop-zone,.social-link')) {
      trail.style.width = '32px'; trail.style.height = '32px'; trail.style.opacity = '0.5';
    }
  });
})();

// ── PARTICLES ──
(function initParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  const colors = [
    'rgba(212,175,100,0.7)','rgba(124,92,191,0.7)',
    'rgba(61,155,138,0.6)', 'rgba(201,107,126,0.6)',
    'rgba(91,155,213,0.5)', 'rgba(232,146,124,0.5)',
  ];
  for (let i = 0; i < 55; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const x = Math.random() * 100, delay = Math.random() * 25, dur = 12 + Math.random() * 22;
    const dx = (Math.random() - 0.5) * 100, color = colors[Math.floor(Math.random() * colors.length)];
    const size = Math.random() > 0.6 ? 3 : 2;
    p.style.cssText = `left:${x}%;bottom:-10px;width:${size}px;height:${size}px;background:${color};--dx:${dx}px;animation-duration:${dur}s;animation-delay:${delay}s;`;
    container.appendChild(p);
  }
})();

// ── MUSIC ──
(function initMusic() {
  const audio = document.getElementById('bg-music');
  const btn   = document.getElementById('music-toggle');
  const icon  = document.getElementById('music-icon');
  if (!audio || !btn) return;
  audio.volume = 0.18;
  btn.addEventListener('click', () => {
    if (state.isMusicPlaying) {
      audio.pause(); state.isMusicPlaying = false;
      icon.textContent = '♪'; btn.classList.add('muted');
    } else {
      audio.play().then(() => {
        state.isMusicPlaying = true; icon.textContent = '♫'; btn.classList.remove('muted');
      }).catch(() => {});
    }
  });
  document.addEventListener('click', function startOnce() {
    if (!state.isMusicPlaying) {
      audio.play().then(() => {
        state.isMusicPlaying = true; icon.textContent = '♫'; btn.classList.remove('muted');
      }).catch(() => {});
    }
    document.removeEventListener('click', startOnce);
  }, { once: true });
})();

// ── SLIDE NAVIGATION ──
const slides      = document.querySelectorAll('.slide');
const navDots     = document.querySelectorAll('.nav-dot');
const progressBar = document.getElementById('progress-line');
const overlay     = document.getElementById('transition-overlay');

function initSlides() {
  slides.forEach((slide, i) => {
    slide.style.opacity        = i === 0 ? '1' : '0';
    slide.style.pointerEvents  = i === 0 ? 'all' : 'none';
    slide.style.zIndex         = i === 0 ? '10' : '1';
    slide.style.transform      = i === 0 ? 'translateX(0) rotateY(0deg)' : 'translateX(100%) rotateY(-20deg)';
    slide.style.transition     = 'none';
  });
  updateProgress(); updateDots();
}

async function goToSlide(targetIndex) {
  if (state.isTransitioning) return;
  if (targetIndex < 0 || targetIndex >= state.totalSlides) return;
  if (targetIndex === state.currentSlide) return;
  state.isTransitioning = true;

  const current = slides[state.currentSlide];
  const next    = slides[targetIndex];
  const dir     = targetIndex > state.currentSlide ? 1 : -1;

  overlay.classList.add('flash');
  await wait(70);
  overlay.classList.remove('flash');

  next.style.transition    = 'none';
  next.style.opacity       = '1';
  next.style.pointerEvents = 'none';
  next.style.zIndex        = '5';
  next.style.transform     = dir > 0 ? 'translateX(100%) rotateY(-20deg)' : 'translateX(-100%) rotateY(20deg)';
  await wait(20);

  const dur = '0.85s', easing = 'cubic-bezier(0.77, 0, 0.175, 1)';
  current.style.transition = `transform ${dur} ${easing}, opacity ${dur} ease`;
  next.style.transition    = `transform ${dur} ${easing}, opacity ${dur} ease`;
  current.style.transform  = dir > 0 ? 'translateX(-100%) rotateY(20deg)' : 'translateX(100%) rotateY(-20deg)';
  current.style.opacity    = '0';
  next.style.transform     = 'translateX(0) rotateY(0deg)';
  next.style.opacity       = '1';
  next.style.zIndex        = '10';
  await wait(870);

  current.style.pointerEvents = 'none';
  current.style.zIndex        = '1';
  next.style.pointerEvents    = 'all';
  state.currentSlide          = targetIndex;
  state.isTransitioning       = false;

  updateProgress(); updateDots();
  if (targetIndex === 5) revealResults();
  if (targetIndex === 6) animateDashboard();
}

function updateProgress() {
  if (progressBar) progressBar.style.width = (state.currentSlide / (state.totalSlides - 1) * 100) + '%';
}
function updateDots() {
  navDots.forEach((dot, i) => dot.classList.toggle('active', i === state.currentSlide));
}
navDots.forEach((dot, i) => {
  dot.addEventListener('click', () => { if (i <= state.currentSlide) goToSlide(i); });
});

// ── DOUBLE-CLICK GESTURE NAVIGATION ──
let lastClickTime = 0, lastClickSide = '';
document.addEventListener('click', e => {
  if (e.target.closest('button,a,.gcard,input,.drop-zone,.modal-backdrop,.modal-box')) return;
  const now = Date.now(), side = e.clientX < window.innerWidth / 2 ? 'left' : 'right';
  if (now - lastClickTime < 350 && side === lastClickSide) {
    if (side === 'left')  goToSlide(state.currentSlide - 1);
    if (side === 'right') goToSlide(state.currentSlide + 1);
    lastClickTime = 0;
  } else { lastClickTime = now; lastClickSide = side; }
});

// ── SIGN IN MODAL ──
const modal = document.getElementById('signin-modal');
document.getElementById('btn-signin-open')?.addEventListener('click',  () => modal?.classList.add('open'));
document.getElementById('btn-signin-close')?.addEventListener('click', () => modal?.classList.remove('open'));
modal?.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });

document.getElementById('btn-signin-submit')?.addEventListener('click', () => {
  const email = document.getElementById('signin-email')?.value?.trim();
  if (!email) return;
  const name = email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  // Store user in localStorage under vestra_ai key
  localStorage.setItem('vestra_ai_user', JSON.stringify({ name, email }));
  state.userName = name;
  updateDashboardName(name);
  modal?.classList.remove('open');
});

document.getElementById('btn-google-signin')?.addEventListener('click', () => {
  const name = 'Style User';
  localStorage.setItem('vestra_ai_user', JSON.stringify({ name, email: 'user@gmail.com' }));
  state.userName = name;
  updateDashboardName(name);
  modal?.classList.remove('open');
});

// Load saved user from localStorage on page load
(function loadSavedUser() {
  try {
    const saved = localStorage.getItem('vestra_ai_user');
    if (saved) { const u = JSON.parse(saved); state.userName = u.name || 'Guest'; updateDashboardName(state.userName); }
  } catch(e) {}
})();

function updateDashboardName(name) {
  const el = document.getElementById('dash-name');
  if (el) el.textContent = name;
}

// ── SLIDE BUTTONS ──
document.getElementById('btn-start')?.addEventListener('click', () => goToSlide(1));

// Slide 1 — instant on click
const userBgs = {
  Women: 'radial-gradient(ellipse at top right,rgba(201,107,126,.2) 0%,transparent 55%),radial-gradient(ellipse at bottom left,rgba(124,92,191,.12) 0%,transparent 55%),#08070f',
  Men:   'radial-gradient(ellipse at top right,rgba(61,155,138,.18) 0%,transparent 55%),radial-gradient(ellipse at bottom left,rgba(91,155,213,.12) 0%,transparent 55%),#08070f',
  Kids:  'radial-gradient(ellipse at top right,rgba(212,175,100,.2) 0%,transparent 55%),radial-gradient(ellipse at bottom left,rgba(232,146,124,.12) 0%,transparent 55%),#08070f',
};
document.querySelectorAll('#slide-1 .gcard').forEach(card => {
  card.addEventListener('click', () => {
    state.selections.userType = card.dataset.value;
    document.querySelectorAll('#slide-1 .gcard').forEach(c => c.classList.remove('active'));
    card.classList.add('active');
    setTimeout(() => goToSlide(2), 200);
  });
  card.addEventListener('mouseenter', () => { const s = document.getElementById('slide-1'); if (s && userBgs[card.dataset.value]) s.style.background = userBgs[card.dataset.value]; });
  card.addEventListener('mouseleave', () => { const s = document.getElementById('slide-1'); if (s) s.style.background = ''; });
});

// Slide 2 — instant on click
document.querySelectorAll('#slide-2 .gcard').forEach(card => {
  card.addEventListener('click', () => {
    state.selections.category = card.dataset.value;
    document.querySelectorAll('#slide-2 .gcard').forEach(c => c.classList.remove('active'));
    card.classList.add('active');
    setTimeout(() => goToSlide(3), 200);
  });
});

// Slide 3 — reveal extras on click
document.querySelectorAll('#slide-3 .gcard').forEach(card => {
  card.addEventListener('click', () => {
    state.selections.style = card.dataset.value;
    document.querySelectorAll('#slide-3 .gcard').forEach(c => c.classList.remove('active'));
    card.classList.add('active');
    document.getElementById('extras-reveal')?.classList.add('open');
  });
});
document.getElementById('btn-style-continue')?.addEventListener('click', () => {
  state.selections.occasion = document.getElementById('occasion-input')?.value || '';
  state.selections.budget   = document.getElementById('budget-input')?.value   || '';
  goToSlide(4);
});

// ── UPLOAD + AI SCAN ──
const dropZone  = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const imgPrev   = document.getElementById('img-preview');

dropZone?.addEventListener('click',    () => fileInput?.click());
dropZone?.addEventListener('dragover', e  => { e.preventDefault(); dropZone.style.borderColor = 'var(--gold)'; });
dropZone?.addEventListener('dragleave',()  => { dropZone.style.borderColor = ''; });
dropZone?.addEventListener('drop', e => {
  e.preventDefault(); dropZone.style.borderColor = '';
  const file = e.dataTransfer?.files[0]; if (file) previewFile(file);
});
fileInput?.addEventListener('change', () => { if (fileInput.files[0]) previewFile(fileInput.files[0]); });

function previewFile(file) {
  if (!file.type.startsWith('image/')) return;
  const reader = new FileReader();
  reader.onload = e => { if (imgPrev) { imgPrev.style.backgroundImage = `url(${e.target.result})`; imgPrev.classList.add('visible'); } };
  reader.readAsDataURL(file);
}

document.getElementById('btn-upload')?.addEventListener('click', startScan);
document.getElementById('btn-skip')?.addEventListener('click',   startScan);

async function startScan() {
  const dz = document.getElementById('drop-zone');
  const bu = document.getElementById('btn-upload');
  const bs = document.getElementById('btn-skip');
  if (dz) dz.style.display = 'none';
  if (bu) bu.style.display = 'none';
  if (bs) bs.style.display = 'none';

  const scanUI  = document.getElementById('scan-ui');
  const laser   = document.getElementById('laser-line');
  const ring    = document.getElementById('neural-ring');
  const fill    = document.getElementById('scan-fill');
  const pct     = document.getElementById('scan-pct');
  const status  = document.getElementById('scan-status');
  const metrics = document.querySelectorAll('.scan-metric');

  if (scanUI) scanUI.classList.add('active');
  if (laser)  laser.classList.add('active');
  if (ring)   ring.classList.add('active');

  const bodies  = ['Hourglass','Pear','Rectangle','Athletic','Apple','Triangle'];
  const skins   = ['Fair','Wheatish','Medium','Deep','Dusky'];
  const sizes   = ['S','M','L','XL','XXL'];
  const bodyVal  = bodies[Math.floor(Math.random() * bodies.length)];
  const skinVal  = skins[Math.floor(Math.random()  * skins.length)];
  const sizeVal  = sizes[Math.floor(Math.random()  * sizes.length)];
  const matchPct = (88 + Math.floor(Math.random() * 11)) + '%';
  state._bodyVal = bodyVal; state._skinVal = skinVal;
  state._matchPct = matchPct; state._sizeVal = sizeVal;

  const steps = [
    { p: 8,   s: 'Initializing neural network...' },
    { p: 22,  s: '✔ Detecting body structure...' },
    { p: 38,  s: '✔ Detecting skin tone...' },
    { p: 55,  s: '✔ Matching fashion trends...' },
    { p: 70,  s: 'Generating size recommendation...' },
    { p: 82,  s: 'Curating accessories & makeup...' },
    { p: 92,  s: 'Applying fashion intelligence...' },
    { p: 100, s: '✔ Generating recommendations — done.' },
  ];

  for (let i = 0; i < steps.length; i++) {
    if (fill)   fill.style.width   = steps[i].p + '%';
    if (pct)    pct.textContent    = steps[i].p + '%';
    if (status) status.textContent = steps[i].s;
    if (i === 1) {
      const b = document.getElementById('sm-body');
      if (b) b.textContent = state.selections.userType === 'Women' ? bodyVal : '—';
      if (metrics[0]) metrics[0].classList.add('show');
    }
    if (i === 2) {
      const s = document.getElementById('sm-skin');
      if (s) s.textContent = skinVal;
      if (metrics[1]) metrics[1].classList.add('show');
    }
    if (i === 4) {
      const m = document.getElementById('sm-match');
      if (m) m.textContent = matchPct;
      if (metrics[2]) metrics[2].classList.add('show');
    }
    await wait(500);
  }

  const sizeResult = document.getElementById('size-result');
  const sizeEl     = document.getElementById('size-value');
  if (sizeResult && sizeEl) { sizeEl.textContent = sizeVal; sizeResult.style.display = 'block'; }

  if (state.selections.category === 'Makeup') {
    const makeupMsg = {
      Dusky:    'Dusky skin tones pair beautifully with warm bronze and earthy palettes.',
      Deep:     'Deep skin tones glow with bold jewel tones and vibrant pigments.',
      Medium:   'Medium tones suit warm terracotta, berry, and copper shades.',
      Fair:     'Fair skin tones shine with soft pinks, champagne, and nude shades.',
      Wheatish: 'Wheatish tones complement warm nudes, coral, and bronze beautifully.',
    };
    if (status) status.textContent = makeupMsg[skinVal] || status.textContent;
  }

  await wait(700);
  generateResults();
  goToSlide(5);
}

// ── RESULTS GENERATION ──
const outfitsDB = {
  Traditional: {
    Women: 'Silk Banarasi saree in jewel tones with a zari border, paired with a contrast blouse and antique gold jewellery.',
    Men:   'Ivory sherwani with intricate threadwork, churidar, and embroidered dupatta for a regal occasion.',
    Kids:  'Embroidered silk lehenga or mini-sherwani in festive pastels with age-appropriate accessories.',
  },
  Western: {
    Women: 'Tailored wide-leg trousers with an asymmetric wrap blazer in monochrome — polished and editorial.',
    Men:   'Slim-fit dark navy trousers, white Oxford shirt, and an unstructured charcoal blazer with white sneakers.',
    Kids:  'Denim joggers with a printed graphic sweatshirt and clean white trainers.',
  },
  'Indo-Western': {
    Women: 'Palazzo pants with a sheer embroidered kurta, cinched with a statement belt and block-heel mules.',
    Men:   'Bandhgala jacket in textured fabric over slim dark jeans and leather Chelsea boots.',
    Kids:  'Printed kurta over comfortable pants with sneakers — festive yet easy to wear.',
  },
};
const accessoriesDB = {
  Traditional:    'Kundan choker set, maang tikka, rose gold bangles, and an embroidered potli bag.',
  Western:        'Layered delicate gold chains, oval sunglasses, structured leather tote, and stacked minimalist rings.',
  'Indo-Western': 'Statement jhumka earrings, a leather sling bag, oxidised cuff, and a block-printed dupatta.',
};
const makeupDB = {
  Fair:     'Rosy-nude lip, soft peach blush, feathered brows, champagne highlighter on the cheekbone bridge.',
  Wheatish: 'Warm bronze eye shadow, coral lip, terracotta blush, and a gold inner-corner highlight.',
  Medium:   'Berry-stained lip, bronzed lids, copper cheekbone highlight, and sharp defined brows.',
  Deep:     'Deep plum lip, shimmery chocolate eye shadow, luminous base, and rose-gold glow.',
  Dusky:    'Earthy rust tones on lids, matte nude-rose lip, defined brows, and a dewy glass skin finish.',
};
const tipsDB = {
  Hourglass:  'Celebrate your proportions with belted silhouettes, wrap dresses, and fitted waist cuts.',
  Pear:       'Balance with structured shoulders, boat necklines, and wide-leg or flared trousers.',
  Rectangle:  'Create curves using peplum tops, wide belts, and A-line or tiered hemlines.',
  Athletic:   'Play with texture and layering — structured jackets over form-fitting base pieces work perfectly.',
  Apple:      'Empire waists, monochrome dressing, and vertical prints create a long elegant silhouette.',
  Triangle:   'Draw the eye upward with statement necklines, bold shoulder tops, and tapered bottoms.',
};

function generateResults() {
  const u    = state.selections.userType || 'Women';
  const s    = state.selections.style    || 'Western';
  const c    = state.selections.category || 'Clothing';
  const body = state._bodyVal  || 'Hourglass';
  const skin = state._skinVal  || 'Wheatish';
  const match= state._matchPct || '94%';

  setText('res-body',  u === 'Women' ? body : '—');
  setText('res-skin',  skin);
  setText('res-style', s);
  setText('res-match', match);
  setText('res-outfit',    outfitsDB[s]?.[u]    ?? outfitsDB.Western.Women);
  setText('res-accessory', accessoriesDB[s]     ?? accessoriesDB.Western);
  setText('res-makeup',    makeupDB[skin]        ?? makeupDB.Wheatish);
  setText('res-tips',      tipsDB[body]          ?? tipsDB.Hourglass);
  setText('res-budget', state.selections.budget
    ? `With ₹${state.selections.budget}, prioritise one key statement piece and complement with affordable accessories.`
    : 'Invest in versatile base pieces — a quality blazer, great denim, or a classic saree blouse that mix-matches across occasions.'
  );
  buildShopLinks(u, s, c, skin);
}

function buildShopLinks(userType, style, category, skinTone) {
  const container = document.getElementById('shop-links-container');
  if (!container) return;
  const u  = userType.toLowerCase();
  const s  = style.toLowerCase().replace(/-/g, ' ');
  const st = (skinTone || '').toLowerCase();

  let keyword = '';
  switch (category) {
    case 'Clothing':    keyword = `${s} ${u} clothing`;   break;
    case 'Accessories': keyword = `${s} accessories`;     break;
    case 'Makeup':      keyword = `${st} makeup`;         break;
    case 'Footwear':    keyword = `${s} footwear`;        break;
    default:            keyword = `${s} ${u} fashion`;
  }

  const q  = encodeURIComponent(keyword);
  const qd = encodeURIComponent(keyword.replace(/ /g, '-'));

  const shops = [
    { cls:'slink-amazon',   label:'Amazon India',  url:`https://www.amazon.in/s?k=${q}` },
    { cls:'slink-myntra',   label:'Myntra',         url:`https://www.myntra.com/${qd}` },
    { cls:'slink-flipkart', label:'Flipkart',       url:`https://www.flipkart.com/search?q=${q}` },
    { cls:'slink-ajio',     label:'Ajio',           url:`https://www.ajio.com/s/${qd}` },
    { cls:'slink-nykaa',    label:'Nykaa Fashion',  url:'https://www.nykaafashion.com/' },
    { cls:'slink-tata',     label:'Tata Cliq',      url:`https://www.tatacliq.com/search/?searchCategory=all&text=${q}` },
  ];

  container.innerHTML = shops
    .map(shop => `<a href="${shop.url}" target="_blank" rel="noopener" class="slink ${shop.cls}">${shop.label} ↗</a>`)
    .join('');
}

function revealResults() {
  document.querySelectorAll('.rcard,.shop-card,.profile-bar').forEach((card, i) => {
    card.classList.remove('show');
    setTimeout(() => card.classList.add('show'), 80 + i * 90);
  });
}

document.getElementById('btn-to-dashboard')?.addEventListener('click', () => goToSlide(6));
document.getElementById('btn-restart')?.addEventListener('click', resetApp);

// ── DASHBOARD ──
function animateDashboard() {
  updateDashboardName(state.userName);
  const targets = [
    { fillId:'ring-explore-fill', valId:'val-explore', target:72, suffix:'%' },
    { fillId:'ring-match-fill',   valId:'val-match',   target:91, suffix:'%' },
    { fillId:'ring-looks-fill',   valId:'val-looks',   target:14, suffix:''  },
    { fillId:'ring-growth-fill',  valId:'val-growth',  target:68, suffix:'%' },
  ];
  const circumference = 201;
  targets.forEach((item, idx) => {
    setTimeout(() => {
      const fill = document.getElementById(item.fillId);
      const val  = document.getElementById(item.valId);
      if (!fill || !val) return;
      const start = Date.now(), duration = 1500;
      (function animRing() {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(item.target * eased);
        const maxBase = item.suffix === '%' ? 100 : 20;
        fill.style.strokeDashoffset = Math.max(0, circumference - (circumference * current / maxBase));
        val.textContent = current + item.suffix;
        if (progress < 1) requestAnimationFrame(animRing);
      })();
    }, idx * 200);
  });

  const barHeights = [35, 52, 68, 45, 80, 61];
  const barsContainer = document.getElementById('dash-bars');
  if (barsContainer) {
    barsContainer.innerHTML = '';
    barHeights.forEach((h, i) => {
      const wrap = document.createElement('div'); wrap.className = 'dash-bar-wrap';
      const bar  = document.createElement('div'); bar.className  = 'dash-bar'; bar.style.height = '0%';
      wrap.appendChild(bar); barsContainer.appendChild(wrap);
      setTimeout(() => { bar.style.height = h + '%'; }, 300 + i * 120);
    });
  }
}

document.getElementById('btn-to-about')?.addEventListener('click',    () => goToSlide(7));
document.getElementById('btn-dash-restart')?.addEventListener('click', resetApp);
document.getElementById('btn-final-restart')?.addEventListener('click', resetApp);

// ── RESET ──
function resetApp() {
  state.selections = { userType:null, category:null, style:null, occasion:'', budget:'' };
  delete state._bodyVal; delete state._skinVal; delete state._matchPct; delete state._sizeVal;

  ['scan-ui','laser-line','neural-ring'].forEach(id => document.getElementById(id)?.classList.remove('active'));
  const dz = document.getElementById('drop-zone');
  const bu = document.getElementById('btn-upload');
  const bs = document.getElementById('btn-skip');
  if (dz) dz.style.display = ''; if (bu) bu.style.display = ''; if (bs) bs.style.display = '';

  const sf = document.getElementById('scan-fill'), sp = document.getElementById('scan-pct');
  const st = document.getElementById('scan-status'), sr = document.getElementById('size-result');
  if (sf) sf.style.width = '0%'; if (sp) sp.textContent = '0%';
  if (st) st.textContent = 'Awaiting input...'; if (sr) sr.style.display = 'none';

  document.querySelectorAll('.scan-metric').forEach(m => m.classList.remove('show'));
  document.querySelectorAll('.gcard').forEach(c => c.classList.remove('active'));
  document.getElementById('extras-reveal')?.classList.remove('open');
  document.getElementById('img-preview')?.classList.remove('visible');
  document.querySelectorAll('.dash-bar').forEach(b => b.style.height = '0%');

  goToSlide(0);
}

function setText(id, value) {
  const el = document.getElementById(id); if (el) el.textContent = value;
}

// ── INIT ──
initSlides();