/* ============================================================
   LOCKED-IN — Full Admin Platform Controller (admin.js)
   ============================================================
   Full control over users, reviews, validity, community content,
   workouts, applications, moderation, and site configuration.
   ============================================================ */

import { impersonateUser } from '../api/auth.js';
import { readSession } from '../api/sync.js';
import { api } from '../api/client.js';
import { AdminStore } from './admin-store.js';
import { escapeHtml as escHtml } from './community-feed-helpers.js';

export default function initialize() {
  'use strict';

  // State
  let currentActiveTab = 'overview';
  // Reports members filed on the community pages (/api/community/reports/). Server text is escaped before rendering.
  let serverReports = [];
  const openServerReports = () => serverReports.filter(r => r.status === 'open').length;
  function loadServerReports() {
    api('/community/reports/').then(list => {
      serverReports = list.map(r => ({
        id: `s${r.id}`, serverId: r.id, server: true, type: r.targetType === 'user' ? 'User' : 'Post',
        targetName: escHtml(r.targetName), targetInitials: escHtml(r.targetName.split(' ').map(w => w[0] || '').join('').slice(0, 2).toUpperCase()),
        targetUserId: r.targetUserId, postKey: r.postKey, reason: escHtml(r.reason),
        description: escHtml(r.details || `Reported for: ${r.reason}`), contentPreview: escHtml(r.contentPreview || 'No preview.'),
        reportedBy: escHtml(r.reportedBy), date: r.createdAt, status: r.status, priority: r.priority, actionTaken: escHtml(r.actionTaken),
      }));
      renderReportsList();
      renderDashboardStats();
      updateSubnavBadges();
    }).catch(() => {});
  }
  async function updateServerReport(report, status, actionTaken = '', removeContent = false) {
    try {
      await api(`/community/reports/${report.serverId}/`, { method: 'PATCH', body: { status, actionTaken, removeContent } });
      loadServerReports();
      return true;
    } catch (error) {
      window.showToast(error.detail || 'Could not update the report.', 'danger');
      return false;
    }
  }
  const findServerReport = id => serverReports.find(r => r.id === String(id));
  let activeReviewUserId = null;

  /* ───────────────────────────────────────────────────────────
     1. TAB & HASH NAVIGATION
     ─────────────────────────────────────────────────────────── */
  function initTabNavigation() {
    const subnavLinks = document.querySelectorAll('.admin-subnav .subnav-link[data-tab]');
    const sections = document.querySelectorAll('.admin-tab-section');

    // If no tab sections, we are on a standalone page (users.html, applications.html, reports.html)
    if (!sections.length) {
      renderAllPresentViews();
      return;
    }

    function switchTab(tabId) {
      currentActiveTab = tabId;
      subnavLinks.forEach(link => {
        const linkTab = link.getAttribute('data-tab');
        link.classList.toggle('active', linkTab === tabId);
      });
      sections.forEach(sec => {
        sec.style.display = sec.id === `tab-${tabId}` ? 'block' : 'none';
      });

      // Update URL hash
      if (history.replaceState) {
        history.replaceState(null, null, `#${tabId}`);
      }

      // Re-render relevant tab data
      renderActiveTab(tabId);
    }

    subnavLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const tab = link.getAttribute('data-tab');
        if (tab) {
          e.preventDefault();
          switchTab(tab);
        }
      });
    });

    // Check initial hash
    const initialHash = window.location.hash.replace('#', '') || 'overview';
    if (document.getElementById(`tab-${initialHash}`)) {
      switchTab(initialHash);
    } else {
      switchTab('overview');
    }
  }

  function renderActiveTab(tabId) {
    switch (tabId) {
      case 'overview':
        renderDashboardStats();
        renderRecentAuditLogs();
        break;
      case 'users':
        renderUsersTable();
        break;
      case 'content':
        renderCommunityPosts();
        renderCommentsList();
        break;
      case 'applications':
        renderApplicationsList();
        break;
      case 'workouts':
        renderWorkoutsTable();
        break;
      case 'reports':
        renderReportsList();
        break;
      case 'settings':
        renderSettingsView();
        break;
      case 'audit':
        renderFullAuditTrail();
        break;
    }
    updateSubnavBadges();
  }

  function renderAllPresentViews() {
    renderDashboardStats();
    renderRecentAuditLogs();
    renderUsersTable();
    renderCommunityPosts();
    renderCommentsList();
    renderApplicationsList();
    renderWorkoutsTable();
    renderReportsList();
    renderSettingsView();
    renderFullAuditTrail();
    updateSubnavBadges();
  }

  function refreshCurrentView() {
    if (!document.querySelectorAll('.admin-tab-section').length) {
      renderAllPresentViews();
    } else {
      renderActiveTab(currentActiveTab);
    }
  }

  /* ───────────────────────────────────────────────────────────
     2. BADGES & COUNTERS
     ─────────────────────────────────────────────────────────── */
  function updateSubnavBadges() {
    const store = AdminStore.getStore();
    const pendingApps = store.applications.filter(a => a.status === 'pending').length;
    const openReports = store.reports.filter(r => r.status === 'open').length + openServerReports();
    const usersCount = store.users.length;

    const appBadge = document.getElementById('badge-nav-apps');
    if (appBadge) {
      appBadge.textContent = pendingApps;
      appBadge.style.display = pendingApps > 0 ? 'inline-block' : 'none';
    }

    const reportBadge = document.getElementById('badge-nav-reports');
    if (reportBadge) {
      reportBadge.textContent = openReports;
      reportBadge.style.display = openReports > 0 ? 'inline-block' : 'none';
    }

    const usersBadge = document.getElementById('badge-nav-users');
    if (usersBadge) {
      usersBadge.textContent = usersCount;
    }
  }

  /* ───────────────────────────────────────────────────────────
     3. OVERVIEW / DASHBOARD STATS
     ─────────────────────────────────────────────────────────── */
  function renderDashboardStats() {
    const store = AdminStore.getStore();
    const totalUsers = store.users.length;
    const verifiedPros = store.users.filter(u => (u.role === 'Coach' || u.role === 'Nutritionist') && u.validity === 'Verified & Valid').length;
    const pendingApps = store.applications.filter(a => a.status === 'pending').length;
    const openReports = store.reports.filter(r => r.status === 'open').length + openServerReports();
    const totalPosts = store.posts.length;

    const elTotalUsers = document.getElementById('stat-total-users');
    if (elTotalUsers) elTotalUsers.textContent = totalUsers.toLocaleString();

    const elVerifiedPros = document.getElementById('stat-verified-pros');
    if (elVerifiedPros) elVerifiedPros.textContent = verifiedPros.toLocaleString();

    const elPendingApps = document.getElementById('stat-pending-apps');
    if (elPendingApps) elPendingApps.textContent = pendingApps;

    const elOpenReports = document.getElementById('stat-open-reports');
    if (elOpenReports) elOpenReports.textContent = openReports;

    const elTotalPosts = document.getElementById('stat-total-posts');
    if (elTotalPosts) elTotalPosts.textContent = totalPosts.toLocaleString();

    // Validity Health Percentage
    const validCount = store.users.filter(u => u.validity === 'Verified & Valid').length;
    const validityRate = totalUsers ? Math.round((validCount / totalUsers) * 100) : 0;
    const elValidityRate = document.getElementById('stat-validity-rate');
    if (elValidityRate) elValidityRate.textContent = `${validityRate}%`;

    // Sparkline bars simulation
    document.querySelectorAll('.spark-bars').forEach(container => {
      const bars = container.querySelectorAll('.spark-bar');
      const heights = [42, 58, 64, 51, 76, 68, 88];
      bars.forEach((bar, i) => {
        bar.style.height = (heights[i % heights.length]) + '%';
        bar.classList.toggle('is-current', i === bars.length - 1);
      });
    });
  }

  function sentenceCase(text = '') {
    const value = String(text);
    return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
  }

  function renderRecentAuditLogs() {
    const list = AdminStore.getAuditLogs().slice(0, 5);
    const container = document.getElementById('recent-activity-list');
    if (!container) return;

    if (!list.length) {
      container.innerHTML = '<p class="text-muted p-3">No activity logs recorded yet.</p>';
      return;
    }

    container.innerHTML = list.map(item => `
      <li class="activity-item">
        <div class="activity-icon${item.severity === 'danger' ? ' is-danger' : ''}">
          <i class="bi ${item.severity === 'success' ? 'bi-shield-check' : item.severity === 'danger' ? 'bi-shield-x' : 'bi-gear'}" aria-hidden="true"></i>
        </div>
        <div class="activity-text">
          <strong>${sentenceCase(item.action)}</strong>: ${item.target}
          <div style="font-size:var(--fs-xs);color:var(--color-muted);">${item.details}</div>
        </div>
        <div class="activity-time">${formatDateRelative(item.timestamp)}</div>
      </li>
    `).join('');
  }

  /* ───────────────────────────────────────────────────────────
     4. USER MANAGEMENT & VALIDITY REVIEW HUB
     ─────────────────────────────────────────────────────────── */
  function roleClass(r) {
    const map = { Admin: 'badge-accent', Coach: 'badge-primary', Nutritionist: 'badge-info', Member: 'badge-muted' };
    return map[r] || 'badge-muted';
  }
  function statusClass(s) {
    const map = { Active: 'badge-success', Suspended: 'badge-danger', Banned: 'badge-danger', 'Under Review': 'badge-warning' };
    return map[s] || 'badge-muted';
  }
  function validityBadgeClass(v) {
    if (v === 'Verified & Valid') return 'valid';
    if (v === 'Pending Verification') return 'pending';
    if (v === 'Validity Revoked') return 'revoked';
    return 'unverified';
  }
  function validityIcon(v) {
    if (v === 'Verified & Valid') return 'bi-patch-check-fill';
    if (v === 'Pending Verification') return 'bi-clock-history';
    if (v === 'Validity Revoked') return 'bi-shield-slash-fill';
    return 'bi-shield';
  }

  function renderUsersTable() {
    const usersTableBody = document.getElementById('users-table-body');
    if (!usersTableBody) return;

    const users = AdminStore.getUsers();
    const searchVal = document.getElementById('user-search')?.value.toLowerCase().trim() || '';
    const roleVal = document.getElementById('role-filter')?.value || '';
    const validityVal = document.getElementById('validity-filter')?.value || '';
    const statusVal = document.getElementById('status-filter')?.value || '';

    let filtered = users.filter(u => {
      const matchSearch = !searchVal || u.name.toLowerCase().includes(searchVal) || u.email.toLowerCase().includes(searchVal) || u.role.toLowerCase().includes(searchVal);
      const matchRole = !roleVal || u.role === roleVal;
      const matchValidity = !validityVal || u.validity === validityVal;
      const matchStatus = !statusVal || u.status === statusVal;
      return matchSearch && matchRole && matchValidity && matchStatus;
    });

    if (!filtered.length) {
      usersTableBody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center py-5 text-muted">
            <i class="bi bi-people fs-2 d-block mb-2"></i>
            No users found matching current filters.
          </td>
        </tr>
      `;
      return;
    }

    const currentAdminId = readSession()?.profile?.id;
    usersTableBody.innerHTML = filtered.map(u => {
      const vClass = validityBadgeClass(u.validity);
      const vIcon = validityIcon(u.validity);
      const trustScore = u.trustScore ?? 85;
      const trustClass = trustScore >= 80 ? 'trust-high' : trustScore >= 50 ? 'trust-med' : 'trust-low';
      const isSelf = currentAdminId && String(u.id) === String(currentAdminId);
      const canImpersonate = !isSelf && u.status !== 'Suspended' && u.status !== 'Banned';
      const joinedDate = u.joined ? new Date(u.joined) : new Date();
      const joinedText = Number.isNaN(joinedDate.getTime())
        ? escHtml(u.joined || '')
        : joinedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

      return `
        <tr data-user-id="${escHtml(u.id)}">
          <td>
            <div class="user-cell">
              <div class="avatar-placeholder sm" style="background:${u.avatarColor || 'rgba(200, 240, 74,0.2)'};color:${u.textColor || '#C8F04A'};font-weight:700;">
                ${escHtml(u.initials || (u.name || 'U').substring(0, 2).toUpperCase())}
              </div>
              <div>
                <div class="user-name d-flex align-items-center gap-1">
                  ${escHtml(u.name)}
                  ${u.validity === 'Verified & Valid' ? '<i class="bi bi-patch-check-fill text-primary" title="Verified & valid account" style="font-size:12px;"></i>' : ''}
                  ${isSelf ? '<span class="badge-li badge-primary ms-1" style="font-size:10px;">You</span>' : ''}
                </div>
                <div class="user-email">${escHtml(u.email)}</div>
              </div>
            </div>
          </td>
          <td><span class="badge-li badge-dot ${roleClass(u.role)}">${escHtml(u.role)}</span></td>
          <td>
            <span class="badge-validity ${vClass}">
              <i class="bi ${vIcon}"></i> ${escHtml(u.validity)}
            </span>
          </td>
          <td><span class="badge-li badge-dot ${statusClass(u.status)}">${escHtml(u.status)}</span></td>
          <td>
            <div class="trust-meter" title="Trust & Compliance Score: ${trustScore}%">
              <div class="trust-track">
                <div class="trust-fill ${trustClass}" style="width:${trustScore}%;"></div>
              </div>
              <span style="font-size:11px;font-weight:600;color:var(--color-heading);">${trustScore}%</span>
            </div>
            ${u.warnings && u.warnings.length ? `<small class="text-danger d-block" style="font-size:10px;"><i class="bi bi-exclamation-triangle"></i> ${u.warnings.length} warning(s)</small>` : ''}
          </td>
          <td>
            <span class="text-muted" style="font-size:var(--fs-xs);">
              ${joinedText}
            </span>
          </td>
          <td>
            <div class="d-flex align-items-center gap-1">
              <!-- Review Dossier Button -->
              <button type="button" class="btn-action-icon primary review-user-btn" title="Audit user & validity dossier" aria-label="Audit dossier for ${escHtml(u.name)}" data-user-id="${escHtml(u.id)}">
                <i class="bi bi-shield-check" aria-hidden="true"></i>
              </button>
              <!-- Quick Validity Toggle -->
              <button type="button" class="btn-action-icon ${u.validity === 'Verified & Valid' ? 'warning' : 'primary'} toggle-validity-quick-btn" title="${u.validity === 'Verified & Valid' ? 'Revoke Validity' : 'Grant Validity'}" aria-label="${u.validity === 'Verified & Valid' ? 'Revoke validity from' : 'Grant validity to'} ${escHtml(u.name)}" data-user-id="${escHtml(u.id)}">
                <i class="bi ${u.validity === 'Verified & Valid' ? 'bi-shield-slash' : 'bi-award'}" aria-hidden="true"></i>
              </button>
              <!-- Edit User Button -->
              <button type="button" class="btn-action-icon edit-user-btn" title="Edit user details" aria-label="Edit details for ${escHtml(u.name)}" data-user-id="${escHtml(u.id)}">
                <i class="bi bi-pencil-square" aria-hidden="true"></i>
              </button>
              ${!isSelf ? `<!-- Log in as this user -->
              <button type="button" class="btn-action-icon impersonate-user-btn" title="Log in as ${escHtml(u.name)}" aria-label="Log in as ${escHtml(u.name)}" data-user-id="${escHtml(u.id)}" ${!canImpersonate ? 'aria-disabled="true"' : ''}>
                <i class="bi bi-box-arrow-in-right" aria-hidden="true"></i>
              </button>` : ''}
              <!-- Dropdown Menu -->
              <div class="dropdown">
                <button type="button" class="btn-action-icon" data-bs-toggle="dropdown" title="More actions" aria-label="More actions for ${escHtml(u.name)}">
                  <i class="bi bi-three-dots-vertical" aria-hidden="true"></i>
                </button>
                <ul class="dropdown-menu dropdown-menu-end">
                  <li><a class="dropdown-item review-user-btn" href="#" data-user-id="${escHtml(u.id)}"><i class="bi bi-file-earmark-person me-2" aria-hidden="true"></i>Full review dossier</a></li>
                  ${!isSelf ? `<li><a class="dropdown-item impersonate-user-btn" href="#" data-user-id="${escHtml(u.id)}"><i class="bi bi-box-arrow-in-right me-2" aria-hidden="true"></i>Log in as this user</a></li>` : ''}
                  ${!isSelf ? '<li><hr class="dropdown-divider"></li>' : ''}
                  ${!isSelf && u.status === 'Active' ? `<li><a class="dropdown-item suspend-user-btn text-warning" href="#" data-user-id="${escHtml(u.id)}"><i class="bi bi-pause-circle me-2" aria-hidden="true"></i>Suspend account</a></li>` : ''}
                  ${!isSelf && u.status === 'Suspended' ? `<li><a class="dropdown-item activate-user-btn text-success" href="#" data-user-id="${escHtml(u.id)}"><i class="bi bi-play-circle me-2" aria-hidden="true"></i>Reactivate account</a></li>` : ''}
                  ${!isSelf && u.status !== 'Banned' ? `<li><a class="dropdown-item ban-user-btn text-danger" href="#" data-user-id="${escHtml(u.id)}"><i class="bi bi-slash-circle me-2" aria-hidden="true"></i>Ban account</a></li>` : ''}
                  <li><a class="dropdown-item warn-user-btn text-warning" href="#" data-user-id="${escHtml(u.id)}"><i class="bi bi-exclamation-triangle me-2" aria-hidden="true"></i>Issue warning</a></li>
                  ${!isSelf ? `<li><hr class="dropdown-divider"></li>
                  <li><a class="dropdown-item delete-user-btn text-danger" href="#" data-user-id="${escHtml(u.id)}"><i class="bi bi-trash me-2" aria-hidden="true"></i>Delete user</a></li>` : ''}
                </ul>
              </div>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const info = document.getElementById('users-table-info');
    if (info) info.textContent = `Showing ${filtered.length} of ${users.length} registered users`;
  }

  // Filter bindings for users table
  ['user-search', 'role-filter', 'validity-filter', 'status-filter'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => renderUsersTable());
      el.addEventListener('change', () => renderUsersTable());
    }
  });

  /* ───────────────────────────────────────────────────────────
     5. USER REVIEW & VALIDITY AUDIT DOSSIER MODAL
     ─────────────────────────────────────────────────────────── */
  function openUserReviewModal(userId) {
    const user = AdminStore.getUser(userId);
    if (!user) return;
    activeReviewUserId = user.id;

    const modalEl = document.getElementById('userReviewModal');
    if (!modalEl) return;

    // Header info
    document.getElementById('dossierUserAvatar').textContent = user.initials;
    document.getElementById('dossierUserAvatar').style.background = user.avatarColor || 'rgba(200, 240, 74,0.2)';
    document.getElementById('dossierUserAvatar').style.color = user.textColor || '#C8F04A';
    document.getElementById('dossierUserName').textContent = user.name;
    document.getElementById('dossierUserEmail').textContent = user.email;
    document.getElementById('dossierUserRoleBadge').textContent = user.role;
    document.getElementById('dossierUserRoleBadge').className = `badge-li badge-dot ${roleClass(user.role)}`;
    document.getElementById('dossierUserJoined').textContent = new Date(user.joined).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

    // Tab 1: Validity
    const vClass = validityBadgeClass(user.validity);
    const vIcon = validityIcon(user.validity);
    document.getElementById('dossierValidityBadge').className = `badge-validity ${vClass}`;
    document.getElementById('dossierValidityBadge').innerHTML = `<i class="bi ${vIcon}"></i> ${user.validity}`;
    document.getElementById('dossierValidityExpiry').textContent = user.validityExpiry || 'N/A';
    document.getElementById('dossierValidityNotes').value = user.validityNotes || '';
    document.getElementById('dossierTrustSlider').value = user.trustScore ?? 90;
    document.getElementById('dossierTrustDisplay').textContent = `${user.trustScore ?? 90}%`;

    // Tab 2: Reviews
    renderDossierReviews(user);

    // Tab 3: Permissions
    const perms = user.permissions || {};
    document.getElementById('permCanPost').checked = Boolean(perms.canPost);
    document.getElementById('permCanComment').checked = Boolean(perms.canComment);
    document.getElementById('permCanCreateWorkouts').checked = Boolean(perms.canCreateWorkouts);
    document.getElementById('permCanAcceptBookings').checked = Boolean(perms.canAcceptBookings);
    document.getElementById('permCanMessage').checked = Boolean(perms.canMessage);

    // Tab 4: Direct Edit form
    document.getElementById('editUserName').value = user.name || '';
    document.getElementById('editUserEmail').value = user.email || '';
    document.getElementById('editUserRole').value = user.role || 'Member';
    document.getElementById('editUserBio').value = user.bio || '';
    document.getElementById('editUserSpecialty').value = user.specialty || '';
    document.getElementById('editUserHourlyRate').value = user.hourlyRate || 0;

    // Tab 5: Warnings & Disciplinary
    renderDossierWarnings(user);
    document.getElementById('dossierCurrentStatus').textContent = user.status;
    document.getElementById('dossierCurrentStatus').className = `badge-li badge-dot ${statusClass(user.status)}`;

    // Impersonate button in Dossier footer
    const dossierImpersonateBtn = document.getElementById('dossierImpersonateBtn');
    if (dossierImpersonateBtn) {
      const currentAdminId = readSession()?.profile?.id;
      const isSelf = currentAdminId && String(user.id) === String(currentAdminId);
      dossierImpersonateBtn.style.display = isSelf ? 'none' : '';
      dossierImpersonateBtn.dataset.userId = String(user.id);
    }

    // Reset tabs to Tab 1
    const firstTabBtn = document.querySelector('#dossierTabs .nav-link[data-bs-target="#dossier-tab-validity"]');
    if (firstTabBtn && typeof bootstrap !== 'undefined') {
      const tab = new bootstrap.Tab(firstTabBtn);
      tab.show();
    }

    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }

  function renderDossierReviews(user) {
    const container = document.getElementById('dossierReviewsList');
    if (!container) return;

    const reviews = user.reviews || [];
    if (!reviews.length) {
      container.innerHTML = `
        <div class="p-4 text-center text-muted" style="background:var(--color-surface-alt);border-radius:var(--radius-md);">
          <i class="bi bi-star fs-3 d-block mb-1"></i>
          No reviews on this user yet. You can submit an official administrator review below.
        </div>
      `;
      return;
    }

    container.innerHTML = reviews.map(r => `
      <div class="p-3 mb-2" style="background:var(--color-surface-alt);border-radius:var(--radius-md);border:1px solid var(--color-border);" data-review-id="${r.id}">
        <div class="d-flex justify-content-between align-items-center mb-1">
          <div class="d-flex align-items-center gap-2">
            <strong>${r.author}</strong>
            <span class="text-warning">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
          </div>
          <div class="d-flex align-items-center gap-2">
            <span class="badge-li ${r.status === 'Approved' ? 'badge-success' : 'badge-danger'}">${r.status}</span>
            <button class="btn btn-sm btn-outline-danger delete-user-review-btn" data-user-id="${user.id}" data-review-id="${r.id}" title="Delete review">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </div>
        <p class="mb-1" style="font-size:var(--fs-sm);color:var(--color-text-secondary);">${r.text}</p>
        <small class="text-muted">${r.date}</small>
      </div>
    `).join('');
  }

  function renderDossierWarnings(user) {
    const container = document.getElementById('dossierWarningsList');
    if (!container) return;

    const warnings = user.warnings || [];
    if (!warnings.length) {
      container.innerHTML = '<p class="text-muted small">No disciplinary warnings recorded for this user.</p>';
      return;
    }

    container.innerHTML = warnings.map(w => `
      <div class="p-2 mb-2" style="background:var(--color-danger-soft);border-radius:var(--radius-sm);border-left:3px solid var(--color-danger);font-size:var(--fs-xs);">
        <div class="d-flex justify-content-between">
          <strong class="text-danger"><i class="bi bi-exclamation-circle me-1"></i>Official warning</strong>
          <span class="text-muted">${w.date}</span>
        </div>
        <div class="text-body mt-1">${w.note}</div>
      </div>
    `).join('');
  }

  /* ───────────────────────────────────────────────────────────
     6. USER ACTION EVENT LISTENERS
     ─────────────────────────────────────────────────────────── */
  document.addEventListener('click', async (e) => {
    // 1. Review User Button
    const reviewBtn = e.target.closest('.review-user-btn');
    if (reviewBtn) {
      e.preventDefault();
      const userId = reviewBtn.dataset.userId;
      openUserReviewModal(userId);
      return;
    }

    // 2. Quick Validity Toggle Button
    const toggleValBtn = e.target.closest('.toggle-validity-quick-btn');
    if (toggleValBtn) {
      e.preventDefault();
      const userId = toggleValBtn.dataset.userId;
      const user = AdminStore.getUser(userId);
      if (!user) return;

      if (user.validity === 'Verified & Valid') {
        const confirmed = await window.confirmAction({
          title: 'Revoke Validity',
          message: `Are you sure you want to revoke official validity from ${user.name}? They will lose verified badges and professional features.`,
          confirmText: 'Revoke Validity',
          type: 'danger',
        });
        if (confirmed) {
          AdminStore.revokeValidity(userId, 'Quick administrative toggle');
          renderUsersTable();
          renderDashboardStats();
          window.showToast(`Validity revoked from ${user.name}.`, 'warning');
        }
      } else {
        const confirmed = await window.confirmAction({
          title: 'Grant Validity',
          message: `Grant official platform validity and verified status to ${user.name}?`,
          confirmText: 'Grant Validity',
          type: 'success',
        });
        if (confirmed) {
          AdminStore.grantValidity(userId, { validity: 'Verified & Valid', expiry: '2027-10-15', notes: 'Quick admin validation' });
          renderUsersTable();
          renderDashboardStats();
          window.showToast(`Validity successfully granted to ${user.name}!`, 'success');
        }
      }
      return;
    }

    // 3. Edit User Quick Button
    const editBtn = e.target.closest('.edit-user-btn');
    if (editBtn) {
      e.preventDefault();
      const userId = editBtn.dataset.userId;
      openUserReviewModal(userId);
      // Switch directly to edit tab
      const editTabBtn = document.querySelector('#dossierTabs .nav-link[data-bs-target="#dossier-tab-edit"]');
      if (editTabBtn && typeof bootstrap !== 'undefined') {
        new bootstrap.Tab(editTabBtn).show();
      }
      return;
    }

    // 4. Suspend User Button
    const suspendBtn = e.target.closest('.suspend-user-btn');
    if (suspendBtn) {
      e.preventDefault();
      const userId = suspendBtn.dataset.userId;
      const user = AdminStore.getUser(userId);
      if (!user) return;

      const confirmed = await window.confirmAction({
        title: 'Suspend Account',
        message: `Suspend ${user.name}'s account? The user will be unable to log in, post, or message until reactivated.`,
        confirmText: 'Suspend Account',
        type: 'danger',
      });
      if (confirmed) {
        try {
          await AdminStore.setUserStatusServer(userId, 'Suspended');
          renderUsersTable();
          renderDashboardStats();
          window.showToast(`${user.name} has been suspended.`, 'warning');
        } catch (error) {
          window.showToast(error.detail || 'Could not suspend this user.', 'danger');
        }
      }
      return;
    }

    // 5. Activate User Button
    const activateBtn = e.target.closest('.activate-user-btn');
    if (activateBtn) {
      e.preventDefault();
      const userId = activateBtn.dataset.userId;
      const user = AdminStore.getUser(userId);
      if (!user) return;

      const confirmed = await window.confirmAction({
        title: 'Reactivate Account',
        message: `Restore ${user.name}'s account to Active status?`,
        confirmText: 'Reactivate',
        type: 'success',
      });
      if (confirmed) {
        try {
          await AdminStore.setUserStatusServer(userId, 'Active');
          renderUsersTable();
          renderDashboardStats();
          window.showToast(`${user.name} is now Active.`, 'success');
        } catch (error) {
          window.showToast(error.detail || 'Could not reactivate this user.', 'danger');
        }
      }
      return;
    }

    // 6. Ban User Button
    const banBtn = e.target.closest('.ban-user-btn');
    if (banBtn) {
      e.preventDefault();
      const userId = banBtn.dataset.userId;
      const user = AdminStore.getUser(userId);
      if (!user) return;

      const confirmed = await window.confirmAction({
        title: 'Ban Account',
        message: `PERMANENTLY BAN ${user.name}? All permissions will be terminated immediately.`,
        confirmText: 'Ban User',
        type: 'danger',
      });
      if (confirmed) {
        try {
          await AdminStore.setUserStatusServer(userId, 'Banned');
          AdminStore.revokeValidity(userId, 'Account banned by administrator.');
          renderUsersTable();
          renderDashboardStats();
          window.showToast(`${user.name} has been banned from the platform.`, 'danger');
        } catch (error) {
          window.showToast(error.detail || 'Could not ban this user.', 'danger');
        }
      }
      return;
    }

    // 7. Issue Warning Button
    const warnBtn = e.target.closest('.warn-user-btn');
    if (warnBtn) {
      e.preventDefault();
      const userId = warnBtn.dataset.userId;
      const user = AdminStore.getUser(userId);
      if (!user) return;

      const note = prompt(`Enter official administrative warning for ${user.name}:`, 'Violation of community conduct guidelines.');
      if (note && note.trim()) {
        AdminStore.issueWarning(userId, note.trim());
        renderUsersTable();
        window.showToast(`Warning issued to ${user.name}.`, 'warning');
      }
      return;
    }

    // 8. Delete User Button
    const deleteBtn = e.target.closest('.delete-user-btn');
    if (deleteBtn) {
      e.preventDefault();
      const userId = deleteBtn.dataset.userId;
      const user = AdminStore.getUser(userId);
      if (!user) return;

      const confirmed = await window.confirmAction({
        title: 'Delete User Account',
        message: `Are you sure you want to permanently delete ${user.name}'s account, all their posts, and data? This cannot be undone!`,
        confirmText: 'Permanently Delete',
        type: 'danger',
      });
      if (confirmed) {
        try {
          await AdminStore.deleteServerUser(userId);
          renderUsersTable();
          renderDashboardStats();
          updateSubnavBadges();
          window.showToast(`${user.name}'s account deleted.`, 'danger');
        } catch (error) {
          window.showToast(error.detail || 'Could not delete this user.', 'danger');
        }
      }
      return;
    }

    // 9. Impersonate / Log in as User Button
    const impersonateBtn = e.target.closest('.impersonate-user-btn');
    if (impersonateBtn) {
      e.preventDefault();
      const userId = impersonateBtn.dataset.userId;
      const user = AdminStore.getUser(userId);
      if (!user) return;

      const currentAdminId = readSession()?.profile?.id;
      if (currentAdminId && String(user.id) === String(currentAdminId)) {
        window.showToast('You are already signed in as this account.', 'info');
        return;
      }
      if (user.status === 'Suspended' || user.status === 'Banned') {
        window.showToast(`Reactivate ${user.name}'s account before logging in as them.`, 'warning');
        return;
      }

      const openDossier = document.getElementById('userReviewModal');
      if (openDossier && openDossier.classList.contains('show')) {
        bootstrap.Modal.getInstance(openDossier)?.hide();
      }

      const confirmed = await window.confirmAction({
        title: 'Log in as this user',
        message: `Switch your active session to ${user.name} (${user.email})? You can return to your admin account at any time from the top navigation bar.`,
        confirmText: 'Log in as user',
        type: 'primary',
      });
      if (!confirmed) return;

      try {
        const targetProfile = await impersonateUser(user.id);
        if (targetProfile.role === 'admin') {
          window.location.assign('/admin');
        } else if (targetProfile.role === 'professional') {
          window.location.assign('/professionals/dashboard');
        } else {
          window.location.assign('/profile');
        }
      } catch (error) {
        window.showToast(error.detail || `Could not log in as ${user.name}.`, 'danger');
      }
      return;
    }

    // 10. Delete review inside Dossier
    const delReviewBtn = e.target.closest('.delete-user-review-btn');
    if (delReviewBtn) {
      e.preventDefault();
      const uId = delReviewBtn.dataset.userId;
      const rId = delReviewBtn.dataset.reviewId;
      AdminStore.deleteReview(uId, rId);
      const user = AdminStore.getUser(uId);
      renderDossierReviews(user);
      renderUsersTable();
      window.showToast('Review removed.', 'info');
      return;
    }
  });

  // Trust score slider live display
  const trustSlider = document.getElementById('dossierTrustSlider');
  if (trustSlider) {
    trustSlider.addEventListener('input', () => {
      document.getElementById('dossierTrustDisplay').textContent = `${trustSlider.value}%`;
    });
  }

  // Dossier Save Validity Decision
  const btnSaveValidity = document.getElementById('btnSaveValidityDecision');
  if (btnSaveValidity) {
    btnSaveValidity.addEventListener('click', () => {
      if (!activeReviewUserId) return;
      const validityType = document.getElementById('dossierValiditySelect').value;
      const expiry = document.getElementById('dossierValidityExpiryInput').value || '2027-10-15';
      const notes = document.getElementById('dossierValidityNotes').value;
      const trust = Number(document.getElementById('dossierTrustSlider').value);

      if (validityType === 'Validity Revoked') {
        AdminStore.revokeValidity(activeReviewUserId, notes || 'Revoked during audit');
      } else {
        AdminStore.grantValidity(activeReviewUserId, {
          validity: validityType,
          expiry,
          notes,
          trustScore: trust,
        });
      }

      renderUsersTable();
      renderDashboardStats();
      const modalEl = document.getElementById('userReviewModal');
      bootstrap.Modal.getInstance(modalEl)?.hide();
      window.showToast('User validity audit updated successfully!', 'success');
    });
  }

  // Dossier Save Permissions
  const btnSavePermissions = document.getElementById('btnSavePermissions');
  if (btnSavePermissions) {
    btnSavePermissions.addEventListener('click', () => {
      if (!activeReviewUserId) return;
      const perms = {
        canPost: document.getElementById('permCanPost').checked,
        canComment: document.getElementById('permCanComment').checked,
        canCreateWorkouts: document.getElementById('permCanCreateWorkouts').checked,
        canAcceptBookings: document.getElementById('permCanAcceptBookings').checked,
        canMessage: document.getElementById('permCanMessage').checked,
      };
      AdminStore.updatePermissions(activeReviewUserId, perms);
      window.showToast('Permissions updated for user!', 'success');
    });
  }

  // Dossier Direct Edit Save
  const btnSaveUserEdits = document.getElementById('btnSaveUserEdits');
  if (btnSaveUserEdits) {
    btnSaveUserEdits.addEventListener('click', () => {
      if (!activeReviewUserId) return;
      const updates = {
        id: activeReviewUserId,
        name: document.getElementById('editUserName').value.trim(),
        email: document.getElementById('editUserEmail').value.trim(),
        role: document.getElementById('editUserRole').value,
        bio: document.getElementById('editUserBio').value.trim(),
        specialty: document.getElementById('editUserSpecialty').value.trim(),
        hourlyRate: Number(document.getElementById('editUserHourlyRate').value) || 0,
      };
      if (!updates.name || !updates.email) {
        alert('Name and Email are required.');
        return;
      }
      AdminStore.saveUser(updates);
      renderUsersTable();
      renderDashboardStats();
      const modalEl = document.getElementById('userReviewModal');
      bootstrap.Modal.getInstance(modalEl)?.hide();
      window.showToast('User profile changes saved!', 'success');
    });
  }

  // Dossier Add Admin Review
  const btnAddAdminReview = document.getElementById('btnAddAdminReview');
  if (btnAddAdminReview) {
    btnAddAdminReview.addEventListener('click', () => {
      if (!activeReviewUserId) return;
      const text = document.getElementById('newAdminReviewText').value.trim();
      const rating = Number(document.getElementById('newAdminReviewRating').value) || 5;
      if (!text) {
        alert('Please enter review remarks.');
        return;
      }
      AdminStore.addReview(activeReviewUserId, {
        author: 'Nina Rossi (Admin Commendation)',
        rating,
        text,
      });
      document.getElementById('newAdminReviewText').value = '';
      const user = AdminStore.getUser(activeReviewUserId);
      renderDossierReviews(user);
      renderUsersTable();
      window.showToast('Official admin review logged!', 'success');
    });
  }

  // Add New User Form
  const formAddUser = document.getElementById('formAddUser');
  if (formAddUser) {
    formAddUser.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('newUserName').value.trim();
      const email = document.getElementById('newUserEmail').value.trim();
      const role = document.getElementById('newUserRole').value;
      const validity = document.getElementById('newUserValidity').value;
      const bio = document.getElementById('newUserBio').value.trim();

      if (!name || !email) {
        alert('Name and Email are required.');
        return;
      }

      try {
        await AdminStore.createServerUser({
          name,
          email,
          role,
          validity,
          bio,
        });
        formAddUser.reset();
        const modalEl = document.getElementById('addUserModal');
        bootstrap.Modal.getInstance(modalEl)?.hide();
        renderUsersTable();
        renderDashboardStats();
        updateSubnavBadges();
        window.showToast(`User ${name} successfully created!`, 'success');
      } catch (error) {
        const fieldMsg = Object.values(error.errors || {})[0];
        window.showToast(fieldMsg || error.detail || 'Could not create user.', 'danger');
      }
    });
  }

  /* ───────────────────────────────────────────────────────────
     7. COMMUNITY POSTS & COMMENTS MANAGEMENT
     ─────────────────────────────────────────────────────────── */
  function renderCommunityPosts() {
    const container = document.getElementById('admin-posts-table-body');
    if (!container) return;

    const posts = AdminStore.getPosts();
    const searchVal = document.getElementById('post-search')?.value.toLowerCase().trim() || '';

    const filtered = posts.filter(p => !searchVal || p.title.toLowerCase().includes(searchVal) || p.authorName.toLowerCase().includes(searchVal));

    if (!filtered.length) {
      container.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No posts found.</td></tr>`;
      return;
    }

    container.innerHTML = filtered.map(p => `
      <tr data-post-id="${p.id}">
        <td>
          <div class="d-flex align-items-center gap-2">
            ${p.isPinned ? '<i class="bi bi-pin-angle-fill text-warning" title="Pinned post"></i>' : ''}
            <div>
              <div style="font-weight:var(--fw-medium);color:var(--color-heading);">${p.title}</div>
              <small class="text-muted" style="display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden;max-width:340px;">${p.content}</small>
            </div>
          </div>
        </td>
        <td>
          <div style="font-size:var(--fs-xs);font-weight:var(--fw-medium);color:var(--color-heading);">${p.authorName}</div>
          <small class="text-muted">${p.authorRole}</small>
        </td>
        <td><span class="badge-li badge-primary">${p.category}</span></td>
        <td>
          <span class="badge-li ${p.status === 'Published' ? 'badge-success' : p.status === 'Flagged' ? 'badge-danger' : 'badge-muted'}">
            ${p.status}
          </span>
          ${p.commentsLocked ? '<i class="bi bi-lock-fill text-warning ms-1" title="Comments locked"></i>' : ''}
        </td>
        <td>
          <span style="font-size:var(--fs-xs);color:var(--color-muted);">
            <i class="bi bi-heart me-1"></i>${p.likes} &nbsp; <i class="bi bi-chat me-1"></i>${p.commentsCount}
          </span>
        </td>
        <td>
          <div class="d-flex gap-1">
            <button class="btn-action-icon edit-post-btn" title="Edit post content" data-post-id="${p.id}">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn-action-icon ${p.isPinned ? 'warning' : ''} toggle-pin-post-btn" title="${p.isPinned ? 'Unpin' : 'Pin to top'}" data-post-id="${p.id}">
              <i class="bi ${p.isPinned ? 'bi-pin-fill' : 'bi-pin'}"></i>
            </button>
            <button class="btn-action-icon ${p.commentsLocked ? 'warning' : ''} toggle-lock-comments-btn" title="${p.commentsLocked ? 'Unlock comments' : 'Lock comments'}" data-post-id="${p.id}">
              <i class="bi ${p.commentsLocked ? 'bi-lock-fill' : 'bi-unlock'}"></i>
            </button>
            <button class="btn-action-icon danger delete-post-btn" title="Delete post" data-post-id="${p.id}">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  function renderCommentsList() {
    const container = document.getElementById('admin-comments-list');
    if (!container) return;

    const comments = AdminStore.getComments();
    if (!comments.length) {
      container.innerHTML = '<p class="text-muted p-3">No comments to moderate.</p>';
      return;
    }

    container.innerHTML = comments.map(c => `
      <div class="p-3 mb-2" style="background:var(--color-surface);border:1px solid var(--color-border);border-radius:var(--radius-md);" data-comment-id="${c.id}">
        <div class="d-flex justify-content-between align-items-center mb-1">
          <div>
            <strong>${c.authorName}</strong>
            <small class="text-muted ms-2">${formatDateRelative(c.date)}</small>
            ${c.flagged ? '<span class="badge-li badge-danger ms-2"><i class="bi bi-flag-fill me-1"></i>Flagged</span>' : ''}
          </div>
          <button class="btn btn-sm btn-outline-danger delete-comment-btn" data-comment-id="${c.id}">
            <i class="bi bi-trash me-1"></i>Delete
          </button>
        </div>
        <p class="mb-0" style="font-size:var(--fs-sm);color:var(--color-text-secondary);">${c.text}</p>
      </div>
    `).join('');
  }

  // Post search binding
  document.getElementById('post-search')?.addEventListener('input', () => renderCommunityPosts());

  // Post management actions
  document.addEventListener('click', async (e) => {
    // 1. Edit Post
    const editPostBtn = e.target.closest('.edit-post-btn');
    if (editPostBtn) {
      const postId = editPostBtn.dataset.postId;
      const post = AdminStore.getPosts().find(p => p.id === Number(postId));
      if (!post) return;

      document.getElementById('modalEditPostId').value = post.id;
      document.getElementById('modalEditPostTitle').value = post.title;
      document.getElementById('modalEditPostCategory').value = post.category;
      document.getElementById('modalEditPostStatus').value = post.status;
      document.getElementById('modalEditPostContent').value = post.content;
      document.getElementById('modalEditPostTags').value = (post.tags || []).join(', ');

      new bootstrap.Modal(document.getElementById('editPostModal')).show();
      return;
    }

    // 2. Toggle Pin
    const pinBtn = e.target.closest('.toggle-pin-post-btn');
    if (pinBtn) {
      const postId = pinBtn.dataset.postId;
      const isPinned = AdminStore.togglePinPost(postId);
      renderCommunityPosts();
      window.showToast(isPinned ? 'Post pinned to top of community feed!' : 'Post unpinned.', 'info');
      return;
    }

    // 3. Toggle Lock Comments
    const lockBtn = e.target.closest('.toggle-lock-comments-btn');
    if (lockBtn) {
      const postId = lockBtn.dataset.postId;
      const isLocked = AdminStore.toggleLockComments(postId);
      renderCommunityPosts();
      window.showToast(isLocked ? 'Comments locked for this post.' : 'Comments unlocked.', 'info');
      return;
    }

    // 4. Delete Post
    const delPostBtn = e.target.closest('.delete-post-btn');
    if (delPostBtn) {
      const postId = delPostBtn.dataset.postId;
      const confirmed = await window.confirmAction({
        title: 'Delete Community Post',
        message: 'Are you sure you want to delete this post? All comments and likes will be removed.',
        confirmText: 'Delete Post',
        type: 'danger',
      });
      if (confirmed) {
        AdminStore.deletePost(postId);
        renderCommunityPosts();
        renderDashboardStats();
        window.showToast('Post removed.', 'danger');
      }
      return;
    }

    // 5. Delete Comment
    const delCommentBtn = e.target.closest('.delete-comment-btn');
    if (delCommentBtn) {
      const cId = delCommentBtn.dataset.commentId;
      AdminStore.deleteComment(cId);
      renderCommentsList();
      window.showToast('Comment deleted.', 'info');
      return;
    }
  });

  // Save Post Edits Form
  const formEditPost = document.getElementById('formEditPost');
  if (formEditPost) {
    formEditPost.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('modalEditPostId').value;
      const title = document.getElementById('modalEditPostTitle').value.trim();
      const category = document.getElementById('modalEditPostCategory').value;
      const status = document.getElementById('modalEditPostStatus').value;
      const content = document.getElementById('modalEditPostContent').value.trim();
      const tags = document.getElementById('modalEditPostTags').value.split(',').map(t => t.trim()).filter(Boolean);

      if (!title || !content) {
        alert('Title and content are required.');
        return;
      }

      AdminStore.savePost({
        id,
        title,
        category,
        status,
        content,
        tags,
      });

      bootstrap.Modal.getInstance(document.getElementById('editPostModal'))?.hide();
      renderCommunityPosts();
      window.showToast('Post successfully updated!', 'success');
    });
  }

  // Create Broadcast Post Form
  const formCreateBroadcast = document.getElementById('formCreateBroadcast');
  if (formCreateBroadcast) {
    formCreateBroadcast.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('broadcastTitle').value.trim();
      const category = document.getElementById('broadcastCategory').value;
      const content = document.getElementById('broadcastContent').value.trim();
      const isPinned = document.getElementById('broadcastPin').checked;

      if (!title || !content) {
        alert('Title and Content are required.');
        return;
      }

      AdminStore.savePost({
        title,
        category,
        content,
        isPinned,
        tags: ['announcement', 'official'],
      });

      formCreateBroadcast.reset();
      bootstrap.Modal.getInstance(document.getElementById('createBroadcastModal'))?.hide();
      renderCommunityPosts();
      renderDashboardStats();
      window.showToast('Official announcement post published!', 'success');
    });
  }

  /* ───────────────────────────────────────────────────────────
     8. WORKOUTS & EXERCISES DATABASE MANAGEMENT
     ─────────────────────────────────────────────────────────── */
  function renderWorkoutsTable() {
    const container = document.getElementById('exercises-table-body');
    if (!container) return;

    const exercises = AdminStore.getExercises();
    const searchVal = document.getElementById('exercise-search')?.value.toLowerCase().trim() || '';
    const diffVal = document.getElementById('exercise-diff-filter')?.value || '';

    const filtered = exercises.filter(e => {
      const matchSearch = !searchVal || e.name.toLowerCase().includes(searchVal) || e.muscle.toLowerCase().includes(searchVal);
      const matchDiff = !diffVal || e.difficulty === diffVal;
      return matchSearch && matchDiff;
    });

    if (!filtered.length) {
      container.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-muted">No exercises found.</td></tr>';
      return;
    }

    container.innerHTML = filtered.map(ex => `
      <tr data-exercise-id="${ex.id}">
        <td>
          <div class="d-flex align-items-center gap-2">
            ${ex.featured ? '<i class="bi bi-star-fill text-warning" title="Featured exercise"></i>' : ''}
            <div>
              <div style="font-weight:var(--fw-medium);color:var(--color-heading);">${ex.name}</div>
              <small class="text-muted" style="display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden;max-width:320px;">${ex.instructions}</small>
            </div>
          </div>
        </td>
        <td><span class="badge-li badge-primary">${ex.muscle}</span></td>
        <td>${ex.equipment}</td>
        <td>
          <span class="badge-li ${ex.difficulty === 'Beginner' ? 'badge-success' : ex.difficulty === 'Intermediate' ? 'badge-warning' : 'badge-danger'}">
            ${ex.difficulty}
          </span>
        </td>
        <td>
          <button class="btn btn-sm ${ex.featured ? 'btn-warning text-dark' : 'btn-outline-secondary'} toggle-feature-exercise-btn" data-exercise-id="${ex.id}">
            <i class="bi ${ex.featured ? 'bi-star-fill' : 'bi-star'} me-1"></i>${ex.featured ? 'Featured' : 'Standard'}
          </button>
        </td>
        <td>
          <div class="d-flex gap-1">
            <button class="btn-action-icon edit-exercise-btn" data-exercise-id="${ex.id}" title="Edit exercise">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn-action-icon danger delete-exercise-btn" data-exercise-id="${ex.id}" title="Delete exercise">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  document.getElementById('exercise-search')?.addEventListener('input', () => renderWorkoutsTable());
  document.getElementById('exercise-diff-filter')?.addEventListener('change', () => renderWorkoutsTable());

  // Exercise Actions
  document.addEventListener('click', async (e) => {
    // 1. Toggle Featured
    const featBtn = e.target.closest('.toggle-feature-exercise-btn');
    if (featBtn) {
      const exId = featBtn.dataset.exerciseId;
      AdminStore.toggleFeatureExercise(exId);
      renderWorkoutsTable();
      window.showToast('Exercise featured status updated.', 'info');
      return;
    }

    // 2. Edit Exercise
    const editExBtn = e.target.closest('.edit-exercise-btn');
    if (editExBtn) {
      const exId = editExBtn.dataset.exerciseId;
      const ex = AdminStore.getExercises().find(item => item.id === Number(exId));
      if (!ex) return;

      document.getElementById('modalExerciseId').value = ex.id;
      document.getElementById('modalExerciseName').value = ex.name;
      document.getElementById('modalExerciseMuscle').value = ex.muscle;
      document.getElementById('modalExerciseEquipment').value = ex.equipment;
      document.getElementById('modalExerciseDifficulty').value = ex.difficulty;
      document.getElementById('modalExerciseInstructions').value = ex.instructions;

      new bootstrap.Modal(document.getElementById('exerciseModal')).show();
      return;
    }

    // 3. Delete Exercise
    const delExBtn = e.target.closest('.delete-exercise-btn');
    if (delExBtn) {
      const exId = delExBtn.dataset.exerciseId;
      const confirmed = await window.confirmAction({
        title: 'Delete Exercise',
        message: 'Remove this exercise from the platform database?',
        confirmText: 'Delete Exercise',
        type: 'danger',
      });
      if (confirmed) {
        AdminStore.deleteExercise(exId);
        renderWorkoutsTable();
        window.showToast('Exercise deleted.', 'danger');
      }
      return;
    }
  });

  // Save/Create Exercise Form
  const formExercise = document.getElementById('formExercise');
  if (formExercise) {
    formExercise.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('modalExerciseId').value;
      const name = document.getElementById('modalExerciseName').value.trim();
      const muscle = document.getElementById('modalExerciseMuscle').value.trim();
      const equipment = document.getElementById('modalExerciseEquipment').value.trim();
      const difficulty = document.getElementById('modalExerciseDifficulty').value;
      const instructions = document.getElementById('modalExerciseInstructions').value.trim();

      if (!name || !muscle) {
        alert('Name and Target Muscle are required.');
        return;
      }

      AdminStore.saveExercise({
        ...(id ? { id } : {}),
        name,
        muscle,
        equipment,
        difficulty,
        instructions,
      });

      formExercise.reset();
      document.getElementById('modalExerciseId').value = '';
      bootstrap.Modal.getInstance(document.getElementById('exerciseModal'))?.hide();
      renderWorkoutsTable();
      window.showToast('Exercise saved to platform database!', 'success');
    });
  }

  /* ───────────────────────────────────────────────────────────
     9. PROFESSIONAL APPLICATIONS & CREDENTIALS REVIEW
     ─────────────────────────────────────────────────────────── */
  function renderApplicationsList() {
    const container = document.getElementById('applications-list');
    if (!container) return;

    const apps = AdminStore.getApplications();
    const filterVal = document.getElementById('app-status-filter')?.value || '';
    const filtered = filterVal ? apps.filter(a => a.status === filterVal) : apps;

    if (!filtered.length) {
      container.innerHTML = `
        <div class="p-5 text-center text-muted" style="background:var(--color-surface);border-radius:var(--radius-lg);border:1px solid var(--color-border);">
          <i class="bi bi-person-badge fs-2 d-block mb-2"></i>
          No professional applications found.
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map(app => `
      <div class="application-card fade-in-up" data-app-id="${app.id}">
        <div class="application-header">
          <div class="avatar-placeholder lg" style="background:rgba(200, 240, 74,0.2);color:#C8F04A;font-weight:700;">${app.initials}</div>
          <div class="applicant-info">
            <div class="applicant-name">${app.name}</div>
            <div class="applicant-email">${app.email}</div>
          </div>
          <span class="badge-li badge-dot ${app.status === 'pending' ? 'badge-warning' : app.status === 'approved' ? 'badge-success' : 'badge-danger'}">
            ${app.status.charAt(0).toUpperCase() + app.status.slice(1)}
          </span>
        </div>

        <div class="application-meta">
          <div class="meta-item">
            <div class="meta-label">Specialty</div>
            <div class="meta-value">${app.type}</div>
          </div>
          <div class="meta-item">
            <div class="meta-label">Experience</div>
            <div class="meta-value">${app.experience}</div>
          </div>
          <div class="meta-item">
            <div class="meta-label">Certifications</div>
            <div class="meta-value text-primary font-monospace" style="font-size:12px;">${app.certifications}</div>
          </div>
          <div class="meta-item">
            <div class="meta-label">Submitted</div>
            <div class="meta-value">${new Date(app.submitted).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
          </div>
        </div>

        <div class="qualification-summary">${app.summary}</div>

        ${app.notes ? `<div class="p-2 mb-3 small" style="background:var(--color-surface-alt);border-radius:var(--radius-sm);"><strong class="text-muted">Admin note:</strong> ${app.notes}</div>` : ''}

        ${app.status === 'pending' ? `
        <div class="application-actions">
          <button class="btn-li-primary approve-app-btn" data-app-id="${app.id}">
            <i class="bi bi-award me-1"></i> Approve
          </button>
          <button class="btn-li-danger reject-app-btn" data-app-id="${app.id}">
            <i class="bi bi-x-lg me-1"></i> Reject
          </button>
        </div>
        ` : `
        <div class="d-flex align-items-center justify-content-between">
          <div class="d-flex align-items-center gap-2">
            <i class="bi ${app.status === 'approved' ? 'bi-patch-check-fill text-success' : 'bi-x-circle text-danger'}"></i>
            <span class="text-muted" style="font-size:var(--fs-sm);">${app.status === 'approved' ? 'Approved · verified badge granted' : 'Rejected'}</span>
          </div>
          <button class="btn-li-outline btn-sm reevaluate-app-btn" data-app-id="${app.id}">Re-evaluate</button>
        </div>
        `}
      </div>
    `).join('');
  }

  document.getElementById('app-status-filter')?.addEventListener('change', () => renderApplicationsList());

  document.addEventListener('click', async (e) => {
    // Approve Application
    const approveBtn = e.target.closest('.approve-app-btn');
    if (approveBtn) {
      const appId = approveBtn.dataset.appId;
      const app = AdminStore.getApplications().find(a => String(a.id) === String(appId));
      if (!app) return;

      const confirmed = await window.confirmAction({
        title: 'Approve & Grant Coach Validity',
        message: `Grant official Coach Validity and verified credentials to ${app.name} (${app.type})? A verified professional coach account will be created.`,
        confirmText: 'Approve & Verify',
        type: 'success',
      });
      if (confirmed) {
        AdminStore.approveApplication(appId, 'Approved after thorough credentials review.');
        renderApplicationsList();
        renderDashboardStats();
        updateSubnavBadges();
        window.showToast(`${app.name} has been approved and granted Coach Validity!`, 'success');
      }
      return;
    }

    // Reject Application
    const rejectBtn = e.target.closest('.reject-app-btn');
    if (rejectBtn) {
      const appId = rejectBtn.dataset.appId;
      const reason = prompt('Enter rejection reason for applicant:', 'Certifications could not be verified at this time.');
      if (reason !== null) {
        AdminStore.rejectApplication(appId, reason);
        renderApplicationsList();
        renderDashboardStats();
        updateSubnavBadges();
        window.showToast('Application rejected.', 'warning');
      }
      return;
    }

    // Re-evaluate
    const reevalBtn = e.target.closest('.reevaluate-app-btn');
    if (reevalBtn) {
      const appId = reevalBtn.dataset.appId;
      const store = AdminStore.getStore();
      const app = store.applications.find(a => String(a.id) === String(appId));
      if (app) {
        app.status = 'pending';
        AdminStore.saveStore(store);
        renderApplicationsList();
        renderDashboardStats();
        updateSubnavBadges();
        window.showToast('Application reopened for review.', 'info');
      }
      return;
    }
  });

  /* ───────────────────────────────────────────────────────────
     10. REPORTS & MODERATION MANAGEMENT
     ─────────────────────────────────────────────────────────── */
  function renderReportsList() {
    const container = document.getElementById('reports-list');
    if (!container) return;

    const reports = [...serverReports, ...AdminStore.getReports()];
    const filterVal = document.getElementById('report-status-filter')?.value || '';
    const filtered = filterVal ? reports.filter(r => r.status === filterVal) : reports;

    if (!filtered.length) {
      container.innerHTML = `
        <div class="p-5 text-center text-muted" style="background:var(--color-surface);border-radius:var(--radius-lg);border:1px solid var(--color-border);">
          <i class="bi bi-shield-check fs-2 d-block mb-2"></i>
          No reports in this view.
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map(r => `
      <div class="report-item fade-in-up" data-report-id="${r.id}">
        <div class="report-header">
          <div class="report-target">
            <div class="avatar-placeholder sm" style="background:rgba(255,82,82,0.2);color:#ff5252;font-weight:700;">${r.targetInitials}</div>
            <div>
              <div style="font-weight:var(--fw-medium);color:var(--color-heading);font-size:var(--fs-sm);">${r.targetName}</div>
              <div class="report-target-type">${r.type}${r.server ? ' · filed by a member' : ''}</div>
            </div>
          </div>
          <div class="d-flex gap-2 align-items-center">
            <span class="badge-li ${r.priority === 'high' ? 'badge-danger' : r.priority === 'medium' ? 'badge-warning' : 'badge-muted'}">${sentenceCase(r.priority)} priority</span>
            <span class="badge-li badge-dot ${r.status === 'open' ? 'badge-danger' : r.status === 'under-review' ? 'badge-warning' : 'badge-success'}">${sentenceCase(r.status.replace('-', ' '))}</span>
          </div>
        </div>

        <div class="report-reason">
          <div class="reason-label"><i class="bi bi-flag-fill me-1"></i>${r.reason}</div>
          <div class="reason-text">${r.description}</div>
        </div>

        <div class="report-content-preview">
          <small class="text-muted d-block mb-1"><i class="bi bi-quote me-1"></i>Flagged content preview</small>
          ${r.contentPreview}
        </div>

        <div class="report-meta">
          <span><i class="bi bi-person me-1"></i>Reported by: ${r.reportedBy}</span>
          <span><i class="bi bi-calendar me-1"></i>${new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>

        ${r.actionTaken ? `<div class="p-2 mb-3 small" style="background:var(--color-surface-alt);border-radius:var(--radius-sm);border-left:3px solid var(--color-success);"><strong class="text-success">Action taken:</strong> ${r.actionTaken}</div>` : ''}

        ${r.status !== 'resolved' ? `
        <div class="report-actions flex-wrap">
          <button class="btn-li-outline mark-review-btn" data-report-id="${r.id}">
            <i class="bi bi-eye me-1"></i> ${r.status === 'open' ? 'Mark under review' : 'In review'}
          </button>
          <button class="btn-li-primary resolve-report-btn" data-report-id="${r.id}">
            <i class="bi bi-check-lg me-1"></i> Resolve
          </button>
          <button class="btn-li-danger action-ban-from-report-btn" data-report-id="${r.id}" data-target-name="${r.targetName}">
            <i class="bi bi-slash-circle me-1"></i> Suspend or ban
          </button>
          <button class="btn-li-outline action-delete-content-btn" data-report-id="${r.id}">
            <i class="bi bi-trash me-1"></i> Remove content
          </button>
        </div>
        ` : `
        <div class="d-flex align-items-center gap-2">
          <i class="bi bi-check-circle-fill text-success"></i>
          <span class="text-muted" style="font-size:var(--fs-sm);">Report resolved & closed</span>
        </div>
        `}
      </div>
    `).join('');
  }

  document.getElementById('report-status-filter')?.addEventListener('change', () => renderReportsList());

  document.addEventListener('click', async (e) => {
    // Mark as under review
    const markReviewBtn = e.target.closest('.mark-review-btn');
    if (markReviewBtn) {
      const rId = markReviewBtn.dataset.reportId;
      if (findServerReport(rId)) {
        if (await updateServerReport(findServerReport(rId), 'under-review')) window.showToast('Report marked as Under Review.', 'info');
        return;
      }
      AdminStore.setReportStatus(rId, 'under-review');
      renderReportsList();
      window.showToast('Report marked as Under Review.', 'info');
      return;
    }

    // Resolve report
    const resolveBtn = e.target.closest('.resolve-report-btn');
    if (resolveBtn) {
      const rId = resolveBtn.dataset.reportId;
      const note = prompt('Enter resolution notes:', 'Report reviewed and resolved by safety team.');
      if (note !== null && findServerReport(rId)) {
        if (await updateServerReport(findServerReport(rId), 'resolved', note)) window.showToast('Report resolved.', 'success');
        return;
      }
      if (note !== null) {
        AdminStore.resolveReport(rId, note);
        renderReportsList();
        renderDashboardStats();
        updateSubnavBadges();
        window.showToast('Report resolved.', 'success');
      }
      return;
    }

    // Suspend from report
    const banReportBtn = e.target.closest('.action-ban-from-report-btn');
    if (banReportBtn) {
      const rId = banReportBtn.dataset.reportId;
      const targetName = banReportBtn.dataset.targetName;
      const confirmed = await window.confirmAction({
        title: 'Discipline Reported User',
        message: `Suspend ${targetName} and resolve this report?`,
        confirmText: 'Suspend & Resolve',
        type: 'danger',
      });
      const serverReport = findServerReport(rId);
      if (confirmed && serverReport) {
        if (serverReport.targetUserId) AdminStore.setUserStatus(serverReport.targetUserId, 'Suspended');
        if (await updateServerReport(serverReport, 'resolved', `User ${targetName} suspended.`)) {
          renderUsersTable();
          window.showToast(`${targetName} suspended and report resolved.`, 'warning');
        }
        return;
      }
      if (confirmed) {
        // Find user by name
        const user = AdminStore.getUsers().find(u => u.name.toLowerCase() === targetName.toLowerCase());
        if (user) {
          AdminStore.setUserStatus(user.id, 'Suspended');
          AdminStore.revokeValidity(user.id, 'Violations reported in community.');
        }
        AdminStore.resolveReport(rId, `User ${targetName} suspended and validity revoked.`);
        renderReportsList();
        renderUsersTable();
        renderDashboardStats();
        updateSubnavBadges();
        window.showToast(`${targetName} suspended and report resolved.`, 'warning');
      }
      return;
    }

    // Remove content from report
    const delContentBtn = e.target.closest('.action-delete-content-btn');
    if (delContentBtn) {
      const rId = delContentBtn.dataset.reportId;
      if (findServerReport(rId)) {
        if (await updateServerReport(findServerReport(rId), 'resolved', 'Flagged post was removed from the community feed.', true)) {
          window.showToast('Content removed and report resolved.', 'success');
        }
        return;
      }
      AdminStore.resolveReport(rId, 'Flagged content was removed from platform.');
      renderReportsList();
      renderDashboardStats();
      updateSubnavBadges();
      window.showToast('Content removed and report resolved.', 'success');
      return;
    }
  });

  /* ───────────────────────────────────────────────────────────
     11. GLOBAL SETTINGS & BROADCAST BANNER
     ─────────────────────────────────────────────────────────── */
  function renderSettingsView() {
    const settings = AdminStore.getSettings();

    // Banner
    const banner = settings.announcement || {};
    const chkBanner = document.getElementById('settingBannerEnabled');
    if (chkBanner) chkBanner.checked = Boolean(banner.enabled);
    const txtBanner = document.getElementById('settingBannerText');
    if (txtBanner) txtBanner.value = banner.text || '';
    const selBannerType = document.getElementById('settingBannerType');
    if (selBannerType) selBannerType.value = banner.type || 'primary';

    updateBannerPreview();

    // Toggles
    const chkReg = document.getElementById('settingAllowRegistration');
    if (chkReg) chkReg.checked = Boolean(settings.allowRegistration);

    const chkPost = document.getElementById('settingAllowPosting');
    if (chkPost) chkPost.checked = Boolean(settings.allowPosting);

    const chkWorkouts = document.getElementById('settingAllowWorkouts');
    if (chkWorkouts) chkWorkouts.checked = Boolean(settings.allowWorkouts);

    const chkMaint = document.getElementById('settingMaintenance');
    if (chkMaint) chkMaint.checked = Boolean(settings.maintenanceMode);

    const selMod = document.getElementById('settingAutoMod');
    if (selMod) selMod.value = settings.autoModSensitivity || 'moderate';
  }

  function updateBannerPreview() {
    const preview = document.getElementById('bannerPreviewBox');
    if (!preview) return;

    const enabled = document.getElementById('settingBannerEnabled')?.checked;
    const text = document.getElementById('settingBannerText')?.value || '';
    const type = document.getElementById('settingBannerType')?.value || 'primary';

    if (!enabled) {
      preview.style.display = 'none';
      return;
    }

    preview.style.display = 'flex';
    preview.className = `announcement-banner-preview ${type}`;
    preview.innerHTML = `
      <span><i class="bi bi-megaphone-fill me-2"></i>${text || 'Banner message preview…'}</span>
      <span class="badge bg-dark text-light">Live preview</span>
    `;
  }

  ['settingBannerEnabled', 'settingBannerText', 'settingBannerType'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updateBannerPreview);
    document.getElementById(id)?.addEventListener('change', updateBannerPreview);
  });

  const formSiteSettings = document.getElementById('formSiteSettings');
  if (formSiteSettings) {
    formSiteSettings.addEventListener('submit', (e) => {
      e.preventDefault();
      const bannerEnabled = document.getElementById('settingBannerEnabled').checked;
      const bannerText = document.getElementById('settingBannerText').value.trim();
      if (bannerEnabled && !bannerText) {
        window.showToast('Enter announcement banner text, or switch off "Display banner".', 'warning');
        document.getElementById('settingBannerText')?.focus();
        return;
      }
      const updates = {
        announcement: {
          enabled: bannerEnabled,
          text: bannerText,
          type: document.getElementById('settingBannerType').value,
        },
        allowRegistration: document.getElementById('settingAllowRegistration').checked,
        allowPosting: document.getElementById('settingAllowPosting').checked,
        allowWorkouts: document.getElementById('settingAllowWorkouts').checked,
        maintenanceMode: document.getElementById('settingMaintenance').checked,
        autoModSensitivity: document.getElementById('settingAutoMod').value,
      };

      AdminStore.updateSettings(updates);
      window.showToast('Global settings saved and broadcasted across site!', 'success');
    });
  }

  // Reset demo store button
  const btnResetStore = document.getElementById('btnResetStore');
  if (btnResetStore) {
    btnResetStore.addEventListener('click', async () => {
      const confirmed = await window.confirmAction({
        title: 'Reset Demo Database',
        message: 'Restore all users, applications, posts, and settings to their default factory state? Any custom edits will be reset.',
        confirmText: 'Reset to Factory Defaults',
        type: 'danger',
      });
      if (confirmed) {
        AdminStore.resetStore();
        renderActiveTab(currentActiveTab);
        window.showToast('Admin data reset to default demo seed.', 'info');
      }
    });
  }

  /* ───────────────────────────────────────────────────────────
     12. FULL AUDIT TRAIL
     ─────────────────────────────────────────────────────────── */
  function renderFullAuditTrail() {
    const container = document.getElementById('audit-table-body');
    if (!container) return;

    const logs = AdminStore.getAuditLogs();
    const searchVal = document.getElementById('audit-search')?.value.toLowerCase().trim() || '';

    const filtered = logs.filter(l => !searchVal || l.action.toLowerCase().includes(searchVal) || l.target.toLowerCase().includes(searchVal) || l.details.toLowerCase().includes(searchVal));

    if (!filtered.length) {
      container.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-muted">No audit entries found.</td></tr>';
      return;
    }

    container.innerHTML = filtered.map(l => `
      <tr>
        <td class="text-nowrap" style="font-size:var(--fs-xs);color:var(--color-muted);">
          ${new Date(l.timestamp).toLocaleString()}
        </td>
        <td>
          <span class="audit-badge ${l.severity || 'info'}">${l.action}</span>
        </td>
        <td style="font-weight:var(--fw-medium);color:var(--color-heading);font-size:var(--fs-sm);">${l.target}</td>
        <td style="font-size:var(--fs-xs);color:var(--color-text-secondary);">${l.details}</td>
        <td style="font-size:var(--fs-xs);color:var(--color-muted);">${l.admin}</td>
      </tr>
    `).join('');
  }

  document.getElementById('audit-search')?.addEventListener('input', () => renderFullAuditTrail());

  // Export audit log button
  const btnExportAudit = document.getElementById('btnExportAudit');
  if (btnExportAudit) {
    btnExportAudit.addEventListener('click', () => {
      const logs = AdminStore.getAuditLogs();
      const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lockedin_admin_audit_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      window.showToast('Audit log exported to JSON.', 'success');
    });
  }

  /* ───────────────────────────────────────────────────────────
     13. HELPER UTILITIES
     ─────────────────────────────────────────────────────────── */
  function formatDateRelative(isoStr) {
    if (!isoStr) return '';
    const date = new Date(isoStr);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  // Listen for storage changes and live server user syncs
  window.addEventListener('lockedin:admin-store-updated', () => {
    refreshCurrentView();
  });
  window.addEventListener('lockedin:admin-users-synced', () => {
    refreshCurrentView();
  });

  // Initialize synchronously from hydrated cache, then refresh real accounts from server
  initTabNavigation();
  loadServerReports();
  AdminStore.syncUsersFromServer().catch(() => {});

  // Keep users table fresh if another browser tab registers an account while admin is open
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      AdminStore.syncUsersFromServer().catch(() => {});
    }
  });
}
