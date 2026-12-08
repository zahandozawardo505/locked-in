import { useState, useRef, useEffect } from 'react';
import '../../css/pages/professionals.css';
import { registerProfessional } from '../../js/api/auth.js';
import { validateRegistration } from '../../js/pages/registration-validation.js';
import useDemoSession from '../../hooks/useDemoSession.js';
import LogoutButton from '../../components/LogoutButton.jsx';

const ROLE_OPTIONS = [
  {
    id: 'Personal Trainer',
    name: 'Coach',
    icon: 'bi-trophy-fill',
    badge: 'Strength & Conditioning',
    desc: 'Deliver 1-on-1 programs, powerlifting coaching, HIIT, and exercise form checks.',
  },
  {
    id: 'Sports Nutritionist',
    name: 'Nutritionist',
    icon: 'bi-egg-fried',
    badge: 'Diet & Macros',
    desc: 'Design evidence-based nutrition plans, caloric periodization, and micronutrient audits.',
  },
  {
    id: 'Dual Specialist',
    name: 'Both (Coach & Nutritionist)',
    icon: 'bi-lightning-charge-fill',
    badge: 'Full Coaching',
    desc: 'Offer complete transformation packages combining customized workouts and nutrition.',
  },
];

const SPECIALTY_OPTIONS = [
  'Strength & Hypertrophy',
  'HIIT & Conditioning',
  'Powerlifting',
  'Weight Loss & Recomp',
  'Sports Nutrition',
  'Plant-Based & Vegan',
  'Mobility & Injury Rehab',
  'Boxing & Combat Fitness',
  'Endurance & Running',
  'Postpartum / Women’s Fitness',
];

const EXPERIENCE_OPTIONS = ['1-2 years', '3-5 years', '6-10 years', '10+ years'];

