import '../../css/pages/coaching.css';

const features = [
  ['graph-up', 'Progress tracker', 'Weight, body measurements and goals with trend charts on your profile.'],
  ['activity', 'Workouts', 'An exercise catalogue, ready routines and your own, a live session logger with a rest timer, history and personal records.'],
  ['egg-fried', 'Nutrition', 'BMI, BMR and calorie targets, macro goals and a daily food diary.'],
  ['person-workspace', 'Coaching', 'Coaches and nutritionists publish workout and meal plans. Members subscribe and see the plan once accepted.'],
  ['chat-dots', 'Messages', 'Private chat between a member and their professional, with PDF and image sharing.'],
  ['people', 'Community', 'Posts, likes, comments, member profiles and reports that go to the moderators.'],
];

const team = [
  ['Marwan Mohamed', 'Team leader', 'Professionals, coaching plans, subscriptions and messaging, backend setup, security, documents'],
  ['Abdelrahman Yasser', 'Accounts and dashboard', 'Registration, login, profile, goals, measurements, weight history, navigation bar, demo data'],
  ['Mohamed Mohanad', 'Workouts', 'Exercise catalogue, routines, custom routines, live sessions, history and records'],
  ['Adham Mohamed', 'Nutrition', 'BMI and calorie calculators, macro targets, food diary, meal-plan viewing'],
  ['Youssef Sherif', 'Community and admin', 'Posts, moderation, reports, member profiles, user management, site settings'],
];

const initials = (name) => name.split(' ').map((part) => part[0]).join('').slice(0, 2);

export default function About() {
  return (
    <main className="container coach-page">
      <section className="mb-5" style={{ maxWidth: 760 }}>
        <h1 className="mb-3">About Locked-In</h1>
        <p className="coach-muted" style={{ fontSize: 'var(--fs-md)' }}>
          Locked-In is one place to train, eat well and work with a coach. Members track their body and workouts, plan meals,
          and subscribe to coaches and nutritionists who write their plans and answer their questions.
        </p>
        <div className="d-flex gap-2 flex-wrap mt-4">
          <a className="btn-li-primary" href="/register">Create an account</a>
          <a className="btn-li-outline" href="/coaches">Browse coaches</a>
        </div>
      </section>

      <h2 className="h5 mb-3">What you can do</h2>
      <div className="row g-3 mb-5">
        {features.map(([icon, title, text]) => (
          <div className="col-md-6 col-lg-4" key={title}>
            <article className="coach-plan">
              <i className={`bi bi-${icon}`} style={{ fontSize: 20, color: 'var(--color-text-secondary)' }} aria-hidden="true" />
              <h3 className="h6 mb-0">{title}</h3>
              <p className="coach-muted mb-0">{text}</p>
            </article>
          </div>
        ))}
      </div>

      <h2 className="h5 mb-1">The team</h2>
      <p className="coach-muted mb-3">A university software engineering project, supervised by Dr. Mohamed Shalaby</p>
      <div className="coach-panel p-0 mb-5">
        {team.map(([name, role, work], index) => (
          <div className="d-flex gap-3 align-items-start p-3" key={name} style={index ? { borderTop: '1px solid var(--color-border)' } : undefined}>
            <span className="coach-avatar sm" aria-hidden="true">{initials(name)}</span>
            <div>
              <div className="msg-thread-name">{name} <span className="coach-meta">· {role}</span></div>
              <div className="coach-muted">{work}</div>
            </div>
          </div>
        ))}
      </div>

      <h2 className="h5 mb-2">How it is built</h2>
      <p className="coach-muted mb-0" style={{ maxWidth: 760 }}>
        React 18 with Vite and Bootstrap 5 in the browser, and a Django 5 REST API with a SQLite database on the server.
        Accounts use secure session cookies with CSRF protection. Locked-In takes no payments, and health numbers are estimates, not medical advice.
      </p>
    </main>
  );
}
