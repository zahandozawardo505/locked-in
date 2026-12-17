import assert from 'node:assert/strict';
import test from 'node:test';
import { attachmentError, formatPrice, portalRows, sectionsToText, textToSections } from './coaching-helpers.js';

// UT-113 -> LI-SR-5.3
test('UT-113 plan content text round-trips to sections', () => {
  const content = textToSections('Day 1: Squat 5x5, Bench 5x5\n\nDay 2 - Pull:  Deadlift 3x5 ,\nRest day');
  assert.deepEqual(content.sections, [
    { title: 'Day 1', items: ['Squat 5x5', 'Bench 5x5'] },
    { title: 'Day 2 - Pull', items: ['Deadlift 3x5'] },
    { title: 'Rest day', items: [] },
  ]);
  assert.equal(sectionsToText(content), 'Day 1: Squat 5x5, Bench 5x5\nDay 2 - Pull: Deadlift 3x5\nRest day: ');
});

// UT-114 -> LI-SR-5.8
test('UT-114 attachment check mirrors the server rules', () => {
  assert.equal(attachmentError({ name: 'plan.PDF', size: 1000 }), '');
  assert.equal(attachmentError({ name: 'photo.jpeg', size: 5 * 1024 * 1024 }), '');
  assert.match(attachmentError({ name: 'run.exe', size: 10 }), /PDF or an image/);
  assert.match(attachmentError({ name: 'big.pdf', size: 5 * 1024 * 1024 + 1 }), /5 MB/);
  assert.equal(attachmentError(null), '');
});

// UT-115 -> LI-SR-5.4, LI-SR-5.5
test('UT-115 subscriptions map to portal applications, clients and monthly revenue', () => {
  const member = (name) => ({ id: name, fullName: name, email: `${name}@x.com` });
  const plan = (price, billing = '/mo') => ({ id: 1, title: 'Plan', kind: 'meal', price, billing });
  const rows = portalRows([
    { id: 1, status: 'pending', member: member('Ann Lee'), plan: plan(50), createdAt: '2026-12-01T10:00:00Z', decidedAt: null, goal: '' },
    { id: 2, status: 'active', member: member('Bo'), plan: plan(60), createdAt: '2026-11-01T10:00:00Z', decidedAt: '2026-11-02T10:00:00Z', goal: 'Lean' },
    { id: 3, status: 'active', member: member('Cy'), plan: plan(10, '/wk'), createdAt: '2026-11-01T10:00:00Z', decidedAt: null, goal: '' },
    { id: 4, status: 'cancelled', member: member('Di'), plan: plan(99), createdAt: '2026-11-01T10:00:00Z', decidedAt: null, goal: '' },
  ]);
  assert.deepEqual(rows.applications.map((row) => [row.name, row.status]), [['Ann Lee', 'pending'], ['Bo', 'accepted'], ['Cy', 'accepted']]);
  assert.equal(rows.applications[0].avatarInitials, 'AL');
  assert.deepEqual(rows.clients.map((row) => [row.name, row.startDate]), [['Bo', '2026-11-02'], ['Cy', '2026-11-01']]);
  assert.equal(rows.mrr, 100);
  assert.equal(formatPrice(49.5, 'one-time'), '$49.50 once');
});