export default function ProfessionalApply() {
  const session = useDemoSession();
  const [roleType, setRoleType] = useState('Personal Trainer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [experience, setExperience] = useState('3-5 years');
  const [selectedSpecialties, setSelectedSpecialties] = useState(['Strength & Hypertrophy']);
  const [certifications, setCertifications] = useState('');
  const [certId, setCertId] = useState('');
  const [monthlyRate, setMonthlyRate] = useState('65');
  const [bio, setBio] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successData, setSuccessData] = useState(null);

  const topRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [successData]);

  const toggleSpecialty = (item) => {
    if (selectedSpecialties.includes(item)) {
      if (selectedSpecialties.length > 1) {
        setSelectedSpecialties(selectedSpecialties.filter((s) => s !== item));
      }
    } else {
      setSelectedSpecialties([...selectedSpecialties, item]);
    }
  };

  const validate = () => {
    const errs = validateRegistration({ fullName, email, password, confirmPassword });
    if (!fullName.trim()) errs.fullName = 'Full name is required.';
    if (!email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!certifications.trim()) {
      errs.certifications = 'Please list your main certifications or degrees (e.g. NASM, ACE, CSCS, RD).';
    }
    if (!bio.trim() || bio.trim().length < 25) {
      errs.bio = 'Please provide a brief bio or coaching philosophy (at least 25 characters).';
    }
    if (!agreedTerms) {
      errs.agreedTerms = 'You must agree to the platform coaching standards and verification terms.';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstErrorKey = Object.keys(validationErrors)[0];
      const element = document.getElementById(`pro-${firstErrorKey}`);
      if (element) {
        element.focus();
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setIsSubmitting(true);

    try {
      let user;
      try {
        user = await registerProfessional({
          fullName, email, password, confirmPassword, professionalType: roleType, bio,
          // Kept with the account for the admin team to review credentials.
          application: {
            phone: phone.trim(), experience, specialties: selectedSpecialties,
            certifications: certifications.trim(), certificationId: certId.trim(), monthlyRate,
          },
        });
      } catch (error) {
        setErrors(Object.keys(error.errors || {}).length ? error.errors : { form: error.detail });
        return;
      }

      setIsSubmitting(false);
      setSuccessData({
        id: user.id,
        name: fullName.trim(),
        email: email.trim(),
        role: roleType,
        submittedDate: new Date().toISOString().slice(0, 10),
      });
      setPassword('');
      setConfirmPassword('');
    } finally { setIsSubmitting(false); }
  };

  return (
    <div className="page-pro-apply" ref={topRef}>
      <div className="pro-apply-glow"></div>

      <div className="container position-relative">
        <p className="alert alert-info">Your account is created right away. An administrator reviews your credentials before your profile is marked as verified.</p>
        {errors.form && <p className="alert alert-danger" role="alert">{errors.form}</p>}
        {/* Navigation back */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <a href="/" className="pro-back-btn">
            <i className="bi bi-arrow-left" aria-hidden="true"></i> Back to home
          </a>
          <span className="badge bg-surface border text-muted">Verified Pro roster</span>
        </div>

        {/* Header */}
        <header className="pro-apply-header fade-in-up">
          <div className="pro-badge-header">
            <i className="bi bi-patch-check-fill" aria-hidden="true"></i> Locked-In professional network
          </div>
          <h1 className="pro-apply-title">
            Sign up as a <span className="accent">Coach</span> or <span className="accent">Nutritionist</span>
          </h1>
          <p className="pro-apply-subtitle">
            Monetize your fitness expertise, publish workout programs, track real client progress, and get discovered by thousands of active trainees.
          </p>
        </header>

        {/* Benefits Row */}
        {!successData && (
          <div className="row g-3 pro-benefits-row fade-in-up fade-in-up-delay-1">
            <div className="col-md-4">
              <div className="pro-benefit-card">
                <div className="pro-benefit-icon green">
                  <i className="bi bi-people-fill" aria-hidden="true"></i>
                </div>
                <div>
                  <div className="pro-benefit-title">Active trainee client flow</div>
                  <p className="pro-benefit-desc">
                    Get discovered in our certified directory and receive direct client inquiries without expensive ads.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="pro-benefit-card">
                <div className="pro-benefit-icon orange">
                  <i className="bi bi-sliders" aria-hidden="true"></i>
                </div>
                <div>
                  <div className="pro-benefit-title">Full workout & macro tools</div>
                  <p className="pro-benefit-desc">
                    Assign custom set-and-rep routines, log meal guidelines, and monitor client adherence in real-time.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="pro-benefit-card">
                <div className="pro-benefit-icon blue">
                  <i className="bi bi-shield-check" aria-hidden="true"></i>
                </div>
                <div>
                  <div className="pro-benefit-title">Verified credential badge</div>
                  <p className="pro-benefit-desc">
                    Stand out with official credential verification (NASM, ACE, CSCS, RD) to build immediate client trust.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Form or Success State */}
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-9">
            {successData ? (
              <div className="pro-form-card pro-success-card fade-in-up">
                <div className="pro-success-icon">
                  <i className="bi bi-check-lg" aria-hidden="true"></i>
                </div>
                <h2 className="pro-success-title">Professional demo account created!</h2>
                <p className="pro-success-text">
                  Welcome, <strong>{successData.name}</strong>! Log in with your registered email and password to access your professional demo portal. No real credential verification has taken place.
                </p>

                <div className="pro-success-badge-details">
                  <div className="d-flex justify-content-between py-1 border-bottom">
                    <span className="text-muted small">Application ID</span>
                    <span className="fw-bold font-monospace">#{successData.id}</span>
                  </div>
                  <div className="d-flex justify-content-between py-1 border-bottom">
                    <span className="text-muted small">Registered email</span>
                    <span className="fw-semi text-heading">{successData.email}</span>
                  </div>
                  <div className="d-flex justify-content-between py-1 border-bottom">
                    <span className="text-muted small">Selected role</span>
                    <span className="badge bg-primary-soft text-primary">{successData.role}</span>
                  </div>
                  <div className="d-flex justify-content-between py-1">
                    <span className="text-muted small">Initial status</span>
                    <span className="badge bg-warning-soft text-warning">Demo active · not verified</span>
                  </div>
                </div>

                <div className="d-flex gap-3 justify-content-center flex-wrap">
                  {session && <LogoutButton label="Log out to use your new account" />}
                  <a href="/login" className="btn-li-primary">
                    <i className="bi bi-speedometer2 me-1" aria-hidden="true"></i> Log in to Pro Portal
                  </a>
                  <a href="/" className="btn-li-outline">
                    <i className="bi bi-house-door-fill me-1" aria-hidden="true"></i> Return to home
                  </a>
                  <a href="/coaches" className="btn-li-outline">
                    <i className="bi bi-person-workspace me-1" aria-hidden="true"></i> Browse coaches directory
                  </a>
                  <button
                    type="button"
                    className="btn btn-sm btn-link text-muted"
                    onClick={() => {
                      setSuccessData(null);
                      setFullName('');
                      setEmail('');
                      setBio('');
                      setCertifications('');
                      setCertId('');
                      setAgreedTerms(false);
                    }}
                  >
                    Submit another application
                  </button>
                </div>
              </div>
            ) : (
              <div className="pro-form-card fade-in-up fade-in-up-delay-2">
                <form noValidate onSubmit={handleSubmit}>
                  {/* Section 1: Role Type */}
                  <div className="pro-form-section">
                    <div className="pro-section-title">
                      <i className="bi bi-person-badge" aria-hidden="true"></i> Step 1: Select your professional role
                    </div>
                    <p className="pro-section-desc">
                      Choose your primary domain so we can match you with the right trainees and feature your profile in our directory.
                    </p>

                    <div className="role-options-grid">
                      {ROLE_OPTIONS.map((opt) => {
                        const isSelected = roleType === opt.id;
                        return (
                          <div
                            key={opt.id}
                            className={`role-card ${isSelected ? 'selected' : ''}`}
                            onClick={() => setRoleType(opt.id)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                setRoleType(opt.id);
                              }
                            }}
                          >
                            <div className="role-card-header">
                              <i className={`bi ${opt.icon} role-icon`}></i>
                              <div className="role-radio-check">
                                <i className="bi bi-check" aria-hidden="true"></i>
                              </div>
                            </div>
                            <div className="role-card-name">{opt.name}</div>
                            <p className="role-card-desc">{opt.desc}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Section 2: Personal & Contact Details */}
                  <div className="pro-form-section">
                    <div className="pro-section-title">
                      <i className="bi bi-person-vcard" aria-hidden="true"></i> Step 2: Contact & account information
                    </div>
                    <p className="pro-section-desc">
                      Your public profile name and verified email address for client communications.
                    </p>

                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label" htmlFor="pro-fullName">
                          Full legal / brand name *
                        </label>
                        <input
                          id="pro-fullName"
                          type="text"
                          className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                          placeholder="e.g. Marcus Reid, CSCS"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                        />
                        {errors.fullName && <div className="invalid-feedback">{errors.fullName}</div>}
                      </div>

                      <div className="col-md-6">
                        <label className="form-label" htmlFor="pro-email">
                          Professional email address *
                        </label>
                        <input
                          id="pro-email"
                          type="email"
                          className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                          placeholder="e.g. coach@reidstrength.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                        {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                      </div>

                      <div className="col-md-6">
                        <label className="form-label" htmlFor="pro-phone">
                          Phone / WhatsApp (optional)
                        </label>
                        <input
                          id="pro-phone"
                          type="tel"
                          className="form-control"
                          placeholder="+1 (555) 019-2834"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label" htmlFor="pro-password">
                          Account password (demo setup)
                        </label>
                        <input
                          id="pro-password"
                          type="password"
                          className={`form-control${errors.password ? ' is-invalid' : ''}`}
                          placeholder="••••••••••••"
                          autoComplete="new-password"
                          maxLength={128}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                        />
                        {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                        <div className="form-text">8–128 characters, at least one letter and one number, no spaces.</div>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label" htmlFor="pro-confirmPassword">Confirm password</label>
                        <input id="pro-confirmPassword" type="password" className={`form-control${errors.confirmPassword ? ' is-invalid' : ''}`} value={confirmPassword} maxLength={128} autoComplete="new-password" onChange={(event) => setConfirmPassword(event.target.value)} />
                        {errors.confirmPassword && <div className="invalid-feedback">{errors.confirmPassword}</div>}
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Credentials & Experience */}
                  <div className="pro-form-section">
                    <div className="pro-section-title">
                      <i className="bi bi-award" aria-hidden="true"></i> Step 3: Credentials & specialties
                    </div>
                    <p className="pro-section-desc">
                      Highlight your certified background to pass our credential review and earn your verified badge.
                    </p>

                    <div className="mb-4">
                      <label className="form-label d-block mb-2">Years of active coaching experience</label>
                      <div className="exp-pills-wrap">
                        {EXPERIENCE_OPTIONS.map((exp) => (
                          <div
                            key={exp}
                            className={`exp-pill ${experience === exp ? 'selected' : ''}`}
                            onClick={() => setExperience(exp)}
                            role="button"
                            tabIndex={0}
                          >
                            {exp}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="row g-3 mb-4">
                      <div className="col-md-8">
                        <label className="form-label" htmlFor="pro-certifications">
                          Certifications, degrees & accreditations *
                        </label>
                        <input
                          id="pro-certifications"
                          type="text"
                          className={`form-control ${errors.certifications ? 'is-invalid' : ''}`}
                          placeholder="e.g. NASM-CPT, CSCS, Registered Dietitian (RD), ISSN-CISSN"
                          value={certifications}
                          onChange={(e) => setCertifications(e.target.value)}
                        />
                        {errors.certifications && (
                          <div className="invalid-feedback">{errors.certifications}</div>
                        )}
                        <small className="text-muted">Separate multiple credentials with commas.</small>
                      </div>

                      <div className="col-md-4">
                        <label className="form-label" htmlFor="pro-certId">
                          License or certificate ID
                        </label>
                        <input
                          id="pro-certId"
                          type="text"
                          className="form-control"
                          placeholder="e.g. #CPT-892401"
                          value={certId}
                          onChange={(e) => setCertId(e.target.value)}
                        />
                      </div>
                    </div>

                    {/* Specialty chips */}
                    <div className="mb-4">
                      <label className="form-label d-block mb-1">Select your primary coaching specialties</label>
                      <small className="text-muted d-block mb-2">Click to toggle your main areas of expertise:</small>
                      <div className="specialty-chips-wrap">
                        {SPECIALTY_OPTIONS.map((spec) => {
                          const isSel = selectedSpecialties.includes(spec);
                          return (
                            <span
                              key={spec}
                              className={`specialty-chip ${isSel ? 'selected' : ''}`}
                              onClick={() => toggleSpecialty(spec)}
                              role="button"
                              tabIndex={0}
                            >
                              <i className={`bi ${isSel ? 'bi-check-circle-fill' : 'bi-plus-circle'}`}></i>
                              {spec}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Monthly Rate & Portfolio */}
                    <div className="row g-3">
                      <div className="col-md-4">
                        <label className="form-label" htmlFor="pro-rate">
                          Starting monthly client rate ($/mo)
                        </label>
                        <div className="input-group">
                          <span className="input-group-text bg-surface-alt border text-muted">$</span>
                          <input
                            id="pro-rate"
                            type="number"
                            min="20"
                            max="1000"
                            className="form-control"
                            value={monthlyRate}
                            onChange={(e) => setMonthlyRate(e.target.value)}
                          />
                          <span className="input-group-text bg-surface-alt border text-muted">/mo</span>
                        </div>
                      </div>

                      <div className="col-md-8">
                        <label className="form-label" htmlFor="pro-portfolio">
                          Portfolio / Instagram / LinkedIn URL
                        </label>
                        <input
                          id="pro-portfolio"
                          type="url"
                          className="form-control"
                          placeholder="https://instagram.com/yourcoachhandle"
                          value={portfolioUrl}
                          onChange={(e) => setPortfolioUrl(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 4: Bio & Philosophy */}
                  <div className="pro-form-section">
                    <div className="pro-section-title">
                      <i className="bi bi-chat-square-quote" aria-hidden="true"></i> Step 4: Coaching philosophy & bio
                    </div>
                    <p className="pro-section-desc">
                      Introduce yourself to future clients. Share your training methodology and who you best serve.
                    </p>

                    <div className="mb-3">
                      <label className="form-label" htmlFor="pro-bio">
                        Coaching bio / method summary *
                      </label>
                      <textarea
                        id="pro-bio"
                        rows="4"
                        className={`form-control ${errors.bio ? 'is-invalid' : ''}`}
                        placeholder="Tell clients about your approach, client success milestones, and what makes your coaching unique…"
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                      ></textarea>
                      {errors.bio && <div className="invalid-feedback">{errors.bio}</div>}
                    </div>

                    <div className="form-check mt-3">
                      <input
                        className={`form-check-input ${errors.agreedTerms ? 'is-invalid' : ''}`}
                        type="checkbox"
                        id="pro-agreedTerms"
                        checked={agreedTerms}
                        onChange={(e) => setAgreedTerms(e.target.checked)}
                      />
                      <label className="form-check-label" htmlFor="pro-agreedTerms">
                        I confirm that the credentials provided are accurate and agree to adhere to the{' '}
                        <strong className="text-heading">Locked-In professional code of ethics</strong> and client safety guidelines.
                      </label>
                      {errors.agreedTerms && (
                        <div className="invalid-feedback d-block">{errors.agreedTerms}</div>
                      )}
                    </div>
                  </div>

                  {/* Submission Action */}
                  <div className="pt-2">
                    <button type="submit" className="btn-pro-submit" disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                          Submitting application…
                        </>
                      ) : (
                        <>
                          <i className="bi bi-lightning-charge-fill" aria-hidden="true"></i> Submit Pro application &amp; join roster
                        </>
                      )}
                    </button>
                    <p className="text-center text-muted small mt-3 mb-0">
                      Applications are processed by our verification team within 24-48 business hours.
                    </p>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
