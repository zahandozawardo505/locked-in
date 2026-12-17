import { useEffect, useState } from 'react';
import '../css/pages/coaching.css';
import { listProfessionals } from '../js/api/coaching.js';
import { formatPrice } from '../js/pages/coaching-helpers.js';

const initials = (name = '') => name.split(' ').filter(Boolean).map((part) => part[0]).join('').slice(0, 2).toUpperCase();

/** Professionals who signed up on Locked-In. Members open a profile to subscribe to a plan. */
export default function ProfessionalDirectory({ types, label }) {
  const [people, setPeople] = useState(null);
  useEffect(() => {
    listProfessionals().then((list) => setPeople(list.filter((person) => types.includes(person.professionalType)))).catch(() => setPeople([]));
  }, []);
  if (!people?.length) return null;
  return (
    <section className="mb-5" aria-labelledby="registered-heading">
      <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-3">
        <div>
          <h2 className="h5 mb-1" id="registered-heading">{label} on Locked-In</h2>
          <p className="coach-muted mb-0">Open a profile to see their plans and subscribe</p>
        </div>
        <span className="coach-meta">{people.length} registered</span>
      </div>
      <div className="row g-3">
        {people.map((person) => (
          <div className="col-md-6 col-lg-4" key={person.id}>
            <a className="coach-plan text-decoration-none" href={`/professionals/details?id=${person.id}`}>
              <div className="d-flex gap-3 align-items-center">
                <span className="coach-avatar sm" aria-hidden="true">{initials(person.fullName)}</span>
                <div className="d-grid">
                  <span className="msg-thread-name">{person.fullName}</span>
                  <span className="coach-meta">{person.professionalType}{person.verified ? ' · Verified' : ''}</span>
                </div>
              </div>
              {person.bio && <p className="coach-muted mb-0">{person.bio}</p>}
              <div className="d-flex justify-content-between mt-auto coach-meta">
                <span>{person.planCount ? `${person.planCount} plan${person.planCount === 1 ? '' : 's'}` : 'No plans yet'}</span>
                {person.fromPrice !== null && <span>From {formatPrice(person.fromPrice)}</span>}
              </div>
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
