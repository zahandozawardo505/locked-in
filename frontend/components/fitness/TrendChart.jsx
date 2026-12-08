import { useEffect, useId, useRef, useState } from 'react';
import { chartDateRange } from '../../js/pages/fitness-data.js';

// The drawing is as wide as the chart really is, so axis labels stay 11px
// instead of growing and shrinking with the panel.
function useWidth(fallback) {
  const ref = useRef(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver !== 'function') return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(280, Math.round(entry.contentRect.width))));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

export default function TrendChart({ title, records, valueKey, unit, color = '#91a5ff', range = 'all' }) {
  const id = useId();
  const [frame, width] = useWidth(640);
  const points = records.filter((record) => Number.isFinite(record[valueKey]));
  if (!points.length) return <div ref={frame} className="fitness-chart-empty"><i className="bi bi-graph-up" aria-hidden="true" /><p>No data in this range yet.</p><span>Add an entry below or load the sample data.</span></div>;

  const values = points.map((point) => point[valueKey]);
  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  const padding = Math.max((maximum - minimum) * 0.3, 0.5);
  const low = Math.max(0, minimum - padding);
  const high = maximum + padding;
  const dates = points.map(({ date }) => new Date(`${date}T12:00:00Z`).getTime());
  const bounds = chartDateRange(range);
  const firstDate = bounds ? new Date(`${bounds.start}T12:00:00Z`).getTime() : Math.min(...dates);
  const lastDate = bounds ? new Date(`${bounds.end}T12:00:00Z`).getTime() : Math.max(...dates);
  const right = width - 46;
  const x = (index) => lastDate === firstDate ? (64 + right) / 2 : 64 + (dates[index] - firstDate) / (lastDate - firstDate) * (right - 64);
  const y = (value) => 205 - (value - low) / (high - low) * 165;
  const line = points.map((point, index) => `${x(index)},${y(point[valueKey])}`).join(' ');

  return (
    <figure className="mb-0" ref={frame}>
      <span className="motion-wipe"><span>
      <svg viewBox={`0 0 ${width} 255`} className="fitness-trend-chart" role="img" aria-labelledby={`${id}-title ${id}-description`}>
        <title id={`${id}-title`}>{title}</title>
        <desc id={`${id}-description`}>{points.length} entries, from {points[0].date} to {points.at(-1).date}. Values range from {minimum.toFixed(1)} to {maximum.toFixed(1)} {unit}. The vertical axis is zoomed. Exact values are in the history table below.</desc>
        {[0, 1, 2, 3].map((index) => {
          const value = low + (high - low) * index / 3;
          return <g key={index}><line x1="64" x2={right} y1={y(value)} y2={y(value)} className="fitness-chart-grid" strokeDasharray="4 4" /><text x="54" y={y(value) + 4} textAnchor="end" className="fitness-axis-label">{value.toFixed(1)}</text></g>;
        })}
        {points.length > 1 && <><polygon points={`${x(0)},205 ${line} ${x(points.length - 1)},205`} fill={color} opacity="0.06" /><polyline points={line} fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round" /></>}
        {points.map((point, index) => <circle key={point.id} cx={x(index)} cy={y(point[valueKey])} r="4" fill={color}><title>{point.date}: {point[valueKey].toFixed(1)} {unit}</title></circle>)}
        <text x="64" y="235" className="fitness-axis-label">{bounds?.start || points[0].date}</text>
        <text x={right} y="235" textAnchor="end" className="fitness-axis-label">{bounds?.end || (points.length > 1 ? points.at(-1).date : '')}</text>
        <text x="64" y="20" className="fitness-axis-label">{unit}</text>
      </svg>
      </span></span>
      <figcaption className="small text-body-secondary">Zoomed vertical scale · exact values in history below.{points.length === 1 ? ' Add another entry to see a trend.' : ''}</figcaption>
    </figure>
  );
}
