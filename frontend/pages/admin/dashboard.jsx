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
<i className="bi bi-speedometer2"></i>{" Overview\n        "}</a>
<a href="#users" data-tab="users" className="subnav-link">
<i className="bi bi-people"></i>{" Users & Validity Review\n          "}<span className="subnav-badge" id="badge-nav-users">{"10"}</span>
</a>
<a href="#content" data-tab="content" className="subnav-link">
<i className="bi bi-chat-square-text"></i>{" Community Content\n        "}</a>
<a href="#applications" data-tab="applications" className="subnav-link">
<i className="bi bi-person-badge"></i>{" Applications\n          "}<span className="subnav-badge" id="badge-nav-apps">{"4"}</span>
</a>
<a href="#workouts" data-tab="workouts" className="subnav-link">
<i className="bi bi-activity"></i>{" Workouts & Exercises\n        "}</a>
<a href="#reports" data-tab="reports" className="subnav-link">
<i className="bi bi-flag"></i>{" Moderation & Reports\n          "}<span className="subnav-badge" id="badge-nav-reports">{"3"}</span>
</a>
<a href="#settings" data-tab="settings" className="subnav-link">
<i className="bi bi-sliders"></i>{" Global Settings\n        "}</a>
<a href="#audit" data-tab="audit" className="subnav-link">
<i className="bi bi-journal-text"></i>{" Audit Trail\n        "}</a>
</div>
</div>
</div>

<main className="container-fluid px-3 px-lg-4 py-4">

<div className="admin-tab-section" id="tab-overview">
<div className="admin-hero-banner fade-in-up">
<div>
<h1 className="h3 fw-bold mb-1">{"Administrative Command Center"}</h1>
<p className="text-body-secondary mb-0">{"Full control over platform users, validity verification, community moderation, and platform settings."}</p>
</div>
<div className="d-flex gap-2">
<a href="#users" className="btn-li-primary btn-sm" onClick={event => {
              document.querySelector('[data-tab=\'users\']').click();
            }}>
<i className="bi bi-shield-check me-1"></i>{" Review Users & Validity\n          "}</a>
<button className="btn-li-outline btn-sm" data-bs-toggle="modal" data-bs-target="#createBroadcastModal">
<i className="bi bi-megaphone me-1"></i>{" Broadcast Announcement\n          "}</button>
</div>
</div>

<div className="stats-grid fade-in-up">
<div className="stat-card">
<div className="stat-icon bg-primary-soft text-primary"><i className="bi bi-people-fill"></i></div>
<div>
<div className="stat-value" id="stat-total-users">{"10"}</div>
<div className="stat-label">{"Total Users"}</div>
<div className="stat-change up"><i className="bi bi-arrow-up-short"></i>{"100% active database"}</div>
</div>
</div>
<div className="stat-card">
<div className="stat-icon bg-success-soft text-success"><i className="bi bi-patch-check-fill"></i></div>
<div>
<div className="stat-value" id="stat-validity-rate">{"80%"}</div>
<div className="stat-label">{"Validity Verification Rate"}</div>
<div className="stat-change up"><i className="bi bi-check-circle"></i>{"Audited by Admin"}</div>
</div>
</div>
<div className="stat-card">
<div className="stat-icon bg-accent-soft text-accent"><i className="bi bi-person-badge-fill"></i></div>
<div>
<div className="stat-value" id="stat-verified-pros">{"3"}</div>
<div className="stat-label">{"Verified Coaches & Pros"}</div>
<div className="stat-change up"><i className="bi bi-star"></i>{"Active coaches"}</div>
</div>
</div>
<div className="stat-card">
<div className="stat-icon bg-warning-soft text-warning"><i className="bi bi-hourglass-split"></i></div>
<div>
<div className="stat-value" id="stat-pending-apps">{"4"}</div>
<div className="stat-label">{"Pending Applications"}</div>
<div className="stat-change" style={{
                "color": "var(--color-warning)"
              }}><i className="bi bi-clock"></i>{"Needs review"}</div>
