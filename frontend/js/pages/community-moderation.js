// Shared by both community pages (community.js and community-posts.js):
// edit and delete your own posts, report a post or a member, and open a member's profile.
import { api } from '../api/client.js';
import { getDemoSession } from './demo-session.js';
import { escapeHtml, normalizeFeedCategory, toApiCategory } from './community-feed-helpers.js';

const CATEGORIES = [['tips', 'Tip'], ['workout', 'Workout'], ['nutrition', 'Nutrition'], ['progress', 'Progress'], ['question', 'Question'], ['motivation', 'Motivation']];
const toast = (text, type = 'success') => { if (typeof window !== 'undefined' && typeof window.showToast === 'function') window.showToast(text, type); };

/** Member posts have real account ids; sample posts do not. */
export const hasRealAuthor = (post) => Boolean(post?.isMemberPost && post.author?.id);
export const isOwnPost = (post, session) => Boolean(hasRealAuthor(post) && session && String(post.author.id) === String(session.profileId));

/** Request body for POST /api/community/reports/. */
export function reportPayload({ postId, userId, reason, details = '' }) {
  const base = { reason: String(reason || '').trim(), details: String(details || '').trim().slice(0, 500) };
  return userId ? { ...base, targetType: 'user', userId: Number(userId) } : { ...base, targetType: 'post', postKey: String(postId) };
}

/** Extra items for a post's "..." menu. */
export function moderationMenuItems(post, session = getDemoSession()) {
  if (!hasRealAuthor(post)) return '';
  const id = escapeHtml(post.id);
  const authorId = escapeHtml(post.author.id);
  const first = escapeHtml((post.author.name || '').split(' ')[0] || 'member');
  const items = [`<li><a class="dropdown-item" href="#" data-community-profile="${authorId}"><i class="bi bi-person me-2"></i>View ${first}'s profile</a></li>`];
  if (isOwnPost(post, session)) {
    items.push(`<li><a class="dropdown-item" href="#" data-edit-post="${id}"><i class="bi bi-pencil me-2"></i>Edit post</a></li>`);
    items.push(`<li><a class="dropdown-item text-danger" href="#" data-delete-post="${id}"><i class="bi bi-trash me-2"></i>Delete post</a></li>`);
  } else if (session) {
    items.push(`<li><a class="dropdown-item text-danger" href="#" data-report-user="${authorId}" data-user-name="${escapeHtml(post.author.name)}"><i class="bi bi-person-x me-2"></i>Report ${first}</a></li>`);
  }
  return items.join('');
}

export const editedLabel = (post) => (post?.editedAt ? '<span>·</span><span title="Edited">edited</span>' : '');

function modal(id, title, body, footer = '') {
  let el = document.getElementById(id);
  if (!el) {
    document.body.insertAdjacentHTML('beforeend', `
      <div class="modal fade modal-li" id="${id}" tabindex="-1" aria-labelledby="${id}-title" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered"><div class="modal-content">
          <div class="modal-header"><h5 class="modal-title" id="${id}-title"></h5><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>
          <div class="modal-body"></div><div class="modal-footer"></div>
        </div></div>
      </div>`);
    el = document.getElementById(id);
  }
  el.querySelector('.modal-title').textContent = title;
  el.querySelector('.modal-body').innerHTML = body;
  el.querySelector('.modal-footer').innerHTML = footer;
  el.querySelector('.modal-footer').hidden = !footer;
  return el;
}

async function showProfile(userId) {
  const el = modal('communityProfileModal', 'Member profile', '<p role="status">Loading profile…</p>');
  window.bootstrap.Modal.getOrCreateInstance(el).show();
  try {
    const p = await api(`/community/users/${encodeURIComponent(userId)}/`);
    el.querySelector('.modal-title').textContent = p.name;
    el.querySelector('.modal-body').innerHTML = `
      <div class="d-flex gap-3 align-items-center mb-3">
        <div class="avatar-placeholder">${escapeHtml(p.initials)}</div>
        <div><div class="fw-semibold">${escapeHtml(p.name)} ${p.verified ? '<i class="bi bi-patch-check-fill verified-badge" title="Verified"></i>' : ''}</div>
        <div class="small text-body-secondary">${escapeHtml(p.role)} · member since ${escapeHtml(p.memberSince)}</div></div>
      </div>
      ${p.bio ? `<p class="small">${escapeHtml(p.bio)}</p>` : ''}
      <div class="d-flex gap-4 small mb-3" style="font-variant-numeric:tabular-nums">
        <span><strong>${p.postCount}</strong> ${p.postCount === 1 ? 'post' : 'posts'}</span><span><strong>${p.commentCount}</strong> ${p.commentCount === 1 ? 'comment' : 'comments'}</span><span><strong>${p.likesReceived}</strong> ${p.likesReceived === 1 ? 'like' : 'likes'} received</span>
      </div>
      ${p.recentPosts.length ? `<div class="small text-body-secondary mb-2">Recent posts</div><ul class="list-unstyled d-grid gap-2 mb-0">${p.recentPosts.map((post) => `<li class="p-2 rounded border small">${escapeHtml(post.content.length > 160 ? `${post.content.slice(0, 160)}…` : post.content)}</li>`).join('')}</ul>` : '<p class="small text-body-secondary mb-0">No posts yet.</p>'}
      ${p.isProfessional ? `<a class="btn-li-primary mt-3" href="/professionals/details?id=${encodeURIComponent(p.id)}">See plans</a>` : ''}`;
  } catch (error) {
    el.querySelector('.modal-body').innerHTML = `<p class="text-danger mb-0">${escapeHtml(error.detail || 'Could not load this profile.')}</p>`;
  }
}

