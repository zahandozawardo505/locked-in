// Shared helpers for normalizing, escaping, and merging member-written community posts.

const UI_CATEGORY_MAP = {
  workouts: 'workout',
  workout: 'workout',
  questions: 'question',
  question: 'question',
  tips: 'tips',
  nutrition: 'nutrition',
  progress: 'progress',
  motivation: 'motivation',
};

const API_CATEGORY_MAP = {
  workout: 'workouts',
  workouts: 'workouts',
  question: 'questions',
  questions: 'questions',
  tips: 'tips',
  nutrition: 'nutrition',
  progress: 'progress',
  motivation: 'motivation',
  all: 'tips',
  general: 'tips',
};

export function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatMemberPostHtml(plainText = '') {
  const escaped = escapeHtml(plainText);
  const withTags = escaped.replace(/(^|\s)(#[A-Za-z0-9_]+)/g, '$1<span class="post-tag">$2</span>');
  return withTags.replace(/\n/g, '<br>');
}

export function normalizeFeedCategory(category) {
  const key = String(category || '').trim().toLowerCase();
  return UI_CATEGORY_MAP[key] || 'tips';
}

export function toApiCategory(category) {
  const key = String(category || '').trim().toLowerCase();
  return API_CATEGORY_MAP[key] || 'tips';
}

export function paletteIndexFor(seed, paletteLength = 6) {
  const text = String(seed ?? '');
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return paletteLength > 0 ? hash % paletteLength : 0;
}

export function mapServerPost(raw, paletteLength = 6) {
  const author = raw?.author || {};
  const pal = paletteIndexFor(author.id || author.name || raw?.id, paletteLength);
  const name = String(author.name || 'Community Member');
  const initials = String(
    author.initials ||
    name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase() ||
    'CM'
  );
  return {
    id: String(raw.id),
    isMemberPost: true,
    author: {
      id: String(author.id || ''),
      name,
      initials,
      role: String(author.role || 'Member'),
      verified: Boolean(author.verified),
      pal,
      palette: pal,
    },
    category: normalizeFeedCategory(raw.category),
    content: String(raw.content || ''),
    baseLikes: 0,
    likes: 0,
    baseComments: 0,
    comments: 0,
    shares: 0,
    liked: false,
    timestamp: raw.createdAt || new Date().toISOString(),
    editedAt: raw.editedAt || null,
    comments_data: [],
  };
}

export function mergePosts(serverPosts = [], samplePosts = []) {
  const seen = new Set();
  const merged = [];
  for (const post of [...serverPosts, ...samplePosts]) {
    const key = String(post.id);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(post);
  }
  return merged;
}

export function totalCommentCount(post) {
  const base = post?.baseComments ?? post?.comments ?? 0;
  const list = Array.isArray(post?.comments_data) ? post.comments_data.length : 0;
  return base + list;
}

export function isImeConfirmingEnter(event) {
  return Boolean(event?.isComposing || event?.keyCode === 229);
}