</div>
</div>
<div className="stat-card">
<div className="stat-icon bg-info-soft text-info"><i className="bi bi-chat-square-text-fill"></i></div>
<div>
<div className="stat-value" id="stat-total-posts">{"5"}</div>
<div className="stat-label">{"Community Posts"}</div>
<div className="stat-change up"><i className="bi bi-chat"></i>{"Live discussions"}</div>
</div>
</div>
<div className="stat-card">
<div className="stat-icon bg-danger-soft text-danger"><i className="bi bi-flag-fill"></i></div>
<div>
<div className="stat-value" id="stat-open-reports">{"3"}</div>
<div className="stat-label">{"Open Reports"}</div>
<div className="stat-change down"><i className="bi bi-shield-exclamation"></i>{"Pending action"}</div>
</div>
</div>
</div>

<div className="row g-4 mb-4">
<div className="col-lg-8">
<div className="chart-card fade-in-up">
<div className="chart-header">
<div>
<div className="chart-title">{"Platform Engagement & User Activity"}</div>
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
<span>{"Platform Health"}</span>
<span className="badge-validity valid"><i className="bi bi-check-circle-fill"></i>{" 100% Operational"}</span>
</h5>
<div className="d-flex justify-content-between py-2 border-bottom">
<span className="text-muted small">{"Auto-Moderation Filter"}</span>
<span className="fw-semibold small text-success"><i className="bi bi-shield-check me-1"></i>{"Active (Moderate)"}</span>
</div>
<div className="d-flex justify-content-between py-2 border-bottom">
<span className="text-muted small">{"New User Registration"}</span>
<span className="fw-semibold small text-success">{"Enabled"}</span>
</div>
<div className="d-flex justify-content-between py-2 border-bottom">
<span className="text-muted small">{"Community Posting"}</span>
<span className="fw-semibold small text-success">{"Active & Open"}</span>
</div>
<div className="d-flex justify-content-between py-2 border-bottom">
<span className="text-muted small">{"AI Fitness Assistant"}</span>
<span className="fw-semibold small text-primary"><i className="bi bi-robot me-1"></i>{"Online"}</span>
</div>
<div className="d-flex justify-content-between py-2">
<span className="text-muted small">{"Maintenance Mode"}</span>
<span className="fw-semibold small text-muted">{"Off"}</span>
</div>
<a href="#settings" className="btn btn-outline-secondary btn-sm w-100 mt-3" onClick={event => {
                document.querySelector('[data-tab=\'settings\']').click();
              }}>
<i className="bi bi-gear me-1"></i>{" Change System Settings\n            "}</a>
</div>
</div>
</div>

<div className="admin-table-card fade-in-up">
<div className="admin-table-header">
<h5><i className="bi bi-journal-check text-primary me-2"></i>{"Recent Administrative Activity"}</h5>
<a href="#audit" className="btn btn-link btn-sm text-decoration-none text-primary" onClick={event => {
              document.querySelector('[data-tab=\'audit\']').click();
            }}>{"\n            View Full Audit Trail "}<i className="bi bi-arrow-right"></i>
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
<h1 className="h3 fw-bold mb-1">{"Users & Validity Review Center"}</h1>
<p className="text-body-secondary mb-0">{"Inspect user accounts, grant or revoke validity, audit trust scores, and edit user privileges."}</p>
</div>
<button className="btn-li-primary" data-bs-toggle="modal" data-bs-target="#addUserModal">
<i className="bi bi-person-plus-fill me-1"></i>{" Add New User\n        "}</button>
</div>
<div className="admin-table-card">

<div className="admin-table-header border-bottom">
<div className="d-flex gap-2 flex-wrap flex-grow-1 align-items-center">
<div className="input-group" style={{
                "maxWidth": "320px"
              }}>
