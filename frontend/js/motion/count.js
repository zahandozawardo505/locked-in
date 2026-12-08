// Count-up numbers ("0 → 51,825"). Only the first number in the text moves;
// everything around it ("$", "K+", " kg", " / 5") is kept as written.

const NUMBER = /-?\d[\d,]*(?:\.\d+)?/;

export function parseCount(text) {
  const match = NUMBER.exec(text ?? '');
  if (!match) return null;
  const raw = match[0];
  const value = Number(raw.replace(/,/g, ''));
  if (!Number.isFinite(value) || value === 0) return null;
  return {
    prefix: text.slice(0, match.index),
    suffix: text.slice(match.index + raw.length),
    value,
    decimals: (raw.split('.')[1] || '').length,
    grouped: raw.includes(','),
  };
}

export function formatCount(parsed, value) {
  const fixed = Math.abs(value).toFixed(parsed.decimals);
  const negative = value < 0 && Number(fixed) !== 0;
  let [whole, fraction] = fixed.split('.');
  if (parsed.grouped) whole = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${parsed.prefix}${negative ? '-' : ''}${whole}${fraction ? `.${fraction}` : ''}${parsed.suffix}`;
}

// The site's one easing, cubic-bezier(0.22, 1, 0.36, 1), is the quintic ease-out.
const easeOut = (t) => 1 - (1 - t) ** 5;

// Animates the element's single text node in place, so React keeps owning it.
// If React or a page controller changes the text mid-animation, we stop.
// Screen readers skip the ticking digits and read the final value once it lands.
export function countUp(element, duration = 700) {
  const node = element.firstChild;
  if (element.childNodes.length !== 1 || node.nodeType !== Node.TEXT_NODE) return;
  const original = node.nodeValue;
  const parsed = parseCount(original);
  if (!parsed) return;
  const hidden = element.getAttribute('aria-hidden');
  const release = () => {
    if (hidden === null) element.removeAttribute('aria-hidden');
  };
  element.setAttribute('aria-hidden', 'true');
  let written = formatCount(parsed, 0);
  node.nodeValue = written;
  const start = performance.now();
  const step = (now) => {
    if (node.nodeValue !== written) { release(); return; }
    const progress = Math.min(1, (now - start) / duration);
    written = progress === 1 ? original : formatCount(parsed, parsed.value * easeOut(progress));
    node.nodeValue = written;
    if (progress < 1) requestAnimationFrame(step);
    else release();
  };
  requestAnimationFrame(step);
}
