import { useRef, useState } from 'react';
import { changePassword } from '../js/api/auth.js';
import { emptyPasswordChange, validatePasswordChange } from '../js/pages/demo-passwords.js';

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
    setBusy(true);
    try {
      await changePassword(values);
      setValues({ ...emptyPasswordChange });
      setShowPasswords(false);
      setMessage({ type: 'success', text: 'Password changed. Use your new password next time you log in.' });
      requestAnimationFrame(() => success.current?.focus());
    } catch (error) {
      if (Object.keys(error.errors || {}).length) {
        setErrors(error.errors);
        requestAnimationFrame(() => focusError(error.errors));
      } else {
        setMessage({ type: 'danger', text: `${error.detail} Your password was not changed.` });
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="border-top mt-5 pt-4" aria-labelledby="change-password-title">
      <h2 className="h4" id="change-password-title">Change password</h2>
      <p className="small text-body-secondary" id="password-change-help">New passwords need 8–128 characters, at least one letter and one number, and no spaces.</p>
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