<span className="input-group-text bg-transparent border-end-0 text-muted"><i className="bi bi-search"></i></span>
<input type="text" id="user-search" className="form-control border-start-0 ps-0" placeholder="Search by name, email, role..." />
</div>
<select id="role-filter" className="form-select form-select-sm" style={{
                "maxWidth": "160px"
              }}>
<option value="">{"All Roles"}</option>
<option value="Admin">{"Admin"}</option>
<option value="Coach">{"Coach"}</option>
<option value="Nutritionist">{"Nutritionist"}</option>
<option value="Member">{"Member"}</option>
</select>
<select id="validity-filter" className="form-select form-select-sm" style={{
                "maxWidth": "180px"
              }}>
<option value="">{"All Validity States"}</option>
<option value="Verified & Valid">{"Verified & Valid"}</option>
<option value="Pending Verification">{"Pending Verification"}</option>
<option value="Validity Revoked">{"Validity Revoked"}</option>
<option value="Unverified">{"Unverified"}</option>
</select>
<select id="status-filter" className="form-select form-select-sm" style={{
                "maxWidth": "160px"
              }}>
<option value="">{"All Statuses"}</option>
<option value="Active">{"Active"}</option>
<option value="Suspended">{"Suspended"}</option>
<option value="Under Review">{"Under Review"}</option>
<option value="Banned">{"Banned"}</option>
</select>
</div>
</div>

<div className="table-responsive-container">
<table className="admin-table">
<thead>
<tr>
<th>{"User Account"}</th>
<th>{"Role"}</th>
<th>{"Validity Status"}</th>
<th>{"Status"}</th>
<th>{"Trust Score"}</th>
<th>{"Joined"}</th>
<th style={{
                    "minWidth": "160px"
                  }}>{"Admin Controls"}</th>
</tr>
</thead>
<tbody id="users-table-body">

</tbody>
</table>
</div>
<div className="admin-table-footer">
<span className="table-info" id="users-table-info">{"Loading users..."}</span>
<small className="text-muted">{"Click the shield icon "}<i className="bi bi-shield-check text-primary"></i>{" to open the full User Audit & Validity Dossier."}</small>
</div>
</div>
</div>

<div className="admin-tab-section" id="tab-content" style={{
        "display": "none"
      }}>
<div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
<div>
<h1 className="h3 fw-bold mb-1">{"Community Content Management"}</h1>
<p className="text-body-secondary mb-0">{"Curate user posts, moderate comments, pin platform announcements, and remove policy-violating discussions."}</p>
</div>
<button className="btn-li-primary" data-bs-toggle="modal" data-bs-target="#createBroadcastModal">
<i className="bi bi-pin-angle me-1"></i>{" Post Pinned Announcement\n        "}</button>
</div>
<div className="admin-table-card mb-4">
<div className="admin-table-header">
<div className="input-group" style={{
              "maxWidth": "320px"
            }}>
<span className="input-group-text bg-transparent border-end-0 text-muted"><i className="bi bi-search"></i></span>
<input type="text" id="post-search" className="form-control border-start-0 ps-0" placeholder="Filter posts..." />
</div>
<small className="text-muted">{"Use pin icon to feature posts, lock icon to freeze comments."}</small>
</div>
<div className="table-responsive-container">
<table className="admin-table">
<thead>
<tr>
<th>{"Post Title & Excerpt"}</th>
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
<h5 className="fw-bold mb-3"><i className="bi bi-chat-left-dots text-primary me-2"></i>{"Recent Comments Moderation"}</h5>
<div id="admin-comments-list">

</div>
</div>
</div>

<div className="admin-tab-section" id="tab-applications" style={{
        "display": "none"
      }}>
