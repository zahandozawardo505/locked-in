import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatMemberPostHtml,
  isImeConfirmingEnter,
  mapServerPost,
  mergePosts,
  normalizeFeedCategory,
  toApiCategory,
  totalCommentCount,
} from './community-feed-helpers.js';

// UT-38 -> LI-SR-6.1
test('UT-38 member post HTML escapes untrusted markup while highlighting hashtags and line breaks', () => {
  const html = formatMemberPostHtml('<script>alert(1)</script>\nNew PR today! #LegDay & #Strength_101');
  assert.equal(
    html,
    '&lt;script&gt;alert(1)&lt;/script&gt;<br>New PR today! <span class="post-tag">#LegDay</span> &amp; <span class="post-tag">#Strength_101</span>'
  );
});

// UT-39 -> LI-SR-6.2
test('UT-39 category mapping normalizes singular UI filters and plural backend choices', () => {
  assert.equal(normalizeFeedCategory('workouts'), 'workout');
  assert.equal(normalizeFeedCategory('questions'), 'question');
  assert.equal(normalizeFeedCategory('motivation'), 'motivation');
  assert.equal(toApiCategory('workout'), 'workouts');
  assert.equal(toApiCategory('question'), 'questions');
  assert.equal(toApiCategory('all'), 'tips');
});

// UT-40 -> LI-SR-6.1
test('UT-40 server posts map to string keys and merge ahead of sample posts without duplicates', () => {
  const mapped = mapServerPost({
    id: 'p14',
    author: { id: '9', name: 'Tariq Mansour', initials: 'TM', role: 'Member', verified: false },
    category: 'workouts',
    content: '5x5 squats done',
    createdAt: '2026-12-08T18:00:00Z',
  }, 8);
  assert.equal(mapped.id, 'p14');
  assert.equal(mapped.isMemberPost, true);
  assert.equal(mapped.category, 'workout');
  assert.equal(totalCommentCount(mapped), 0);

  const merged = mergePosts([mapped], [{ id: 101, category: 'tips' }, { id: 'p14', category: 'workout' }]);
  assert.deepEqual(merged.map((p) => p.id), ['p14', 101]);
});

// UT-41 -> LI-SR-6.2
test('UT-41 IME composition Enter is detected across standard browsers and Safari keyCode 229', () => {
  assert.equal(isImeConfirmingEnter({ isComposing: true, keyCode: 13 }), true);
  assert.equal(isImeConfirmingEnter({ isComposing: false, keyCode: 229 }), true);
  assert.equal(isImeConfirmingEnter({ isComposing: false, keyCode: 13 }), false);
});
