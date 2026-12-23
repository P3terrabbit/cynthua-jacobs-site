{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Placeholder course date: Saturday 12 June 2027, 09:00 SAST
  const NEXT_COURSE = new Date('2027-06-12T09:00:00+02:00');

  /* Floating, page-turning books behind the hero */
  const colors = [
    ['#ff5a36', '#fffdf6'], ['#16163a', '#fffdf6'], ['#9ad4ff', '#fffdf6'],
    ['#ffffff', '#fff3c4'], ['#ff5a36', '#fff3c4'], ['#16163a', '#ffe58a']
  ];
  const bookSVG = (cover, page) => `
    <svg viewBox="0 0 120 80" aria-hidden="true">
      <path d="M60 14 C42 4 18 4 4 10 L4 72 C18 66 42 66 60 76 C78 66 102 66 116 72 L116 10 C102 4 78 4 60 14Z" fill="${cover}" stroke="#16163a" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M60 16 C44 8 24 8 10 12 L10 66 C24 62 44 62 60 70Z" fill="${page}" stroke="#16163a" stroke-width="2" stroke-linejoin="round"/>
      <path d="M60 16 C76 8 96 8 110 12 L110 66 C96 62 76 62 60 70Z" fill="${page}" stroke="#16163a" stroke-width="2" stroke-linejoin="round"/>
      <g stroke="#16163a" stroke-width="1.6" stroke-linecap="round" opacity=".35"><path d="M20 24h28M20 32h30M20 40h24M20 48h28"/><path d="M72 24h28M70 32h30M72 40h26M70 48h24"/></g>
      <path class="flip" d="M60 16 C76 8 96 8 110 12 L110 66 C96 62 76 62 60 70Z" fill="${page}" stroke="#16163a" stroke-width="2" stroke-linejoin="round"/>
      <path d="M60 14 L60 76" stroke="#16163a" stroke-width="2.5"/>
    </svg>`;
  const layouts = {
    hero: [
      { x: 3, y: 8, w: 110 }, { x: 44, y: 2, w: 70 }, { x: 88, y: 6, w: 96 },
      { x: 2, y: 78, w: 84 }, { x: 47, y: 84, w: 120 }, { x: 92, y: 70, w: 74 },
      { x: 30, y: 44, w: 60 }, { x: 70, y: 40, w: 56 }
    ]
  };
  $$('.books').forEach(layer => {
    const spots = layouts.hero;
    const html = spots.map((s, i) => {
      const [c, p] = colors[i % colors.length];
      const style = `left:${s.x}%;top:${s.y}%;width:${s.w}px;--d:${12 + (i % 4) * 3}s;--f:${4 + (i % 3)}s;--delay:${-i * 1.7}s;--r:${i % 2 ? 9 : -9}deg;--x:${i % 2 ? -16 : 16}px`;
      return `<div class="book" style="${style}">${bookSVG(c, p)}</div>`;
    }).join('');
    const letters = ['A', 'b', 'c', 'R', 'e', 'a', 'd'].map((l, i) =>
      `<span class="letter" style="left:${8 + i * 13}%;top:${i % 2 ? 58 : 22}%;font-size:${60 + (i % 3) * 40}px;--d:${15 + i}s;--delay:${-i * 2}s;--r:${i % 2 ? 6 : -6}deg">${l}</span>`).join('');
    layer.innerHTML = letters + html;
  });

  /* Mobile nav */
  const nav = $('.nav');
  const menuBtn = $('.menu-btn');
  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open);
    });
    $$('.nav ul a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }));
  }

  /* Portrait fallback: shows a designed frame if the photo can't load */
  $$('.portrait img').forEach(img => {
    const fail = () => img.closest('.portrait').classList.add('no-photo');
    if (img.complete && img.naturalWidth === 0) fail();
    img.addEventListener('error', fail);
  });

  /* Marquee: duplicate for a seamless loop */
  $$('.marquee-track').forEach(t => { t.innerHTML += t.innerHTML; });

  /* Reveal on scroll */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12 }) : null;
  $$('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));

  /* Countdown */
  const tick = () => {
    const diff = Math.max(0, NEXT_COURSE - new Date());
    const d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24, m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
    $$('.countdown').forEach(c => {
      c.innerHTML = [[d, 'days'], [h, 'hours'], [m, 'mins'], [s, 'secs']]
        .map(([v, l]) => `<div><b>${String(v).padStart(2, '0')}</b><small>${l}</small></div>`).join('');
    });
  };
  if ($('.countdown')) { tick(); setInterval(tick, 1000); }

  /* Testimonial scroller */
  const ts = $('.test-scroll');
  if (ts) {
    const step = dir => ts.scrollBy({ left: dir * (ts.firstElementChild.offsetWidth + 22), behavior: 'smooth' });
    $('#prev')?.addEventListener('click', () => step(-1));
    $('#next')?.addEventListener('click', () => step(1));
    ts.addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  }

  /* Simple forms (placeholder: nothing is sent anywhere yet) */
  $$('form[data-simple]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const msg = $('.msg, .form-msg', f);
    if (msg) msg.textContent = f.dataset.simple;
    f.reset();
  }));

  /* Booking form */
  const bf = $('#booking');
  if (bf) {
    const prices = { parent: 1450, teacher: 2450, duo: 2600 };
    const qty = $('#qty'), ticket = $('#ticket'), totalEl = $('#total'), dateSel = $('#date');
    const fmt = n => 'R' + n.toLocaleString('en-ZA').replace(/,/g, ' ');
    const calc = () => {
      const q = Math.min(10, Math.max(1, parseInt(qty.value, 10) || 1));
      totalEl.textContent = fmt(prices[ticket.value] * q);
    };
    $('#minus').addEventListener('click', () => { qty.value = Math.max(1, (+qty.value || 1) - 1); calc(); });
    $('#plus').addEventListener('click', () => { qty.value = Math.min(10, (+qty.value || 1) + 1); calc(); });
    [qty, ticket].forEach(el => el.addEventListener('input', calc));
    calc();

    // Buttons elsewhere on the page that pre-select a date or ticket
    $$('[data-pick-date]').forEach(b => b.addEventListener('click', () => { dateSel.value = b.dataset.pickDate; }));
    $$('[data-pick-ticket]').forEach(b => b.addEventListener('click', () => { ticket.value = b.dataset.pickTicket; calc(); }));

    bf.addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#name').value.trim().split(' ')[0] || 'there';
      $('#c-name').textContent = name;
      $('#c-date').textContent = dateSel.options[dateSel.selectedIndex].text;
      $('#c-total').textContent = totalEl.textContent;
      bf.classList.add('done');
      bf.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#again')?.addEventListener('click', () => { bf.reset(); calc(); bf.classList.remove('done'); });
  }

  /* Year */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
}