<div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
<div>
<h1 className="h3 fw-bold mb-1">{"Professional Applications & Credentials"}</h1>
<p className="text-body-secondary mb-0">{"Evaluate personal trainer and nutritionist credentials. Approving grants verified Coach/Nutritionist validity."}</p>
</div>
<div className="d-flex gap-2">
<select id="app-status-filter" defaultValue="pending" className="form-select form-select-sm" style={{
              "width": "160px"
            }}>
<option value="">{"All Applications"}</option>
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
<h1 className="h3 fw-bold mb-1">{"Workouts & Exercise Library"}</h1>
<p className="text-body-secondary mb-0">{"Manage platform-wide exercises, muscle groupings, equipment specifications, and featured workouts."}</p>
</div>
<button className="btn-li-primary" data-bs-toggle="modal" data-bs-target="#exerciseModal" onClick={event => {
            document.getElementById('formExercise').reset();
            document.getElementById('modalExerciseId').value = '';
          }}>
<i className="bi bi-plus-lg me-1"></i>{" Add Exercise\n        "}</button>
</div>
<div className="admin-table-card">
<div className="admin-table-header">
<div className="d-flex gap-2 flex-wrap">
<input type="text" id="exercise-search" className="form-control form-control-sm" placeholder="Search exercises, muscles..." style={{
                "maxWidth": "260px"
              }} />
<select id="exercise-diff-filter" className="form-select form-select-sm" style={{
                "maxWidth": "180px"
              }}>
<option value="">{"All Difficulties"}</option>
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
<th>{"Exercise Name"}</th>
<th>{"Target Muscle"}</th>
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
<h1 className="h3 fw-bold mb-1">{"Moderation & Safety Reports"}</h1>
<p className="text-body-secondary mb-0">{"Review user-submitted flags regarding spam, dangerous advice, harassment, or bot activity."}</p>
</div>
<select id="report-status-filter" defaultValue="open" className="form-select form-select-sm" style={{
            "width": "160px"
          }}>
<option value="">{"All Reports"}</option>
<option value="open">{"Open"}</option>
<option value="under-review">{"Under Review"}</option>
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
<h1 className="h3 fw-bold mb-1">{"Global Website Configuration"}</h1>
<p className="text-body-secondary mb-0">{"Set platform-wide announcements, toggle feature accessibility, and enforce safety policies."}</p>
</div>
<form id="formSiteSettings">

<div className="card-li-flat mb-4">
<h5 className="fw-bold mb-3"><i className="bi bi-megaphone-fill text-warning me-2"></i>{"Site Announcement Bar"}</h5>
<p className="text-muted small">{"Broadcast an alert or banner message at the top of every page across the website."}</p>
<div id="bannerPreviewBox" className="announcement-banner-preview primary mb-3">
<span><i className="bi bi-megaphone-fill me-2"></i>{"Banner message preview..."}</span>
<span className="badge bg-dark text-light">{"Live Preview"}</span>
</div>
<div className="row g-3">
<div className="col-md-3">
<div className="form-check form-switch mt-2">
<input className="form-check-input" type="checkbox" id="settingBannerEnabled" defaultChecked={true} />
<label className="form-check-label fw-semibold" htmlFor="settingBannerEnabled">{"Display Banner"}</label>
</div>
</div>
<div className="col-md-6">
<label className="form-label small text-muted">{"Banner Text"}</label>
<input type="text" id="settingBannerText" className="form-control" placeholder="Enter announcement text..." />
</div>
<div className="col-md-3">
<label className="form-label small text-muted">{"Color Theme"}</label>
<select id="settingBannerType" className="form-select">
<option value="primary">{"Primary Emerald"}</option>
<option value="warning">{"Warning Amber"}</option>
<option value="danger">{"Danger Red"}</option>
<option value="info">{"Info Cyan"}</option>
</select>
</div>
</div>
</div>

