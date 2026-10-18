import { useRef, useState } from 'react';
import { demoAccounts } from '../js/pages/demo-accounts.js';
import { findProfessionalAccount } from '../js/pages/professional-accounts.js';
import { getDemoProfile } from '../js/pages/demo-profiles.js';
import { changeDemoPassword, emptyPasswordChange, validatePasswordChange } from '../js/pages/demo-passwords.js';

const fields = [
  ['currentPassword', 'Current password', 'current-password'],
  ['newPassword', 'New password', 'new-password'],
  ['confirmPassword', 'Confirm new password', 'new-password'],
];

export default function ChangePasswordForm({ profileId }) {
  const [values, setValues] = useState({ ...emptyPasswordChange });
  const [errors, setErrors] = useState({});
  const [showPasswords, setShowPasswords] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const inputs = useRef({});
  const success = useRef(null);

  function focusError(nextErrors) {
    const invalid = fields.find(([name]) => nextErrors[name]);
    if (invalid) inputs.current[invalid[0]]?.focus();
  }

  function clear() {
    setValues({ ...emptyPasswordChange });
    setErrors({});
    setShowPasswords(false);
    setMessage(null);
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const nextErrors = validatePasswordChange(values);
    setErrors(nextErrors);
    setMessage(null);
    if (Object.keys(nextErrors).length) { focusError(nextErrors); return; }
    // Resolve the original login identity, not the editable profile email.
    const profile = getDemoProfile(profileId);
    const account = demoAccounts.find(({ email }) => email === profile?.email) || findProfessionalAccount(profile.email);
    setBusy(true);
    try {
      const result = await changeDemoPassword(account, values);
      if (!result.ok) {
        setErrors(result.errors);
        requestAnimationFrame(() => focusError(result.errors));
        return;
      }
      setValues({ ...emptyPasswordChange });
      setShowPasswords(false);
      setMessage({ type: 'success', text: 'Password changed. Use your new password for demo login in this browser tab. Your existing session remains logged in.' });
      requestAnimationFrame(() => success.current?.focus());
    } catch {
      setMessage({ type: 'danger', text: 'Could not change the password. Browser-tab storage may be blocked or full, or secure browser cryptography is unavailable. Nothing was saved.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="border-top mt-5 pt-4" aria-labelledby="change-password-title">
      <h2 className="h4" id="change-password-title">Change password</h2>
      <p className="small text-body-secondary" id="password-change-help">Demo only—use a sample password, not a real one. Changes last for this browser-tab session. New passwords need 8–128 characters, at least one letter and one number, and no spaces.</p>
      {message && <div ref={success} tabIndex={-1} className={`alert alert-${message.type}`} role={message.type === 'success' ? 'status' : 'alert'}>{message.text}</div>}
      <form noValidate onSubmit={submit} aria-label="Change password" aria-busy={busy}>
        <fieldset disabled={busy}>
          <legend className="visually-hidden">Current and new password</legend>
          {fields.map(([name, label, autoComplete]) => (
            <div className="mb-3" key={name}>
              <label className="form-label" htmlFor={`change-${name}`}>{label}</label>
              <input
                className={`form-control${errors[name] ? ' is-invalid' : ''}`}
                id={`change-${name}`} name={name} type={showPasswords ? 'text' : 'password'}
                autoComplete={autoComplete} maxLength={128} required value={values[name]}
                ref={(element) => { inputs.current[name] = element; }}
                aria-invalid={Boolean(errors[name])}
                aria-describedby={errors[name] ? `change-${name}-error password-change-help` : 'password-change-help'}
                onChange={(event) => { setValues({ ...values, [name]: event.target.value }); setMessage(null); }}
              />
              {errors[name] && <div className="invalid-feedback" id={`change-${name}-error`}>{errors[name]}</div>}
            </div>
          ))}
          <div className="form-check mb-3"><input className="form-check-input" id="show-change-passwords" type="checkbox" checked={showPasswords} onChange={(event) => setShowPasswords(event.target.checked)} /><label className="form-check-label" htmlFor="show-change-passwords">Show passwords</label></div>
          <div className="d-flex flex-wrap gap-2"><button className="btn btn-primary" type="submit">{busy ? 'Changing password…' : 'Change password'}</button><button className="btn btn-outline-secondary" type="button" onClick={clear}>Clear password fields</button></div>
        </fieldset>
      </form>
    </section>
  );
}
