import { useEffect, useRef } from 'react';
import { startRibbons } from '../js/motion/ribbons.js';

// Decorative animated light ribbons (see js/motion/ribbons.js).
export default function LightRibbons({ variant = 'hero', className = '' }) {
  const canvas = useRef(null);
  useEffect(() => startRibbons(canvas.current, { variant }), [variant]);
  return <canvas ref={canvas} className={`light-ribbons ${className}`.trim()} aria-hidden="true" />;
}