<div className="card-li-flat mb-4">
<h5 className="fw-bold mb-3"><i className="bi bi-toggles text-primary me-2"></i>{"Platform Feature Controls"}</h5>
<p className="text-muted small">{"Instantly enable or restrict website features platform-wide."}</p>
<div className="row g-3">
<div className="col-md-6">
<div className="permission-switch-row">
<div>
<div className="perm-title">{"User Registrations"}</div>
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
<div className="perm-title">{"Community Feed Posting"}</div>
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
<div className="perm-title">{"Custom Workout Creation"}</div>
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
<div className="perm-title">{"AI Fitness Assistant"}</div>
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
<div className="perm-title text-danger">{"Maintenance Mode"}</div>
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
<div className="perm-title">{"Auto-Moderation Sensitivity"}</div>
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
<i className="bi bi-check2-circle me-1"></i>{" Save Platform Settings\n            "}</button>
<button type="button" className="btn btn-outline-danger btn-sm" id="btnResetStore">
<i className="bi bi-arrow-counterclockwise me-1"></i>{" Reset Demo Database to Factory Defaults\n            "}</button>
</div>
</div>
</form>
</div>

<div className="admin-tab-section" id="tab-audit" style={{
        "display": "none"
      }}>
<div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
<div>
<h1 className="h3 fw-bold mb-1">{"Administrative Audit Trail"}</h1>
<p className="text-body-secondary mb-0">{"Tamper-evident record of all administrative actions, validity decisions, disciplinary sanctions, and content edits."}</p>
</div>
<button className="btn-li-outline" id="btnExportAudit">
<i className="bi bi-download me-1"></i>{" Export Audit Log (JSON)\n        "}</button>
</div>
<div className="admin-table-card">
<div className="admin-table-header">
<input type="text" id="audit-search" className="form-control form-control-sm" placeholder="Filter audit trail..." style={{
              "maxWidth": "300px"
            }} />
</div>
<div className="table-responsive-container">
<table className="admin-table">
<thead>
<tr>
<th>{"Timestamp"}</th>
<th>{"Action"}</th>
<th>{"Target Entity"}</th>
<th>{"Details / Notes"}</th>
<th>{"Admin User"}</th>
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
<span id="dossierUserName">{"User Dossier"}</span>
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
<i className="bi bi-patch-check me-1"></i>{" Validity & Identity\n              "}</button>
</li>
<li className="nav-item">
<button className="nav-link" data-bs-toggle="pill" data-bs-target="#dossier-tab-reviews" type="button">
<i className="bi bi-star me-1"></i>{" User Reviews\n              "}</button>
</li>
<li className="nav-item">
<button className="nav-link" data-bs-toggle="pill" data-bs-target="#dossier-tab-permissions" type="button">
<i className="bi bi-shield-lock me-1"></i>{" Permissions\n              "}</button>
</li>
<li className="nav-item">
<button className="nav-link" data-bs-toggle="pill" data-bs-target="#dossier-tab-edit" type="button">
<i className="bi bi-pencil-square me-1"></i>{" Edit Profile\n              "}</button>
</li>
<li className="nav-item">
<button className="nav-link" data-bs-toggle="pill" data-bs-target="#dossier-tab-disciplinary" type="button">
<i className="bi bi-exclamation-triangle me-1"></i>{" Disciplinary\n              "}</button>
</li>
</ul>
<div className="tab-content">

