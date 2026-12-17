import { useEffect, useState } from 'react';
import EntryForm from './EntryForm.jsx';
import TrendChart from './TrendChart.jsx';
import {
  adjustGoalProgress, chartEntries, emptyFitnessData, goalProgress, goalUnits, loadFitnessData,
  measurementFields, normalizeGoal, normalizeLog, sampleFitnessData, saveFitnessData,
  sortedEntries, todayDate, toDisplayWeight, toKilograms, validateGoal, validateMeasurement, validateWeight,
} from '../../js/pages/fitness-data.js';
import { trainingSummary } from '../../js/pages/training-stats.js';
import { WORKOUT_KEYS } from '../../js/api/sync.js';

const number = (value) => value == null ? '—' : Number(value).toFixed(1);
const blankGoal = { title: '', unit: 'sessions', target: '', current: '0', deadline: '' };
const blankMeasurement = () => ({ date: todayDate(), height: '', waist: '', chest: '', hips: '', notes: '' });
const goalFields = [
  { name: 'title', label: 'Goal title', required: true, maxLength: 80, placeholder: 'e.g. Complete 12 strength sessions' },
  { name: 'unit', label: 'Unit', options: goalUnits.map((unit) => ({ value: unit, label: unit })) },
  { name: 'target', label: 'Target', type: 'number', required: true, min: 0.1, max: 100000, step: 'any' },
  { name: 'current', label: 'Current progress', type: 'number', required: true, min: 0, max: 100000, step: 'any' },
  { name: 'deadline', label: 'Deadline (optional)', type: 'date' },
];
const dateField = () => ({ name: 'date', label: 'Date', type: 'date', required: true, max: todayDate() });
const notesField = { name: 'notes', label: 'Notes (optional)', type: 'textarea', maxLength: 200 };
const sections = [
  ['overview', 'Overview', 'grid'], ['training', 'Training', 'activity'], ['goals', 'Fitness goals', 'bullseye'],
  ['measurements', 'Measurements', 'rulers'], ['history', 'Weight history', 'clock-history'],
  ['settings', 'Settings', 'gear'],
];

function sectionFromHash() {
  const id = window.location.hash.slice(1);
  return sections.some(([sectionId]) => sectionId === id) ? id : 'overview';
}

function readWorkoutHistory() {
  try { return JSON.parse(localStorage.getItem(WORKOUT_KEYS.history)) || []; } catch { return []; }
}

const fmt = (n) => Math.round(n).toLocaleString('en-US');
const setText = ({ weight, reps }) => (weight > 0 ? `${weight} kg × ${reps}` : `${reps} reps`);

