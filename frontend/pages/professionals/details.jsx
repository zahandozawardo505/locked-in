import { useEffect, useState } from 'react';
import '../../css/pages/coaching.css';
import useDemoSession from '../../hooks/useDemoSession.js';
import { professionalProfile, subscribe } from '../../js/api/coaching.js';
import { formatPrice, kindLabel, statusLabel } from '../../js/pages/coaching-helpers.js';

const initials = (name = '') => name.split(' ').filter(Boolean).map((part) => part[0]).join('').slice(0, 2).toUpperCase();

export default function ProfessionalDetails() {
  const session = useDemoSession();
  const id = new URLSearchParams(window.location.search).get('id');
  const [pro, setPro] = useState(null);
  const [error, setError] = useState('');
  const [choosing, setChoosing] = useState(null);
  const [form, setForm] = useState({ goal: '', note: '' });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');

  const load = () => professionalProfile(id).then(setPro).catch((err) => setError(err.status === 404 ? 'This professional could not be found.' : err.detail));
  useEffect(() => { if (id) load(); else setError('No professional was chosen.'); }, [id]);

  async function handleSubscribe(event) {
    event.preventDefault();
    setBusy(true);
    setFormError('');
    try {
      await subscribe(choosing.id, form.goal, form.note);
      window.showToast?.('Request sent. You can message the professional while they review it.');
      setChoosing(null);
      setForm({ goal: '', note: '' });
      await load();
    } catch (err) {
      setFormError(err.detail);
    } finally {
      setBusy(false);
    }
  }

  if (error) return <main className="container coach-page"><h1 className="h3">Professional</h1><p className="coach-muted">{error}</p><a href="/coaches">Back to coaches</a></main>;
  if (!pro) return <main className="container coach-page" role="status">Loading profile…</main>;
  const directory = pro.professionalType === 'Sports Nutritionist' ? ['/nutritionists', 'Nutritionists'] : ['/coaches', 'Coaches'];
  const canSubscribe = session?.role === 'member';
  const hasOpen = pro.plans.some((plan) => ['pending', 'active'].includes(plan.mySubscription));

  return (
    <main className="container coach-page">
      <nav className="coach-crumbs" aria-label="Breadcrumb"><a href={directory[0]}>{directory[1]}</a><i className="bi bi-chevron-right" aria-hidden="true" /><span>{pro.fullName}</span></nav>
      <section className="coach-panel d-flex flex-wrap gap-3 align-items-start">
        <div className="coach-avatar" aria-hidden="true">{initials(pro.fullName)}</div>
        <div className="flex-grow-1" style={{ minWidth: 240 }}>
          <h1 className="coach-name-heading mb-1">{pro.fullName}</h1>
          <div className="d-flex flex-wrap gap-2 mb-2">
            <span className="coach-tag">{pro.professionalType || 'Professional'}</span>
            {pro.verified ? <span className="coach-tag"><i className="bi bi-patch-check" aria-hidden="true" />Verified by Locked-In</span> : <span className="coach-tag">Not verified yet</span>}
            {pro.experience && <span className="coach-tag">{pro.experience} experience</span>}
          </div>
          {pro.bio && <p className="coach-muted mb-1">{pro.bio}</p>}
          {pro.specialties && <p className="coach-meta mb-0">Specialties: {pro.specialties}</p>}
        </div>
        {hasOpen && <a className="btn-li-outline" href={`/messages?with=${pro.id}`}><i className="bi bi-chat-dots me-1" aria-hidden="true" />Message</a>}
      </section>

      <h2 className="h5 mt-4 mb-3">Plans</h2>
      {pro.plans.length === 0 ? <div className="coach-panel coach-empty">{pro.fullName} has not published any plans yet.</div> : (
        <div className="row g-3">
          {pro.plans.map((plan) => (
            <div className="col-md-6 col-lg-4" key={plan.id}>
              <article className={`coach-plan${plan.featured ? ' featured' : ''}`}>
                <div className="d-flex justify-content-between align-items-center gap-2">
                  <span className="coach-tag">{kindLabel(plan.kind)}</span>
                  {plan.mySubscription && <span className={`coach-status ${plan.mySubscription}`}>{statusLabel(plan.mySubscription)}</span>}
                </div>
                <h3 className="h5 mb-0">{plan.title}</h3>
                <div className="coach-plan-price">{formatPrice(plan.price, plan.billing)}</div>
                {plan.description && <p className="coach-muted mb-0">{plan.description}</p>}
                {plan.includes.length > 0 && <ul>{plan.includes.map((item) => <li key={item}><i className="bi bi-check2" aria-hidden="true" />{item}</li>)}</ul>}
                <div className="mt-auto pt-2">
                  {!session ? <a className="btn-li-primary w-100 justify-content-center" href="/login">Log in to subscribe</a>
                    : !canSubscribe ? <p className="coach-meta mb-0">Only member accounts can subscribe.</p>
                    : ['pending', 'active'].includes(plan.mySubscription) ? <a className="btn-li-outline w-100 justify-content-center" href="/coaching">Open my coaching</a>
                    : <button type="button" className="btn-li-primary w-100 justify-content-center" onClick={() => { setChoosing(plan); setFormError(''); }}>Subscribe</button>}
                </div>
              </article>
            </div>
          ))}
        </div>
      )}

      {choosing && (
        <div className="modal d-block" role="dialog" aria-modal="true" aria-labelledby="subscribe-title" style={{ background: 'rgba(0,0,0,.6)' }} onKeyDown={(e) => e.key === 'Escape' && setChoosing(null)}>
          <div className="modal-dialog modal-dialog-centered">
            <form className="modal-content coach-panel" onSubmit={handleSubscribe}>
              <h2 className="h5" id="subscribe-title">Subscribe to {choosing.title}</h2>
              <p className="coach-muted">{formatPrice(choosing.price, choosing.billing)} · {pro.fullName} reviews your request before it starts. No payment is taken on this site.</p>
              <label className="form-label" htmlFor="sub-goal">Your goal</label>
              <input id="sub-goal" className="form-control-li mb-3" maxLength={200} value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })} placeholder="For example: lose 5 kg by summer" autoFocus />
              <label className="form-label" htmlFor="sub-note">Note for {pro.fullName.split(' ')[0]}</label>
              <textarea id="sub-note" className="form-control-li mb-3" rows={3} maxLength={1000} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Injuries, schedule, experience" />
              {formError && <p className="text-danger small" role="alert">{formError}</p>}
              <div className="d-flex gap-2 justify-content-end">
                <button type="button" className="btn-li-ghost" onClick={() => setChoosing(null)}>Cancel</button>
                <button type="submit" className="btn-li-primary" disabled={busy}>{busy ? 'Sending…' : 'Send request'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
