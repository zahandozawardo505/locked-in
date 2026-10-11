import { useState } from 'react';
import Navbar from '../../components/Navbar.jsx';
import { demoProfiles } from '../../js/pages/demo-profiles.js';
import { loadDemoProfile } from '../../js/pages/profile-editing.js';

const fitnessSections = [
  { title: 'Fitness goals', description: 'No fitness goals added yet. Goal setting will be available on a separate page.' },
  { title: 'Body measurements', description: 'No measurements recorded yet. Height, weight, and other measurements will be added later.' },
  { title: 'Weight and progress history', description: 'No progress recorded yet. History and charts will be available on a separate page.' },
];

export default function Profile() {
  const [profileId, setProfileId] = useState(() => new URLSearchParams(window.location.search).get('id') ?? demoProfiles[0].id);
  const profile = loadDemoProfile(profileId);

  return (
    <>
      <Navbar />
      <main className="container py-5">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
          <h1 className="h2 mb-0">User profile</h1>
          {profile && <a className="btn btn-outline-primary" href={`edit-profile.html?id=${encodeURIComponent(profileId)}`}>Edit profile</a>}
        </div>
        <p className="small text-body-secondary">Use Edit profile to update this sample user’s details.</p>

        <section className="border rounded p-3 mb-4" aria-labelledby="demo-profile-title">
          <h2 className="h6" id="demo-profile-title">Sample profile preview</h2>
          <p className="small text-body-secondary" id="demo-profile-help">
            Frontend demo only. These are fictional details, not a signed-in user’s
            account. Switching profiles does not log you in. Saved edits stay in
            this browser tab until it closes, without a database.
          </p>
          <label className="form-label" htmlFor="demo-profile">Choose a test user</label>
          <select
            className="form-select"
            id="demo-profile"
            value={profileId}
            aria-describedby="demo-profile-help"
            onChange={(event) => {
              setProfileId(event.target.value);
              window.history.replaceState(null, '', `profile.html?id=${encodeURIComponent(event.target.value)}`);
            }}
          >
            {!profile && <option value={profileId}>Unknown sample profile</option>}
            {demoProfiles.map(({ id }) => <option key={id} value={id}>{loadDemoProfile(id).fullName}</option>)}
          </select>
        </section>

        {profile ? (
          <section className="card mb-4" aria-labelledby="profile-details-title">
            <div className="card-body">
              <div className="d-flex align-items-center gap-3 mb-3">
                <i className="bi bi-person-circle fs-1 text-secondary" aria-hidden="true" />
                <div>
                  <h2 className="h4 mb-1" id="profile-details-title">{profile.fullName}</h2>
                  <span className="badge text-bg-secondary">Sample member</span>
                </div>
              </div>
              <dl className="row mb-0">
                <dt className="col-sm-4">Email address</dt>
                <dd className="col-sm-8 text-break">{profile.email}</dd>
                <dt className="col-sm-4">Member since</dt>
                <dd className="col-sm-8">{profile.memberSince} (sample)</dd>
                <dt className="col-sm-4">Activity level</dt>
                <dd className="col-sm-8">{profile.activityLevel || 'Not provided'}</dd>
                <dt className="col-sm-4">About me</dt>
                <dd className="col-sm-8">{profile.bio || 'No bio added yet.'}</dd>
              </dl>
            </div>
          </section>
        ) : (
          <p className="alert alert-warning" role="alert">Sample profile not found. Please choose a test user above.</p>
        )}

        <section className="mb-4" aria-labelledby="fitness-overview-title">
          <h2 className="h4 mb-3" id="fitness-overview-title">Fitness information</h2>
          <div className="row g-3">
            {fitnessSections.map(({ title, description }) => (
              <div className="col-12 col-lg-4" key={title}>
                <div className="card h-100">
                  <div className="card-body">
                    <h3 className="h6">{title}</h3>
                    <p className="small text-body-secondary mb-0">{description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
        <a href="/">Back to home</a>
      </main>
    </>
  );
}
