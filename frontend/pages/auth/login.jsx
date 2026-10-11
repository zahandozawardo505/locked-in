import { useRef, useState } from 'react';
import Navbar from '../../components/Navbar.jsx';
import { initialLoginValues, validateLogin } from '../../js/pages/login-validation.js';
import { authenticateDemoAccount, demoAccounts } from '../../js/pages/demo-accounts.js';

const fields = [
  { name: 'email', label: 'Email address', type: 'email', autoComplete: 'username', maxLength: 254 },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password', maxLength: 128 },
];

export default function Login() {
  const [values, setValues] = useState({ ...initialLoginValues });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [demoUser, setDemoUser] = useState(null);
  const [loginError, setLoginError] = useState('');
  const inputRefs = useRef({});
  const successRef = useRef(null);
  const errors = validateLogin(values);

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    setLoginError('');

    const firstInvalidField = fields.find(({ name }) => errors[name]);
    if (firstInvalidField) {
      inputRefs.current[firstInvalidField.name]?.focus();
      return;
    }

    const account = authenticateDemoAccount(values);
    if (!account) {
      setLoginError('Incorrect email or password. Use one of the test accounts below.');
      setValues({ ...values, password: '' });
      setShowPassword(false);
      inputRefs.current.password?.focus();
      return;
    }

    // Mock credential check only; no network request or persistent session.
    setValues({ ...initialLoginValues });
    setTouched({});
    setSubmitted(false);
    setShowPassword(false);
    setDemoUser(account);
    requestAnimationFrame(() => successRef.current?.focus());
  }

  function resetDemo() {
    setDemoUser(null);
    setLoginError('');
    requestAnimationFrame(() => inputRefs.current.email?.focus());
  }

  return (
    <>
      <Navbar />

      <main className="container py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6">
            <h1 className="h2">Log in</h1>
            <p className="text-body-secondary">Welcome back to Locked-In.</p>
            <p className="small text-body-secondary">
              Frontend demo only. Use a test account below to try logging in.
              These credentials are public and checked only in your browser, not by
              a server. No persistent session is created. Do not use a real password.
            </p>

            {demoUser ? (
              <section className="alert alert-success" tabIndex={-1} ref={successRef} aria-labelledby="login-success">
                <h2 className="h5" id="login-success">Demo login successful</h2>
                <p>Welcome, {demoUser.fullName}! The test credentials matched. This is not secure authentication and no persistent session was created.</p>
                <button className="btn btn-outline-success" type="button" onClick={resetDemo}>Log out (demo)</button>
              </section>
            ) : (
              <form noValidate onSubmit={handleSubmit}>
                {loginError && <div className="alert alert-danger" role="alert">{loginError}</div>}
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
                          type={isPassword && showPassword ? 'text' : type}
                          autoComplete={autoComplete}
                          maxLength={maxLength}
                          required
                          value={values[name]}
                          onChange={(event) => {
                            setValues({ ...values, [name]: event.target.value });
                            setLoginError('');
                          }}
                          onBlur={() => setTouched({ ...touched, [name]: true })}
                          aria-invalid={Boolean(error)}
                          aria-describedby={error ? `${name}-error` : undefined}
                        />
                        {isPassword && (
                          <button
                            className="btn btn-outline-secondary"
                            type="button"
                            aria-label={`${showPassword ? 'Hide' : 'Show'} password`}
                            aria-controls={name}
                            aria-pressed={showPassword}
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? 'Hide' : 'Show'}
                          </button>
                        )}
                        {error && <div className="invalid-feedback" id={`${name}-error`}>{error}</div>}
                      </div>
                    </div>
                  );
                })}
                <button className="btn btn-primary w-100" type="submit">Log in (demo)</button>
              </form>
            )}

            {!demoUser && (
              <section className="mt-4" aria-labelledby="test-accounts-title">
                <h2 className="h6" id="test-accounts-title">Test accounts (temporary)</h2>
                <div className="table-responsive">
                  <table className="table table-sm table-bordered">
                    <thead><tr><th scope="col">Email</th><th scope="col">Password</th></tr></thead>
                    <tbody>
                      {demoAccounts.map((account) => (
                        <tr key={account.email}><td>{account.email}</td><td><code>{account.password}</code></td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="small text-body-secondary">Registration does not add accounts to this test list yet.</p>
              </section>
            )}

            <p className="small mt-3">Don’t have an account? <a href="register.html">Register</a></p>
            <a href="/">Back to home</a>
          </div>
        </div>
      </main>
    </>
  );
}
