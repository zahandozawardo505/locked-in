import { useState, useEffect } from 'react';
import '../../css/pages/dashboard.css';
import { SpecialistStore } from '../../js/pages/specialist-store.js';
import LogoutButton from '../../components/LogoutButton.jsx';
import ProfilePictureUpload from '../../components/ProfilePictureUpload.jsx';
import { createPlan, deletePlan as deletePlanRequest, myPlans, mySubscribers, setSubscriptionStatus, updatePlan } from '../../js/api/coaching.js';
import { kindLabel, portalRows, sectionsToText, textToSections } from '../../js/pages/coaching-helpers.js';

// Plans, applications and clients come from the coaching API; the profile and payout figures stay in the portal document.
const toPortalPlan = (plan) => ({
  id: plan.id, name: plan.title, price: plan.price, billing: plan.billing, description: plan.description, featured: plan.featured,
  active: plan.active, includes: plan.includes, kind: plan.kind, content: plan.content,
  applicantsCount: plan.pendingCount + plan.activeCount, enrolledCount: plan.activeCount,
});

export default function SpecialistDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [profile, setProfile] = useState(SpecialistStore.getProfile());
  const [plans, setPlans] = useState([]);
  const [applications, setApplications] = useState([]);
  const [clients, setClients] = useState([]);
  const [storedFinancials, setFinancials] = useState(SpecialistStore.getFinancials());
  const [mrr, setMrr] = useState(0);
  const [coachingError, setCoachingError] = useState('');
  const financials = { ...storedFinancials, mrr, averageClientValue: clients.length ? Math.round(mrr / clients.length) : 0 };

  // Plan Edit / Create Modal state
  const [editingPlan, setEditingPlan] = useState(null);
  const [planForm, setPlanForm] = useState({
    id: '',
    name: '',
    price: 60,
    billing: '/mo',
    description: '',
    featured: false,
    includes: [],
    kind: 'coaching',
    contentText: '',
  });
  const [newFeatureText, setNewFeatureText] = useState('');

  // Application detail modal
  const [selectedApp, setSelectedApp] = useState(null);

  // Withdraw modal
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  // Escape closes whichever dialog is open, like the Bootstrap modals elsewhere.
  useEffect(() => {
    if (editingPlan === null && !selectedApp && !showWithdrawModal) return undefined;
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      setEditingPlan(null);
      setSelectedApp(null);
      setShowWithdrawModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editingPlan, selectedApp, showWithdrawModal]);
  const [withdrawSuccess, setWithdrawSuccess] = useState(false);

  // Profile Edit state
  const [profileForm, setProfileForm] = useState({ ...profile });
  const [profileSavedToast, setProfileSavedToast] = useState(false);
  const [pictureBusy, setPictureBusy] = useState(false);
  const [profileSaveError, setProfileSaveError] = useState('');

  // Refresh all store states
  const loadCoaching = async () => {
    try {
      const [planList, subscriptions] = await Promise.all([myPlans(), mySubscribers()]);
      const rows = portalRows(subscriptions);
      setPlans(planList.map(toPortalPlan));
      setApplications(rows.applications);
      setClients(rows.clients);
      setMrr(rows.mrr);
      setCoachingError('');
    } catch (error) {
      setCoachingError(error.detail || 'Could not load your plans.');
    }
  };

  const refreshStore = () => {
    setProfile(SpecialistStore.getProfile());
    setFinancials(SpecialistStore.getFinancials());
    loadCoaching();
  };

  useEffect(() => {
    refreshStore();
  }, []);

  // Total applicants across all plans
  const totalApplicantsCount = plans.reduce((acc, p) => acc + (p.applicantsCount || 0), 0);
  const pendingAppsCount = applications.filter((a) => a.status === 'pending').length;

  // ── Plan Management Handlers ──────────────────────────────
  const handleOpenEditPlan = (plan) => {
    setEditingPlan(plan ? plan.id : 'new');
    setPlanForm(
      plan
        ? { ...plan, includes: [...(plan.includes || [])], contentText: sectionsToText(plan.content) }
        : {
            id: '',
            name: 'New Coaching Program',
            price: 75,
            billing: '/mo',
            description: 'Customized training and accountability program.',
            featured: false,
            includes: [
              'Customized training split',
              'Weekly check-in review',
              'In-app workout logging',
            ],
            kind: 'coaching',
            contentText: 'Week 1: Full-body strength x3, 20 min walk daily\nWeek 2: Add one set to each lift',
          }
    );
    setNewFeatureText('');
  };

  const handleAddFeatureToPlan = () => {
    if (!newFeatureText.trim()) return;
    setPlanForm({
      ...planForm,
      includes: [...planForm.includes, newFeatureText.trim()],
    });
    setNewFeatureText('');
  };

  const handleRemoveFeatureFromPlan = (idx) => {
    setPlanForm({
      ...planForm,
      includes: planForm.includes.filter((_, i) => i !== idx),
    });
  };

  const handleSavePlan = async (e) => {
    e.preventDefault();
    if (!planForm.name.trim()) return;
    const body = {
      title: planForm.name.trim(), price: (Number(planForm.price) || 0).toFixed(2), billing: planForm.billing,
      description: planForm.description, featured: planForm.featured, includes: planForm.includes,
      kind: planForm.kind, content: textToSections(planForm.contentText),
    };
    try {
      if (editingPlan === 'new') await createPlan(body);
      else await updatePlan(editingPlan, body);
      setEditingPlan(null);
      window.showToast?.('Plan saved. Members can see it on your profile.');
      loadCoaching();
    } catch (error) {
      window.showToast?.(error.detail || 'Could not save the plan.', 'danger');
    }
  };

  const handleDeletePlan = async (planId) => {
    if (!confirm('Delete this plan? A plan with subscribers is paused instead so their history stays.')) return;
    try {
      const { result } = await deletePlanRequest(planId);
      window.showToast?.(result === 'paused' ? 'Plan paused: it has subscribers.' : 'Plan deleted.');
      loadCoaching();
    } catch (error) {
      window.showToast?.(error.detail || 'Could not delete the plan.', 'danger');
    }
  };

  const handleTogglePlan = async (plan) => {
    try {
      await updatePlan(plan.id, { active: !plan.active });
      loadCoaching();
    } catch (error) {
      window.showToast?.(error.detail || 'Could not update the plan.', 'danger');
    }
  };

  // ── Application Status Handlers ───────────────────────────
  const handleUpdateAppStatus = async (appId, status) => {
    try {
      await setSubscriptionStatus(appId, status === 'accepted' ? 'active' : status);
      window.showToast?.(status === 'accepted' ? 'Member accepted. The plan is now open for them.' : 'Request declined.');
      loadCoaching();
    } catch (error) {
      window.showToast?.(error.detail || 'Could not update the request.', 'danger');
    }
    if (selectedApp && selectedApp.id === appId) {
      setSelectedApp(null);
    }
  };

  // ── Profile Save Handler ──────────────────────────────────
  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (pictureBusy) return;
    setProfileSaveError('');
    try {
      SpecialistStore.updateProfile(profileForm);
      refreshStore();
      setProfileSavedToast(true);
      setTimeout(() => setProfileSavedToast(false), 3000);
    } catch {
      setProfileSavedToast(false);
      setProfileSaveError('Could not save your profile. Browser-tab storage may be blocked or full. Your changes are still in the form.');
    }
  };

  // ── Withdraw Handler ──────────────────────────────────────
  const handleWithdraw = () => {
    SpecialistStore.withdrawBalance(financials.availableBalance);
    refreshStore();
    setWithdrawSuccess(true);
    setTimeout(() => {
      setWithdrawSuccess(false);
      setShowWithdrawModal(false);
    }, 2000);
  };

  return (
    <div className="page-specialist-dashboard">
      <div className="spec-glow"></div>

      <div className="container position-relative">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3"><p className="small text-body-secondary mb-0">Pro Portal · plans and clients are saved on the server · no payments are taken on this site</p><LogoutButton /></div>
        {/* Header Profile Card */}
        <div className="spec-header-card fade-in-up">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
            <div className="d-flex align-items-center gap-3">
              <div className="spec-avatar-wrap">
                <img src={profile.avatar} alt={profile.name} width="96" height="96" />
              </div>
              <div>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <h1 className="spec-name">{profile.name.replace(/\s*\(Professional\)$/, '')}</h1>
                  <span className="spec-verified-badge">
                    <i className="bi bi-patch-check-fill" aria-hidden="true"></i> {profile.validity}
                  </span>
                  <span className="spec-verified-badge">
                    <i className="bi bi-star-fill" aria-hidden="true"></i> {profile.reviewsCount ? `${profile.rating} · ${profile.reviewsCount} reviews` : 'No reviews yet'}
                  </span>
                </div>
                <p className="spec-title">
                  {profile.title}{profile.location ? <> · <span className="text-secondary">{profile.location}</span></> : null}
                </p>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn-li-outline btn-sm"
                onClick={() => {
                  setActiveTab('profile');
                  requestAnimationFrame(() => {
                    const input = document.getElementById('professional-picture');
                    input?.scrollIntoView({ block: 'center', behavior: 'smooth' });
                    input?.focus({ preventScroll: true });
                  });
                }}
              >
                <i className="bi bi-camera me-1" aria-hidden="true"></i> Change profile picture
              </button>
              <button
                type="button"
                className="btn-li-outline btn-sm"
                onClick={() => handleOpenEditPlan(null)}
              >
                <i className="bi bi-plus-circle me-1" aria-hidden="true"></i> Create plan
              </button>
              <button
                type="button"
                className="btn-li-primary btn-sm"
                onClick={() => setActiveTab('plans')}
              >
                <i className="bi bi-gear-fill me-1" aria-hidden="true"></i> Edit courses &amp; pricing
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="spec-nav-tabs fade-in-up fade-in-up-delay-1">
          <button
            type="button"
            className={`spec-nav-tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <i className="bi bi-grid-1x2" aria-hidden="true"></i> Overview
          </button>
          <button
            type="button"
            className={`spec-nav-tab ${activeTab === 'plans' ? 'active' : ''}`}
            onClick={() => setActiveTab('plans')}
          >
            <i className="bi bi-journal-bookmark" aria-hidden="true"></i> Courses &amp; pricing
            <span className="spec-tab-badge">{plans.length}</span>
          </button>
          <button
            type="button"
            className={`spec-nav-tab ${activeTab === 'applications' ? 'active' : ''}`}
            onClick={() => setActiveTab('applications')}
          >
            <i className="bi bi-inbox-fill" aria-hidden="true"></i> Course applications
            {pendingAppsCount > 0 && (
              <span className="badge bg-danger rounded-pill ms-1">{pendingAppsCount}</span>
            )}
          </button>
          <button
            type="button"
            className={`spec-nav-tab ${activeTab === 'clients' ? 'active' : ''}`}
            onClick={() => setActiveTab('clients')}
          >
            <i className="bi bi-people" aria-hidden="true"></i> Active clients
            <span className="spec-tab-badge">{clients.length}</span>
          </button>
          <button
            type="button"
            className={`spec-nav-tab ${activeTab === 'revenue' ? 'active' : ''}`}
            onClick={() => setActiveTab('revenue')}
          >
            <i className="bi bi-cash-stack" aria-hidden="true"></i> Revenue &amp; payouts
          </button>
          <button
            type="button"
            className={`spec-nav-tab ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <i className="bi bi-person-circle" aria-hidden="true"></i> Specialist profile
          </button>
        </div>

        {/* ═══════════ TAB 1: OVERVIEW ═══════════ */}
        {activeTab === 'overview' && (
          <div className="fade-in-up">
            {/* Top Stat Widgets */}
            <div className="row g-3 mb-4">
              <div className="col-sm-6 col-lg-3">
                <div className="spec-stat-card">
                  <div>
                    <div className="spec-stat-value">${financials.mrr.toLocaleString()}</div>
                    <div className="spec-stat-label">Monthly revenue (MRR)</div>
                  </div>
                </div>
              </div>

              <div className="col-sm-6 col-lg-3">
                <div className="spec-stat-card">
                  <div>
                    <div className="spec-stat-value">{clients.length}</div>
                    <div className="spec-stat-label">Active trainees</div>
                  </div>
                </div>
              </div>

              <div className="col-sm-6 col-lg-3">
                <div className="spec-stat-card">
                  <div>
                    <div className="spec-stat-value">{totalApplicantsCount}</div>
                    <div className="spec-stat-label">Total course applicants</div>
                    <div className="spec-stat-trend up">
                      <span className={pendingAppsCount ? 'text-warning' : undefined}>{pendingAppsCount ? `${pendingAppsCount} pending review` : 'None pending'}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-sm-6 col-lg-3">
                <div className="spec-stat-card">
                  <div>
                    <div className="spec-stat-value">${financials.availableBalance.toLocaleString()}</div>
                    <div className="spec-stat-label">Available payout</div>
                    {financials.availableBalance > 0 ? (
                      <button
                        type="button"
                        className="btn btn-link p-0 text-primary small text-decoration-none"
                        onClick={() => setShowWithdrawModal(true)}
                      >
                        Withdraw funds →
                      </button>
                    ) : (
                      <div className="spec-stat-trend">Nothing to withdraw yet</div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Alert Banner for Pending Applications */}
            {pendingAppsCount > 0 && (
              <div className="alert bg-surface border border-warning d-flex align-items-center justify-content-between p-3 mb-4 rounded-3">
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-exclamation-circle-fill text-warning fs-5" aria-hidden="true"></i>
                  <span>
                    You have <strong>{pendingAppsCount} new course application(s)</strong> awaiting your evaluation!
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-warning"
                  onClick={() => setActiveTab('applications')}
                >
                  Review applications
                </button>
              </div>
            )}

            <div className="row g-4">
              {/* Monthly Revenue Chart */}
              <div className="col-lg-8">
                <div className="spec-panel">
                  <div className="spec-panel-header">
                    <h3 className="spec-panel-title">
                      Revenue, last 6 months
                    </h3>
                                      </div>

                  {financials.monthlyRevenue.some((item) => item.revenue > 0) ? (
                  <div className="revenue-bars-grid">
                    {financials.monthlyRevenue.map((item, index, months) => {
                      const maxRev = Math.max(...months.map((month) => month.revenue), 1);
                      const heightPct = Math.round((item.revenue / maxRev) * 100);
                      return (
                        <div key={item.month} className={`revenue-bar-col${index === months.length - 1 ? ' is-current' : ''}`}>
                          <span className="revenue-bar-val">${item.revenue}</span>
                          <div
                            className="revenue-bar-fill"
                            style={{ height: `${heightPct}%` }}
                            title={`${item.month}: $${item.revenue} (${item.clients} clients)`}
                          ></div>
                          <span className="revenue-bar-label">{item.month}</span>
                        </div>
                      );
                    })}
                  </div>
                  ) : (
                    <div className="spec-empty">
                      <p className="mb-1 text-heading">No revenue yet</p>
                      <p className="mb-0 text-muted small">When members join a paid plan, each month’s total shows here.</p>
                    </div>
                  )}

                  <div className="d-flex justify-content-between pt-4 text-muted small">
                    <span>Lifetime gross platform volume: <strong>${financials.totalLifetime.toLocaleString()}</strong></span>
                    <span>Average client retainer: <strong>${financials.averageClientValue}/mo</strong></span>
                  </div>
                </div>

                {/* Active Courses Summary */}
                <div className="spec-panel">
                  <div className="spec-panel-header">
                    <h3 className="spec-panel-title">
                      Active coaching courses &amp; pricing
                    </h3>
                    <button
                      type="button"
                      className="btn btn-sm btn-link text-primary text-decoration-none"
                      onClick={() => setActiveTab('plans')}
                    >
                      Manage all plans →
                    </button>
                  </div>

                  <div className="row g-3">
                    {plans.map((p) => (
                      <div key={p.id} className="col-md-4">
                        <div className={`plan-management-card ${p.featured ? 'featured' : ''}`}>
                          {p.featured && <span className="plan-featured-tag">Most popular</span>}
                          <div className="plan-title-lg">{p.name}</div>
                          <div className="plan-price-display">
                            ${p.price}<span>{p.billing}</span>
                          </div>
                          <div className="plan-applicants-badge">
                            <i className="bi bi-person-check-fill text-primary" aria-hidden="true"></i>
                            <strong>{p.enrolledCount || 0}</strong> Active · <strong>{p.applicantsCount || 0}</strong> Applied
                          </div>
                          <div className="plan-includes-heading">Included ({p.includes.length}):</div>
                          <ul className="plan-feature-list">
                            {p.includes.slice(0, 3).map((item, i) => (
                              <li key={i} className="plan-feature-item">
                                <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
                                <span>{item}</span>
                              </li>
                            ))}
                            {p.includes.length > 3 && (
                              <li className="text-muted small ps-3">+{p.includes.length - 3} more items</li>
                            )}
                          </ul>
                          <button
                            type="button"
                            className="btn-li-outline btn-sm w-100 mt-auto"
                            onClick={() => handleOpenEditPlan(p)}
                          >
                            <i className="bi bi-pencil-square me-1" aria-hidden="true"></i> Edit course &amp; price
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sidebar Quick Widgets */}
              <div className="col-lg-4">
                {/* Upcoming Trainee Check-ins */}
                <div className="spec-panel">
                  <div className="spec-panel-header">
                    <h3 className="spec-panel-title">
                      Upcoming check-ins
                    </h3>
                    <span className="badge bg-surface-alt text-muted">{clients.length}</span>
                  </div>

                  <div className="d-flex flex-column gap-3">
                    {!clients.length && <p className="spec-empty-line">No check-ins scheduled. Clients appear here once they join a plan.</p>}
                    {clients.slice(0, 4).map((c) => (
                      <div key={c.id} className="p-2 rounded bg-surface-alt border d-flex justify-content-between align-items-center">
                        <div>
                          <div className="fw-bold text-heading small">{c.name}</div>
                          <div className="text-muted small">{c.planName}{c.goal ? ` · ${c.goal}` : ''}</div>
                        </div>
                        <div className="text-end">
                          <a className="spec-checkin-date" href={`/messages?with=${c.memberId}`}>Message</a>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="btn-li-outline btn-sm w-100 mt-3"
                    onClick={() => setActiveTab('clients')}
                  >
                    View all trainees
                  </button>
                </div>

                {/* Recent Course Inquiries */}
                <div className="spec-panel">
                  <div className="spec-panel-header">
                    <h3 className="spec-panel-title">
                      Recent inquiries
                    </h3>
                  </div>

                  <div className="d-flex flex-column gap-3">
                    {!applications.length && <p className="spec-empty-line">No inquiries yet.</p>}
                    {applications.slice(0, 3).map((app) => (
                      <div key={app.id} className="p-2 rounded bg-surface-alt border">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <strong className="text-heading small">{app.name}</strong>
                          <span className={`spec-badge ${app.status}`}>{app.status}</span>
                        </div>
                        <div className="text-muted small mb-1">{app.planName} · {app.goal}</div>
                        <button
                          type="button"
                          className="btn btn-sm btn-link text-primary p-0 text-decoration-none small"
                          onClick={() => {
                            setSelectedApp(app);
                            setActiveTab('applications');
                          }}
                        >
                          View details &amp; respond →
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═══════════ TAB 2: COURSES & PLANS ═══════════ */}
        {activeTab === 'plans' && (
          <div className="fade-in-up">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
              <div>
                <h2 className="h4 fw-bold text-heading mb-1">Your coaching courses &amp; pricing tiers</h2>
                <p className="text-muted mb-0">
                  Control what trainees pay, course titles, descriptions, and the exact checklist of what's included.
                </p>
              </div>
              <button
                type="button"
                className="btn-li-primary"
                onClick={() => handleOpenEditPlan(null)}
              >
                <i className="bi bi-plus-lg me-1" aria-hidden="true"></i> Add new course / plan
              </button>
            </div>

            {coachingError && <p className="text-danger" role="alert">{coachingError}</p>}
            {!plans.length && !coachingError && <div className="spec-panel text-center text-muted">No plans yet. Add one and it appears on your public profile for members to subscribe.</div>}
            <div className="row g-4">
              {plans.map((p) => (
                <div key={p.id} className="col-md-6 col-lg-4">
                  <div className={`plan-management-card ${p.featured ? 'featured' : ''}`}>
                    {p.featured && <span className="plan-featured-tag">Most popular</span>}

                    <div className="plan-header-top">
                      <div className="plan-title-lg">{p.name}</div>
                      <span className={`badge ${p.active ? 'bg-success-soft text-success' : 'bg-muted text-secondary'}`}>
                        {p.active ? 'Active' : 'Paused'}
                      </span>
                    </div>

                    <div className="plan-price-display">
                      ${p.price}<span>{p.billing}</span>
                    </div>
                    <span className="badge bg-surface-alt border text-muted align-self-start mb-2">{kindLabel(p.kind)} · {(p.content?.sections || []).length} sections</span>

                    <p className="text-muted small mb-2">{p.description}</p>

                    <div className="plan-applicants-badge">
                      <i className="bi bi-person-lines-fill text-primary" aria-hidden="true"></i>
                      <span><strong>{p.applicantsCount || 0}</strong> People Applied · <strong>{p.enrolledCount || 0}</strong> Enrolled</span>
                    </div>

                    <div className="plan-includes-heading">What's included in this course:</div>
                    <ul className="plan-feature-list">
                      {p.includes.map((item, idx) => (
                        <li key={idx} className="plan-feature-item">
                          <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="plan-card-actions">
                      <button
                        type="button"
                        className="btn-li-primary btn-sm flex-fill justify-content-center"
                        onClick={() => handleOpenEditPlan(p)}
                      >
                        <i className="bi bi-pencil-square me-1" aria-hidden="true"></i> Change price &amp; details
                      </button>
                      <button
                        type="button"
                        className="btn-li-outline btn-sm"
                        title={p.active ? 'Pause: hide from your profile' : 'Publish on your profile'}
                        onClick={() => handleTogglePlan(p)}
                      >
                        <i className={`bi ${p.active ? 'bi-pause' : 'bi-play'}`} aria-hidden="true"></i>
                      </button>
                      <button
                        type="button"
                        className="btn-li-danger btn-sm"
                        title="Delete course"
                        onClick={() => handleDeletePlan(p.id)}
                      >
                        <i className="bi bi-trash" aria-hidden="true"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ═══════════ TAB 3: APPLICATIONS ═══════════ */}
        {activeTab === 'applications' && (
          <div className="fade-in-up">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
              <div>
                <h2 className="h4 fw-bold text-heading mb-1">Trainee course applications &amp; inquiries</h2>
                <p className="text-muted mb-0">
                  Review trainees who applied to your coaching programs. Accept candidates to enroll them directly into your client roster.
                </p>
              </div>
              <div className="d-flex gap-2">
                <span className="badge bg-surface border p-2 text-muted">
                  Total inquiries: <strong className="text-heading">{applications.length}</strong>
                </span>
                <span className="badge bg-warning-soft text-warning border border-warning p-2">
                  Pending review: <strong>{pendingAppsCount}</strong>
                </span>
              </div>
            </div>

            <div className="spec-panel p-0 overflow-hidden">
              <div className="spec-table-wrap">
                <table className="spec-table">
                  <thead>
                    <tr>
                      <th>Trainee</th>
                      <th>Applied course</th>
                      <th>Goal &amp; focus</th>
                      <th>Plan type</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {!applications.length && <tr><td colSpan={7} className="text-center text-muted py-4">No requests yet. Members send one when they subscribe to a plan.</td></tr>}
                    {applications.map((app) => (
                      <tr key={app.id}>
                        <td>
                          <div className="spec-avatar-cell">
                            <div className="spec-client-avatar">{app.avatarInitials}</div>
                            <div>
                              <div className="fw-bold text-heading">{app.name}</div>
                              <div className="text-muted small">{app.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="badge bg-surface-alt border text-primary">{app.planName}</span>
                        </td>
                        <td>
                          <div className="fw-semi text-heading small">{app.goal}</div>
                          <div className="text-muted text-truncate" style={{ maxWidth: '240px', fontSize: '11px' }}>
                            "{app.note}"
                          </div>
                        </td>
                        <td>
                          <span className="text-muted small">{app.experience}</span>
                        </td>
                        <td>
                          <span className="text-muted small">{app.appliedDate}</span>
                        </td>
                        <td>
                          <span className={`spec-badge ${app.status}`}>{app.status}</span>
                        </td>
                        <td>
                          <div className="d-flex gap-1">
                            {app.status === 'pending' ? (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-success px-2 py-1"
                                  title="Accept & enroll trainee"
                                  onClick={() => handleUpdateAppStatus(app.id, 'accepted')}
                                >
                                  <i className="bi bi-check-lg" aria-hidden="true"></i> Accept
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger px-2 py-1"
                                  title="Decline application"
                                  onClick={() => handleUpdateAppStatus(app.id, 'declined')}
                                >
                                  <i className="bi bi-x-lg" aria-hidden="true"></i>
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary px-2 py-1"
                                onClick={() => setSelectedApp(app)}
                              >
                                View note
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ═══════════ TAB 4: CLIENTS ═══════════ */}
        {activeTab === 'clients' && (
          <div className="fade-in-up">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
              <div>
                <h2 className="h4 fw-bold text-heading mb-1">Active Client Roster ({clients.length})</h2>
                <p className="text-muted mb-0">
                  Track trainee adherence, upcoming check-ins, and progressive overload milestones.
                </p>
              </div>
              <button
                type="button"
                className="btn-li-outline btn-sm"
                onClick={() => setActiveTab('plans')}
              >
                <i className="bi bi-clipboard2-pulse me-1" aria-hidden="true"></i> Edit plan content
              </button>
            </div>

            <div className="spec-panel p-0 overflow-hidden">
              <div className="spec-table-wrap">
                <table className="spec-table">
                  <thead>
                    <tr>
                      <th>Client</th>
                      <th>Enrolled course</th>
                      <th>Start date</th>
                      <th>Goal</th>
                      <th>Contact</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {!clients.length && <tr><td colSpan={6} className="text-center text-muted py-4">No active clients yet. Accept a request to add one.</td></tr>}
                    {clients.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <div className="spec-avatar-cell">
                            <div className="spec-client-avatar">
                              {c.name.split(' ').map((n) => n[0]).join('')}
                            </div>
                            <span className="fw-bold text-heading">{c.name}</span>
                          </div>
                        </td>
                        <td>
                          <span className="badge bg-surface-alt border text-heading">{c.planName}</span>
                        </td>
                        <td>
                          <span className="text-muted small">{c.startDate}</span>
                        </td>
                        <td>
                          <span className="text-muted small">{c.goal || '—'}</span>
                        </td>
                        <td>
                          <a className="btn btn-sm btn-outline-secondary px-2 py-1" href={`/messages?with=${c.memberId}`}>
                            <i className="bi bi-chat-dots me-1" aria-hidden="true"></i>Message
                          </a>
                        </td>
                        <td>
                          <span className="spec-badge active">{c.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ═══════════ TAB 5: REVENUE ═══════════ */}
        {activeTab === 'revenue' && (
          <div className="fade-in-up">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
              <div>
                <h2 className="h4 fw-bold text-heading mb-1">Financials, revenue &amp; payouts</h2>
                <p className="text-muted mb-0">
                  Track course subscription earnings, average trainee value, and withdraw available funds.
                </p>
              </div>
              <button
                type="button"
                className="btn-li-primary"
                onClick={() => setShowWithdrawModal(true)}
              >
                <i className="bi bi-wallet2 me-1" aria-hidden="true"></i> Withdraw Available Payout (${financials.availableBalance})
              </button>
            </div>

            {/* Financial Overview Cards */}
            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <div className="spec-stat-card">
                  <div>
                    <div className="spec-stat-value">${financials.mrr.toLocaleString()}</div>
                    <div className="spec-stat-label">Monthly recurring revenue</div>
                    <div className="spec-stat-trend up">Calculated from active subscriptions</div>
                  </div>
                </div>
              </div>

              <div className="col-md-4">
                <div className="spec-stat-card">
                  <div>
                    <div className="spec-stat-value">${financials.availableBalance.toLocaleString()}</div>
                    <div className="spec-stat-label">Available to cash out</div>
                    <div className="text-muted small">No hold period on verified accounts</div>
                  </div>
                </div>
              </div>

              <div className="col-md-4">
                <div className="spec-stat-card">
                  <div>
                    <div className="spec-stat-value">${financials.totalLifetime.toLocaleString()}</div>
                    <div className="spec-stat-label">Lifetime platform volume</div>
                    <div className="text-muted small">2025 - Present</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Transactions Table */}
            <div className="spec-panel p-0 overflow-hidden">
              <div className="p-3 border-bottom d-flex justify-content-between align-items-center">
                <h3 className="spec-panel-title m-0">
                  <i className="bi bi-receipt" aria-hidden="true"></i> Recent subscription transactions
                </h3>
                <span className="text-muted small">Automatic payout processing via Stripe Connect</span>
              </div>

              <div className="spec-table-wrap">
                <table className="spec-table">
                  <thead>
                    <tr>
                      <th>Tx ID</th>
                      <th>Client</th>
                      <th>Course plan</th>
                      <th>Amount</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {financials.transactions.map((tx) => (
                      <tr key={tx.id}>
                        <td className="font-monospace small text-muted">{tx.id}</td>
                        <td className="fw-bold text-heading">{tx.client}</td>
                        <td>
                          <span className="badge bg-surface-alt border text-heading">{tx.plan}</span>
                        </td>
                        <td className="fw-bold text-success">+${tx.amount}</td>
                        <td className="text-muted small">{tx.date}</td>
                        <td>
                          <span className="badge bg-success-soft text-success border border-success">
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ═══════════ TAB 6: PROFILE ═══════════ */}
        {activeTab === 'profile' && (
          <div className="fade-in-up">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
              <div>
                <h2 className="h4 fw-bold text-heading mb-1">Manage specialist profile &amp; bio</h2>
                <p className="text-muted mb-0">
                  This information is displayed publicly on your coach directory page and modal profiles.
                </p>
              </div>
              {profileSavedToast && (
                <div className="badge bg-success-soft text-success border border-success p-2">
                  <i className="bi bi-check-circle-fill me-1" aria-hidden="true"></i> Profile saved successfully!
                </div>
              )}
            </div>

            <div className="row g-4">
              <div className="col-lg-8">
                <div className="spec-panel">
                  <form onSubmit={handleSaveProfile}>
                    <div className="row g-3 mb-3">
                      <div className="col-md-6">
                        <label className="form-label" htmlFor="spec-name">Full professional name</label>
                        <input
                          id="spec-name"
                          type="text"
                          className="form-control"
                          value={profileForm.name}
                          onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label" htmlFor="spec-title">Professional headline / title</label>
                        <input
                          id="spec-title"
                          type="text"
                          className="form-control"
                          value={profileForm.title}
                          onChange={(e) => setProfileForm({ ...profileForm, title: e.target.value })}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label" htmlFor="spec-email">Contact email</label>
                        <input
                          id="spec-email"
                          type="email"
                          className="form-control"
                          value={profileForm.email}
                          onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label" htmlFor="spec-phone">Phone / WhatsApp</label>
                        <input
                          id="spec-phone"
                          type="text"
                          className="form-control"
                          value={profileForm.phone}
                          onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label" htmlFor="spec-rate">Base hourly consultation rate ($)</label>
                        <div className="input-group">
                          <span className="input-group-text bg-surface-alt border text-muted">$</span>
                          <input
                            id="spec-rate"
                            type="number"
                            className="form-control"
                            value={profileForm.hourlyRate}
                            onChange={(e) => setProfileForm({ ...profileForm, hourlyRate: Number(e.target.value) })}
                          />
                          <span className="input-group-text bg-surface-alt border text-muted">/hr</span>
                        </div>
                      </div>

                      <div className="col-md-6">
                        <label className="form-label" htmlFor="spec-certifications">Certifications &amp; accreditations</label>
                        <input
                          id="spec-certifications"
                          type="text"
                          className="form-control"
                          value={profileForm.certifications}
                          onChange={(e) => setProfileForm({ ...profileForm, certifications: e.target.value })}
                        />
                      </div>

                      <div className="col-12">
                        <label className="form-label" htmlFor="spec-bio">Biography &amp; coaching philosophy</label>
                        <textarea
                          id="spec-bio"
                          rows="4"
                          className="form-control"
                          value={profileForm.bio}
                          onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                        ></textarea>
                      </div>

                      <div className="col-md-6">
                        <label className="form-label" htmlFor="spec-instagram">Instagram / social handle</label>
                        <input
                          id="spec-instagram"
                          type="text"
                          className="form-control"
                          value={profileForm.instagram}
                          onChange={(e) => setProfileForm({ ...profileForm, instagram: e.target.value })}
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label" htmlFor="spec-location">Location / remote services</label>
                        <input
                          id="spec-location"
                          type="text"
                          className="form-control"
                          value={profileForm.location}
                          onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                        />
                      </div>
                    </div>

                    <ProfilePictureUpload value={profileForm.avatar} onBusyChange={setPictureBusy} onChange={(avatar) => { setProfileForm((current) => ({ ...current, avatar })); setProfileSavedToast(false); setProfileSaveError(''); }} />
                    {profileSaveError && <p className="alert alert-danger" role="alert">{profileSaveError}</p>}
                    <div className="d-flex justify-content-end gap-2 pt-3 border-top">
                      <button type="submit" className="btn-li-primary" disabled={pictureBusy}>
                        <i className="bi bi-save me-1" aria-hidden="true"></i> Save profile changes
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Profile Card Preview */}
              <div className="col-lg-4">
                <div className="spec-panel">
                  <h4 className="h6 text-muted uppercase fw-bold mb-3">Live directory card preview</h4>

                  <div className="pro-card" style={{ maxWidth: '320px', margin: '0 auto' }}>
                    <div className="pro-card-img-wrap" style={{ height: '200px' }}>
                      <img src={profileForm.avatar} alt={profileForm.name} width="96" height="96" />
                      <span className="pro-card-specialty">{profileForm.role}</span>
                      <span className="pro-card-rating">
                        <i className="bi bi-star-fill text-warning" aria-hidden="true"></i> {profileForm.rating}
                      </span>
                    </div>
                    <div className="pro-card-body p-3">
                      <div className="pro-card-name">{profileForm.name}</div>
                      <div className="pro-card-title">{profileForm.certifications}</div>
                      <p className="small text-muted mb-2 text-truncate">{profileForm.bio}</p>
                      <div className="pro-card-footer pt-2">
                        <div className="pro-card-price">
                          From <strong>${plans[0]?.price || 60}</strong><span>/mo</span>
                        </div>
                        <span className="badge bg-primary-soft text-primary">Verified Pro</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ═══════════ MODAL: EDIT / CREATE COURSE PLAN ═══════════ */}
      {editingPlan !== null && (
        <div className="spec-modal-overlay" onClick={() => setEditingPlan(null)}>
          <div className="spec-modal-box" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
              <h3 className="h5 fw-bold text-heading m-0">
                <i className="bi bi-pencil-square text-primary me-2" aria-hidden="true"></i>
                {editingPlan === 'new' ? 'Create New Course / Plan' : `Edit Course: ${planForm.name}`}
              </h3>
              <button
                type="button"
                className="btn-close btn-close-white"
                onClick={() => setEditingPlan(null)}
              ></button>
            </div>

            <form onSubmit={handleSavePlan}>
              <div className="mb-3">
                <label className="form-label" htmlFor="plan-name-input">Course / plan title *</label>
                <input
                  id="plan-name-input"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Pro Hypertrophy Blueprint"
                  value={planForm.name}
                  onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label className="form-label" htmlFor="plan-price-input">Course price ($) *</label>
                  <div className="input-group">
                    <span className="input-group-text bg-surface-alt border text-muted">$</span>
                    <input
                      id="plan-price-input"
                      type="number"
                      min="10"
                      max="2000"
                      className="form-control"
                      value={planForm.price}
                      onChange={(e) => setPlanForm({ ...planForm, price: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="col-6">
                  <label className="form-label" htmlFor="plan-billing-input">Billing interval</label>
                  <select
                    id="plan-billing-input"
                    className="form-select"
                    value={planForm.billing}
                    onChange={(e) => setPlanForm({ ...planForm, billing: e.target.value })}
                  >
                    <option value="/mo">/month</option>
                    <option value="/wk">/week</option>
                    <option value="one-time">one-time</option>
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="plan-desc-input">Short description / target audience</label>
                <input
                  id="plan-desc-input"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Ideal for lifters with 1+ year experience aiming to break plateaus"
                  value={planForm.description}
                  onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
                />
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="plan-kind-input">Plan type</label>
                <select id="plan-kind-input" className="form-select" value={planForm.kind} onChange={(e) => setPlanForm({ ...planForm, kind: e.target.value })}>
                  <option value="workout">Workout plan</option>
                  <option value="meal">Meal plan</option>
                  <option value="coaching">Coaching (workouts and meals)</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="plan-content-input">Plan content (members see this after you accept them)</label>
                <textarea
                  id="plan-content-input"
                  className="form-control font-monospace"
                  rows={5}
                  placeholder={'One line per day or meal. Example:\nDay 1 - Push: Bench press 4x8, Overhead press 3x10\nBreakfast: Oats 80 g, Greek yogurt 200 g, Banana'}
                  value={planForm.contentText}
                  onChange={(e) => setPlanForm({ ...planForm, contentText: e.target.value })}
                />
                <div className="form-text">Write the title, a colon, then items separated by commas.</div>
              </div>

              <div className="form-check form-switch mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="plan-featured-check"
                  checked={planForm.featured}
                  onChange={(e) => setPlanForm({ ...planForm, featured: e.target.checked })}
                />
                <label className="form-check-label text-heading small" htmlFor="plan-featured-check">
                  Highlight as "Most popular" plan
                </label>
              </div>

              {/* What's Included Editor */}
              <div className="mb-3">
                <label className="form-label d-flex justify-content-between align-items-center">
                  <span>What's included in this course:</span>
                  <span className="text-muted small">({planForm.includes.length} items)</span>
                </label>

                <div className="d-flex gap-2 mb-2">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Add deliverable (e.g. Weekly Video Check-in)…"
                    value={newFeatureText}
                    onChange={(e) => setNewFeatureText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddFeatureToPlan();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={handleAddFeatureToPlan}
                  >
                    Add
                  </button>
                </div>

                <div className="p-2 rounded bg-surface-alt border" style={{ maxHeight: '180px', overflowY: 'auto' }}>
                  {planForm.includes.map((feat, idx) => (
                    <div key={idx} className="d-flex align-items-center justify-content-between py-1 border-bottom border-secondary border-opacity-25">
                      <span className="small text-text d-flex align-items-center gap-2">
                        <i className="bi bi-check2 text-primary" aria-hidden="true"></i> {feat}
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm btn-link text-danger p-0"
                        onClick={() => handleRemoveFeatureFromPlan(idx)}
                      >
                        <i className="bi bi-x-circle" aria-hidden="true"></i>
                      </button>
                    </div>
                  ))}
                  {planForm.includes.length === 0 && (
                    <div className="text-muted small text-center py-2">No deliverables added yet.</div>
                  )}
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 pt-3 border-top">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => setEditingPlan(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-li-primary btn-sm">
                  <i className="bi bi-check-lg me-1" aria-hidden="true"></i> Save course &amp; pricing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══════════ MODAL: APPLICATION DETAIL NOTE ═══════════ */}
      {selectedApp && (
        <div className="spec-modal-overlay" onClick={() => setSelectedApp(null)}>
          <div className="spec-modal-box" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
              <h3 className="h5 fw-bold text-heading m-0">Trainee Application: {selectedApp.name}</h3>
              <button
                type="button"
                className="btn-close btn-close-white"
                onClick={() => setSelectedApp(null)}
              ></button>
            </div>

            <div className="mb-3">
              <div className="text-muted small">Selected course</div>
              <div className="fw-bold text-primary">{selectedApp.planName}</div>
            </div>

            <div className="mb-3">
              <div className="text-muted small">Trainee goal</div>
              <div className="fw-semi text-heading">{selectedApp.goal}</div>
            </div>

            <div className="mb-3">
              <div className="text-muted small">Trainee introduction &amp; background</div>
              <div className="p-3 bg-surface-alt rounded border text-text small mt-1">
                "{selectedApp.note}"
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 pt-3 border-top">
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setSelectedApp(null)}
              >
                Close
              </button>
              {selectedApp.status === 'pending' && (
                <>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => handleUpdateAppStatus(selectedApp.id, 'declined')}
                  >
                    Decline
                  </button>
                  <button
                    type="button"
                    className="btn-li-primary btn-sm"
                    onClick={() => handleUpdateAppStatus(selectedApp.id, 'accepted')}
                  >
                    Accept &amp; enroll
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════ MODAL: WITHDRAW FUNDS ═══════════ */}
      {showWithdrawModal && (
        <div className="spec-modal-overlay" onClick={() => setShowWithdrawModal(false)}>
          <div className="spec-modal-box text-center" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="pro-benefit-icon green mx-auto mb-3" style={{ width: '60px', height: '60px', fontSize: '1.8rem' }}>
              <i className="bi bi-bank" aria-hidden="true"></i>
            </div>
            <h3 className="h4 fw-bold text-heading mb-2">Withdraw payout balance</h3>
            <p className="text-muted small mb-4">
              Payouts are transferred directly to your verified bank account via Stripe Connect.
            </p>

            <div className="p-3 bg-surface-alt rounded border mb-4">
              <div className="text-muted small">Available for instant payout</div>
              <div className="fs-2 fw-bold text-primary">${financials.availableBalance.toLocaleString()}</div>
            </div>

            {withdrawSuccess ? (
              <div className="alert alert-success d-flex align-items-center justify-content-center gap-2">
                <i className="bi bi-check-circle-fill" aria-hidden="true"></i> Transfer initiated! Funds arriving within 24 hours.
              </div>
            ) : (
              <div className="d-flex justify-content-center gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setShowWithdrawModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-li-primary btn-sm"
                  onClick={handleWithdraw}
                  disabled={financials.availableBalance <= 0}
                >
                  Confirm Payout of ${financials.availableBalance}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