function showEditor(post, onEdited) {
  const current = normalizeFeedCategory(post.category);
  const el = modal('editPostModal', 'Edit post', `
    <label class="form-label" for="edit-post-category">Category</label>
    <select id="edit-post-category" class="form-select-li mb-3">${CATEGORIES.map(([value, label]) => `<option value="${value}"${value === current ? ' selected' : ''}>${label}</option>`).join('')}</select>
    <label class="form-label" for="edit-post-text">Post</label>
    <textarea id="edit-post-text" class="form-control-li" rows="6" maxlength="3000">${escapeHtml(post.content)}</textarea>
    <p class="text-danger small mt-2 mb-0" id="edit-post-error" role="alert"></p>`,
  '<button type="button" class="btn-li-outline" data-bs-dismiss="modal">Cancel</button><button type="button" class="btn-li-primary" id="edit-post-save">Save changes</button>');
  const instance = window.bootstrap.Modal.getOrCreateInstance(el);
  instance.show();
  el.querySelector('#edit-post-save').onclick = async () => {
    const content = el.querySelector('#edit-post-text').value.trim();
    if (!content) { el.querySelector('#edit-post-error').textContent = 'Write something before saving.'; return; }
    try {
      const saved = await api(`/community/posts/${encodeURIComponent(post.id)}/`, { method: 'PATCH', body: { content, category: toApiCategory(el.querySelector('#edit-post-category').value) } });
      instance.hide();
      onEdited(post.id, { content: saved.content, category: normalizeFeedCategory(saved.category), editedAt: saved.editedAt });
      toast('Post updated.');
    } catch (error) {
      el.querySelector('#edit-post-error').textContent = error.detail || 'Could not save the post.';
    }
  };
}

/**
 * Wires the menu items above and the page's #reportModal.
 * findPost(id) returns a post from the page's list; onEdited(id, changes) and onDeleted(id) update and re-render it.
 */
export function bindCommunityModeration({ findPost, onEdited, onDeleted }) {
  let target = null;
  const reportModal = document.getElementById('reportModal');
  const reasons = () => [...(reportModal?.querySelectorAll('.modal-body li') || [])];
  if (reportModal && !reportModal.querySelector('#report-details')) {
    reportModal.querySelector('.modal-body ul')?.insertAdjacentHTML('afterend',
      '<label class="form-label small mt-3" for="report-details">Details (optional)</label><textarea id="report-details" class="form-control-li" rows="2" maxlength="500"></textarea>');
  }
  if (reportModal && !reasons().some((li) => li.textContent.trim() === 'Fake account or bot')) {
    reportModal.querySelector('.modal-body ul li:last-child')?.insertAdjacentHTML('beforebegin', '<li data-user-only hidden><i class="bi bi-robot me-2" aria-hidden="true"></i>Fake account or bot</li>');
  }

  function openReport(next, title) {
    if (!getDemoSession()) { toast('Log in to report content.', 'warning'); return; }
    target = next;
    reasons().forEach((li) => {
      li.classList.remove('selected');
      li.setAttribute('role', 'button');
      li.tabIndex = 0;
      if (li.hasAttribute('data-user-only')) li.hidden = !next.userId;
    });
    const details = reportModal.querySelector('#report-details');
    if (details) details.value = '';
    reportModal.querySelector('.modal-title').lastChild.textContent = ` ${title}`;
    window.bootstrap.Modal.getOrCreateInstance(reportModal).show();
  }

  document.addEventListener('click', async (event) => {
    const el = (selector) => event.target.closest(selector);
    if (el('.report-post-btn')) {
      event.preventDefault();
      openReport({ postId: el('.report-post-btn').dataset.postId }, 'Report post');
    } else if (el('[data-report-user]')) {
      event.preventDefault();
      const link = el('[data-report-user]');
      openReport({ userId: link.dataset.reportUser }, `Report ${link.dataset.userName}`);
    } else if (el('[data-community-profile]')) {
      event.preventDefault();
      showProfile(el('[data-community-profile]').dataset.communityProfile);
    } else if (el('[data-edit-post]')) {
      event.preventDefault();
      const post = findPost(el('[data-edit-post]').dataset.editPost);
      if (post) showEditor(post, onEdited);
    } else if (el('[data-delete-post]')) {
      event.preventDefault();
      const id = el('[data-delete-post]').dataset.deletePost;
      const ok = typeof window.confirmAction === 'function'
        ? await window.confirmAction({ title: 'Delete post?', message: 'This removes the post with its likes and comments.', confirmText: 'Delete' })
        : window.confirm('Delete this post?');
      if (!ok) return;
      try {
        await api(`/community/posts/${encodeURIComponent(id)}/`, { method: 'DELETE' });
        onDeleted(id);
        toast('Post deleted.');
      } catch (error) {
        toast(error.detail || 'Could not delete the post.', 'danger');
      }
    } else if (reportModal?.contains(event.target) && event.target.closest('.modal-body li')) {
      reasons().forEach((li) => li.classList.remove('selected'));
      event.target.closest('.modal-body li').classList.add('selected');
    }
  });

  document.getElementById('submit-report-btn')?.addEventListener('click', async () => {
    const selected = reasons().find((li) => li.classList.contains('selected'));
    if (!selected) { toast('Please select a reason.', 'warning'); return; }
    if (!target) return;
    try {
      await api('/community/reports/', { method: 'POST', body: reportPayload({ ...target, reason: selected.textContent, details: reportModal.querySelector('#report-details')?.value }) });
      window.bootstrap.Modal.getInstance(reportModal)?.hide();
      toast('Report sent to the moderators. Thank you for keeping the community safe.', 'info');
      target = null;
    } catch (error) {
      toast(error.detail || 'Could not send the report.', 'danger');
    }
  });
}
