// Site-wide motion: cards fade up and un-blur as they enter the screen (in a
// short stagger), and stat numbers count up from zero. Pages need no changes:
// matching elements are tagged automatically, including ones React or a page
// controller adds later. Elements inside a tab panel replay the entrance each
// time the tab is shown again.
import { countUp } from './count.js';

const REVEAL = [
  '.section-heading', '.pro-card', '.coach-card', '.nutri-card', '.post-card',
  '.fitness-stat', '.fitness-panel', '.fitness-goal-card', '.fitness-measurement',
  '.stat-card', '.chart-card', '.admin-table-card', '.spec-stat-card', '.spec-panel',
  '.plan-card', '.wk-routine-card', '.wk-panel', '.pro-benefit-card', '.pro-form-card',
  '.sidebar-widget', '.community-sidebar-card', '.lh-community', '.lh-today', '[data-reveal-auto]',
].map((selector) => `.site-content ${selector}`).join(',');

const COUNT = [
  '.hero-stat-value', '.lh-community-stats strong', '.fitness-stat-value', '.stat-value',
  '.spec-stat-value', '.community-stat-value', '[data-count]',
].map((selector) => `.site-content ${selector}`).join(',');

const SKIP = '.modal, .assistant-panel, [data-no-motion]';
const STAGGER_MS = 70;
const MAX_STAGGER = 8;

// display:none gives an empty box; that is how a hidden tab panel looks.
const isHidden = (entry) => entry.boundingClientRect.width === 0 && entry.boundingClientRect.height === 0;

export function prefersReducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function initMotion(root = document) {
  if (typeof IntersectionObserver !== 'function' || prefersReducedMotion()) return () => {};
  const html = root.documentElement;
  html.classList.add('motion-ready');

  const revealer = new IntersectionObserver((entries) => {
    const entering = [];
    for (const entry of entries) {
      if (entry.isIntersecting) entering.push(entry);
      else if (isHidden(entry)) entry.target.setAttribute('data-reveal', '');
    }
    entering
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach((entry, index) => {
        if (entry.target.getAttribute('data-reveal') === 'in') return;
        entry.target.style.setProperty('--reveal-delay', `${Math.min(index, MAX_STAGGER) * STAGGER_MS}ms`);
        entry.target.setAttribute('data-reveal', 'in');
      });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  const counter = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting && !entry.target.hasAttribute('data-counted')) {
        entry.target.setAttribute('data-counted', '');
        countUp(entry.target);
      } else if (!entry.isIntersecting && isHidden(entry)) {
        entry.target.removeAttribute('data-counted');
      }
    }
  }, { threshold: 0.4 });

  const scan = () => {
    root.querySelectorAll(REVEAL).forEach((element) => {
      if (element.hasAttribute('data-reveal') || element.closest(SKIP)) return;
      if (element.parentElement?.closest(REVEAL)) return; // the outer card already animates
      element.setAttribute('data-reveal', '');
      revealer.observe(element);
    });
    root.querySelectorAll(COUNT).forEach((element) => {
      if (element.hasAttribute('data-count-watch') || element.closest(SKIP)) return;
      element.setAttribute('data-count-watch', '');
      counter.observe(element);
    });
  };

  let queued = false;
  const mutations = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; scan(); });
  });
  scan();
  mutations.observe(root.body, { childList: true, subtree: true });

  return () => {
    mutations.disconnect();
    revealer.disconnect();
    counter.disconnect();
    html.classList.remove('motion-ready');
  };
}
