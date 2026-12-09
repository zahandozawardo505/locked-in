import { useRef, useState } from 'react';
import { activityLevels, loadDemoProfile, validateProfile } from '../../js/pages/profile-editing.js';
import { updateProfile } from '../../js/api/auth.js';
import useDemoSession from '../../hooks/useDemoSession.js';
import DemoAccountGate from '../../components/DemoAccountGate.jsx';
import { notifySessionChanged } from '../../js/pages/demo-session.js';
import ChangePasswordForm from '../../components/ChangePasswordForm.jsx';
import ProfilePictureUpload from '../../components/ProfilePictureUpload.jsx';
const fields = [{
  name: 'fullName',
  label: 'Full name',
  type: 'text',
  maxLength: 100,
  autoComplete: 'name',
  required: true
}, {
  name: 'email',
  label: 'Email address',
  type: 'email',
  maxLength: 254,
  autoComplete: 'email',
  required: true
}, {
  name: 'bio',
  label: 'About me',
  maxLength: 500
}, {
  name: 'activityLevel',
  label: 'Activity level'
}];
export default function EditProfile() {
  const session = useDemoSession();
  return <DemoAccountGate session={session}>{session && <EditProfileForm key={session.profileId} profileId={session.profileId} />}</DemoAccountGate>;
}
function EditProfileForm({
  profileId
}) {
  const [savedProfile, setSavedProfile] = useState(() => loadDemoProfile(profileId));
  const [values, setValues] = useState(() => savedProfile ? {
    ...savedProfile
  } : null);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState(null);
  const inputRefs = useRef({});
  const profileHref = '/profile';
  const errors = values ? validateProfile(values) : {};
  const dirty = values && fields.some(({
    name
  }) => values[name] !== savedProfile[name]) || Boolean(values && (values.profilePicture || '') !== (savedProfile.profilePicture || ''));
  const [pictureBusy, setPictureBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  async function handleSubmit(event) {
    event.preventDefault();
    if (saving || pictureBusy) return;
    setSubmitted(true);
    setMessage(null);
    const invalid = fields.find(({
      name
    }) => errors[name]);
    if (invalid) {
      inputRefs.current[invalid.name]?.focus();
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ fullName: values.fullName, email: values.email, bio: values.bio, activityLevel: values.activityLevel, profilePicture: values.profilePicture || '' });
    } catch (error) {
      setServerErrors(error.errors || {});
      setMessage({ type: 'danger', text: `${error.detail} Your changes are still in the form.` });
      return;
    } finally {
      setSaving(false);
    }
    setServerErrors({});
    const updated = loadDemoProfile(profileId);
    setSavedProfile(updated);
    setValues({
      ...updated
    });
    setTouched({});
    setSubmitted(false);
    setMessage({
      type: 'success',
      text: 'Profile saved. View your profile to see the changes.'
    });
    notifySessionChanged();
  }
  function resetForm() {
    setValues({
      ...savedProfile
    });
    setTouched({});
    setSubmitted(false);
    setMessage(null);
  }
  return <>
      <main className="container py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6">
            <h1 className="h2">Edit profile</h1>
            <p className="small text-body-secondary">
              Changes are saved to your account. Your email is also your login.
            </p>
            {values ? <>
                <p>Editing profile: <strong>{savedProfile.fullName}</strong></p>
                {message && <div className={`alert alert-${message.type}`} role={message.type === 'danger' ? 'alert' : 'status'}>{message.text}</div>}
                <form noValidate onSubmit={handleSubmit}>
                  <p className="small">Name and email are required. Other fields are optional.</p>
                  <ProfilePictureUpload id="member-picture" value={values.profilePicture} emptyValue="" disabled={saving} onBusyChange={setPictureBusy}
                    onChange={picture => { setValues(current => ({ ...current, profilePicture: picture })); setMessage(null); setServerErrors(current => ({ ...current, profilePicture: '' })); }}
                    helpText="JPEG, PNG, or WebP · up to 2 MB. Images are resized to 512 pixels. Preview your photo, then select Save changes to save it to your account." />
                  {serverErrors.profilePicture && <p className="text-danger small" role="alert">{serverErrors.profilePicture}</p>}
                  {fields.map(({
                name,
                label,
                type,
                maxLength,
                autoComplete,
                required
              }) => {
                const error = serverErrors[name] || (submitted || touched[name] ? errors[name] : undefined);
                const props = {
                  id: name,
                  name,
                  ref: element => {
                    inputRefs.current[name] = element;
                  },
                  className: `${name === 'activityLevel' ? 'form-select' : 'form-control'}${error ? ' is-invalid' : ''}`,
                  value: values[name],
                  onChange: event => {
                    setValues({
                      ...values,
                      [name]: event.target.value
                    });
                    setMessage(null);
                  },
                  onBlur: () => setTouched({
                    ...touched,
                    [name]: true
                  }),
                  'aria-invalid': Boolean(error),
                  'aria-describedby': [name === 'bio' ? 'bio-help' : '', error ? `${name}-error` : ''].filter(Boolean).join(' ') || undefined
                };
                return <div className="mb-3" key={name}>
                        <label className="form-label" htmlFor={name}>{label}{required ? ' (required)' : ''}</label>
                        {name === 'activityLevel' ? <select {...props}>
                            <option value="">Not provided</option>
                            {activityLevels.map(level => <option key={level} value={level}>{level}</option>)}
                          </select> : name === 'bio' ? <textarea {...props} rows={4} maxLength={maxLength} /> : <input {...props} type={type} maxLength={maxLength} autoComplete={autoComplete} required={required} />}
                        {error && <div className="invalid-feedback" id={`${name}-error`}>{error}</div>}
                        {name === 'bio' && <div className="form-text" id="bio-help">{values.bio.length}/500 characters</div>}
                      </div>;
              })}
                  <div className="d-flex gap-2 flex-wrap">
                    <button className="btn btn-primary" type="submit" disabled={saving || pictureBusy}>{saving ? 'Saving…' : 'Save changes'}</button>
                    <button className="btn btn-outline-secondary" type="button" onClick={resetForm} disabled={!dirty || saving || pictureBusy}>Reset unsaved changes</button>
                    <a className="btn btn-outline-secondary" href={profileHref} onClick={event => {
                  if (dirty && !window.confirm('Discard unsaved changes and return to your profile?')) event.preventDefault();
                }}>Cancel / view profile</a>
                  </div>
                </form>
                <ChangePasswordForm profileId={profileId} />
              </> : <p className="alert alert-warning" role="alert">Sample profile not found. Choose a test user on the profile page.</p>}
            {!values && <a className="d-inline-block mt-3" href="/profile">Back to profiles</a>}
          </div>
        </div>
      </main>
    </>;
}
