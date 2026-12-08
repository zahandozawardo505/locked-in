import { getDemoSession } from './demo-session.js';

export function commentAuthor(storage) {
  const session = getDemoSession(storage);
  if (!session) return null;
  return {
    id: session.profileId, name: session.fullName,
    initials: session.fullName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase(),
    verified: false, role: 'Member', pal: 0, palette: 0,
  };
}

export function requireCommentAuthor() {
  const author = commentAuthor();
  if (!author && window.confirm('Please log in before writing a comment. Go to Login now?')) window.location.assign('/login');
  return author;
}

export function requirePostAuthor() {
  const author = commentAuthor();
  if (!author && window.confirm('Please log in before publishing a post. Go to Login now?')) window.location.assign('/login');
  return author;
}