<div className="tab-pane fade show active" id="dossier-tab-validity">
<div className="validity-hero-card mb-3">
<div className="d-flex justify-content-between align-items-center mb-3">
<div>
<div className="text-muted small text-uppercase fw-bold letter-spacing-1">{"Current Validity Status"}</div>
<div id="dossierValidityBadge" className="badge-validity valid mt-1 fs-6">
<i className="bi bi-patch-check-fill"></i>{" Verified & Valid\n                    "}</div>
</div>
<div className="text-end">
<div className="text-muted small text-uppercase fw-bold">{"Validity Expiry"}</div>
<div className="fw-bold text-light" id="dossierValidityExpiry">{"2027-10-15"}</div>
</div>
</div>
<div className="mb-3">
<div className="d-flex justify-content-between align-items-center mb-1">
<label className="form-label small text-muted mb-0">{"Platform Trust & Compliance Score"}</label>
<span id="dossierTrustDisplay" className="fw-bold text-primary">{"95%"}</span>
</div>
<input type="range" className="form-range" id="dossierTrustSlider" min="0" max="100" defaultValue="95" />
</div>
</div>
<div className="card-li-flat p-3 mb-3">
<h6 className="fw-bold mb-2">{"Modify Validity Determination"}</h6>
<div className="row g-2 mb-2">
<div className="col-md-6">
<label className="form-label small text-muted">{"Validity Classification"}</label>
<select id="dossierValiditySelect" className="form-select form-select-sm">
<option value="Verified & Valid">{"Verified & Valid"}</option>
<option value="Pending Verification">{"Pending Verification"}</option>
<option value="Validity Revoked">{"Validity Revoked"}</option>
<option value="Unverified">{"Unverified"}</option>
</select>
</div>
<div className="col-md-6">
<label className="form-label small text-muted">{"Expiration / Renewal Date"}</label>
<input type="date" id="dossierValidityExpiryInput" className="form-control form-control-sm" defaultValue="2027-10-15" />
</div>
</div>
<div className="mb-2">
<label className="form-label small text-muted">{"Audit Verification Notes"}</label>
<textarea id="dossierValidityNotes" className="form-control form-control-sm" rows="2" placeholder="Record verification rationale, certificate checks..."></textarea>
</div>
<button type="button" id="btnSaveValidityDecision" className="btn-li-primary btn-sm">
<i className="bi bi-check-lg me-1"></i>{" Apply Validity Determination\n                "}</button>
</div>
</div>

<div className="tab-pane fade" id="dossier-tab-reviews">
<h6 className="fw-bold mb-3">{"Reviews & Client Feedback History"}</h6>
<div id="dossierReviewsList" className="mb-4">

</div>
<div className="card-li-flat p-3">
<h6 className="fw-bold mb-2">{"Issue Official Administrator Review / Commendation"}</h6>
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
<label className="form-label small text-muted">{"Review Remarks"}</label>
<input type="text" id="newAdminReviewText" className="form-control form-control-sm" placeholder="Official admin feedback notes..." />
</div>
</div>
<button type="button" id="btnAddAdminReview" className="btn-li-primary btn-sm">
<i className="bi bi-send me-1"></i>{" Publish Admin Review\n                "}</button>
</div>
</div>

<div className="tab-pane fade" id="dossier-tab-permissions">
<h6 className="fw-bold mb-2">{"Granular User Feature Permissions"}</h6>
<p className="text-muted small mb-3">{"Grant or restrict specific platform privileges for this user."}</p>
<div className="permission-switch-row">
<div>
<div className="perm-title">{"Community Posting"}</div>
<div className="perm-desc">{"Create new discussion posts in the community feed"}</div>
</div>
<div className="form-check form-switch">
<input className="form-check-input" type="checkbox" id="permCanPost" />
</div>
</div>
<div className="permission-switch-row">
<div>
<div className="perm-title">{"Comment on Discussions"}</div>
<div className="perm-desc">{"Post replies and comments on existing threads"}</div>
</div>
<div className="form-check form-switch">
<input className="form-check-input" type="checkbox" id="permCanComment" />
</div>
</div>
<div className="permission-switch-row">
<div>
<div className="perm-title">{"Create Workouts & Exercises"}</div>
<div className="perm-desc">{"Create and share custom training routines"}</div>
</div>
<div className="form-check form-switch">
<input className="form-check-input" type="checkbox" id="permCanCreateWorkouts" />
</div>
</div>
<div className="permission-switch-row">
<div>
<div className="perm-title">{"Accept Client Bookings"}</div>
<div className="perm-desc">{"Available for coaches and nutritionists offering services"}</div>
</div>
<div className="form-check form-switch">
<input className="form-check-input" type="checkbox" id="permCanAcceptBookings" />
</div>
</div>
<div className="permission-switch-row">
<div>
<div className="perm-title">{"Direct Messaging"}</div>
<div className="perm-desc">{"Send private messages to coaches and members"}</div>
</div>
<div className="form-check form-switch">
<input className="form-check-input" type="checkbox" id="permCanMessage" />
</div>
</div>
<button type="button" id="btnSavePermissions" className="btn-li-primary btn-sm mt-3">
<i className="bi bi-check2 me-1"></i>{" Save Permissions\n              "}</button>
</div>

