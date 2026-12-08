import { useEffect, useRef } from 'react';
import '../../css/pages/react-admindashboard.css';
import initializeController from '../../js/pages/admin.js';
export default function AdminDashboard() {
  const actions = useRef({});
  useEffect(() => {
    initializeController();
  }, []);
  return <div className="page-admin-dashboard ">




<div style={{
      "paddingTop": "var(--navbar-height)"
    }}>
<div className="admin-subnav">
<div className="container-fluid px-3 px-lg-4 d-flex gap-1">
<a href="#overview" data-tab="overview" className="subnav-link active">
<i className="bi bi-speedometer2" aria-hidden="true"></i>{" Overview\n        "}</a>
<a href="#users" data-tab="users" className="subnav-link">
<i className="bi bi-people" aria-hidden="true"></i>{" Users & validity review\n          "}<span className="subnav-badge" id="badge-nav-users">{"10"}</span>
</a>
<a href="#content" data-tab="content" className="subnav-link">
<i className="bi bi-chat-square-text" aria-hidden="true"></i>{" Community content\n        "}</a>
<a href="#applications" data-tab="applications" className="subnav-link">
<i className="bi bi-person-badge" aria-hidden="true"></i>{" Applications\n          "}<span className="subnav-badge" id="badge-nav-apps">{"4"}</span>
</a>
<a href="#workouts" data-tab="workouts" className="subnav-link">
<i className="bi bi-activity" aria-hidden="true"></i>{" Workouts & exercises\n        "}</a>
<a href="#reports" data-tab="reports" className="subnav-link">
<i className="bi bi-flag" aria-hidden="true"></i>{" Moderation & reports\n          "}<span className="subnav-badge" id="badge-nav-reports">{"3"}</span>
</a>
<a href="#settings" data-tab="settings" className="subnav-link">
<i className="bi bi-sliders" aria-hidden="true"></i>{" Global settings\n        "}</a>
<a href="#audit" data-tab="audit" className="subnav-link">
<i className="bi bi-journal-text" aria-hidden="true"></i>{" Audit trail\n        "}</a>
</div>
</div>
</div>

<main className="container-fluid px-3 px-lg-4 py-4">

<div className="admin-tab-section" id="tab-overview">
<div className="admin-hero-banner fade-in-up">
<div>
<h1 className="h3 fw-bold mb-1">{"Administrative command center"}</h1>
<p className="text-body-secondary mb-0">{"Full control over platform users, validity verification, community moderation, and platform settings."}</p>
</div>
<div className="d-flex gap-2">
<a href="#users" className="btn-li-primary btn-sm" onClick={event => {
              document.querySelector('[data-tab=\'users\']').click();
            }}>
<i className="bi bi-shield-check me-1" aria-hidden="true"></i>{" Review users & validity\n          "}</a>
<button className="btn-li-outline btn-sm" data-bs-toggle="modal" data-bs-target="#createBroadcastModal">
<i className="bi bi-megaphone me-1" aria-hidden="true"></i>{" Broadcast announcement\n          "}</button>
</div>
</div>

<div className="stats-grid fade-in-up">
<div className="stat-card">
<div className="stat-icon bg-primary-soft text-primary"><i className="bi bi-people-fill" aria-hidden="true"></i></div>
<div>
<div className="stat-value" id="stat-total-users">{"10"}</div>
<div className="stat-label">{"Total users"}</div>
<div className="stat-change up"><i className="bi bi-arrow-up-short" aria-hidden="true"></i>{"100% active database"}</div>
</div>
</div>
<div className="stat-card">
<div className="stat-icon bg-success-soft text-success"><i className="bi bi-patch-check-fill" aria-hidden="true"></i></div>
<div>
<div className="stat-value" id="stat-validity-rate">{"80%"}</div>
<div className="stat-label">{"Validity verification rate"}</div>
<div className="stat-change up"><i className="bi bi-check-circle" aria-hidden="true"></i>{"Audited by admin"}</div>
</div>
</div>
<div className="stat-card">
<div className="stat-icon bg-accent-soft text-accent"><i className="bi bi-person-badge-fill" aria-hidden="true"></i></div>
<div>
<div className="stat-value" id="stat-verified-pros">{"3"}</div>
<div className="stat-label">{"Verified coaches & pros"}</div>
<div className="stat-change up"><i className="bi bi-star" aria-hidden="true"></i>{"Active coaches"}</div>
</div>
</div>
<div className="stat-card">
<div className="stat-icon bg-warning-soft text-warning"><i className="bi bi-hourglass-split" aria-hidden="true"></i></div>
<div>
<div className="stat-value" id="stat-pending-apps">{"4"}</div>
<div className="stat-label">{"Pending applications"}</div>
<div className="stat-change" style={{
                "color": "var(--color-warning)"
              }}><i className="bi bi-clock" aria-hidden="true"></i>{"Needs review"}</div>
</div>
</div>
<div className="stat-card">
<div className="stat-icon bg-info-soft text-info"><i className="bi bi-chat-square-text-fill" aria-hidden="true"></i></div>
<div>
<div className="stat-value" id="stat-total-posts">{"5"}</div>
<div className="stat-label">{"Community posts"}</div>
<div className="stat-change up"><i className="bi bi-chat" aria-hidden="true"></i>{"Live discussions"}</div>
</div>
</div>
<div className="stat-card">
<div className="stat-icon bg-danger-soft text-danger"><i className="bi bi-flag-fill" aria-hidden="true"></i></div>
<div>
<div className="stat-value" id="stat-open-reports">{"3"}</div>
<div className="stat-label">{"Open reports"}</div>
<div className="stat-change down"><i className="bi bi-shield-exclamation" aria-hidden="true"></i>{"Pending action"}</div>
</div>
</div>
</div>

<div className="row g-4 mb-4">
<div className="col-lg-8">
<div className="chart-card fade-in-up">
<div className="chart-header">
<div>
<div className="chart-title">{"Platform engagement & user activity"}</div>
<small className="text-muted">{"Daily workouts logged, comments, and community interactions"}</small>
</div>
<div className="d-flex gap-1">
<button className="btn btn-sm btn-outline-secondary active">{"7D"}</button>
<button className="btn btn-sm btn-outline-secondary">{"30D"}</button>
<button className="btn btn-sm btn-outline-secondary">{"90D"}</button>
</div>
</div>
<div className="spark-bars" style={{
                "height": "120px"
              }}>
<div className="spark-bar"></div>
<div className="spark-bar"></div>
<div className="spark-bar"></div>
<div className="spark-bar"></div>
<div className="spark-bar"></div>
<div className="spark-bar"></div>
<div className="spark-bar"></div>
<div className="spark-bar"></div>
<div className="spark-bar"></div>
<div className="spark-bar"></div>
<div className="spark-bar"></div>
<div className="spark-bar"></div>
</div>
<div className="d-flex justify-content-between mt-3 text-muted" style={{
                "fontSize": "var(--fs-xs)"
              }}>
<span>{"Mon"}</span><span>{"Tue"}</span><span>{"Wed"}</span><span>{"Thu"}</span><span>{"Fri"}</span><span>{"Sat"}</span><span>{"Sun"}</span>
</div>
</div>
</div>
<div className="col-lg-4">
<div className="card-li-flat fade-in-up" style={{
              "height": "100%"
            }}>
<h5 className="fw-bold mb-3 d-flex align-items-center justify-content-between">
<span>{"Platform health"}</span>
<span className="badge-validity valid"><i className="bi bi-check-circle-fill" aria-hidden="true"></i>{" 100% Operational"}</span>
</h5>
<div className="d-flex justify-content-between py-2 border-bottom">
<span className="text-muted small">{"Auto-Moderation filter"}</span>
<span className="fw-semibold small text-success"><i className="bi bi-shield-check me-1" aria-hidden="true"></i>{"Active (moderate)"}</span>
</div>
<div className="d-flex justify-content-between py-2 border-bottom">
<span className="text-muted small">{"New user registration"}</span>
<span className="fw-semibold small text-success">{"Enabled"}</span>
</div>
<div className="d-flex justify-content-between py-2 border-bottom">
<span className="text-muted small">{"Community posting"}</span>
<span className="fw-semibold small text-success">{"Active & open"}</span>
</div>
<div className="d-flex justify-content-between py-2 border-bottom">
<span className="text-muted small">{"AI fitness assistant"}</span>
<span className="fw-semibold small text-primary"><i className="bi bi-robot me-1" aria-hidden="true"></i>{"Online"}</span>
</div>
<div className="d-flex justify-content-between py-2">
<span className="text-muted small">{"Maintenance mode"}</span>
<span className="fw-semibold small text-muted">{"Off"}</span>
</div>
<a href="#settings" className="btn btn-outline-secondary btn-sm w-100 mt-3" onClick={event => {
                document.querySelector('[data-tab=\'settings\']').click();
              }}>
<i className="bi bi-gear me-1" aria-hidden="true"></i>{" Change system settings\n            "}</a>
</div>
</div>
</div>

<div className="admin-table-card fade-in-up">
<div className="admin-table-header">
<h5><i className="bi bi-journal-check text-primary me-2" aria-hidden="true"></i>{"Recent administrative activity"}</h5>
<a href="#audit" className="btn btn-link btn-sm text-decoration-none text-primary" onClick={event => {
              document.querySelector('[data-tab=\'audit\']').click();
            }}>{"\n            View full audit trail "}<i className="bi bi-arrow-right" aria-hidden="true"></i>
</a>
</div>
<div className="p-3">
<ul className="activity-list" id="recent-activity-list">

</ul>
</div>
</div>
</div>

<div className="admin-tab-section" id="tab-users" style={{
        "display": "none"
      }}>
<div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
<div>
<h1 className="h3 fw-bold mb-1">{"Users & validity review center"}</h1>
<p className="text-body-secondary mb-0">{"Inspect user accounts, grant or revoke validity, audit trust scores, and edit user privileges."}</p>
</div>
<button className="btn-li-primary" data-bs-toggle="modal" data-bs-target="#addUserModal">
<i className="bi bi-person-plus-fill me-1" aria-hidden="true"></i>{" Add new user\n        "}</button>
</div>
<div className="admin-table-card">

<div className="admin-table-header border-bottom">
<div className="d-flex gap-2 flex-wrap flex-grow-1 align-items-center">
<div className="input-group" style={{
                "maxWidth": "320px"
              }}>
<span className="input-group-text bg-transparent border-end-0 text-muted"><i className="bi bi-search" aria-hidden="true"></i></span>
<input type="text" id="user-search" className="form-control border-start-0 ps-0" placeholder="Search by name, email, role…" />
</div>
<select id="role-filter" className="form-select form-select-sm" style={{
                "maxWidth": "160px"
              }}>
<option value="">{"All roles"}</option>
<option value="Admin">{"Admin"}</option>
<option value="Coach">{"Coach"}</option>
<option value="Nutritionist">{"Nutritionist"}</option>
<option value="Member">{"Member"}</option>
</select>
<select id="validity-filter" className="form-select form-select-sm" style={{
                "maxWidth": "180px"
              }}>
<option value="">{"All validity states"}</option>
<option value="Verified & Valid">{"Verified & valid"}</option>
<option value="Pending Verification">{"Pending verification"}</option>
<option value="Validity Revoked">{"Validity revoked"}</option>
<option value="Unverified">{"Unverified"}</option>
</select>
<select id="status-filter" className="form-select form-select-sm" style={{
                "maxWidth": "160px"
              }}>
<option value="">{"All statuses"}</option>
<option value="Active">{"Active"}</option>
<option value="Suspended">{"Suspended"}</option>
<option value="Under Review">{"Under review"}</option>
<option value="Banned">{"Banned"}</option>
</select>
</div>
</div>

<div className="table-responsive-container">
<table className="admin-table">
<thead>
<tr>
<th>{"User account"}</th>
<th>{"Role"}</th>
<th>{"Validity status"}</th>
<th>{"Status"}</th>
<th>{"Trust score"}</th>
<th>{"Joined"}</th>
<th style={{
                    "minWidth": "160px"
                  }}>{"Admin controls"}</th>
</tr>
</thead>
<tbody id="users-table-body">

</tbody>
</table>
</div>
<div className="admin-table-footer">
<span className="table-info" id="users-table-info">{"Loading users…"}</span>
<small className="text-muted">{"Click the shield icon "}<i className="bi bi-shield-check text-primary" aria-hidden="true"></i>{" to open the full user audit & validity dossier."}</small>
</div>
</div>
</div>

<div className="admin-tab-section" id="tab-content" style={{
        "display": "none"
      }}>
<div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
<div>
<h1 className="h3 fw-bold mb-1">{"Community content management"}</h1>
<p className="text-body-secondary mb-0">{"Curate user posts, moderate comments, pin platform announcements, and remove policy-violating discussions."}</p>
</div>
<button className="btn-li-primary" data-bs-toggle="modal" data-bs-target="#createBroadcastModal">
<i className="bi bi-pin-angle me-1" aria-hidden="true"></i>{" Post pinned announcement\n        "}</button>
</div>
<div className="admin-table-card mb-4">
<div className="admin-table-header">
<div className="input-group" style={{
              "maxWidth": "320px"
            }}>
<span className="input-group-text bg-transparent border-end-0 text-muted"><i className="bi bi-search" aria-hidden="true"></i></span>
<input type="text" id="post-search" className="form-control border-start-0 ps-0" placeholder="Filter posts…" />
</div>
<small className="text-muted">{"Use pin icon to feature posts, lock icon to freeze comments."}</small>
</div>
<div className="table-responsive-container">
<table className="admin-table">
<thead>
<tr>
<th>{"Post title & excerpt"}</th>
<th>{"Author"}</th>
<th>{"Category"}</th>
<th>{"Status"}</th>
<th>{"Engagement"}</th>
<th>{"Actions"}</th>
</tr>
</thead>
<tbody id="admin-posts-table-body">

</tbody>
</table>
</div>
</div>
<div className="card-li-flat">
<h5 className="fw-bold mb-3"><i className="bi bi-chat-left-dots text-primary me-2" aria-hidden="true"></i>{"Recent comments moderation"}</h5>
<div id="admin-comments-list">

</div>
</div>
</div>

<div className="admin-tab-section" id="tab-applications" style={{
        "display": "none"
      }}>
<div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
<div>
<h1 className="h3 fw-bold mb-1">{"Professional applications & credentials"}</h1>
<p className="text-body-secondary mb-0">{"Evaluate personal trainer and nutritionist credentials. Approving grants verified coach/nutritionist validity."}</p>
</div>
<div className="d-flex gap-2">
<select id="app-status-filter" defaultValue="pending" className="form-select form-select-sm" style={{
              "width": "160px"
            }}>
<option value="">{"All applications"}</option>
<option value="pending">{"Pending"}</option>
<option value="approved">{"Approved"}</option>
<option value="rejected">{"Rejected"}</option>
</select>
</div>
</div>
<div id="applications-list">

</div>
</div>

<div className="admin-tab-section" id="tab-workouts" style={{
        "display": "none"
      }}>
<div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
<div>
<h1 className="h3 fw-bold mb-1">{"Workouts & exercise library"}</h1>
<p className="text-body-secondary mb-0">{"Manage platform-wide exercises, muscle groupings, equipment specifications, and featured workouts."}</p>
</div>
<button className="btn-li-primary" data-bs-toggle="modal" data-bs-target="#exerciseModal" onClick={event => {
            document.getElementById('formExercise').reset();
            document.getElementById('modalExerciseId').value = '';
          }}>
<i className="bi bi-plus-lg me-1" aria-hidden="true"></i>{" Add exercise\n        "}</button>
</div>
<div className="admin-table-card">
<div className="admin-table-header">
<div className="d-flex gap-2 flex-wrap">
<input type="text" id="exercise-search" className="form-control form-control-sm" placeholder="Search exercises, muscles…" style={{
                "maxWidth": "260px"
              }} />
<select id="exercise-diff-filter" className="form-select form-select-sm" style={{
                "maxWidth": "180px"
              }}>
<option value="">{"All difficulties"}</option>
<option value="Beginner">{"Beginner"}</option>
<option value="Intermediate">{"Intermediate"}</option>
<option value="Advanced">{"Advanced"}</option>
</select>
</div>
</div>
<div className="table-responsive-container">
<table className="admin-table">
<thead>
<tr>
<th>{"Exercise name"}</th>
<th>{"Target muscle"}</th>
<th>{"Equipment"}</th>
<th>{"Difficulty"}</th>
<th>{"Featured"}</th>
<th>{"Actions"}</th>
</tr>
</thead>
<tbody id="exercises-table-body">

</tbody>
</table>
</div>
</div>
</div>

<div className="admin-tab-section" id="tab-reports" style={{
        "display": "none"
      }}>
<div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
<div>
<h1 className="h3 fw-bold mb-1">{"Moderation & safety reports"}</h1>
<p className="text-body-secondary mb-0">{"Review user-submitted flags regarding spam, dangerous advice, harassment, or bot activity."}</p>
</div>
<select id="report-status-filter" defaultValue="open" className="form-select form-select-sm" style={{
            "width": "160px"
          }}>
<option value="">{"All reports"}</option>
<option value="open">{"Open"}</option>
<option value="under-review">{"Under review"}</option>
<option value="resolved">{"Resolved"}</option>
</select>
</div>
<div id="reports-list">

</div>
</div>

<div className="admin-tab-section" id="tab-settings" style={{
        "display": "none"
      }}>
<div className="page-header mb-4">
<h1 className="h3 fw-bold mb-1">{"Global website configuration"}</h1>
<p className="text-body-secondary mb-0">{"Set platform-wide announcements, toggle feature accessibility, and enforce safety policies."}</p>
</div>
<form id="formSiteSettings">

<div className="card-li-flat mb-4">
<h5 className="fw-bold mb-3"><i className="bi bi-megaphone-fill text-warning me-2" aria-hidden="true"></i>{"Site announcement bar"}</h5>
<p className="text-muted small">{"Broadcast an alert or banner message at the top of every page across the website."}</p>
<div id="bannerPreviewBox" className="announcement-banner-preview primary mb-3">
<span><i className="bi bi-megaphone-fill me-2" aria-hidden="true"></i>{"Banner message preview…"}</span>
<span className="badge bg-dark text-light">{"Live preview"}</span>
</div>
<div className="row g-3">
<div className="col-md-3">
<div className="form-check form-switch mt-2">
<input className="form-check-input" type="checkbox" id="settingBannerEnabled" defaultChecked={true} />
<label className="form-check-label fw-semibold" htmlFor="settingBannerEnabled">{"Display banner"}</label>
</div>
</div>
<div className="col-md-6">
<label className="form-label small text-muted">{"Banner text"}</label>
<input type="text" id="settingBannerText" className="form-control" placeholder="Enter announcement text…" />
</div>
<div className="col-md-3">
<label className="form-label small text-muted">{"Color theme"}</label>
<select id="settingBannerType" className="form-select">
<option value="primary">{"Primary emerald"}</option>
<option value="warning">{"Warning amber"}</option>
<option value="danger">{"Danger red"}</option>
<option value="info">{"Info cyan"}</option>
</select>
</div>
</div>
</div>

<div className="card-li-flat mb-4">
<h5 className="fw-bold mb-3"><i className="bi bi-toggles text-primary me-2" aria-hidden="true"></i>{"Platform feature controls"}</h5>
<p className="text-muted small">{"Instantly enable or restrict website features platform-wide."}</p>
<div className="row g-3">
<div className="col-md-6">
<div className="permission-switch-row">
<div>
<div className="perm-title">{"User registrations"}</div>
<div className="perm-desc">{"Allow new visitor signups on the registration page"}</div>
</div>
<div className="form-check form-switch">
<input className="form-check-input" type="checkbox" id="settingAllowRegistration" defaultChecked={true} />
</div>
</div>
</div>
<div className="col-md-6">
<div className="permission-switch-row">
<div>
<div className="perm-title">{"Community feed posting"}</div>
<div className="perm-desc">{"Allow members to publish new community posts"}</div>
</div>
<div className="form-check form-switch">
<input className="form-check-input" type="checkbox" id="settingAllowPosting" defaultChecked={true} />
</div>
</div>
</div>
<div className="col-md-6">
<div className="permission-switch-row">
<div>
<div className="perm-title">{"Custom workout creation"}</div>
<div className="perm-desc">{"Allow members to create and share new workout routines"}</div>
</div>
<div className="form-check form-switch">
<input className="form-check-input" type="checkbox" id="settingAllowWorkouts" defaultChecked={true} />
</div>
</div>
</div>
<div className="col-md-6">
<div className="permission-switch-row">
<div>
<div className="perm-title">{"AI fitness assistant"}</div>
<div className="perm-desc">{"Enable interactive AI coaching widget across the website"}</div>
</div>
<div className="form-check form-switch">
<input className="form-check-input" type="checkbox" id="settingAiEnabled" defaultChecked={true} />
</div>
</div>
</div>
<div className="col-md-6">
<div className="permission-switch-row border-danger">
<div>
<div className="perm-title text-danger">{"Maintenance mode"}</div>
<div className="perm-desc">{"Lockdown site for all non-admin users during updates"}</div>
</div>
<div className="form-check form-switch">
<input className="form-check-input" type="checkbox" id="settingMaintenance" />
</div>
</div>
</div>
<div className="col-md-6">
<div className="permission-switch-row">
<div>
<div className="perm-title">{"Auto-Moderation sensitivity"}</div>
<div className="perm-desc">{"Heuristic strictness for detecting spam and abusive content"}</div>
</div>
<select id="settingAutoMod" defaultValue="moderate" className="form-select form-select-sm" style={{
                    "width": "130px"
                  }}>
<option value="strict">{"Strict"}</option>
<option value="moderate">{"Moderate"}</option>
<option value="off">{"Off"}</option>
</select>
</div>
</div>
</div>
<div className="mt-4 d-flex justify-content-between align-items-center">
<button type="submit" className="btn-li-primary">
<i className="bi bi-check2-circle me-1" aria-hidden="true"></i>{" Save platform settings\n            "}</button>
<button type="button" className="btn btn-outline-danger btn-sm" id="btnResetStore">
<i className="bi bi-arrow-counterclockwise me-1" aria-hidden="true"></i>{" Reset demo database to factory defaults\n            "}</button>
</div>
</div>
</form>
</div>

<div className="admin-tab-section" id="tab-audit" style={{
        "display": "none"
      }}>
<div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
<div>
<h1 className="h3 fw-bold mb-1">{"Administrative audit trail"}</h1>
<p className="text-body-secondary mb-0">{"Tamper-evident record of all administrative actions, validity decisions, disciplinary sanctions, and content edits."}</p>
</div>
<button className="btn-li-outline" id="btnExportAudit">
<i className="bi bi-download me-1" aria-hidden="true"></i>{" Export audit log (JSON)\n        "}</button>
</div>
<div className="admin-table-card">
<div className="admin-table-header">
<input type="text" id="audit-search" className="form-control form-control-sm" placeholder="Filter audit trail…" style={{
              "maxWidth": "300px"
            }} />
</div>
<div className="table-responsive-container">
<table className="admin-table">
<thead>
<tr>
<th>{"Timestamp"}</th>
<th>{"Action"}</th>
<th>{"Target entity"}</th>
<th>{"Details / notes"}</th>
<th>{"Admin user"}</th>
</tr>
</thead>
<tbody id="audit-table-body">

</tbody>
</table>
</div>
</div>
</div>
</main>


<div className="modal fade" id="userReviewModal" tabIndex="-1" aria-labelledby="userReviewModalLabel" aria-hidden="true">
<div className="modal-dialog modal-dialog-centered modal-lg">
<div className="modal-content">
<div className="modal-header border-bottom">
<div className="d-flex align-items-center gap-3">
<div id="dossierUserAvatar" className="avatar-placeholder lg" style={{
                "fontWeight": "700"
              }}>{"AM"}</div>
<div>
<h5 className="modal-title fw-bold mb-0 d-flex align-items-center gap-2" id="userReviewModalLabel">
<span id="dossierUserName">{"User dossier"}</span>
<span id="dossierUserRoleBadge" className="badge-li badge-primary">{"Role"}</span>
</h5>
<div className="text-muted small">
<span id="dossierUserEmail">{"email@example.com"}</span>{" • Member since "}<span id="dossierUserJoined">{"Date"}</span>
</div>
</div>
</div>
<button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
</div>
<div className="modal-body p-4">

<ul className="nav nav-pills-admin mb-4" id="dossierTabs" role="tablist">
<li className="nav-item">
<button className="nav-link active" data-bs-toggle="pill" data-bs-target="#dossier-tab-validity" type="button">
<i className="bi bi-patch-check me-1" aria-hidden="true"></i>{" Validity & identity\n              "}</button>
</li>
<li className="nav-item">
<button className="nav-link" data-bs-toggle="pill" data-bs-target="#dossier-tab-reviews" type="button">
<i className="bi bi-star me-1" aria-hidden="true"></i>{" User reviews\n              "}</button>
</li>
<li className="nav-item">
<button className="nav-link" data-bs-toggle="pill" data-bs-target="#dossier-tab-permissions" type="button">
<i className="bi bi-shield-lock me-1" aria-hidden="true"></i>{" Permissions\n              "}</button>
</li>
<li className="nav-item">
<button className="nav-link" data-bs-toggle="pill" data-bs-target="#dossier-tab-edit" type="button">
<i className="bi bi-pencil-square me-1" aria-hidden="true"></i>{" Edit profile\n              "}</button>
</li>
<li className="nav-item">
<button className="nav-link" data-bs-toggle="pill" data-bs-target="#dossier-tab-disciplinary" type="button">
<i className="bi bi-exclamation-triangle me-1" aria-hidden="true"></i>{" Disciplinary\n              "}</button>
</li>
</ul>
<div className="tab-content">

<div className="tab-pane fade show active" id="dossier-tab-validity">
<div className="validity-hero-card mb-3">
<div className="d-flex justify-content-between align-items-center mb-3">
<div>
<div className="text-muted small fw-semibold">{"Current validity status"}</div>
<div id="dossierValidityBadge" className="badge-validity valid mt-1 fs-6">
<i className="bi bi-patch-check-fill" aria-hidden="true"></i>{" Verified & valid\n                    "}</div>
</div>
<div className="text-end">
<div className="text-muted small fw-semibold">{"Validity expiry"}</div>
<div className="fw-bold text-light" id="dossierValidityExpiry">{"2027-10-15"}</div>
</div>
</div>
<div className="mb-3">
<div className="d-flex justify-content-between align-items-center mb-1">
<label className="form-label small text-muted mb-0">{"Platform trust & compliance score"}</label>
<span id="dossierTrustDisplay" className="fw-bold text-primary">{"95%"}</span>
</div>
<input type="range" className="form-range" id="dossierTrustSlider" min="0" max="100" defaultValue="95" />
</div>
</div>
<div className="card-li-flat p-3 mb-3">
<h6 className="fw-bold mb-2">{"Modify validity determination"}</h6>
<div className="row g-2 mb-2">
<div className="col-md-6">
<label className="form-label small text-muted">{"Validity classification"}</label>
<select id="dossierValiditySelect" className="form-select form-select-sm">
<option value="Verified & Valid">{"Verified & valid"}</option>
<option value="Pending Verification">{"Pending verification"}</option>
<option value="Validity Revoked">{"Validity revoked"}</option>
<option value="Unverified">{"Unverified"}</option>
</select>
</div>
<div className="col-md-6">
<label className="form-label small text-muted">{"Expiration / renewal date"}</label>
<input type="date" id="dossierValidityExpiryInput" className="form-control form-control-sm" defaultValue="2027-10-15" />
</div>
</div>
<div className="mb-2">
<label className="form-label small text-muted">{"Audit verification notes"}</label>
<textarea id="dossierValidityNotes" className="form-control form-control-sm" rows="2" placeholder="Record verification rationale, certificate checks…"></textarea>
</div>
<button type="button" id="btnSaveValidityDecision" className="btn-li-primary btn-sm">
<i className="bi bi-check-lg me-1" aria-hidden="true"></i>{" Apply validity determination\n                "}</button>
</div>
</div>

<div className="tab-pane fade" id="dossier-tab-reviews">
<h6 className="fw-bold mb-3">{"Reviews & client feedback history"}</h6>
<div id="dossierReviewsList" className="mb-4">

</div>
<div className="card-li-flat p-3">
<h6 className="fw-bold mb-2">{"Issue official administrator review / commendation"}</h6>
<div className="row g-2 mb-2">
<div className="col-md-3">
<label className="form-label small text-muted">{"Rating"}</label>
<select id="newAdminReviewRating" className="form-select form-select-sm">
<option value="5">{"★★★★★ (5/5)"}</option>
<option value="4">{"★★★★☆ (4/5)"}</option>
<option value="3">{"★★★☆☆ (3/5)"}</option>
<option value="2">{"★★☆☆☆ (2/5)"}</option>
<option value="1">{"★☆☆☆☆ (1/5)"}</option>
</select>
</div>
<div className="col-md-9">
<label className="form-label small text-muted">{"Review remarks"}</label>
<input type="text" id="newAdminReviewText" className="form-control form-control-sm" placeholder="Official admin feedback notes…" />
</div>
</div>
<button type="button" id="btnAddAdminReview" className="btn-li-primary btn-sm">
<i className="bi bi-send me-1" aria-hidden="true"></i>{" Publish admin review\n                "}</button>
</div>
</div>

<div className="tab-pane fade" id="dossier-tab-permissions">
<h6 className="fw-bold mb-2">{"Granular user feature permissions"}</h6>
<p className="text-muted small mb-3">{"Grant or restrict specific platform privileges for this user."}</p>
<div className="permission-switch-row">
<div>
<div className="perm-title">{"Community posting"}</div>
<div className="perm-desc">{"Create new discussion posts in the community feed"}</div>
</div>
<div className="form-check form-switch">
<input className="form-check-input" type="checkbox" id="permCanPost" />
</div>
</div>
<div className="permission-switch-row">
<div>
<div className="perm-title">{"Comment on discussions"}</div>
<div className="perm-desc">{"Post replies and comments on existing threads"}</div>
</div>
<div className="form-check form-switch">
<input className="form-check-input" type="checkbox" id="permCanComment" />
</div>
</div>
<div className="permission-switch-row">
<div>
<div className="perm-title">{"Create workouts & exercises"}</div>
<div className="perm-desc">{"Create and share custom training routines"}</div>
</div>
<div className="form-check form-switch">
<input className="form-check-input" type="checkbox" id="permCanCreateWorkouts" />
</div>
</div>
<div className="permission-switch-row">
<div>
<div className="perm-title">{"Accept client bookings"}</div>
<div className="perm-desc">{"Available for coaches and nutritionists offering services"}</div>
</div>
<div className="form-check form-switch">
<input className="form-check-input" type="checkbox" id="permCanAcceptBookings" />
</div>
</div>
<div className="permission-switch-row">
<div>
<div className="perm-title">{"Direct messaging"}</div>
<div className="perm-desc">{"Send private messages to coaches and members"}</div>
</div>
<div className="form-check form-switch">
<input className="form-check-input" type="checkbox" id="permCanMessage" />
</div>
</div>
<button type="button" id="btnSavePermissions" className="btn-li-primary btn-sm mt-3">
<i className="bi bi-check2 me-1" aria-hidden="true"></i>{" Save permissions\n              "}</button>
</div>

<div className="tab-pane fade" id="dossier-tab-edit">
<h6 className="fw-bold mb-3">{"Direct account detail editor"}</h6>
<div className="row g-3">
<div className="col-md-6">
<label className="form-label small text-muted">{"Full name"}</label>
<input type="text" id="editUserName" className="form-control form-control-sm" />
</div>
<div className="col-md-6">
<label className="form-label small text-muted">{"Email address"}</label>
<input type="email" id="editUserEmail" className="form-control form-control-sm" />
</div>
<div className="col-md-6">
<label className="form-label small text-muted">{"Role assignment"}</label>
<select id="editUserRole" className="form-select form-select-sm">
<option value="Member">{"Member"}</option>
<option value="Coach">{"Coach"}</option>
<option value="Nutritionist">{"Nutritionist"}</option>
<option value="Admin">{"Administrator"}</option>
</select>
</div>
<div className="col-md-6">
<label className="form-label small text-muted">{"Specialty / subtitle"}</label>
<input type="text" id="editUserSpecialty" className="form-control form-control-sm" placeholder="e.g. Powerlifting & Hypertrophy" />
</div>
<div className="col-md-6">
<label className="form-label small text-muted">{"Hourly rate ($ / hr)"}</label>
<input type="number" id="editUserHourlyRate" className="form-control form-control-sm" placeholder="0" />
</div>
<div className="col-12">
<label className="form-label small text-muted">{"User bio"}</label>
<textarea id="editUserBio" className="form-control form-control-sm" rows="3"></textarea>
</div>
</div>
<button type="button" id="btnSaveUserEdits" className="btn-li-primary btn-sm mt-3">
<i className="bi bi-save me-1" aria-hidden="true"></i>{" Save profile changes\n              "}</button>
</div>

<div className="tab-pane fade" id="dossier-tab-disciplinary">
<div className="d-flex justify-content-between align-items-center mb-3">
<h6 className="fw-bold mb-0">{"Disciplinary status"}</h6>
<div>{"Current: "}<span id="dossierCurrentStatus" className="badge-li badge-success">{"Active"}</span></div>
</div>
<div id="dossierWarningsList" className="mb-3">

</div>
</div>
</div>
</div>
<div className="modal-footer">
<button type="button" className="btn-li-outline btn-sm" data-bs-dismiss="modal">{"Close"}</button>
</div>
</div>
</div>
</div>

<div className="modal fade" id="addUserModal" tabIndex="-1" aria-hidden="true">
<div className="modal-dialog modal-dialog-centered">
<div className="modal-content">
<form id="formAddUser">
<div className="modal-header">
<h5 className="modal-title fw-bold">{"Provision new user"}</h5>
<button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
</div>
<div className="modal-body p-4">
<div className="mb-3">
<label className="form-label small text-muted">{"Full name"}</label>
<input type="text" id="newUserName" className="form-control" placeholder="e.g. Elena Rostova" required={true} />
</div>
<div className="mb-3">
<label className="form-label small text-muted">{"Email address"}</label>
<input type="email" id="newUserEmail" className="form-control" placeholder="e.g. elena@example.com" required={true} />
</div>
<div className="row g-2 mb-3">
<div className="col-6">
<label className="form-label small text-muted">{"Role"}</label>
<select id="newUserRole" className="form-select">
<option value="Member">{"Member"}</option>
<option value="Coach">{"Coach"}</option>
<option value="Nutritionist">{"Nutritionist"}</option>
<option value="Admin">{"Admin"}</option>
</select>
</div>
<div className="col-6">
<label className="form-label small text-muted">{"Validity level"}</label>
<select id="newUserValidity" className="form-select">
<option value="Verified & Valid">{"Verified & valid"}</option>
<option value="Unverified">{"Unverified"}</option>
<option value="Pending Verification">{"Pending"}</option>
</select>
</div>
</div>
<div className="mb-3">
<label className="form-label small text-muted">{"Bio"}</label>
<textarea id="newUserBio" className="form-control" rows="2" placeholder="Bio description…"></textarea>
</div>
</div>
<div className="modal-footer">
<button type="button" className="btn-li-outline" data-bs-dismiss="modal">{"Cancel"}</button>
<button type="submit" className="btn-li-primary">{"Create user"}</button>
</div>
</form>
</div>
</div>
</div>

<div className="modal fade" id="editPostModal" tabIndex="-1" aria-hidden="true">
<div className="modal-dialog modal-dialog-centered modal-lg">
<div className="modal-content">
<form id="formEditPost">
<input type="hidden" id="modalEditPostId" />
<div className="modal-header">
<h5 className="modal-title fw-bold">{"Edit community post"}</h5>
<button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
</div>
<div className="modal-body p-4">
<div className="mb-3">
<label className="form-label small text-muted">{"Post title"}</label>
<input type="text" id="modalEditPostTitle" className="form-control" required={true} />
</div>
<div className="row g-2 mb-3">
<div className="col-md-6">
<label className="form-label small text-muted">{"Category"}</label>
<select id="modalEditPostCategory" className="form-select">
<option value="tips">{"Tips"}</option>
<option value="workout">{"Workout"}</option>
<option value="nutrition">{"Nutrition"}</option>
<option value="progress">{"Progress"}</option>
<option value="question">{"Question"}</option>
<option value="motivation">{"Motivation"}</option>
</select>
</div>
<div className="col-md-6">
<label className="form-label small text-muted">{"Status"}</label>
<select id="modalEditPostStatus" className="form-select">
<option value="Published">{"Published"}</option>
<option value="Flagged">{"Flagged"}</option>
<option value="Hidden">{"Hidden"}</option>
</select>
</div>
</div>
<div className="mb-3">
<label className="form-label small text-muted">{"Post content"}</label>
<textarea id="modalEditPostContent" className="form-control" rows="5" required={true}></textarea>
</div>
<div className="mb-3">
<label className="form-label small text-muted">{"Tags (comma-separated)"}</label>
<input type="text" id="modalEditPostTags" className="form-control" />
</div>
</div>
<div className="modal-footer">
<button type="button" className="btn-li-outline" data-bs-dismiss="modal">{"Cancel"}</button>
<button type="submit" className="btn-li-primary">{"Save changes"}</button>
</div>
</form>
</div>
</div>
</div>

<div className="modal fade" id="createBroadcastModal" tabIndex="-1" aria-hidden="true">
<div className="modal-dialog modal-dialog-centered">
<div className="modal-content">
<form id="formCreateBroadcast">
<div className="modal-header">
<h5 className="modal-title fw-bold"><i className="bi bi-megaphone-fill text-primary me-2" aria-hidden="true"></i>{"Publish pinned announcement"}</h5>
<button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
</div>
<div className="modal-body p-4">
<div className="mb-3">
<label className="form-label small text-muted">{"Title"}</label>
<input type="text" id="broadcastTitle" className="form-control" placeholder="e.g. October Platform Challenge Details" required={true} />
</div>
<div className="mb-3">
<label className="form-label small text-muted">{"Category"}</label>
<select id="broadcastCategory" className="form-select">
<option value="tips">{"Tips & guidance"}</option>
<option value="workout">{"Workout challenge"}</option>
<option value="motivation">{"Motivation"}</option>
</select>
</div>
<div className="mb-3">
<label className="form-label small text-muted">{"Announcement content"}</label>
<textarea id="broadcastContent" className="form-control" rows="4" placeholder="Announcement message…" required={true}></textarea>
</div>
<div className="form-check form-switch mb-2">
<input className="form-check-input" type="checkbox" id="broadcastPin" defaultChecked={true} />
<label className="form-check-label small" htmlFor="broadcastPin">{"Pin to top of community feed"}</label>
</div>
</div>
<div className="modal-footer">
<button type="button" className="btn-li-outline" data-bs-dismiss="modal">{"Cancel"}</button>
<button type="submit" className="btn-li-primary">{"Publish announcement"}</button>
</div>
</form>
</div>
</div>
</div>

<div className="modal fade" id="exerciseModal" tabIndex="-1" aria-hidden="true">
<div className="modal-dialog modal-dialog-centered">
<div className="modal-content">
<form id="formExercise">
<input type="hidden" id="modalExerciseId" />
<div className="modal-header">
<h5 className="modal-title fw-bold">{"Exercise details"}</h5>
<button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
</div>
<div className="modal-body p-4">
<div className="mb-3">
<label className="form-label small text-muted">{"Exercise name"}</label>
<input type="text" id="modalExerciseName" className="form-control" placeholder="e.g. Incline Dumbbell Press" required={true} />
</div>
<div className="row g-2 mb-3">
<div className="col-6">
<label className="form-label small text-muted">{"Target muscle group"}</label>
<input type="text" id="modalExerciseMuscle" className="form-control" placeholder="e.g. Upper Chest" required={true} />
</div>
<div className="col-6">
<label className="form-label small text-muted">{"Equipment"}</label>
<input type="text" id="modalExerciseEquipment" className="form-control" placeholder="e.g. Dumbbells & Bench" />
</div>
</div>
<div className="mb-3">
<label className="form-label small text-muted">{"Difficulty level"}</label>
<select id="modalExerciseDifficulty" defaultValue="Intermediate" className="form-select">
<option value="Beginner">{"Beginner"}</option>
<option value="Intermediate">{"Intermediate"}</option>
<option value="Advanced">{"Advanced"}</option>
</select>
</div>
<div className="mb-3">
<label className="form-label small text-muted">{"Execution instructions"}</label>
<textarea id="modalExerciseInstructions" className="form-control" rows="3" placeholder="Form cues and directions…"></textarea>
</div>
</div>
<div className="modal-footer">
<button type="button" className="btn-li-outline" data-bs-dismiss="modal">{"Cancel"}</button>
<button type="submit" className="btn-li-primary">{"Save exercise"}</button>
</div>
</form>
</div>
</div>
</div>







    </div>;
}
