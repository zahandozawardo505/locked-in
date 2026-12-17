import assert from 'node:assert/strict';
import test from 'node:test';
import { editedLabel, isOwnPost, moderationMenuItems, reportPayload } from './community-moderation.js';

const memberPost = { id: 'p7', isMemberPost: true, author: { id: '12', name: 'Sara <b>Ahmed</b>' }, content: 'Hi' };
const samplePost = { id: '101', isMemberPost: false, author: { id: 1, name: 'Alex Morgan' } };

// UT-126 -> LI-SR-6.4
test('UT-126 only the author sees edit and delete; others can report the author', () => {
  assert.equal(isOwnPost(memberPost, { profileId: '12' }), true);
  assert.equal(isOwnPost(memberPost, { profileId: '13' }), false);
  assert.equal(isOwnPost(samplePost, { profileId: '1' }), false);
  const mine = moderationMenuItems(memberPost, { profileId: '12' });
  assert.match(mine, /data-edit-post="p7"/);
  assert.match(mine, /data-delete-post="p7"/);
  assert.doesNotMatch(mine, /data-report-user/);
  const theirs = moderationMenuItems(memberPost, { profileId: '13' });
  assert.match(theirs, /data-report-user="12"/);
  assert.match(theirs, /data-community-profile="12"/);
  assert.doesNotMatch(theirs, /<b>/);
  assert.doesNotMatch(moderationMenuItems(memberPost, null), /data-report-user/);
  assert.equal(moderationMenuItems(samplePost, { profileId: '1' }), '');
  assert.equal(editedLabel({ editedAt: null }), '');
});

// UT-127 -> LI-SR-6.3
test('UT-127 report payload targets a post or a user', () => {
  assert.deepEqual(reportPayload({ postId: 'p7', reason: ' Harassment or bullying ', details: 'x'.repeat(600) }),
    { targetType: 'post', postKey: 'p7', reason: 'Harassment or bullying', details: 'x'.repeat(500) });
  assert.deepEqual(reportPayload({ userId: '12', reason: 'Fake account or bot' }),
    { targetType: 'user', userId: 12, reason: 'Fake account or bot', details: '' });
});
