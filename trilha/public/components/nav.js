// nav.js — BAZILAR Didático

export function initNav({ current = 0, total = 12 } = {}) {
  initPronuncia();

  // ── Toggle de tema ──────────────────────────────────
  const saved = localStorage.getItem('bz-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);

  window.toggleTheme = () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('bz-theme', next);
    const icon = document.getElementById('theme-icon');
    if (icon) icon.textContent = next === 'dark' ? '☀️' : '🌙';
  };

  // ── Progress bar de scroll ──────────────────────────
  const fill = document.querySelector('.scroll-bar-fill');
  if (fill) {
    const onScroll = () => {
      const t = document.documentElement.scrollHeight - window.innerHeight;
      const pct = t > 0 ? (window.scrollY / t) * 100 : 0;
      fill.style.width = pct + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ── Indicador de nível ──────────────────────────────
  const badge = document.querySelector('.nav-progress');
  if (badge && current > 0) {
    badge.innerHTML = `Nível <span>${current}</span> / ${total}`;
  }

  // ── Ícone de tema ───────────────────────────────────
  const icon = document.getElementById('theme-icon');
  if (icon) icon.textContent = saved === 'dark' ? '☀️' : '🌙';

  // ── Ocultar cards locked ────────────────────────────
  document.querySelectorAll('.trail-card.locked').forEach(el => {
    el.style.display = 'none';
  });

  // ── Animação escalonada por grupo ───────────────────
  if (!('IntersectionObserver' in window)) return;

  // Agrupa cards por grid pai para calcular delay individual dentro do grupo
  const grids = document.querySelectorAll('.trail-grid');
  grids.forEach(grid => {
    const cards = Array.from(grid.querySelectorAll('[data-glyph]:not(.locked)'));
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const idx = cards.indexOf(entry.target);
        entry.target.style.transitionDelay = `${idx * 80}ms`;
        entry.target.classList.add('glyph-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.1 });
    cards.forEach(el => obs.observe(el));
  });

  // Páginas de nível — hero-glyph e outros [data-glyph] fora de grids
  document.querySelectorAll('[data-glyph]:not(.trail-grid [data-glyph])').forEach((el, i) => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.style.transitionDelay = `${i * 60}ms`;
        entry.target.classList.add('glyph-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.1 });
    obs.observe(el);
  });
}

// ── Pronúncia dos hànzì (Web Speech API, voz zh-CN do aparelho) ──
const HANZI = /^[\u3400-\u9fff\uf900-\ufaff]{1,6}$/;

function pickVoice() {
  if (!('speechSynthesis' in window)) return null;
  const vs = speechSynthesis.getVoices();
  return vs.find(v => /^zh[-_]CN/i.test(v.lang))
      || vs.find(v => /^cmn/i.test(v.lang))
      || vs.find(v => /^zh/i.test(v.lang) && !/HK|yue/i.test(v.lang))
      || null;
}

function say(text) {
  const voice = pickVoice();
  if (!voice) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.8;
  speechSynthesis.speak(u);
}

function initPronuncia() {
  if (!('speechSynthesis' in window)) return;

  const mark = () => {
    if (!pickVoice()) return;
    document.querySelectorAll('body *').forEach(el => {
      if (el.children.length || el.closest('a, button, script, style, title')) return;
      if (!HANZI.test(el.textContent.trim())) return;
      el.classList.add('hz-say');
      if (!el.title) el.title = 'Ouvir pronúncia';
    });
  };

  const style = document.createElement('style');
  style.textContent = '.hz-say{cursor:pointer}.hz-say:hover{opacity:.8}';
  document.head.appendChild(style);

  mark();
  speechSynthesis.addEventListener?.('voiceschanged', mark);

  document.addEventListener('click', e => {
    // Inclui hànzì gerados depois do carregamento (modais, rodas interativas)
    let el = e.target.closest?.('.hz-say');
    const t = e.target;
    if (!el && t && !t.children?.length && !t.closest?.('a, button')
        && HANZI.test((t.textContent || '').trim())) el = t;
    if (el) say(el.textContent.trim());
  });
}
