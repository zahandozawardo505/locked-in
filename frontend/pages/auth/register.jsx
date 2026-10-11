import { useRef, useState } from 'react';
import {
  initialRegistrationValues,
  validateRegistration,
} from '../../js/pages/registration-validation.js';

const fields = [
  { name: 'fullName', label: 'Full name', type: 'text', autoComplete: 'name', maxLength: 100 },
  { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email', maxLength: 254 },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password', maxLength: 128 },
  { name: 'confirmPassword', label: 'Confirm password', type: 'password', autoComplete: 'new-password', maxLength: 128 },
];

export default function Register() {
  const [values, setValues] = useState({ ...initialRegistrationValues });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [successName, setSuccessName] = useState('');
  const inputRefs = useRef({});
  const successRef = useRef(null);
  const errors = validateRegistration(values);

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);

    const firstInvalidField = fields.find(({ name }) => errors[name]);
    if (firstInvalidField) {
      inputRefs.current[firstInvalidField.name]?.focus();
      return;
    }

    setSuccessName(values.fullName.trim());
    // Discard passwords and form data after this in-memory demo submission.
    setValues({ ...initialRegistrationValues });
    setTouched({});
    setSubmitted(false);
    setVisiblePasswords({});
    requestAnimationFrame(() => successRef.current?.focus());
  }

  return (
    <>
      <header className="border-bottom">
        <nav className="container py-3" aria-label="Main navigation">
          <a className="text-decoration-none fw-bold fs-4" href="/">Locked-In</a>
        </nav>
      </header>

      <main className="container py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6">
            <h1 className="h2">Create your account</h1>
            <p className="text-body-secondary">Start your fitness journey with Locked-In.</p>
            <p className="small text-body-secondary">
              Frontend demo only. No account is created and no data is saved.
              Use a sample password, not a real one.
            </p>

            {successName ? (
              <section className="alert alert-success" tabIndex={-1} ref={successRef} aria-labelledby="registration-success">
                <h2 className="h5" id="registration-success">Registration form completed</h2>
                <p>Thanks, {successName}! Your details passed validation. This demo has not created an account or signed you in.</p>
                <button className="btn btn-outline-success" type="button" onClick={() => {
                  setSuccessName('');
                  requestAnimationFrame(() => inputRefs.current.fullName?.focus());
                }}>Try again</button>
              </section>
            ) : (
              <form noValidate onSubmit={handleSubmit}>
                <p className="small">All fields are required.</p>
                {fields.map(({ name, label, type, autoComplete, maxLength }) => {
                  const error = (submitted || touched[name]) ? errors[name] : undefined;
                  const isPassword = type === 'password';

                  return (
                    <div className="mb-3" key={name}>
                      <label className="form-label" htmlFor={name}>{label}</label>
                      <div className={isPassword ? 'input-group has-validation' : undefined}>
                        <input
                          id={name}
                          name={name}
                          ref={(element) => { inputRefs.current[name] = element; }}
                          className={`form-control${error ? ' is-invalid' : ''}`}
                          type={isPassword && visiblePasswords[name] ? 'text' : type}
                          autoComplete={autoComplete}
                          maxLength={maxLength}
                          required
                          value={values[name]}
                          onChange={(event) => setValues({ ...values, [name]: event.target.value })}
                          onBlur={() => setTouched({ ...touched, [name]: true })}
                          aria-invalid={Boolean(error)}
                          aria-describedby={[name === 'password' ? 'password-help' : '', error ? `${name}-error` : ''].filter(Boolean).join(' ') || undefined}
                        />
                        {isPassword && (
                          <button
                            className="btn btn-outline-secondary"
                            type="button"
                            aria-label={`${visiblePasswords[name] ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
                            aria-controls={name}
                            aria-pressed={Boolean(visiblePasswords[name])}
                            onClick={() => setVisiblePasswords({ ...visiblePasswords, [name]: !visiblePasswords[name] })}
                          >
                            {visiblePasswords[name] ? 'Hide' : 'Show'}
                          </button>
                        )}
                        {error && <div className="invalid-feedback" id={`${name}-error`}>{error}</div>}
                      </div>
                      {name === 'password' && (
                        <div className="form-text" id="password-help">
                          Use 8–128 characters with at least one letter and one number, and no spaces.
                        </div>
                      )}
                    </div>
                  );
                })}
                <button className="btn btn-primary w-100" type="submit">Register (demo)</button>
              </form>
            )}

            <p className="small text-body-secondary mt-3">Already have an account? The Login page is coming next.</p>
            <a href="/">Back to home</a>
          </div>
        </div>
      </main>
    </>
  );
}
