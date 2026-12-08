
/* ============================================================
   LOCKED-IN — Community Page Logic (community.js)
   ============================================================ */

import { AdminStore } from './admin-store.js';
import { commentAuthor, requireCommentAuthor } from './community-account.js';

export default function initialize() {
  'use strict';

  /* ── relTime helper (uses main.js if available) ──────────────── */
  const relTime = iso => typeof formatRelativeTime === 'function'
    ? formatRelativeTime(iso) : 'recently';

  /* ── Avatar color palette ────────────────────────────────────── */
  const AVATAR_PALETTES = [
    { bg: 'rgba(200, 240, 74, 0.15)',  color: '#C8F04A' },  // green   (primary)
    { bg: 'rgba(255, 145, 0, 0.15)',  color: '#ff9100' },  // orange
    { bg: 'rgba(64, 196, 255, 0.15)', color: '#40c4ff' },  // blue
    { bg: 'rgba(255, 82, 82, 0.15)',  color: '#ff5252' },  // red
    { bg: 'rgba(214, 245, 122, 0.15)',color: '#D6F57A' },  // mint
    { bg: 'rgba(192, 132, 252, 0.15)',color: '#c084fc' },  // purple
  ];

  /* ── Category meta (icon + label) ───────────────────────────── */
  const CATEGORY_META = {
    tips:      { icon: 'bi-lightbulb',   label: 'Tip' },
    workout:   { icon: 'bi-stopwatch',   label: 'Workout' },
    nutrition: { icon: 'bi-egg-fried',   label: 'Nutrition' },
    progress:  { icon: 'bi-graph-up',    label: 'Progress' },
    question:  { icon: 'bi-question-circle', label: 'Question' },
    all:       { icon: 'bi-chat-dots',   label: 'General' },
    general:   { icon: 'bi-chat-dots',   label: 'General' },
  };

  /* ── Demo users ──────────────────────────────────────────────── */
  const users = [
    { id: 1, name: 'Alex Morgan',    initials: 'AM', role: 'Fitness Coach',    verified: true,  palette: 0 },
    { id: 2, name: 'Jordan Lee',     initials: 'JL', role: 'Member',           verified: false, palette: 1 },
    { id: 3, name: 'Samira Patel',   initials: 'SP', role: 'Nutritionist',     verified: true,  palette: 2 },
    { id: 4, name: 'Marcus Chen',    initials: 'MC', role: 'Personal Trainer', verified: true,  palette: 3 },
    { id: 5, name: 'Olivia Brooks',  initials: 'OB', role: 'Member',           verified: false, palette: 4 },
    { id: 6, name: 'Derek Williams', initials: 'DW', role: 'Member',           verified: false, palette: 5 },
  ];
  // Current user (logged-in simulation)
  const ME = users[1];

  /* ── Demo posts ──────────────────────────────────────────────── */
  const posts = [
    {
      id: 1, author: users[0], category: 'tips',
      content: `Just finished a 12-week transformation program with one of my clients — 15 lbs of lean muscle gained! 🏋️ The key? <span class="post-tag">#consistency</span> and progressive overload. Here are my top 3 tips for anyone starting their journey:\n\n1. Start with compound movements\n2. Track every workout\n3. Sleep 7-9 hours — recovery is where the magic happens`,
      likes: 128, comments: 23, shares: 15,
      timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
      liked: false,
    },
    {
      id: 2, author: users[2], category: 'nutrition',
      content: `Meal prep Sunday! 🥗 Here's my go-to high-protein lunch for the week:\n\n• Grilled chicken breast (200g)\n• Brown rice (1 cup)\n• Steamed broccoli & sweet potato\n• Homemade teriyaki sauce\n\nTotal: 580 cal | 45g protein | 62g carbs | 12g fat\n\n<span class="post-tag">#MealPrep</span> <span class="post-tag">#HighProtein</span> <span class="post-tag">#CleanEating</span>`,
      likes: 87, comments: 14, shares: 31,
      timestamp: new Date(Date.now() - 5 * 3600000).toISOString(),
      liked: false,
    },
    {
      id: 3, author: users[4], category: 'progress',
      content: `Month 3 check-in! 📊 Down 22 lbs since I started my journey here. This community has been incredible — the support keeps me going even on tough days. Special shout-out to <span class="post-tag">@AlexMorgan</span> for the workout plans!\n\nRemember: progress isn't always linear. Trust the process! 💪`,
      likes: 245, comments: 52, shares: 8,
      timestamp: new Date(Date.now() - 12 * 3600000).toISOString(),
      liked: true,
    },
    {
      id: 4, author: users[3], category: 'workout',
      content: `Today's killer leg day routine 🔥\n\n• Back Squats: 5×5 @ 225 lbs\n• Romanian Deadlifts: 4×8\n• Walking Lunges: 3×12 each\n• Leg Press: 4×10\n• Calf Raises: 4×15\n\nWho's hitting legs today? Drop a 🦵 in the comments!\n\n<span class="post-tag">#LegDay</span> <span class="post-tag">#NeverSkipLegDay</span>`,
      likes: 94, comments: 37, shares: 12,
      timestamp: new Date(Date.now() - 24 * 3600000).toISOString(),
      liked: false,
    },
    {
      id: 5, author: users[1], category: 'question',
      content: `Question for the community: I've been doing intermittent fasting (16:8) for about 3 weeks now. I feel great, but I'm worried about losing muscle. I train at 6 AM fasted.\n\nShould I take BCAAs before my workout or is that a myth? Any evidence-based advice would be appreciated! 🤔\n\n<span class="post-tag">#IF</span> <span class="post-tag">#IntermittentFasting</span>`,
      likes: 33, comments: 41, shares: 3,
      timestamp: new Date(Date.now() - 48 * 3600000).toISOString(),
      liked: false,
    },
  ];

  /* ── Demo comments per post ──────────────────────────────────── */
  const postComments = {
    1: [
      { id: 1, author: users[1], text: 'This is so motivating! Starting my journey next week 💪', time: '1h ago', liked: false },
      { id: 2, author: users[2], text: 'Point 3 is underrated. Sleep is everything for recovery!', time: '45m ago', liked: false },
    ],
    3: [
      { id: 3, author: users[0], text: 'So proud of you! Keep pushing — the best is yet to come! 🔥', time: '8h ago', liked: false },
      { id: 4, author: users[5], text: 'Amazing progress! What was your workout split?', time: '6h ago', liked: false },
    ],
    4: [
      { id: 5, author: users[4], text: '🦵🦵🦵 Already crushed it this morning!', time: '20h ago', liked: false },
    ],
  };

  /* ── Render helpers ──────────────────────────────────────────── */
  function avatarHTML(user, size = '') {
    const pal = AVATAR_PALETTES[user.palette ?? 0];
    const cls = size ? `avatar-placeholder ${size}` : 'avatar-placeholder';
    return `<div class="${cls}" style="background:${pal.bg};color:${pal.color};">${escapeHtml(user.initials)}</div>`;
  }

  function categoryBadgeHTML(category) {
    const meta = CATEGORY_META[category] || CATEGORY_META.all;
    const catClass = `cat-${category}`;
    return `<span class="post-category-badge ${catClass}"><i class="bi ${meta.icon}"></i>${meta.label}</span>`;
  }

  function renderComment(c) {
    const pal = AVATAR_PALETTES[c.author.palette ?? 0];
    return `
      <div class="comment-item" data-comment-id="${c.id}">
        ${avatarHTML(c.author, 'sm')}
        <div class="comment-body">
          <div class="comment-author">${escapeHtml(c.author.name)}${c.author.verified ? ' <i class="bi bi-patch-check-fill" style="color:var(--color-primary);font-size:0.65rem;"></i>' : ''}</div>
          <p class="comment-text">${escapeHtml(c.text)}</p>
          <div class="comment-meta">
            <span>${c.time}</span>
            <button type="button" class="comment-like-btn${c.liked ? ' text-primary' : ''}" data-comment-id="${c.id}">
              <i class="bi ${c.liked ? 'bi-heart-fill' : 'bi-heart'}"></i> Like
            </button>
            <button type="button" class="comment-reply-btn" data-comment-id="${c.id}">
              <i class="bi bi-reply"></i> Reply
            </button>
          </div>
        </div>
      </div>`;
  }

  const MAX_PREVIEW = 300; // chars before "read more"

  function renderPost(post) {
    const likedClass = post.liked ? 'liked' : '';
    const heartIcon  = post.liked ? 'bi-heart-fill' : 'bi-heart';
    const commentsData = postComments[post.id] || [];
    const commentsHTML = commentsData.map(renderComment).join('');

    // Truncate long posts
    const fullContent = post.content;
    let bodyHTML;
    if (fullContent.length > MAX_PREVIEW) {
      const preview = fullContent.slice(0, MAX_PREVIEW).trim();
      bodyHTML = `
        <p class="post-content-text">${preview.replace(/\n/g, '<br>')}…</p>
        <button class="post-read-more" data-post-id="${post.id}" data-expanded="false">
          Show more <i class="bi bi-chevron-down"></i>
        </button>
        <p class="post-content-full" style="display:none;">${fullContent.replace(/\n/g, '<br>')}</p>`;
    } else {
      bodyHTML = `<p class="post-content-text">${fullContent.replace(/\n/g, '<br>')}</p>`;
    }

    return `
      <article class="post-card fade-in-up" data-post-id="${post.id}" data-category="${post.category}">
        <div class="post-header">
          ${avatarHTML(post.author)}
          <div class="post-author-info">
            <div class="post-author-name">
              ${post.author.name}
              ${post.author.verified ? '<i class="bi bi-patch-check-fill verified-badge"></i>' : ''}
            </div>
            <div class="post-author-role">
              ${post.author.role}
              <span>·</span>
              <span>${relTime(post.timestamp)}</span>
              <span>·</span>
              ${categoryBadgeHTML(post.category)}
            </div>
          </div>
          <div class="dropdown">
            <button class="post-menu-btn" data-bs-toggle="dropdown" aria-label="Post options" id="postMenu-${post.id}">
              <i class="bi bi-three-dots"></i>
            </button>
            <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="postMenu-${post.id}">
              <li><a class="dropdown-item" href="#" data-action="save" data-post-id="${post.id}"><i class="bi bi-bookmark me-2"></i>Save post</a></li>
              <li><a class="dropdown-item" href="#" data-action="follow-author" data-post-id="${post.id}"><i class="bi bi-person-plus me-2"></i>Follow ${post.author.name.split(' ')[0]}</a></li>
              <li><a class="dropdown-item" href="#" data-action="share" data-post-id="${post.id}"><i class="bi bi-share me-2"></i>Copy link</a></li>
              <li><hr class="dropdown-divider"></li>
              <li><a class="dropdown-item text-danger report-post-btn" href="#" data-post-id="${post.id}"><i class="bi bi-flag me-2"></i>Report post</a></li>
            </ul>
          </div>
        </div>

        <div class="post-body">
          ${bodyHTML}
        </div>

        <div class="post-stats">
          <span class="post-stat like-stat-${post.id}">
            <i class="bi bi-heart-fill text-danger"></i>${post.likes} likes
          </span>
          <span class="post-stat comment-stat-${post.id}">${post.comments} comments</span>
          <span class="post-stat">${post.shares} shares</span>
        </div>

        <div class="post-actions">
          <button class="post-action-btn like-btn ${likedClass}" data-post-id="${post.id}" id="likeBtn-${post.id}">
            <i class="bi ${heartIcon}"></i> Like
          </button>
          <button class="post-action-btn comment-toggle-btn" data-post-id="${post.id}">
            <i class="bi bi-chat"></i> Comment
          </button>
          <button class="post-action-btn share-post-btn" data-post-id="${post.id}">
            <i class="bi bi-share"></i> Share
          </button>
        </div>

        <div class="comments-section" id="comments-${post.id}" style="display:none;">
          <div class="comments-list" id="comments-list-${post.id}">
            ${commentsHTML}
          </div>
          ${commentAuthor() ? `<div class="comment-input-wrap">
            ${avatarHTML(commentAuthor(), 'sm')}
            <input
              type="text"
              class="form-control-li"
              placeholder="Write a comment… (Enter to post)"
              data-post-id="${post.id}"
              id="commentInput-${post.id}"
              maxlength="500"
            >
            <button class="btn-li-primary btn-sm send-comment-btn" data-post-id="${post.id}" title="Post comment">
              <i class="bi bi-send"></i>
            </button>
          </div>` : '<p class="small mb-0">Please <a href="/login">log in</a> to write a comment.</p>'}
        </div>
      </article>`;
  }

  /* ── Escape helper ───────────────────────────────────────────── */
  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ── State ───────────────────────────────────────────────────── */
  let activeFilter = 'all';
  let visiblePosts = [...posts];

  /* ── Render feed ─────────────────────────────────────────────── */
  const feedContainer  = document.getElementById('community-feed');
  const feedCountEl    = document.getElementById('feed-count');

  function renderFeed() {
    if (!feedContainer) return;
    const filtered = activeFilter === 'all'
      ? visiblePosts
      : visiblePosts.filter(p => p.category === activeFilter);

    if (filtered.length === 0) {
      feedContainer.innerHTML = `
        <div class="feed-empty-state">
          <span class="empty-icon">🔍</span>
          <div class="empty-title">No posts found</div>
          <p>Be the first to post in this category!</p>
        </div>`;
    } else {
      feedContainer.innerHTML = filtered.map(renderPost).join('');
    }

    if (feedCountEl) feedCountEl.textContent = `${filtered.length} post${filtered.length !== 1 ? 's' : ''}`;
  }

  renderFeed();

  /* ── Category selector in create-post ───────────────────────── */
  const categorySelect = document.getElementById('post-category-select');

  /* ── Filter chips ────────────────────────────────────────────── */
  document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeFilter = chip.dataset.filter;
      renderFeed();
    });
  });

  /* ── Sort select ─────────────────────────────────────────────── */
  const sortSelect = document.getElementById('feed-sort');
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      const val = sortSelect.value;
      if (val === 'newest') {
        visiblePosts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      } else if (val === 'popular') {
        visiblePosts.sort((a, b) => b.likes - a.likes);
      } else if (val === 'comments') {
        visiblePosts.sort((a, b) => b.comments - a.comments);
      }
      renderFeed();
    });
  }

  /* ── Like button (event delegation) ─────────────────────────── */
  document.addEventListener('click', e => {
    const btn = e.target.closest('.like-btn');
    if (!btn) return;
    const postId = parseInt(btn.dataset.postId);
    const post   = visiblePosts.find(p => p.id === postId);
    if (!post) return;

    post.liked = !post.liked;
    post.likes += post.liked ? 1 : -1;

    btn.classList.toggle('liked', post.liked);
    const icon = btn.querySelector('i');
    if (icon) icon.className = post.liked ? 'bi bi-heart-fill' : 'bi bi-heart';

    // Update stat display
    const statEl = document.querySelector(`.like-stat-${postId}`);
    if (statEl) statEl.innerHTML = `<i class="bi bi-heart-fill text-danger"></i>${post.likes} likes`;

    // Button label
    btn.childNodes[btn.childNodes.length - 1].textContent = ` ${post.liked ? 'Liked' : 'Like'}`;
  });

  /* ── Toggle comments ─────────────────────────────────────────── */
  document.addEventListener('click', e => {
    const btn = e.target.closest('.comment-toggle-btn');
    if (!btn) return;
    const postId  = btn.dataset.postId;
    const section = document.getElementById(`comments-${postId}`);
    if (!section) return;
    const isVisible = section.style.display !== 'none';
    section.style.display = isVisible ? 'none' : '';
    if (!isVisible) {
      const input = document.getElementById(`commentInput-${postId}`);
      if (input) setTimeout(() => input.focus(), 50);
    }
  });

  /* ── Post a comment ──────────────────────────────────────────── */
  function addComment(postId) {
    const author = requireCommentAuthor();
    if (!author) return;
    const input = document.getElementById(`commentInput-${postId}`);
    const text  = input?.value.trim();
    if (!text) return;

    const newComment = {
      id: Date.now(),
      author,
      text,
      time: 'just now',
      liked: false,
    };

    // Add to data store
    if (!postComments[postId]) postComments[postId] = [];
    postComments[postId].push(newComment);

    // Update comment count
    const post = visiblePosts.find(p => p.id === parseInt(postId));
    if (post) {
      post.comments++;
      const statEl = document.querySelector(`.comment-stat-${postId}`);
      if (statEl) statEl.textContent = `${post.comments} comments`;
    }

    // Insert into DOM
    const list = document.getElementById(`comments-list-${postId}`);
    if (list) {
      const commentEl = document.createElement('div');
      commentEl.innerHTML = renderComment(newComment);
      const item = commentEl.firstElementChild;
      item.classList.add('fade-in-up');
      list.appendChild(item);
    }

    input.value = '';
    if (typeof showToast === 'function') showToast('Comment posted!', 'success');
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('.send-comment-btn');
    if (btn) addComment(btn.dataset.postId);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches('.comment-input-wrap input')) {
      addComment(e.target.dataset.postId);
    }
  });

  /* ── Comment like / reply ────────────────────────────────────── */
  document.addEventListener('click', e => {
    const likeBtn = e.target.closest('.comment-like-btn');
    if (likeBtn) {
      const icon = likeBtn.querySelector('i');
      const isLiked = likeBtn.classList.toggle('text-primary');
      if (icon) icon.className = isLiked ? 'bi bi-heart-fill' : 'bi bi-heart';
      return;
    }
    const replyBtn = e.target.closest('.comment-reply-btn');
    if (replyBtn && !requireCommentAuthor()) return;
    if (replyBtn) {
      const commentItem = replyBtn.closest('.comment-item');
      const authorName  = commentItem?.querySelector('.comment-author')?.textContent?.split('\n')[0]?.trim() || '';
      const postId      = replyBtn.closest('.comments-section')?.id?.replace('comments-', '');
      const input       = postId ? document.getElementById(`commentInput-${postId}`) : null;
      if (input) {
        input.value = `@${authorName.split(' ')[0]} `;
        input.focus();
      }
    }
  });

  /* ── Read more toggle ────────────────────────────────────────── */
  document.addEventListener('click', e => {
    const btn = e.target.closest('.post-read-more');
    if (!btn) return;
    const card     = btn.closest('.post-card');
    const preview  = card.querySelector('.post-content-text');
    const full     = card.querySelector('.post-content-full');
    const expanded = btn.dataset.expanded === 'true';
    if (!preview || !full) return;
    if (expanded) {
      preview.style.display = '';
      full.style.display    = 'none';
      btn.innerHTML = 'Show more <i class="bi bi-chevron-down"></i>';
      btn.dataset.expanded = 'false';
    } else {
      preview.style.display = 'none';
      full.style.display    = '';
      btn.innerHTML = 'Show less <i class="bi bi-chevron-up"></i>';
      btn.dataset.expanded = 'true';
    }
  });

  /* ── Dropdown item actions ───────────────────────────────────── */
  document.addEventListener('click', e => {
    const item = e.target.closest('[data-action]');
    if (!item) return;
    e.preventDefault();
    const action = item.dataset.action;
    if (action === 'save') {
      if (typeof showToast === 'function') showToast('Post saved!', 'success');
    } else if (action === 'share') {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(window.location.href)
          .then(() => { if (typeof showToast === 'function') showToast('Link copied to clipboard!', 'info'); })
          .catch(() => { if (typeof showToast === 'function') showToast('Copy the URL from your browser.', 'info'); });
      } else {
        if (typeof showToast === 'function') showToast('Copy the URL from your browser.', 'info');
      }
    } else if (action === 'follow-author') {
      if (typeof showToast === 'function') showToast('Now following this creator!', 'success');
    }
  });

  /* ── Share post button ───────────────────────────────────────── */
  document.addEventListener('click', e => {
    const btn = e.target.closest('.share-post-btn');
    if (!btn) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href)
        .then(() => { if (typeof showToast === 'function') showToast('Link copied!', 'info'); })
        .catch(() => {});
    } else {
      if (typeof showToast === 'function') showToast('Copy the URL from your browser.', 'info');
    }
  });

  /* ── Create post ─────────────────────────────────────────────── */
  const createPostBtn = document.getElementById('create-post-btn');
  const postInput     = document.getElementById('post-input');

  function doCreatePost() {
    const text = postInput?.value.trim();
    if (!text) {
      if (typeof showToast === 'function') showToast('Please write something first!', 'warning');
      postInput?.focus();
      return;
    }
    const category = categorySelect?.value || 'all';
    const newPost = {
      id: Date.now(),
      author: ME,
      category,
      content: text,
      likes: 0, comments: 0, shares: 0,
      timestamp: new Date().toISOString(),
      liked: false,
    };
    visiblePosts.unshift(newPost);
    posts.unshift(newPost);

    // Reset filter to 'all' so the new post is always visible
    activeFilter = 'all';
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    document.querySelector('.filter-chip[data-filter="all"]')?.classList.add('active');

    // Re-render feed then highlight the top post
    renderFeed();
    const topCard = feedContainer.querySelector('.post-card');
    if (topCard) {
      topCard.classList.add('new-post');
      setTimeout(() => topCard.classList.remove('new-post'), 3000);
      topCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    postInput.value = '';
    if (typeof showToast === 'function') showToast('Post published! 🎉', 'success');
  }

  if (createPostBtn) createPostBtn.addEventListener('click', doCreatePost);

  // Ctrl/Cmd + Enter to post
  if (postInput) {
    postInput.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') doCreatePost();
    });
    // Auto-expand textarea
    postInput.addEventListener('input', () => {
      postInput.style.height = 'auto';
      postInput.style.height = Math.min(postInput.scrollHeight, 300) + 'px';
    });
  }

  /* ── Report post modal ───────────────────────────────────────── */
  let reportingPostId = null;

  document.addEventListener('click', e => {
    const btn = e.target.closest('.report-post-btn');
    if (!btn) return;
    e.preventDefault();
    reportingPostId = btn.dataset.postId;
    document.querySelectorAll('#reportModal .report-reason-list li')
      .forEach(li => li.classList.remove('selected'));
    const modalEl = document.getElementById('reportModal');
    if (modalEl) new bootstrap.Modal(modalEl).show();
  });

  document.querySelectorAll('#reportModal .report-reason-list li').forEach(li => {
    li.addEventListener('click', () => {
      document.querySelectorAll('#reportModal .report-reason-list li')
        .forEach(l => l.classList.remove('selected'));
      li.classList.add('selected');
    });
  });

  const submitReportBtn = document.getElementById('submit-report-btn');
  if (submitReportBtn) {
    submitReportBtn.addEventListener('click', () => {
      const selected = document.querySelector('#reportModal .report-reason-list li.selected');
      if (!selected) {
        if (typeof showToast === 'function') showToast('Please select a reason.', 'warning');
        return;
      }
      const reasonText = selected.textContent.trim();

      if (reportingPostId) {
        const post = visiblePosts.find(p => p.id === parseInt(reportingPostId));
        if (post) {
          AdminStore.fileReport({
            type: 'Post',
            targetName: post.author.name,
            targetInitials: post.author.initials,
            targetId: post.id,
            reason: reasonText,
            description: `Community member flagged this post for ${reasonText}.`,
            contentPreview: post.content.length > 120 ? post.content.slice(0, 120) + '…' : post.content,
            reportedBy: 'Jordan Lee (You)',
            priority: reasonText.toLowerCase().includes('dangerous') || reasonText.toLowerCase().includes('harassment') ? 'high' : 'medium',
          });
        }
      }

      const modalInst = bootstrap.Modal.getInstance(document.getElementById('reportModal'));
      if (modalInst) modalInst.hide();
      if (typeof showToast === 'function')
        showToast('Report submitted. Thank you for helping keep the community safe.', 'info');
      reportingPostId = null;
    });
  }

  /* ── Sidebar: follow buttons ─────────────────────────────────── */
  document.querySelectorAll('.follow-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const isFollowing = btn.classList.toggle('following');
      btn.textContent = isFollowing ? '✓ Following' : 'Follow';
      if (typeof showToast === 'function') {
        showToast(isFollowing ? 'Now following!' : 'Unfollowed.', isFollowing ? 'success' : 'info');
      }
    });
  });

  /* ── Trending tags → filter ──────────────────────────────────── */
  document.querySelectorAll('.trending-item').forEach(item => {
    item.addEventListener('click', () => {
      const chip = document.querySelector('.filter-chip[data-filter="all"]');
      if (chip) chip.click();
      feedContainer?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}
