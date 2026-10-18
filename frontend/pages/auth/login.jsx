import { useRef, useState } from 'react';
import { initialLoginValues, validateLogin } from '../../js/pages/login-validation.js';
import { authenticateDemoAccount, demoAccounts } from '../../js/pages/demo-accounts.js';
import { startDemoSession, getDemoSession, isDemoProfessional } from '../../js/pages/demo-session.js';
import useDemoSession from '../../hooks/useDemoSession.js';
import LogoutButton from '../../components/LogoutButton.jsx';
const fields = [{
  name: 'email',
  label: 'Email address',
  type: 'email',
  autoComplete: 'username',
  maxLength: 254
}, {
  name: 'password',
  label: 'Password',
  type: 'password',
  autoComplete: 'current-password',
  maxLength: 128
}];
export default function Login() {
  const [values, setValues] = useState({
    ...initialLoginValues
  });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const demoUser = useDemoSession();
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const inputRefs = useRef({});
  const errors = validateLogin(values);
  async function handleSubmit(event) {
    event.preventDefault();
    if (loggingIn) return;
    setSubmitted(true);
    setLoginError('');
    const firstInvalidField = fields.find(({
      name
    }) => errors[name]);
    if (firstInvalidField) {
      inputRefs.current[firstInvalidField.name]?.focus();
      return;
    }
    let account;
    setLoggingIn(true);
    try {
      account = await authenticateDemoAccount(values);
    } catch {
      setLoginError('Could not verify the demo password. Check browser-tab storage and use localhost or HTTPS. If demo password data is damaged, close this tab session to reset it.');
      setValues({ ...values, password: '' });
      setShowPassword(false);
      return;
    } finally {
      setLoggingIn(false);
    }
    if (!account) {
      setLoginError('Incorrect email or password. If you changed your demo password in this tab, use the new password.');
      setValues({
        ...values,
        password: ''
      });
      setShowPassword(false);
      inputRefs.current.password?.focus();
      return;
    }
    if (!startDemoSession(account)) {
      setLoginError('Could not start the demo session. Allow browser-tab storage and try again.');
      setValues({
        ...values,
        password: ''
      });
      setShowPassword(false);
      return;
    }
    setValues({
      ...initialLoginValues
    });
    setTouched({});
    setSubmitted(false);
    setShowPassword(false);
    if (account.email === 'admin@lockedin.com') {
      window.location.assign('/admin');
    } else if (isDemoProfessional(getDemoSession())) {
      window.location.assign('/professionals/dashboard');
    } else {
      window.location.assign('/profile');
    }
  }
  return <>

      <main className="container py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6">
            <h1 className="h2">Log in</h1>
            <p className="text-body-secondary">Welcome back to Locked-In.</p>
            <p className="small text-body-secondary">
              Frontend demo only. Use a test account below to try logging in.
              These credentials are public and checked only in your browser, not by
              a server. A demo session stays in this browser tab until you log out or
              the tab session ends. Do not use a real password.
            </p>

            {demoUser ? <section className="alert alert-success" aria-labelledby="login-success">
                <h2 className="h5" id="login-success">You’re logged in to the demo</h2>
                <p>Welcome, {demoUser.fullName}! This is a browser-tab demo, not secure authentication.</p>
                <a className="btn btn-success mb-3" href="/profile">Continue to my profile</a>
                <LogoutButton className="btn btn-outline-success" label="Log out / Switch account" />
              </section> : <form noValidate onSubmit={handleSubmit} aria-busy={loggingIn}>
                <fieldset disabled={loggingIn}>
                <legend className="visually-hidden">Login details</legend>
                {loginError && <div className="alert alert-danger" role="alert">{loginError}</div>}
                <p className="small">All fields are required.</p>
                {fields.map(({
              name,
              label,
              type,
              autoComplete,
              maxLength
            }) => {
              const error = submitted || touched[name] ? errors[name] : undefined;
              const isPassword = type === 'password';
              return <div className="mb-3" key={name}>
                      <label className="form-label" htmlFor={name}>{label}</label>
                      <div className={isPassword ? 'input-group has-validation' : undefined}>
                        <input id={name} name={name} ref={element => {
                    inputRefs.current[name] = element;
                  }} className={`form-control${error ? ' is-invalid' : ''}`} type={isPassword && showPassword ? 'text' : type} autoComplete={autoComplete} maxLength={maxLength} required value={values[name]} onChange={event => {
                    setValues({
                      ...values,
                      [name]: event.target.value
                    });
                    setLoginError('');
                  }} onBlur={() => setTouched({
                    ...touched,
                    [name]: true
                  })} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined} />
                        {isPassword && <button className="btn btn-outline-secondary" type="button" aria-label={`${showPassword ? 'Hide' : 'Show'} password`} aria-controls={name} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>
                            {showPassword ? 'Hide' : 'Show'}
                          </button>}
                        {error && <div className="invalid-feedback" id={`${name}-error`}>{error}</div>}
                      </div>
                    </div>;
            })}
                <button className="btn btn-primary w-100" type="submit">{loggingIn ? 'Checking password…' : 'Log in (demo)'}</button>
                </fieldset>
              </form>}

            {!demoUser && <section className="mt-4" aria-labelledby="test-accounts-title">
                <h2 className="h6" id="test-accounts-title">Test accounts (temporary)</h2>
                <div className="table-responsive">
                  <table className="table table-sm table-bordered">
                    <thead><tr><th scope="col">Email</th><th scope="col">Password</th></tr></thead>
                    <tbody>
                      {demoAccounts.map(account => <tr key={account.email}><td>{account.email}</td><td><code>{account.password}</code></td></tr>)}
                    </tbody>
                  </table>
                </div>
                <p className="small text-body-secondary">Regular registration remains a validation-only demo. Professional signup creates a temporary account in this browser tab; log in with the email and password you chose.</p>
                <p className="small text-body-secondary">These are the default passwords. If you changed yours in Edit Profile during this tab session, use your new password instead.</p>
              </section>}

            <p className="small mt-3">Don’t have an account? <a href="/register">Register</a></p>
            <a href="/">Back to home</a>
          </div>
        </div>
      </main>
    </>;
}
