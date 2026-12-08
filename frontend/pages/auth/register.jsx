import { useRef, useState } from 'react';
import { initialRegistrationValues, validateRegistration } from '../../js/pages/registration-validation.js';
import { register } from '../../js/api/auth.js';
const fields = [{
  name: 'fullName',
  label: 'Full name',
  type: 'text',
  autoComplete: 'name',
  maxLength: 100
}, {
  name: 'email',
  label: 'Email address',
  type: 'email',
  autoComplete: 'email',
  maxLength: 254
}, {
  name: 'password',
  label: 'Password',
  type: 'password',
  autoComplete: 'new-password',
  maxLength: 128
}, {
  name: 'confirmPassword',
  label: 'Confirm password',
  type: 'password',
  autoComplete: 'new-password',
  maxLength: 128
}];
export default function Register() {
  const [values, setValues] = useState({
    ...initialRegistrationValues
  });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [serverErrors, setServerErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const inputRefs = useRef({});
  const errors = validateRegistration(values);
  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;
    setSubmitted(true);
    setFormError('');
    const firstInvalidField = fields.find(({
      name
    }) => errors[name]);
    if (firstInvalidField) {
      inputRefs.current[firstInvalidField.name]?.focus();
      return;
    }
    setSaving(true);
    try {
      await register(values);
      window.location.assign('/profile');
    } catch (error) {
      setServerErrors(error.errors || {});
      setFormError(error.detail);
      setValues({ ...values, password: '', confirmPassword: '' });
      const field = fields.find(({ name }) => error.errors?.[name]);
      inputRefs.current[field?.name || 'fullName']?.focus();
    } finally {
      setSaving(false);
    }
  }
  return <>

      <main className="container py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6">
            <h1 className="h2">Create your account</h1>
            <p className="text-body-secondary">Start your fitness journey with Locked-In.</p>
            {formError && <div className="alert alert-danger" role="alert">{formError}</div>}
            <form noValidate onSubmit={handleSubmit}>
                <p className="small">All fields are required.</p>
                {fields.map(({
              name,
              label,
              type,
              autoComplete,
              maxLength
            }) => {
              const error = serverErrors[name] || (submitted || touched[name] ? errors[name] : undefined);
              const isPassword = type === 'password';
              return <div className="mb-3" key={name}>
                      <label className="form-label" htmlFor={name}>{label}</label>
                      <div className={isPassword ? 'input-group has-validation' : undefined}>
                        <input id={name} name={name} ref={element => {
                    inputRefs.current[name] = element;
                  }} className={`form-control${error ? ' is-invalid' : ''}`} type={isPassword && visiblePasswords[name] ? 'text' : type} autoComplete={autoComplete} maxLength={maxLength} required value={values[name]} onChange={event => {
                    setValues({ ...values, [name]: event.target.value });
                    setServerErrors({ ...serverErrors, [name]: undefined });
                  }} onBlur={() => setTouched({
                    ...touched,
                    [name]: true
                  })} aria-invalid={Boolean(error)} aria-describedby={[name === 'password' ? 'password-help' : '', error ? `${name}-error` : ''].filter(Boolean).join(' ') || undefined} />
                        {isPassword && <button className="btn btn-outline-secondary" type="button" aria-label={`${visiblePasswords[name] ? 'Hide' : 'Show'} ${label.toLowerCase()}`} aria-controls={name} aria-pressed={Boolean(visiblePasswords[name])} onClick={() => setVisiblePasswords({
                    ...visiblePasswords,
                    [name]: !visiblePasswords[name]
                  })}>
                            {visiblePasswords[name] ? 'Hide' : 'Show'}
                          </button>}
                        {error && <div className="invalid-feedback" id={`${name}-error`}>{error}</div>}
                      </div>
                      {name === 'password' && <div className="form-text" id="password-help">
                          Use 8–128 characters with at least one letter and one number, and no spaces.
                        </div>}
                    </div>;
            })}
                <button className="btn btn-primary w-100" type="submit" disabled={saving}>{saving ? 'Creating your account…' : 'Create account'}</button>
              </form>

            <p className="small mt-3">Already have an account? <a href="/login">Log in</a></p>
            <a className="btn btn-success btn-sm px-3" href="/professionals/apply">Sign up as a professional</a>
          </div>
        </div>
      </main>
    </>;
}
