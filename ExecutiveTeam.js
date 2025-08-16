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

