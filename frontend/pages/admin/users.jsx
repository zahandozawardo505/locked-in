import { useEffect, useRef } from 'react';
import '../../css/pages/react-adminusers.css';
import initializeController from '../../js/pages/admin.js';
export default function AdminUsers() {
  const actions = useRef({});
  useEffect(() => {
    initializeController();
  }, []);
  return <div className="page-admin-users ">




<div>
<div className="admin-subnav">
<div className="container-fluid px-3 px-lg-4 d-flex gap-1">
<a href="/admin" className="subnav-link">
<i className="bi bi-speedometer2" aria-hidden="true"></i>{" Dashboard\n        "}</a>
<a href="/admin/users" className="subnav-link active">
<i className="bi bi-people" aria-hidden="true"></i>{" Users\n          "}<span className="subnav-badge" id="badge-nav-users">{"10"}</span>
</a>
<a href="/admin/applications" className="subnav-link">
<i className="bi bi-person-badge" aria-hidden="true"></i>{" Applications\n          "}<span className="subnav-badge" id="badge-nav-apps">{"4"}</span>
</a>
<a href="/admin/reports" className="subnav-link">
<i className="bi bi-flag" aria-hidden="true"></i>{" Reports\n          "}<span className="subnav-badge" id="badge-nav-reports">{"3"}</span>
</a>
</div>
</div>
</div>

<main className="container-fluid px-3 px-lg-4 py-4">

<div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4 fade-in-up">
<div>
<h1 className="h3 fw-bold mb-1">{"Users"}</h1>
<p className="text-body-secondary mb-0">{"Review accounts, verification and trust scores."}</p>
</div>
<button className="btn-li-primary" data-bs-toggle="modal" data-bs-target="#addUserModal">
<i className="bi bi-person-plus-fill me-1" aria-hidden="true"></i>{" Add new user\n      "}</button>
</div>

<div className="admin-table-card fade-in-up fade-in-up-delay-1">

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
<button type="button" id="dossierImpersonateBtn" className="btn-li-primary btn-sm me-auto impersonate-user-btn">
<i className="bi bi-box-arrow-in-right me-1" aria-hidden="true"></i>{" Log in as this user\n              "}</button>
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







    </div>;
}