<div className="tab-pane fade" id="dossier-tab-edit">
<h6 className="fw-bold mb-3">{"Direct Account Detail Editor"}</h6>
<div className="row g-3">
<div className="col-md-6">
<label className="form-label small text-muted">{"Full Name"}</label>
<input type="text" id="editUserName" className="form-control form-control-sm" />
</div>
<div className="col-md-6">
<label className="form-label small text-muted">{"Email Address"}</label>
<input type="email" id="editUserEmail" className="form-control form-control-sm" />
</div>
<div className="col-md-6">
<label className="form-label small text-muted">{"Role Assignment"}</label>
<select id="editUserRole" className="form-select form-select-sm">
<option value="Member">{"Member"}</option>
<option value="Coach">{"Coach"}</option>
<option value="Nutritionist">{"Nutritionist"}</option>
<option value="Admin">{"Administrator"}</option>
</select>
</div>
<div className="col-md-6">
<label className="form-label small text-muted">{"Specialty / Subtitle"}</label>
<input type="text" id="editUserSpecialty" className="form-control form-control-sm" placeholder="e.g. Powerlifting & Hypertrophy" />
</div>
<div className="col-md-6">
<label className="form-label small text-muted">{"Hourly Rate ($ / hr)"}</label>
<input type="number" id="editUserHourlyRate" className="form-control form-control-sm" placeholder="0" />
</div>
<div className="col-12">
<label className="form-label small text-muted">{"User Bio"}</label>
<textarea id="editUserBio" className="form-control form-control-sm" rows="3"></textarea>
</div>
</div>
<button type="button" id="btnSaveUserEdits" className="btn-li-primary btn-sm mt-3">
<i className="bi bi-save me-1"></i>{" Save Profile Changes\n              "}</button>
</div>

