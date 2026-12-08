// Glass "Today" card on the home hero: an example of the daily dashboard with
// a calorie ring, macro bars, a weight sparkline and a log of the day. The data
// is a fixed sample, labelled as such; it animates in via js/motion.
const calories = { eaten: 1840, goal: 2400 };
const macros = [
  { label: 'Protein', eaten: 142, goal: 160 },
  { label: 'Carbs', eaten: 180, goal: 260 },
  { label: 'Fat', eaten: 54, goal: 70 },
];
const weights = [78.3, 78.1, 78.2, 77.9, 77.8, 77.7, 77.5];
const log = [
  ['07:12', 'Breakfast logged', '520 kcal'],
  ['12:40', 'Bench press · new PR', '85 kg'],
  ['18:05', 'Weigh-in', '77.5 kg'],
];

function sparkline(values) {
  const low = Math.min(...values) - 0.1;
  const high = Math.max(...values) + 0.1;
  return values.map((value, index) => `${(index / (values.length - 1)) * 200},${4 + (1 - (value - low) / (high - low)) * 40}`).join(' ');
}

export default function HeroToday() {
  const percent = Math.round((calories.eaten / calories.goal) * 100);
  const change = (weights.at(-1) - weights[0]).toFixed(1);
  return (
    <aside className="lh-today" aria-label="Example of the daily dashboard (sample data)">
      <div className="lh-today-head">
        <div>
          <small className="mono">sample day</small>
          <strong>Today</strong>
        </div>
        <span className="live-pill"><i className="live-dot is-blue" aria-hidden="true" />on track</span>
      </div>

      <div className="lh-today-body">
        <div className="lh-ring" role="img" aria-label={`${calories.eaten} of ${calories.goal} calories eaten`}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <defs>
              <linearGradient id="lh-ring-gradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#57AAF0" />
                <stop offset="1" stopColor="#ED1F8E" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="50" className="lh-ring-track" />
            <circle cx="60" cy="60" r="50" className="lh-ring-value" pathLength="100" style={{ '--ring': 100 - percent }} />
          </svg>
          <div className="lh-ring-label" aria-hidden="true">
            <strong data-count>{calories.eaten.toLocaleString('en-US')}</strong>
            <span>of {calories.goal.toLocaleString('en-US')} kcal</span>
          </div>
        </div>
        <ul className="lh-macros">
          {macros.map(({ label, eaten, goal }, index) => (
            <li key={label}>
              <div><span>{label}</span><span className="mono">{eaten} / {goal} g</span></div>
              <div className="lh-bar" style={{ '--bar-delay': `${index * 120}ms` }}><span style={{ width: `${(eaten / goal) * 100}%` }} /></div>
            </li>
          ))}
        </ul>
      </div>

      <div className="lh-spark">
        <div>
          <small>Weight · 7 days</small>
          <strong>{change} kg</strong>
        </div>
        <span className="motion-wipe">
          <span>
            <svg viewBox="0 0 200 48" preserveAspectRatio="none" aria-hidden="true">
              <polyline points={sparkline(weights)} fill="none" />
            </svg>
          </span>
        </span>
      </div>

      <ol className="lh-log mono">
        {log.map(([time, what, value]) => <li key={time}><time>{time}</time><span>{what}</span><b>{value}</b></li>)}
      </ol>

      <a className="lh-today-link" href="/exercises/details?id=push-day">
        <span><small>Today&apos;s session</small>Push Day · 45 min</span>
        <i className="bi bi-arrow-right" aria-hidden="true" />
      </a>
    </aside>
  );
}
