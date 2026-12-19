(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mobile menu */
  const btn = $('.menu-btn'), nav = $('#nav');
  const setMenu = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
  btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* Scroll progress + active section */
  const bar = $('.progress');
  const links = $$('nav a[href^="#"]');
  const secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
    let cur = null;
    secs.forEach(s => { if (s.getBoundingClientRect().top <= innerHeight * 0.35) cur = s.id; });
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Reveal on scroll */
  const targets = $$('section[id]:not(.hero) > *, .card, .focus li, .timeline > li');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.08 });
    targets.forEach(t => { t.classList.add('reveal'); io.observe(t); });
  }

  /* Project filter */
  const fbtns = $$('.filters button'), cards = $$('.card'), empty = $('#empty');
  fbtns.forEach(b => b.addEventListener('click', () => {
    const f = b.dataset.filter; let shown = 0;
    fbtns.forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    cards.forEach(c => {
      const ok = f === 'all' || c.dataset.cat.split(' ').includes(f);
      c.hidden = !ok; if (ok) { shown++; c.classList.add('in'); }
    });
    empty.hidden = shown > 0;
  }));

  /* Toast + copy */
  const toast = $('#toast'); let tt;
  const say = msg => { toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 1800); };
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); say('Link copied'); b.classList.add('done'); setTimeout(() => b.classList.remove('done'), 1800); }
    catch { say(b.dataset.copy); }
  }));

  /* Interactive terminal */
  const out = $('#term-out'), form = $('#term-form'), input = $('#term-in');
  const L = (t, cls) => ({ t, cls });
  const projects = {
    'hermione-ai': ['Hermione AI — Python CLI co-pilot on Groq (llama-3.1-8b-instant).', 'Persistent JSON memory, dynamic intent routing, 24-bit ANSI output, Automation Wall safety layer.', 'repo: https://github.com/yadunath-g/Hermione-AI'],
    'botnet-detection': ['IoT Botnet Detection Research — edge anomaly detection for ESP32.', 'Decision Trees, Micro-Isolation Forests, Information Gain pruning, 8-bit integer quantization.', 'repo: https://github.com/yadunath-g/IoT-botnet-detection-research'],
    'tarv': ['TARV — Tri-Mode Autonomous Robotic Vehicle on Arduino Uno.', 'Bluetooth teleoperation, servo-assisted ultrasonic obstacle avoidance with median filtering, IR line following.', 'hardware prototype, no public repo.']
  };
  const cmds = {
    help: () => ['commands:', '  whoami    who I am', '  ls        list projects', '  cat <p>   read a project (e.g. cat tarv)', '  skills    core stack', '  ranks     internship rankings', '  edu       education', '  links     GitHub and LinkedIn', '  open <x>  github | linkedin', '  clear     clear screen', 'tip: up/down for history, tab to complete.'],
    whoami: () => ['Yadunath G (Yadu)', 'Final-year BCA Honours, St. Mary\'s College, Puthanangadi (University of Calicut), Kerala, India.', 'Web & API pentesting, backend, systems programming, AI engineering.'],
    ls: () => ['hermione-ai/   botnet-detection/   tarv/', 'try: cat hermione-ai'],
    skills: () => ['languages  Python, C, C++, Java, JavaScript, PHP, SQL, Bash', 'systems    Linux (Zorin OS), Docker, Git, PostgreSQL, Prisma', 'ai/embed   Ollama, Groq API, Scikit-learn, Quantized Inference, ESP32, Arduino'],
    ranks: () => ['IPSR Solutions Ltd — 120-hour internship, Apr 7 – May 21, 2026', 'Rank 1  Network Design & Implementation          100%', 'Rank 3  DEFENDX Live Ransomware Simulation       96%', 'Rank 4  Cloud Shift Infrastructure                93%'],
    edu: () => ['BCA Honours, 2024 – Present', 'St. Mary\'s College, Puthanangadi · University of Calicut'],
    links: () => ['github    https://github.com/yadunath-g', 'linkedin  https://www.linkedin.com/in/yadunath-g/']
  };
  const names = [...Object.keys(cmds), 'cat', 'open', 'clear'];
  const add = (text, cls) => { const p = document.createElement('p'); if (cls) p.className = cls; p.textContent = text; out.appendChild(p); return p; };
  const run = raw => {
    const line = raw.trim(); if (!line) return;
    add(line, 'cmd');
    const [c, ...rest] = line.split(/\s+/); const arg = rest.join(' ').toLowerCase();
    if (c === 'clear') { out.textContent = ''; return; }
    if (c === 'cat') {
      const key = arg.replace(/\/$/, '');
      (projects[key] || null) ? projects[key].forEach(t => add(t)) : add(key ? `cat: ${key}: no such project (try ls)` : 'usage: cat <project>', 'err');
    } else if (c === 'open') {
      const u = { github: 'https://github.com/yadunath-g', linkedin: 'https://www.linkedin.com/in/yadunath-g/' }[arg];
      if (u) { add('opening ' + u, 'hl'); window.open(u, '_blank', 'noopener'); } else add('usage: open github | linkedin', 'err');
    } else if (cmds[c]) cmds[c]().forEach((t, i) => add(t, i === 0 && c !== 'links' ? 'hl' : ''));
    else add(`command not found: ${c}. try help`, 'err');
    out.scrollTop = out.scrollHeight;
  };
  const hist = []; let hi = 0;
  form.addEventListener('submit', e => { e.preventDefault(); const v = input.value; if (v.trim()) { hist.push(v); hi = hist.length; } run(v); input.value = ''; out.scrollTop = out.scrollHeight; });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && hist.length) { e.preventDefault(); hi = Math.max(0, hi - 1); input.value = hist[hi]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ''; }
    else if (e.key === 'Tab') {
      e.preventDefault(); const v = input.value.trim().toLowerCase();
      const m = v.startsWith('cat ') ? Object.keys(projects).filter(k => k.startsWith(v.slice(4))).map(k => 'cat ' + k) : names.filter(n => n.startsWith(v));
      if (m.length === 1) input.value = m[0];
    }
  });
  $$('.chips button').forEach(b => b.addEventListener('click', () => { run(b.dataset.cmd); }));
  run('whoami'); run('help');
  out.scrollTop = 0;
})();
