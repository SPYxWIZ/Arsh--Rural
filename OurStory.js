// Reveal on scroll + animated counters
(() => {
    // Reveal
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
  
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  
    // Counters
    const counters = document.querySelectorAll('.imp__num');
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = Number(el.dataset.target || 0);
        const dur = 900; // ms
        const start = performance.now();
  
        const tick = (t) => {
          const p = Math.min(1, (t - start) / dur);
          const val = Math.floor(target * (0.2 + 0.8 * p)); // ease-in-ish
          el.textContent = val.toLocaleString();
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        io2.unobserve(el);
      });
    }, { threshold: 0.35 });
    counters.forEach(c => io2.observe(c));
  
    // Optional: minimal nav dropdown handling (if you’re not already doing this globally)
    const toggles = document.querySelectorAll('.dropdown-toggle');
    toggles.forEach(btn => {
      btn.addEventListener('click', () => {
        const exp = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!exp));
        btn.parentElement.classList.toggle('open', !exp);
      });
    });
  })();