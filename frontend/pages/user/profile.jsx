import useDemoSession from '../../hooks/useDemoSession.js';
import DemoAccountGate from '../../components/DemoAccountGate.jsx';
import LogoutButton from '../../components/LogoutButton.jsx';
import { loadDemoProfile } from '../../js/pages/profile-editing.js';
import FitnessDashboard from '../../components/fitness/FitnessDashboard.jsx';
import '../../css/pages/profile-dashboard.css';
export default function Profile() {
  const session = useDemoSession();
  const profile = session ? loadDemoProfile(session.profileId) : null;
  return <>
      <DemoAccountGate session={session}>
      <main className="profile-dashboard py-4 py-lg-5"><div className="container">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
          <div><div className="fitness-eyebrow">LOCKED-IN · YOUR FITNESS SPACE</div><h1 className="h2 mb-0 fw-bold">Profile & fitness dashboard</h1></div>
          <a href="#history" className="btn btn-primary"><i className="bi bi-plus-lg me-2" aria-hidden="true" />Log weight</a>
        </div>

        {profile ? <FitnessDashboard key={profile.id} profile={profile} /> : <p className="alert alert-warning" role="alert">Demo profile not found. Please log in again.</p>}

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mt-4">
          <a href="/">Back to home</a>
          <LogoutButton label="Log out / Switch account" />
        </div>
      </div></main>
      </DemoAccountGate>
    </>;
}