<div className="tab-pane fade" id="dossier-tab-disciplinary">
<div className="d-flex justify-content-between align-items-center mb-3">
<h6 className="fw-bold mb-0">{"Disciplinary Status"}</h6>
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
<h5 className="modal-title fw-bold">{"Provision New User"}</h5>
<button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
</div>
<div className="modal-body p-4">
<div className="mb-3">
<label className="form-label small text-muted">{"Full Name"}</label>
<input type="text" id="newUserName" className="form-control" placeholder="e.g. Elena Rostova" required={true} />
</div>
<div className="mb-3">
<label className="form-label small text-muted">{"Email Address"}</label>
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
<label className="form-label small text-muted">{"Validity Level"}</label>
<select id="newUserValidity" className="form-select">
<option value="Verified & Valid">{"Verified & Valid"}</option>
<option value="Unverified">{"Unverified"}</option>
<option value="Pending Verification">{"Pending"}</option>
</select>
</div>
</div>
<div className="mb-3">
<label className="form-label small text-muted">{"Bio"}</label>
<textarea id="newUserBio" className="form-control" rows="2" placeholder="Bio description..."></textarea>
</div>
</div>
<div className="modal-footer">
<button type="button" className="btn-li-outline" data-bs-dismiss="modal">{"Cancel"}</button>
<button type="submit" className="btn-li-primary">{"Create User"}</button>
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
<h5 className="modal-title fw-bold">{"Edit Community Post"}</h5>
<button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
</div>
<div className="modal-body p-4">
<div className="mb-3">
<label className="form-label small text-muted">{"Post Title"}</label>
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
<label className="form-label small text-muted">{"Post Content"}</label>
<textarea id="modalEditPostContent" className="form-control" rows="5" required={true}></textarea>
</div>
<div className="mb-3">
<label className="form-label small text-muted">{"Tags (comma-separated)"}</label>
<input type="text" id="modalEditPostTags" className="form-control" />
</div>
</div>
<div className="modal-footer">
<button type="button" className="btn-li-outline" data-bs-dismiss="modal">{"Cancel"}</button>
<button type="submit" className="btn-li-primary">{"Save Changes"}</button>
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
<h5 className="modal-title fw-bold"><i className="bi bi-megaphone-fill text-primary me-2"></i>{"Publish Pinned Announcement"}</h5>
<button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
</div>
<div className="modal-body p-4">
<div className="mb-3">
<label className="form-label small text-muted">{"Title"}</label>
<input type="text" id="broadcastTitle" className="form-control" placeholder="e.g. October Platform Challenge Details" required={true} />
</div>
<div className="mb-3">
<label className="form-label small text-muted">{"Category"}</label>
<select id="broadcastCategory" className="form-select">
<option value="tips">{"Tips & Guidance"}</option>
<option value="workout">{"Workout Challenge"}</option>
<option value="motivation">{"Motivation"}</option>
</select>
</div>
<div className="mb-3">
<label className="form-label small text-muted">{"Announcement Content"}</label>
<textarea id="broadcastContent" className="form-control" rows="4" placeholder="Announcement message..." required={true}></textarea>
</div>
<div className="form-check form-switch mb-2">
<input className="form-check-input" type="checkbox" id="broadcastPin" defaultChecked={true} />
<label className="form-check-label small" htmlFor="broadcastPin">{"Pin to Top of Community Feed"}</label>
</div>
</div>
<div className="modal-footer">
<button type="button" className="btn-li-outline" data-bs-dismiss="modal">{"Cancel"}</button>
<button type="submit" className="btn-li-primary">{"Publish Announcement"}</button>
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
<h5 className="modal-title fw-bold">{"Exercise Details"}</h5>
<button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
</div>
<div className="modal-body p-4">
<div className="mb-3">
<label className="form-label small text-muted">{"Exercise Name"}</label>
<input type="text" id="modalExerciseName" className="form-control" placeholder="e.g. Incline Dumbbell Press" required={true} />
</div>
<div className="row g-2 mb-3">
<div className="col-6">
<label className="form-label small text-muted">{"Target Muscle Group"}</label>
<input type="text" id="modalExerciseMuscle" className="form-control" placeholder="e.g. Upper Chest" required={true} />
</div>
<div className="col-6">
<label className="form-label small text-muted">{"Equipment"}</label>
<input type="text" id="modalExerciseEquipment" className="form-control" placeholder="e.g. Dumbbells & Bench" />
</div>
</div>
<div className="mb-3">
<label className="form-label small text-muted">{"Difficulty Level"}</label>
<select id="modalExerciseDifficulty" defaultValue="Intermediate" className="form-select">
<option value="Beginner">{"Beginner"}</option>
<option value="Intermediate">{"Intermediate"}</option>
<option value="Advanced">{"Advanced"}</option>
</select>
</div>
<div className="mb-3">
<label className="form-label small text-muted">{"Execution Instructions"}</label>
<textarea id="modalExerciseInstructions" className="form-control" rows="3" placeholder="Form cues and directions..."></textarea>
</div>
</div>
<div className="modal-footer">
<button type="button" className="btn-li-outline" data-bs-dismiss="modal">{"Cancel"}</button>
<button type="submit" className="btn-li-primary">{"Save Exercise"}</button>
</div>
</form>
</div>
</div>
</div>







    </div>;
}
