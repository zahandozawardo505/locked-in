// Pure helpers shared by the coaching pages, the Pro Portal and the messages page.

/** "Day 1: Squat 5x5, Bench 5x5" lines <-> {sections: [{title, items}]} for the plan editor. */
export function sectionsToText(content) {
  return (content?.sections || []).map(({ title, items }) => `${title}: ${items.join(', ')}`).join('\n');
}

export function textToSections(text) {
  const sections = String(text || '').split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
    const colon = line.indexOf(':');
    const title = colon === -1 ? line : line.slice(0, colon).trim();
    const rest = colon === -1 ? '' : line.slice(colon + 1);
    return { title: title || 'Section', items: rest.split(',').map((item) => item.trim()).filter(Boolean) };
  });
  return { sections };
}

const KIND_LABELS = { workout: 'Workout plan', meal: 'Meal plan', coaching: 'Coaching' };
export const kindLabel = (kind) => KIND_LABELS[kind] || 'Coaching';

const STATUS_LABELS = { pending: 'Waiting for reply', active: 'Active', declined: 'Declined', cancelled: 'Cancelled' };
export const statusLabel = (status) => STATUS_LABELS[status] || status;

export function formatPrice(price, billing = '/mo') {
  const amount = Number(price) || 0;
  const text = Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
  return billing === 'one-time' ? `${text} once` : `${text}${billing}`;
}

export function formatBytes(size) {
  if (size >= 1024 * 1024) return `${(size / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(size / 1024))} KB`;
}

export const ALLOWED_ATTACHMENTS = ['.pdf', '.png', '.jpg', '.jpeg', '.gif', '.webp'];
export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;

/** Returns an error message, or '' when the file may be sent. Mirrors the server check. */
export function attachmentError(file) {
  if (!file) return '';
  const dot = file.name.lastIndexOf('.');
  const extension = dot === -1 ? '' : file.name.slice(dot).toLowerCase();
  if (!ALLOWED_ATTACHMENTS.includes(extension)) return 'Send a PDF or an image (PNG, JPG, GIF or WebP).';
  if (file.size > MAX_ATTACHMENT_BYTES) return 'Files can be at most 5 MB.';
  return '';
}

/** Maps API subscriptions to the rows the Pro Portal tables show. */
export function portalRows(subscriptions) {
  const initials = (name) => name.split(' ').filter(Boolean).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  const day = (iso) => (iso ? iso.slice(0, 10) : '');
  const applications = subscriptions.filter((sub) => sub.status !== 'cancelled' || sub.decidedAt).map((sub) => ({
    id: sub.id, name: sub.member.fullName, email: sub.member.email, memberId: sub.member.id, avatarInitials: initials(sub.member.fullName),
    planId: sub.plan.id, planName: sub.plan.title, goal: sub.goal || 'No goal given', note: sub.note || '',
    experience: kindLabel(sub.plan.kind), appliedDate: day(sub.createdAt),
    status: sub.status === 'active' ? 'accepted' : sub.status,
  }));
  const clients = subscriptions.filter((sub) => sub.status === 'active').map((sub) => ({
    id: sub.id, memberId: sub.member.id, name: sub.member.fullName, email: sub.member.email, planName: sub.plan.title,
    price: sub.plan.price, billing: sub.plan.billing, startDate: day(sub.decidedAt || sub.createdAt), goal: sub.goal, status: 'Active',
  }));
  const mrr = clients.filter((client) => client.billing === '/mo').reduce((sum, client) => sum + client.price, 0)
    + clients.filter((client) => client.billing === '/wk').reduce((sum, client) => sum + client.price * 4, 0);
  return { applications, clients, mrr };
}