function TrainingSection({ hidden }) {
  const [summary] = useState(() => trainingSummary(readWorkoutHistory()));
  const peak = Math.max(1, ...summary.weekly.map((week) => week.volume));
  return (
    <section id="training" role="tabpanel" aria-labelledby="profile-tab-training" tabIndex={0} hidden={hidden} className="fitness-section mb-4">
      <SectionTitle title="Training" description="Workouts you logged on the Exercises page: frequency, volume and how your best lifts have moved." />
      {!summary.total ? (
        <div className="fitness-panel text-center"><p className="text-body-secondary mb-3">No workouts logged yet. Finish a workout and your numbers show here.</p><a className="btn btn-primary btn-sm" href="/exercises">Start a workout</a></div>
      ) : <>
        <div className="row g-3 mb-4">
          {[
            { label: 'This week', value: summary.thisWeek, detail: `${summary.thisWeek === 1 ? 'workout' : 'workouts'} since Monday` },
            { label: 'Volume this week', value: `${fmt(summary.weekVolume)} kg`, detail: 'Weight × reps, all sets' },
            { label: 'Last 30 days', value: summary.last30, detail: `${fmt(summary.minutes30)} minutes trained` },
            { label: 'All time', value: summary.total, detail: `${summary.records.length} exercises logged` },
          ].map(({ label, value, detail }) => <div className="col-12 col-sm-6 col-lg-3" key={label}><div className="fitness-stat h-100"><span className="small text-body-secondary">{label}</span><div className="fitness-stat-value mt-3">{value}</div><p className="fitness-stat-detail mb-0 mt-2">{detail}</p></div></div>)}
        </div>
        <div className="fitness-panel mb-3">
          <h3 className="h6 mb-3">Weekly volume, last 8 weeks</h3>
          <div className="training-bars" role="img" aria-label={`Weekly volume: ${summary.weekly.map((week) => `${week.start} ${fmt(week.volume)} kg`).join(', ')}`}>
            {summary.weekly.map((week, index) => (
              <div className="training-bar" key={week.start} title={`Week of ${week.start}: ${fmt(week.volume)} kg in ${week.sessions} workouts`}>
                <span className="training-bar-value">{week.volume ? fmt(week.volume / 1000) + 'k' : ''}</span>
                <span className={`training-bar-fill${index === summary.weekly.length - 1 ? ' current' : ''}`} style={{ height: `${(week.volume / peak) * 100}%` }} />
                <span className="training-bar-label">{week.start.slice(5)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="fitness-panel">
          <div className="d-flex justify-content-between align-items-center mb-3"><h3 className="h6 mb-0">Personal records</h3><a className="small" href="/exercises">Open records</a></div>
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0 fitness-table">
              <thead><tr><th scope="col">Exercise</th><th scope="col">First logged</th><th scope="col">Best</th><th scope="col" className="text-end">Change</th></tr></thead>
              <tbody>
                {summary.records.slice(0, 8).map((record) => (
                  <tr key={record.ex}>
                    <td>{record.name}<div className="fitness-stat-detail">{record.sessions} {record.sessions === 1 ? "session" : "sessions"}</div></td>
                    <td className="tabular-nums">{setText(record.first)}<div className="fitness-stat-detail">{record.first.date}</div></td>
                    <td className="tabular-nums">{setText(record.best)}<div className="fitness-stat-detail">{record.best.date}</div></td>
                    <td className={`text-end tabular-nums${record.gain > 0 ? ' text-success' : ''}`}>{record.gain > 0 ? '+' : ''}{record.gain} {record.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </>}
    </section>
  );
}

function SectionTitle({ eyebrow, title, description }) {
  return <div className="mb-4">{eyebrow && <div className="fitness-eyebrow">{eyebrow}</div>}<h2 className="h4 mb-1">{title}</h2><p className="text-body-secondary small mb-0">{description}</p></div>;
}

export default function FitnessDashboard({ profile }) {
  const [activeSection, setActiveSection] = useState(sectionFromHash);
  const [data, setData] = useState(() => loadFitnessData(profile.id));
  const [notice, setNotice] = useState(null);
  const [editingGoal, setEditingGoal] = useState(null);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [editingWeight, setEditingWeight] = useState(null);
  const [editingMeasurement, setEditingMeasurement] = useState(null);
  const [metric, setMetric] = useState('waist');
  const [formVersion, setFormVersion] = useState(0);
  const { goals, weights, measurements, settings } = data;
  const orderedWeights = sortedEntries(weights);
  const latest = orderedWeights.at(-1);
  const change = orderedWeights.length > 1 ? latest.weight - orderedWeights[0].weight : null;
  const latestMeasurement = sortedEntries(measurements).at(-1);
  const completed = goals.filter((goal) => goal.current >= goal.target).length;
  const history = (records) => settings.historyOrder === 'newest' ? sortedEntries(records).reverse() : sortedEntries(records);
  const weightRecords = chartEntries(weights, settings.chartRange).map((entry) => ({ ...entry, weight: toDisplayWeight(entry.weight, settings.weightUnit) }));

  useEffect(() => {
    if (showGoalForm) {
      document.getElementById('goal-form')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      document.querySelector('#goal-form input')?.focus({ preventScroll: true });
    }
  }, [showGoalForm, editingGoal?.id]);

  useEffect(() => {
    const update = () => setActiveSection(sectionFromHash());
    window.addEventListener('hashchange', update);
    window.addEventListener('popstate', update);
    return () => {
      window.removeEventListener('hashchange', update);
      window.removeEventListener('popstate', update);
    };
  }, []);

  function selectSection(id) {
    if (id === activeSection) return;
    setActiveSection(id);
    setNotice(null);
    window.history.pushState(null, '', `#${id}`);
  }

  function navigateMenu(event, index) {
    let next;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % sections.length;
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + sections.length) % sections.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = sections.length - 1;
    else return;
    event.preventDefault();
    const id = sections[next][0];
    selectSection(id);
    document.getElementById(`profile-tab-${id}`)?.focus();
  }

  function persist(next, message) {
    if (!saveFitnessData(profile.id, next)) {
      setNotice({ type: 'danger', text: 'Could not save. The entry limit (1,000 per list) may have been reached, or browser storage is blocked. Your saved data has not changed.' });
      return false;
    }
    setData(next);
    setNotice({ type: 'success', text: message });
    return true;
  }

  function upsert(type, entry) {
    const records = data[type];
    const next = records.some(({ id }) => id === entry.id) ? records.map((record) => record.id === entry.id ? entry : record) : [...records, entry];
    return persist({ ...data, [type]: next }, 'Saved to your account. Your dashboard and charts are up to date.');
  }

  function remove(type, id) {
    if (!window.confirm('Delete this entry? This cannot be undone.')) return;
    if (persist({ ...data, [type]: data[type].filter((entry) => entry.id !== id) }, 'Entry deleted.')) {
      if (type === 'goals' && editingGoal?.id === id) { setEditingGoal(null); setShowGoalForm(false); }
      if (type === 'weights' && editingWeight?.id === id) setEditingWeight(null);
      if (type === 'measurements' && editingMeasurement?.id === id) setEditingMeasurement(null);
    }
  }

  function replaceData(sample) {
    if (!window.confirm(sample ? 'Replace this user’s fitness data with fictional sample entries? Profile details are not changed.' : 'Clear this user’s fitness entries and reset dashboard settings? Profile details are not changed.')) return;
    if (persist(sample ? sampleFitnessData() : emptyFitnessData(), sample ? 'Fictional sample data loaded.' : 'Fitness data cleared.')) {
      setEditingGoal(null); setEditingWeight(null); setEditingMeasurement(null);
      setShowGoalForm(false);
      setFormVersion((version) => version + 1);
    }
  }

  function changeSetting(name, value) {
    if (name === 'weightUnit' && !window.confirm('Change weight units? Any unsaved weight-form input will be reset. Saved entries stay unchanged.')) return;
    if (persist({ ...data, settings: { ...settings, [name]: value } }, 'Dashboard preference saved.') && name === 'weightUnit') setEditingWeight(null);
  }

  return (
    <div className="row g-4">
      <aside className="col-12 col-xl-3">
        <div className="fitness-sidebar">
          <div className="fitness-panel text-center mb-3">
            {profile.profilePicture ? <img className="fitness-avatar fitness-profile-picture mx-auto mb-3" src={profile.profilePicture} alt={`${profile.fullName}'s profile`} width={72} height={72} /> : <div className="fitness-avatar mx-auto mb-3" aria-hidden="true">{profile.fullName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('')}</div>}
            <h2 className="h5 mb-1">{profile.fullName}</h2>
            <p className="small text-body-secondary text-break mb-2">{profile.email}</p>
            <span className="badge rounded-pill fitness-sample-badge">{profile.role === 'professional' ? 'Professional' : profile.role === 'admin' ? 'Admin' : 'Member'}</span>
            <hr />
            <dl className="small text-start mb-3"><dt>Activity level</dt><dd>{profile.activityLevel || 'Not provided'}</dd><dt>Member since</dt><dd className="mb-0">{profile.memberSince}</dd></dl>
            {settings.showBio && <p className="small text-body-secondary text-start">{profile.bio || 'No bio added yet.'}</p>}
            <a className="btn btn-outline-primary btn-sm w-100" href="/profile/edit">Edit profile</a>
          </div>
          <nav className="fitness-panel p-2" aria-label="Profile sections" role="tablist" aria-orientation="vertical">
            {sections.map(([id, label, icon], index) => (
              <button
                className={`fitness-section-link${activeSection === id ? ' active' : ''}`}
                type="button"
                role="tab"
                id={`profile-tab-${id}`}
                aria-controls={id}
                aria-selected={activeSection === id}
                tabIndex={activeSection === id ? 0 : -1}
                key={id}
                onClick={() => selectSection(id)}
                onKeyDown={(event) => navigateMenu(event, index)}
              >
                <i className={`bi bi-${icon}`} aria-hidden="true" />{label}
                <i className="bi bi-chevron-right ms-auto small" aria-hidden="true" />
              </button>
            ))}
          </nav>
        </div>
      </aside>

      <div className="col-12 col-xl-9">
        {notice && <div className={`alert alert-${notice.type} d-flex justify-content-between gap-3`} role={notice.type === 'danger' ? 'alert' : 'status'}><span>{notice.text}</span><button className="btn-close" aria-label="Dismiss message" onClick={() => setNotice(null)} type="button" /></div>}
        <section id="overview" role="tabpanel" aria-labelledby="profile-tab-overview" tabIndex={0} hidden={activeSection !== 'overview'} className="fitness-section mb-4">
          <SectionTitle title="Overview" description="Your latest entries, goal completion, and trends in one place." />
          <div className="row g-3 mb-4">
            {[
              { label: 'Latest weight', value: latest ? `${number(toDisplayWeight(latest.weight, settings.weightUnit))} ${settings.weightUnit}` : '—', detail: latest?.date || 'Log your first entry' },
              { label: 'Weight change', value: change == null ? '—' : `${change > 0 ? '+' : ''}${number(toDisplayWeight(change, settings.weightUnit))} ${settings.weightUnit}`, detail: 'Latest minus first entry · all time' },
              { label: 'Goals achieved', value: `${completed} / ${goals.length}`, detail: 'Based on manually entered progress' },
              { label: 'Measurement logs', value: measurements.length, detail: latestMeasurement ? `Latest: ${latestMeasurement.date}` : 'Start your measurement history' },
            ].map(({ label, value, detail }) => <div className="col-12 col-sm-6 col-lg-3" key={label}><div className="fitness-stat h-100"><div className="d-flex justify-content-between align-items-center mb-3"><span className="small text-body-secondary">{label}</span></div><div className="fitness-stat-value">{value}</div><p className="fitness-stat-detail mb-0 mt-2">{detail}</p></div></div>)}
          </div>
          <div className="fitness-panel mb-3">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3"><div><h3 className="h6 mb-1">Weight trend</h3><p className="small text-body-secondary mb-0">Changes over time, without judging direction.</p></div><div><label className="visually-hidden" htmlFor="chart-range">Chart date range</label><select id="chart-range" className="form-select form-select-sm" value={settings.chartRange} onChange={(event) => changeSetting('chartRange', event.target.value)}><option value="all">All time</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select></div></div>
            <TrendChart title="Weight trend" records={weightRecords} valueKey="weight" unit={settings.weightUnit} range={settings.chartRange} />
          </div>
          <div className="row g-3">
            <div className="col-12 col-lg-7"><div className="fitness-panel h-100"><div className="d-flex justify-content-between align-items-center gap-2 mb-3"><h3 className="h6 mb-0">Measurement trend</h3><div><label className="visually-hidden" htmlFor="measurement-metric">Measurement to chart</label><select id="measurement-metric" className="form-select form-select-sm" value={metric} onChange={(event) => setMetric(event.target.value)}>{measurementFields.map((field) => <option key={field} value={field}>{field[0].toUpperCase() + field.slice(1)}</option>)}</select></div></div><TrendChart title={`${metric} trend`} records={chartEntries(measurements, settings.chartRange)} valueKey={metric} unit="cm" color="#16876b" /></div></div>
            <div className="col-12 col-lg-5"><div className="fitness-panel h-100"><h3 className="h6 mb-4">Goal completion</h3>{goals.length ? goals.map((goal) => <div className="mb-3" key={goal.id}><div className="d-flex justify-content-between gap-3 small mb-2"><span>{goal.title}</span><strong>{Math.round(goalProgress(goal))}%</strong></div><div className="progress fitness-progress" role="progressbar" aria-label={goal.title} aria-valuenow={Math.round(goalProgress(goal))} aria-valuemin={0} aria-valuemax={100}><div className="progress-bar" style={{ width: `${goalProgress(goal)}%` }} /></div></div>) : <p className="text-body-secondary small">Add a measurable goal below to see your completion chart.</p>}</div></div>
          </div>
          <p className="small text-body-secondary mt-3 mb-0">Tracking only—not medical advice. Goals and measurements are manually entered; no workout or wearable integration is connected.</p>
        </section>

        <TrainingSection hidden={activeSection !== 'training'} />
        <section id="goals" role="tabpanel" aria-labelledby="profile-tab-goals" tabIndex={0} hidden={activeSection !== 'goals'} className="fitness-panel fitness-section mb-4">
          <SectionTitle eyebrow="Plan and achieve" title="Fitness goals" description="Set a measurable target, then update your progress as you go. Weight goals here track an amount, not an automatic target body weight." />
          <button className="btn btn-primary btn-sm mb-4" type="button" aria-expanded={showGoalForm} aria-controls="goal-form" onClick={() => { setEditingGoal(null); setShowGoalForm(true); }}><i className="bi bi-plus-lg me-2" aria-hidden="true" />Add goal</button>
          {goals.length > 0 && <div className="row g-3 mb-4">{goals.map((goal) => {
            const achieved = goal.current >= goal.target;
            const overdue = !achieved && goal.deadline && goal.deadline < todayDate();
            return <div className="col-12 col-md-6" key={goal.id}><article className="fitness-goal-card h-100"><div className="d-flex justify-content-between gap-3 mb-2"><h3 className="h6 mb-0">{goal.title}</h3><span className={`badge align-self-start ${achieved ? 'text-bg-success' : overdue ? 'text-bg-warning' : 'text-bg-light'}`}>{achieved ? 'Achieved' : overdue ? 'Overdue' : 'In progress'}</span></div><div className="d-flex align-items-center gap-2 mb-3"><p className="small text-body-secondary mb-0" aria-live="polite">{goal.current} / {goal.target} {goal.unit} · {goal.deadline ? `Due ${goal.deadline}` : 'No deadline'}</p><div className="d-flex flex-column gap-1 ms-auto"><button className="btn btn-outline-primary btn-sm py-0 px-2" type="button" aria-label={`Increase progress for ${goal.title}`} title="Increase by 1" disabled={goal.current >= 100000} onClick={() => upsert('goals', adjustGoalProgress(goal, 1))}><i className="bi bi-chevron-up" aria-hidden="true" /></button><button className="btn btn-outline-primary btn-sm py-0 px-2" type="button" aria-label={`Decrease progress for ${goal.title}`} title="Decrease by 1" disabled={goal.current <= 0} onClick={() => upsert('goals', adjustGoalProgress(goal, -1))}><i className="bi bi-chevron-down" aria-hidden="true" /></button></div></div><div className="d-flex gap-2"><button className="btn btn-outline-primary btn-sm" type="button" onClick={() => { setEditingGoal(goal); setShowGoalForm(true); }}>Edit / update progress<span className="visually-hidden"> for {goal.title}</span></button><button className="btn btn-outline-danger btn-sm" type="button" onClick={() => remove('goals', goal.id)}>Delete<span className="visually-hidden"> {goal.title}</span></button></div></article></div>;
          })}</div>}
          {showGoalForm && <div id="goal-form"><EntryForm key={`${editingGoal?.id || 'new-goal'}-${formVersion}`} title={editingGoal ? 'Edit goal' : 'Add a new goal'} fields={goalFields} initialValues={editingGoal || blankGoal} validate={validateGoal} onCancel={() => { setEditingGoal(null); setShowGoalForm(false); }} onSave={(values) => {
            const saved = upsert('goals', normalizeGoal({ ...values, id: editingGoal?.id || crypto.randomUUID() }));
            if (saved) { setEditingGoal(null); setShowGoalForm(false); }
            return saved;
          }} submitLabel={editingGoal ? 'Update goal' : 'Add goal'} /></div>}
        </section>

        <section id="measurements" role="tabpanel" aria-labelledby="profile-tab-measurements" tabIndex={0} hidden={activeSection !== 'measurements'} className="fitness-panel fitness-section mb-4">
          <SectionTitle eyebrow="Track your body" title="Body measurements" description="Log any measurements you want to track in centimetres. One entry per day; leave unused fields empty." />
          {latestMeasurement && <div className="row g-2 mb-4">{measurementFields.map((field) => <div className="col-6 col-md-3" key={field}><div className="fitness-measurement"><div className="small text-body-secondary text-capitalize">{field}</div><strong>{number(latestMeasurement[field])}{latestMeasurement[field] != null ? ' cm' : ''}</strong><div className="fitness-stat-detail">{latestMeasurement.date}</div></div></div>)}</div>}
          <EntryForm key={`${editingMeasurement?.id || 'new-measurement'}-${formVersion}`} title={editingMeasurement ? 'Edit measurements' : 'Log measurements'} fields={[dateField(), ...measurementFields.map((field) => ({ name: field, label: `${field[0].toUpperCase() + field.slice(1)} (cm)`, type: 'number', min: field === 'height' ? 50 : 10, max: field === 'height' ? 250 : 300, step: 'any' })), notesField]} initialValues={editingMeasurement || blankMeasurement()} validate={(values) => validateMeasurement(values, measurements)} onCancel={editingMeasurement ? () => setEditingMeasurement(null) : undefined} onSave={(values) => {
            const saved = upsert('measurements', normalizeLog({ ...values, id: editingMeasurement?.id || crypto.randomUUID() }, 'measurements'));
            if (saved) setEditingMeasurement(null);
            return saved;
          }} />
          <div className="table-responsive mt-4"><table className="table fitness-table align-middle"><caption>Measurement history · all values in cm</caption><thead><tr><th scope="col">Date</th>{measurementFields.map((field) => <th scope="col" className="text-capitalize" key={field}>{field}</th>)}<th scope="col">Notes</th><th scope="col">Actions</th></tr></thead><tbody>{history(measurements).map((entry) => <tr key={entry.id}><th scope="row">{entry.date}</th>{measurementFields.map((field) => <td key={field}>{number(entry[field])}</td>)}<td className="fitness-notes">{entry.notes || '—'}</td><td><div className="d-flex gap-2"><button className="btn btn-outline-primary btn-sm" type="button" aria-label={`Edit measurements for ${entry.date}`} onClick={() => setEditingMeasurement(entry)}>Edit</button><button className="btn btn-outline-danger btn-sm" type="button" aria-label={`Delete measurements for ${entry.date}`} onClick={() => remove('measurements', entry.id)}>Delete</button></div></td></tr>)}{!measurements.length && <tr><td colSpan={7} className="text-center text-body-secondary py-4">No measurements yet. Add your first entry above.</td></tr>}</tbody></table></div>
        </section>

        <section id="history" role="tabpanel" aria-labelledby="profile-tab-history" tabIndex={0} hidden={activeSection !== 'history'} className="fitness-panel fitness-section mb-4">
          <SectionTitle eyebrow="Consistency over time" title="Weight & progress history" description="Keep dated entries and optional notes. Your trend chart updates after every save." />
          <EntryForm key={`${editingWeight?.id || 'new-weight'}-${settings.weightUnit}-${formVersion}`} title={editingWeight ? 'Edit weight entry' : 'Log weight'} fields={[dateField(), { name: 'weight', label: `Weight (${settings.weightUnit})`, type: 'number', required: true, step: 'any', min: toDisplayWeight(20, settings.weightUnit), max: toDisplayWeight(500, settings.weightUnit) }, notesField]} initialValues={editingWeight ? { ...editingWeight, weight: toDisplayWeight(editingWeight.weight, settings.weightUnit) } : { date: todayDate(), weight: '', notes: '' }} validate={(values) => validateWeight({ ...values, weight: values.weight === '' ? '' : toKilograms(values.weight, settings.weightUnit) }, weights)} onCancel={editingWeight ? () => setEditingWeight(null) : undefined} onSave={(values) => {
            const saved = upsert('weights', normalizeLog({ ...values, id: editingWeight?.id || crypto.randomUUID(), weight: toKilograms(values.weight, settings.weightUnit) }, 'weights'));
            if (saved) setEditingWeight(null);
            return saved;
          }} />
          <div className="table-responsive mt-4"><table className="table fitness-table align-middle"><caption>Weight history · {settings.weightUnit} · changes are relative to the previous dated entry, not the display order</caption><thead><tr><th scope="col">Date</th><th scope="col">Weight ({settings.weightUnit})</th><th scope="col">Change</th><th scope="col">Notes</th><th scope="col">Actions</th></tr></thead><tbody>{history(weights).map((entry) => {
            const index = orderedWeights.findIndex(({ id }) => id === entry.id);
            const difference = index > 0 ? entry.weight - orderedWeights[index - 1].weight : null;
            return <tr key={entry.id}><th scope="row">{entry.date}</th><td className="fw-semibold">{number(toDisplayWeight(entry.weight, settings.weightUnit))}</td><td>{difference == null ? '—' : `${difference > 0 ? '+' : ''}${number(toDisplayWeight(difference, settings.weightUnit))} ${settings.weightUnit}`}</td><td className="fitness-notes">{entry.notes || '—'}</td><td><div className="d-flex gap-2"><button className="btn btn-outline-primary btn-sm" type="button" aria-label={`Edit weight for ${entry.date}`} onClick={() => setEditingWeight(entry)}>Edit</button><button className="btn btn-outline-danger btn-sm" type="button" aria-label={`Delete weight for ${entry.date}`} onClick={() => remove('weights', entry.id)}>Delete</button></div></td></tr>;
          })}{!weights.length && <tr><td colSpan={5} className="text-center text-body-secondary py-4">No weight entries yet. Your first entry starts the history.</td></tr>}</tbody></table></div>
        </section>

        <section id="settings" role="tabpanel" aria-labelledby="profile-tab-settings" tabIndex={0} hidden={activeSection !== 'settings'} className="fitness-panel fitness-section">
          <SectionTitle eyebrow="Make it yours" title="User settings" description="Preferences are applied immediately and saved to your account." />
          <div className="row g-3 mb-4"><div className="col-sm-6"><label className="form-label small fw-semibold" htmlFor="weight-unit">Weight display & input unit</label><select id="weight-unit" className="form-select" value={settings.weightUnit} onChange={(event) => changeSetting('weightUnit', event.target.value)}><option value="kg">Kilograms (kg)</option><option value="lb">Pounds (lb)</option></select><div className="form-text">Saved values stay in kg; measurements stay in cm.</div></div><div className="col-sm-6"><label className="form-label small fw-semibold" htmlFor="history-order">History table order</label><select id="history-order" className="form-select" value={settings.historyOrder} onChange={(event) => changeSetting('historyOrder', event.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></div></div>
          <div className="form-check form-switch mb-4"><input className="form-check-input" type="checkbox" role="switch" id="show-bio" checked={settings.showBio} onChange={(event) => changeSetting('showBio', event.target.checked)} /><label className="form-check-label" htmlFor="show-bio">Show my bio in the profile sidebar</label></div>
          <div className="fitness-demo-tools"><h3 className="h6">Demo data tools</h3><p className="small text-body-secondary">Preview the charts with fictional data, or clear this user’s fitness data. Both actions require confirmation and leave profile details and login credentials untouched.</p><div className="d-flex flex-wrap gap-2"><button className="btn btn-outline-primary btn-sm" type="button" onClick={() => replaceData(true)}>Load sample fitness data</button><button className="btn btn-outline-danger btn-sm" type="button" onClick={() => replaceData(false)}>Clear fitness data</button></div></div>
        </section>
      </div>
    </div>
  );
}
