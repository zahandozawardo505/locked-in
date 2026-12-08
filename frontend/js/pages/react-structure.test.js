import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { canonicalPathname } from '../routes.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
function files(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? files(join(directory, entry.name)) : [join(directory, entry.name)]);
}

test('all pages are real JSX modules, not HTML documents or copied navbars', () => {
  for (const path of files(join(root, 'pages'))) {
    assert.notEqual(path.endsWith('.html'), true, path);
    if (!path.endsWith('.jsx')) continue;
    const source = readFileSync(path, 'utf8');
    assert.match(source, /export default function/, path);
    assert.doesNotMatch(source, /<!doctype|<html\b|<script\b|<Navbar\b|className="navbar /i, path);
  }
});

test('one app entry and one navbar in the shared layout', () => {
  const app = readFileSync(join(root, 'App.jsx'), 'utf8');
  assert.equal((app.match(/<Navbar\s*\/>/g) || []).length, 1);
  assert.equal((app.match(/<Announcement\s*\/>/g) || []).length, 1);
  assert.match(readFileSync(join(root, 'index.html'), 'utf8'), /src="\/main.jsx"/);
});

test('old URLs resolve to their canonical React pages', () => {
  assert.equal(canonicalPathname('/index.html'), '/');
  assert.equal(canonicalPathname('/pages/coaches/index.html'), '/coaches');
  assert.equal(canonicalPathname('/pages/user/workout-session.html'), '/exercises/session');
  assert.equal(canonicalPathname('/pages/user/profile.html'), '/profile');
  assert.equal(canonicalPathname('/profile/'), '/profile');
  assert.equal(canonicalPathname('/not-found'), '/not-found');
});

test('the Profile edit button targets the absolute React route', () => {
  const source = readFileSync(join(root, 'components/fitness/FitnessDashboard.jsx'), 'utf8');
  assert.match(source, /href="\/profile\/edit"/);
  assert.doesNotMatch(source, /href=\{?`?"?edit-profile\.html/);
});
