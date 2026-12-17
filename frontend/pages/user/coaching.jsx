import { useEffect, useState } from 'react';
import '../../css/pages/coaching.css';
import useDemoSession from '../../hooks/useDemoSession.js';
import DemoAccountGate from '../../components/DemoAccountGate.jsx';
import { mySubscriptions, setSubscriptionStatus } from '../../js/api/coaching.js';
import { formatPrice, kindLabel, statusLabel } from '../../js/pages/coaching-helpers.js';

function PlanContent({ plan }) {
  const sections = plan.content?.sections || [];
  if (!sections.length) return <p className="coach-muted mb-0">{plan.professional.fullName} has not added the plan details yet. Ask them in Messages.</p>;
  return (
    <div className="coach-sections">
      {sections.map((section, index) => (
        <section className="coach-section" key={`${section.title}-${index}`}>
          <h4 className="h6">{section.title}</h4>
          {section.items.length ? <ol>{section.items.map((item, i) => <li key={i}>{item}</li>)}</ol> : <p className="coach-meta mb-0">Rest or free day</p>}
        </section>
      ))}
    </div>
  );
}

function CoachingBody({ session }) {
  const [subs, setSubs] = useState(null);
  const [error, setError] = useState('');
  const load = () => mySubscriptions().then(setSubs).catch((err) => setError(err.detail));
  useEffect(() => { load(); }, []);

  async function cancel(sub) {
    if (!confirm(`Cancel your subscription to ${sub.plan.title}?`)) return;
    try {
      await setSubscriptionStatus(sub.id, 'cancelled');
      window.showToast?.('Subscription cancelled.');
      load();
    } catch (err) {
      window.showToast?.(err.detail, 'danger');
    }
  }

  if (session.role === 'professional') {
    return <div className="coach-panel coach-empty">Your plans and subscribers are in the <a href="/professionals/dashboard">Pro Portal</a>.</div>;
  }
  if (error) return <p className="text-danger" role="alert">{error}</p>;
  if (!subs) return <p role="status">Loading your coaching…</p>;
  const open = subs.filter((sub) => ['active', 'pending'].includes(sub.status));
  const past = subs.filter((sub) => !['active', 'pending'].includes(sub.status));
  if (!subs.length) {
    return (
      <div className="coach-panel coach-empty">
        <p className="mb-3">You have no coaching plans yet. Pick a coach or nutritionist and subscribe to one of their plans.</p>
        <div className="d-flex gap-2 justify-content-center flex-wrap"><a className="btn-li-primary" href="/coaches">Browse coaches</a><a className="btn-li-outline" href="/nutritionists">Browse nutritionists</a></div>
      </div>
    );
  }
  return (
    <>
      {open.map((sub) => (
        <article className="coach-panel" key={sub.id}>
          <div className="d-flex flex-wrap justify-content-between gap-3 mb-3">
            <div>
              <div className="d-flex gap-2 align-items-center mb-1">
                <span className="coach-tag">{kindLabel(sub.plan.kind)}</span>
                <span className={`coach-status ${sub.status}`}>{statusLabel(sub.status)}</span>
              </div>
              <h2 className="h5 mb-1">{sub.plan.title}</h2>
              <p className="coach-meta mb-0">
                With <a href={`/professionals/details?id=${sub.plan.professional.id}`}>{sub.plan.professional.fullName}</a> · {formatPrice(sub.plan.price, sub.plan.billing)} · requested {sub.createdAt.slice(0, 10)}
              </p>
            </div>
            <div className="d-flex gap-2 align-items-start">
              <a className="btn-li-outline btn-sm" href={`/messages?with=${sub.plan.professional.id}`}><i className="bi bi-chat-dots me-1" aria-hidden="true" />Message</a>
              <button type="button" className="btn-li-ghost btn-sm" onClick={() => cancel(sub)}>{sub.status === 'pending' ? 'Withdraw' : 'Cancel'}</button>
            </div>
          </div>
          {sub.goal && <p className="coach-muted">Your goal: {sub.goal}</p>}
          {sub.status === 'active' ? <PlanContent plan={sub.plan} /> : <p className="coach-muted mb-0">{sub.plan.professional.fullName} has not replied yet. The plan opens here once they accept.</p>}
        </article>
      ))}
      {past.length > 0 && (
        <section className="coach-panel">
          <h2 className="h6 mb-3">Past requests</h2>
          <ul className="list-unstyled mb-0 d-grid gap-2">
            {past.map((sub) => (
              <li key={sub.id} className="d-flex flex-wrap gap-2 align-items-center">
                <span className={`coach-status ${sub.status}`}>{statusLabel(sub.status)}</span>
                <span>{sub.plan.title}</span><span className="coach-meta">with {sub.plan.professional.fullName}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export default function Coaching() {
  const session = useDemoSession();
  return (
    <DemoAccountGate session={session}>
      <main className="container coach-page">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
          <div>
            <h1 className="h3 mb-1">My coaching</h1>
            <p className="coach-muted mb-0">Your subscriptions, the workout and meal plans your professionals wrote for you</p>
          </div>
          <a className="btn-li-outline" href="/messages"><i className="bi bi-chat-dots me-1" aria-hidden="true" />Messages</a>
        </div>
        {session && <CoachingBody session={session} />}
      </main>
    </DemoAccountGate>
  );
}
