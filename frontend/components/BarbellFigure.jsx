import { useEffect, useRef } from 'react';

// The signature moment in the closing call to action: an isometric barbell in
// the Hairline style (public/hairline/barbell.js on the unchanged Hairline
// kernel, public/hairline/kernel.js). It loads only when the section comes
// near the screen. On arrival the plates slide on and the collar locks; then
// the bar turns towards the pointer. Under reduced motion it simply appears
// loaded and locked. It is decorative: the heading and button carry the meaning.
const REACH = 12; // degrees: the middle of the figure's range

let loading = null;
function loadScript(src, type) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    if (type) script.type = type;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

function loadFigure() {
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      window.hairline = (figure) => resolve(figure);
      loadScript('/hairline/kernel.js')
        .then(() => loadScript('/hairline/barbell.js', 'module'))
        .catch(reject);
    });
  }
  return loading;
}

export default function BarbellFigure() {
  const stage = useRef(null);

  useEffect(() => {
    const host = stage.current;
    if (!host || typeof IntersectionObserver !== 'function') return undefined;
    let handle = null;
    let gone = false;
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      loadFigure().then((figure) => {
        if (gone) return;
        window.HL.inject(document);
        host.setAttribute('data-hairline', figure.name);
        const svg = window.HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true', focusable: 'false' }, host);
        handle = figure.mount({ stage: host, svg, read: { textContent: '' } }, REACH);
      }).catch(() => { /* decorative: the section works without it */ });
    }, { threshold: 0.35 });
    watcher.observe(host);
    return () => {
      gone = true;
      watcher.disconnect();
      handle?.destroy();
    };
  }, []);

  // The stage keeps Hairline's 5:4 box, so pointer positions map exactly; the
  // frame around it is wider and crops the empty sky above and below the bar.
  return (
    <div className="lh-cta-figure" aria-hidden="true">
      <div className="lh-cta-stage" ref={stage} />
    </div>
  );
}
