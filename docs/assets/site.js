(() => {
  // X4Kit's homepage: built on the CDKit page's interactions (nav, reveal, card spotlight, showcase, lightbox, counters,
  // latest release), with a starfield in the hero and the language switched in place.
  const REPO = 'Moon-yungg/X4Kit-Releases';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- texts ---------- */
  // every language X4 has, each in itself; the texts are assets/i18n/<id>.json, all with the keys of en.json
  const languages = [['en', 'English'], ['de', 'Deutsch'], ['fr', 'Français'], ['it', 'Italiano'], ['es', 'Español'], ['pt-BR', 'Português (Brasil)'], ['pl', 'Polski'],
    ['cs', 'Čeština'], ['ru', 'Русский'], ['uk', 'Українська'], ['bg', 'Български'], ['tr', 'Türkçe'], ['zh-CN', '简体中文'], ['zh-TW', '繁體中文'], ['ja', '日本語'], ['ko', '한국어']];
  const scenes = [['ships', 'ship'], ['inside', 'inside'], ['paints', 'paint'], ['pads', 'pads'], ['blender', 'blender'], ['stations', 'station'], ['map', 'map'], ['view3d', 'galaxy3d'], ['sectors', 'sector'], ['ways', 'ways'], ['skies', 'sky'], ['reports', 'reports'], ['clash', 'clash'], ['jobs', 'jobs'], ['factions', 'faction'], ['faces', 'face'], ['texts', 'translate'], ['missions', 'mission'], ['scripts', 'script'], ['aiscripts', 'aiscript'], ['research', 'tree'], ['changes', 'mymod'], ['ui', 'ui'], ['ai', 'ai'], ['forms', 'ware']];  // the showcase: its texts, its picture
  let texts = null;  // of the language in force
  let lang = 'en';

  /* ---------- nav ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const menuBtn = document.getElementById('menuBtn');
  const closeMenu = (returnFocus = false) => {
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    if (returnFocus) menuBtn.focus();
  };
  menuBtn.addEventListener('click', () => menuBtn.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));
  document.querySelectorAll('#navLinks a').forEach(a => a.addEventListener('click', () => closeMenu()));
  addEventListener('resize', () => { if (innerWidth > 760) closeMenu(); }, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) closeMenu(true); });

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  requestAnimationFrame(() => setTimeout(() => document.getElementById('heroShot').classList.add('in'), 120));

  /* ---------- card spotlight ---------- */
  document.querySelectorAll('.card').forEach(card => {
    const move = e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      card.classList.add('spotlight-active');
    };
    const clear = () => card.classList.remove('spotlight-active');
    card.addEventListener('pointermove', move, { passive: true });
    card.addEventListener('pointerleave', clear);
    card.addEventListener('pointercancel', clear);
    card.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') clear(); });
  });

  /* ---------- showcase ---------- */
  const tabs = document.getElementById('tabs');
  const img = document.getElementById('stageImg');
  const panel = document.getElementById('showcasePanel');
  let auto = null, current = 0;
  const list = () => scenes.map(([id, img]) => ({ id, img, ...texts.scenes[id] }));
  const stopAuto = () => { clearInterval(auto); auto = null; tabs.classList.remove('auto'); };
  const show = (i, focus) => {
    current = i;
    const s = list()[i];
    tabs.querySelectorAll('.tab').forEach((t, k) => {
      t.setAttribute('aria-selected', String(k === i));
      t.tabIndex = k === i ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', `tab-${s.id}`);
    img.style.opacity = 0;
    const next = new Image();
    next.src = `assets/shots/${s.img}.webp`;
    const swap = () => { img.src = next.src; img.alt = s.head; img.style.opacity = 1; };
    next.decode ? next.decode().then(swap, swap) : (next.onload = swap);
    document.getElementById('stageHead').textContent = s.head;
    document.getElementById('stageText').textContent = s.text;
    document.getElementById('stageList').replaceChildren(...s.list.map(line => Object.assign(document.createElement('li'), { textContent: line })));
    if (focus) tabs.children[i].focus();
  };
  const buildTabs = () => {
    tabs.replaceChildren(...list().map((s, i) => {
      const b = document.createElement('button');
      Object.assign(b, { className: 'tab', type: 'button', id: `tab-${s.id}`, textContent: s.label });
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', 'showcasePanel');
      b.addEventListener('click', () => { show(i); stopAuto(); });
      b.addEventListener('keydown', e => {
        const n = list().length;
        const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        show(to, true);
        stopAuto();
      });
      return b;
    }));
    show(current);
  };
  const startAuto = () => {
    if (reduced || auto || !texts) return;
    tabs.classList.add('auto');
    auto = setInterval(() => show((current + 1) % list().length), 6000);
  };
  new IntersectionObserver(([e]) => e.isIntersecting ? startAuto() : stopAuto(), { threshold: .4 }).observe(document.getElementById('showcase'));

  /* ---------- lightbox ---------- */
  const lb = document.getElementById('lightbox');
  const lbImg = lb.querySelector('img');
  const lbClose = lb.querySelector('.lightbox-close');
  let returnFocus = null;
  // fitted to the window first; a click on the picture shows its own size, the next one closes
  const openLb = t => {
    lb.classList.remove('full');
    lbImg.style.width = '';
    returnFocus = t;
    lbImg.src = t.currentSrc || t.src;
    lbImg.alt = t.alt || texts.words.shot;
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    lbClose.focus();
  };
  const closeLb = () => {
    if (!lb.classList.contains('open')) return;
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (returnFocus) returnFocus.focus();
  };
  document.querySelectorAll('.window img, .card.wide img').forEach(t => {
    t.tabIndex = 0;
    t.setAttribute('role', 'button');
    t.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      openLb(t);
    });
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('.window img, .card.wide img');
    if (t) openLb(t);
  });
  lb.addEventListener('click', e => {
    if (e.target === lbImg && !lb.classList.contains('full') && lbImg.naturalWidth / devicePixelRatio > lbImg.clientWidth * 1.05) {
      const box = lbImg.getBoundingClientRect(), x = (e.clientX - box.x) / box.width, y = (e.clientY - box.y) / box.height;
      lb.classList.add('full');
      lbImg.style.width = lbImg.naturalWidth / devicePixelRatio + 'px';
      const scroll = lbImg.parentElement;  // the place clicked stays under the pointer
      scroll.scrollTo(x * lbImg.clientWidth - e.clientX, y * lbImg.clientHeight - e.clientY);
    } else closeLb();
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') closeLb();
    if (e.key === 'Tab' && lb.classList.contains('open')) { e.preventDefault(); lbClose.focus(); }
  });

  /* ---------- counters ---------- */
  const cio = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.count;
    if (reduced) return;
    const t0 = performance.now(), dur = 1400;
    const tick = t => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString(lang);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: .6 });
  document.querySelectorAll('[data-count]').forEach(el => cio.observe(el));

  /* ---------- languages ---------- */
  const select = document.getElementById('language');
  select.replaceChildren(...languages.map(([id, name]) => new Option(name, id)));
  const known = id => languages.some(([l]) => l === id);
  // the first of the browser's languages the page has, whatever the country; Chinese goes by its script (as X4Kit's own, i18n.ts)
  const nearest = wanted => {
    for (const tag of wanted) {
      const base = tag.toLowerCase().split('-')[0];
      if (base === 'zh') return /hant|tw|hk|mo/i.test(tag.slice(2)) ? 'zh-TW' : 'zh-CN';
      const found = languages.find(([id]) => id.toLowerCase().split('-')[0] === base);
      if (found) return found[0];
    }
    return 'en';
  };
  let asked = 0;
  const setLang = async next => {
    const mine = ++asked;
    const answer = await fetch(`assets/i18n/${next}.json`, { cache: 'no-cache' });
    if (!answer.ok) throw new Error(`${next}: ${answer.status}`);
    const loaded = await answer.json();
    if (mine !== asked) return;  // (another one was picked meanwhile)
    lang = next;
    texts = loaded;
    document.documentElement.lang = lang;
    document.title = texts.title;
    document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = texts.texts[el.dataset.i18n]);
    document.querySelectorAll('[data-i18n-html]').forEach(el => el.innerHTML = texts.texts[el.dataset.i18nHtml]);
    select.value = lang;
    select.setAttribute('aria-label', texts.words.language);
    menuBtn.setAttribute('aria-label', texts.words.menu);
    lbClose.setAttribute('aria-label', texts.words.close);
    document.querySelectorAll('.window img, .card.wide img').forEach(t => t.setAttribute('aria-label', `${texts.words.open} ${t.alt || texts.words.shot}`));
    buildTabs();
    renderRelease();
  };
  select.addEventListener('change', () => {
    const next = select.value;
    setLang(next).then(() => { try { localStorage.setItem('x4kit.site.language', next); } catch { } }, () => { select.value = lang; });  // only a choice of one's own is kept
  });

  /* ---------- latest release ---------- */
  let release = null;
  // the visitor's own system stands out
  if (/linux/i.test(navigator.userAgent) && !/android/i.test(navigator.userAgent))
    document.querySelectorAll('[data-release]').forEach(a => a.classList.toggle('btn-primary', a.dataset.release === 'linux'));
  const renderRelease = () => {
    if (!release || !texts) return;
    const rel = release;
    const date = new Date(rel.published_at).toLocaleDateString(lang, { year: 'numeric', month: 'short', day: 'numeric' });
    document.getElementById('releaseLine').innerHTML = [`${texts.words.latest} ${date}`, 'Windows 10 / 11, Linux', texts.texts['hero.portable']].filter(Boolean).map(p => `<span>${p}</span>`).join('');
    document.getElementById('heroBadge').textContent = `${texts.words.newBuild} ${date}`;
  };
  fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(rel => {
      const files = { windows: /\.zip$/i, linux: /\.AppImage$/i };
      document.querySelectorAll('[data-release]').forEach(a => {
        const file = (rel.assets || []).find(f => files[a.dataset.release].test(f.name));
        a.href = file ? file.browser_download_url : rel.html_url;
        const size = a.querySelector('[data-size]');
        if (size && file) size.textContent = ` ${(file.size / 1048576).toFixed(0)} MB`;
      });
      release = rel;
      renderRelease();
    })
    .catch(() => { });

  let saved = null;
  try { saved = localStorage.getItem('x4kit.site.language'); } catch { }
  const linked = new URLSearchParams(location.search).get('lang');  // (a link to the page in one language: ?lang=fr)
  const first = known(linked) ? linked : known(saved) ? saved : nearest(navigator.languages?.length ? navigator.languages : [navigator.language]);
  setLang(first).catch(() => setLang('en')).catch(() => { });

  /* ---------- copy ---------- */
  document.querySelectorAll('.copy').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = texts.words.copied; }
    catch { b.textContent = texts.words.copyFail; }
    setTimeout(() => { b.textContent = texts.texts['ai.copy']; }, 1600);
  }));

  /* ---------- stars: flying through space ---------- */
  const cv = document.getElementById('stars');
  if (!reduced && cv.getContext) {
    const ctx = cv.getContext('2d');
    const host = cv.parentElement;
    let w, h, dpr, stars = [];
    const spawn = far => ({ x: (Math.random() - .5) * 2, y: (Math.random() - .5) * 2, z: far ? 1 : Math.random(), hue: Math.random() < .12 ? 38 : 195 });
    const resize = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      w = Math.max(1, host.clientWidth);
      h = Math.max(1, host.clientHeight);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: Math.round(Math.min(260, w / 5)) }, () => spawn(false));
    };
    let visible = true;
    new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(cv);
    const loop = () => {
      if (visible) {
        ctx.clearRect(0, 0, w, h);
        const cx = w * .62, cy = h * .42, scale = Math.max(w, h) * .6;
        for (const s of stars) {
          const pz = s.z;
          s.z -= .0016;
          if (s.z <= .02) { Object.assign(s, spawn(true)); continue; }
          const x = cx + (s.x / s.z) * scale, y = cy + (s.y / s.z) * scale;
          const px = cx + (s.x / pz) * scale, py = cy + (s.y / pz) * scale;
          if (x < -20 || x > w + 20 || y < -20 || y > h + 20) { Object.assign(s, spawn(true)); continue; }
          const a = Math.min(1, (1 - s.z) * 1.4);
          ctx.strokeStyle = `hsla(${s.hue}, 100%, ${s.hue === 38 ? 64 : 76}%, ${a})`;
          ctx.lineWidth = Math.max(.6, (1 - s.z) * 2.2);
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
        }
      }
      requestAnimationFrame(loop);
    };
    'ResizeObserver' in window ? new ResizeObserver(resize).observe(host) : addEventListener('resize', resize, { passive: true });
    resize();
    requestAnimationFrame(loop);
  }
})();
