import Navbar from '../../components/Navbar.jsx';
import useDemoSession from '../../hooks/useDemoSession.js';
import DemoAccountGate from '../../components/DemoAccountGate.jsx';
import LogoutButton from '../../components/LogoutButton.jsx';
import { loadDemoProfile } from '../../js/pages/profile-editing.js';
import FitnessDashboard from '../../components/fitness/FitnessDashboard.jsx';
import '../../css/pages/profile-dashboard.css';

export default function Profile() {
  const session = useDemoSession();
  const profile = session ? loadDemoProfile(session.profileId) : null;

  return (
    <>
      <Navbar />
      <DemoAccountGate session={session}>
      <main className="profile-dashboard py-4 py-lg-5"><div className="container">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
          <div><div className="fitness-eyebrow">LOCKED-IN · YOUR FITNESS SPACE</div><h1 className="h2 mb-0 fw-bold">Profile & fitness dashboard</h1></div>
          <a href="#history" className="btn btn-primary"><i className="bi bi-plus-lg me-2" aria-hidden="true" />Log weight</a>
        </div>

        <section className="fitness-panel mb-4" aria-labelledby="demo-profile-title">
          <h2 className="h6" id="demo-profile-title">Your demo account</h2>
          <p className="small text-body-secondary" id="demo-profile-help">
            Logged in as {session?.fullName}. This is a frontend-only test account,
            not secure authentication. Use fictional details only. Profile and fitness changes stay in
            this browser tab until it closes, without a database. Charts begin empty;
            use “Load sample fitness data” in Settings to preview them. To switch
            accounts, log out and log in with another test account.
          </p>
        </section>

        {profile ? <FitnessDashboard key={profile.id} profile={profile} /> : (
          <p className="alert alert-warning" role="alert">Demo profile not found. Please log in again.</p>
        )}

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mt-4">
          <a href="/">Back to home</a>
          <LogoutButton label="Log out / Switch account" />
        </div>
      </div></main>
      </DemoAccountGate>
    </>
  );
}
