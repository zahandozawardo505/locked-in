/* ============================================================
   LOCKED-IN — Community Posts Demo Page (community-posts.js)
   Self-contained: all data, rendering, and interactions live here.
   ============================================================ */

import { AdminStore } from './admin-store.js';
import { commentAuthor, requireCommentAuthor } from './community-account.js';
import {
  escapeHtml as escHtml,
  formatMemberPostHtml,
  isImeConfirmingEnter,
  mapServerPost,
  mergePosts,
  paletteIndexFor,
  totalCommentCount,
} from './community-feed-helpers.js';
import { api } from '../api/client.js';

export default function initialize() {
  'use strict';

  /* ── Helpers ─────────────────────────────────────────────────── */
  const relTime = iso =>
    typeof formatRelativeTime === 'function' ? formatRelativeTime(iso) : 'recently';

  /* ── Avatar palettes ─────────────────────────────────────────── */
  const PAL = [
    { bg: 'rgba(200, 240, 74,.15)',  fg: '#C8F04A' },  // green
    { bg: 'rgba(255,145,0,.15)',  fg: '#ff9100' },  // orange
    { bg: 'rgba(64,196,255,.15)', fg: '#40c4ff' },  // blue
    { bg: 'rgba(255,82,82,.15)',  fg: '#ff5252' },  // red
    { bg: 'rgba(214, 245, 122,.15)',fg: '#D6F57A' },  // mint
    { bg: 'rgba(192,132,252,.15)',fg: '#c084fc' },  // purple
    { bg: 'rgba(251,191,36,.15)', fg: '#fbbf24' },  // gold
    { bg: 'rgba(200, 240, 74,.15)', fg: '#C8F04A' },  // pink
  ];

  const avatarHTML = (user, size = '') => {
    const p = PAL[user.pal ?? 0];
    const cls = size ? `avatar-placeholder ${size}` : 'avatar-placeholder';
    return `<div class="${cls}" style="background:${p.bg};color:${p.fg};">${escHtml(user.initials)}</div>`;
  };

  /* ── Category meta ───────────────────────────────────────────── */
  const CAT = {
    tips:       { icon: 'bi-lightbulb',       label: 'Tip',        cls: 'cat-tips'      },
    workout:    { icon: 'bi-stopwatch',        label: 'Workout',    cls: 'cat-workout'   },
    nutrition:  { icon: 'bi-egg-fried',        label: 'Nutrition',  cls: 'cat-nutrition' },
    progress:   { icon: 'bi-graph-up',         label: 'Progress',   cls: 'cat-progress'  },
    question:   { icon: 'bi-question-circle',  label: 'Question',   cls: 'cat-question'  },
    motivation: { icon: 'bi-fire',             label: 'Motivation', cls: 'cat-motivation'},
  };
  const catBadge = cat => {
    const m = CAT[cat] || { icon:'bi-chat-dots', label:'Post', cls:'cat-all' };
    return `<span class="post-category-badge ${m.cls}"><i class="bi ${m.icon}"></i>${m.label}</span>`;
  };

  /* ══════════════════════════════════════════════════════════════
     DEMO DATA
  ══════════════════════════════════════════════════════════════ */

  const USERS = [
    { id:1, name:'Alex Morgan',     initials:'AM', role:'Fitness Coach',         verified:true,  pal:0 },
    { id:2, name:'Samira Patel',    initials:'SP', role:'Nutritionist',           verified:true,  pal:2 },
    { id:3, name:'Marcus Chen',     initials:'MC', role:'Personal Trainer',       verified:true,  pal:3 },
    { id:4, name:'Olivia Brooks',   initials:'OB', role:'Member',                 verified:false, pal:4 },
    { id:5, name:'Derek Williams',  initials:'DW', role:'Member',                 verified:false, pal:5 },
    { id:6, name:'Jordan Lee',      initials:'JL', role:'Member',                 verified:false, pal:1 },
    { id:7, name:'Priya Kapoor',    initials:'PK', role:'Sports Nutritionist',    verified:true,  pal:7 },
    { id:8, name:'Tyler Rodriguez', initials:'TR', role:'Member',                 verified:false, pal:6 },
    { id:9, name:'Sofia Larsson',   initials:'SL', role:'Yoga & Wellness Coach',  verified:true,  pal:5 },
  ];

  /* extra HTML blocks injected per post */
  const WORKOUT_WIDGET = (stats) => `
    <div class="workout-summary">
      ${stats.map(s => `
        <div class="workout-stat">
          <span class="workout-stat-value">${s.val}</span>
          <span class="workout-stat-label">${s.label}</span>
        </div>`).join('')}
    </div>`;

  const MACRO_WIDGET = ({ protein, carbs, fat, cal }) => {
    const total = protein + carbs + fat;
    return `
      <div class="macro-bar-wrap">
        <div class="macro-label-row"><span>Protein</span><span>${protein}g</span></div>
        <div class="macro-bar"><div class="macro-bar-fill protein" style="width:${(protein/total*100).toFixed(0)}%"></div></div>
        <div class="macro-label-row"><span>Carbs</span><span>${carbs}g</span></div>
        <div class="macro-bar"><div class="macro-bar-fill carbs" style="width:${(carbs/total*100).toFixed(0)}%"></div></div>
        <div class="macro-label-row"><span>Fat</span><span>${fat}g</span></div>
        <div class="macro-bar"><div class="macro-bar-fill fat" style="width:${(fat/total*100).toFixed(0)}%"></div></div>
        <div class="macro-totals">
          <span><span class="macro-dot" style="background:#C8F04A"></span>${protein}g protein</span>
          <span><span class="macro-dot" style="background:#ff9100"></span>${carbs}g carbs</span>
          <span><span class="macro-dot" style="background:#40c4ff"></span>${fat}g fat</span>
          <span style="margin-left:auto;font-weight:600;color:var(--color-heading);">${cal} kcal</span>
        </div>
      </div>`;
  };

  const POLL_WIDGET = ({ question, options, totalVotes }) => {
    const sorted = [...options].sort((a,b) => b.pct - a.pct);
    const colors = ['var(--color-primary)', 'var(--color-accent)', 'var(--color-info)', 'var(--color-success)'];
    return `
      <div class="post-poll">
        <div class="poll-question">${question}</div>
        ${options.map((o,i) => `
          <div class="poll-option">
            <div class="poll-bar-bg">
              <div class="poll-bar-fill" style="width:${o.pct}%;background:${colors[i%colors.length]};opacity:0.25;"></div>
              <span class="poll-bar-text">${o.label}</span>
              <span class="poll-bar-pct">${o.pct}%</span>
            </div>
          </div>`).join('')}
        <div class="poll-meta">${totalVotes.toLocaleString()} votes · 2 days left</div>
      </div>`;
  };

  /* ── All 12 posts ────────────────────────────────────────────── */
  let ALL_POSTS = [
    /* 1 ─── TIPS ─────────────────────────────────────────────── */
    {
      id: 101, author: USERS[0], category: 'tips', liked: false,
      likes: 312, comments: 47, shares: 89,
      timestamp: new Date(Date.now() - 1.5 * 3600000).toISOString(),
      content: `After 8 years coaching athletes and everyday fitness lovers, here are the 5 truths nobody tells you when you start:\n\n1️⃣ <span class="post-tag">#Consistency</span> beats intensity every single time. Showing up on a "bad" day is more powerful than one perfect session.\n\n2️⃣ Sleep is the most anabolic thing you can do — 7-9 hours is non-negotiable for muscle growth and fat loss.\n\n3️⃣ Progressive overload is the only real principle. Add weight, reps, or reduce rest — something must increase.\n\n4️⃣ You cannot out-train a bad diet. Nutrition is 70% of the equation.\n\n5️⃣ Comparison is the thief of progress. Track YOUR numbers, not someone else's highlight reel.\n\nSave this post. Refer back when motivation dips. 💪`,
      comments_data: [
        { id:1, author:USERS[5], text:'Point 1 changed everything for me. Miss days = miss gains = miss goals.', time:'1h ago', liked:false },
        { id:2, author:USERS[3], text:'Number 4 hurts because it\'s so true 😩', time:'50m ago', liked:false },
      ],
    },

    /* 2 ─── WORKOUT ──────────────────────────────────────────── */
    {
      id: 102, author: USERS[2], category: 'workout', liked: true,
      likes: 198, comments: 63, shares: 44,
      timestamp: new Date(Date.now() - 3 * 3600000).toISOString(),
      content: `Today's pull-day was an absolute grinder 🔥 PR'd on weighted pull-ups at 45 lbs added. Here's the full breakdown 👇`,
      widget: WORKOUT_WIDGET([
        { val:'45 lbs', label:'Pull-up PR' },
        { val:'72 min', label:'Duration' },
        { val:'4,820', label:'Volume (lbs)' },
        { val:'6 sets', label:'Top sets' },
      ]),
      extra: `\n\nFull workout:\n• Weighted Pull-ups: 5×5 @ 45 lbs\n• Barbell Row: 4×8 @ 185 lbs\n• Face Pulls: 4×15\n• Hammer Curls: 3×12\n• Cable Row (narrow): 3×10\n\nRecovery: 45 min cryo-chamber + 20g whey protein shake\n\n<span class="post-tag">#PullDay</span> <span class="post-tag">#BackGains</span> <span class="post-tag">#PRSeason</span>`,
      comments_data: [
        { id:3, author:USERS[0], text:'45 lbs weighted pull-ups is elite. How long did that take to build up to?', time:'2h ago', liked:true },
        { id:4, author:USERS[4], text:'I\'m crying at my 3 bodyweight pull-ups 😅 goals', time:'1h ago', liked:false },
        { id:5, author:USERS[7], text:'Cryo-chamber? That\'s next level recovery!', time:'30m ago', liked:false },
      ],
    },

    /* 3 ─── PROGRESS ─────────────────────────────────────────── */
    {
      id: 103, author: USERS[3], category: 'progress', liked: false,
      likes: 547, comments: 112, shares: 71,
      timestamp: new Date(Date.now() - 6 * 3600000).toISOString(),
      content: `6-MONTH TRANSFORMATION COMPLETE 📊\n\nI cannot believe I'm typing these numbers. Started January 1st, absolutely lost, no plan. Found this community and never looked back.\n\n📅 Week 1: 217 lbs | 31% body fat | couldn't do 1 pull-up\n📅 Week 26: 189 lbs | 18% body fat | 3×10 pull-ups at bodyweight\n\nWhat worked:\n✅ 3 days weights + 2 days cardio\n✅ 1,800 calorie deficit (not 1,000 — sustainable!)\n✅ Posting here every week for accountability\n✅ Sleep tracker — 8 hrs minimum\n\nWhat didn't work:\n❌ Trying to eat zero carbs (lasted 4 days)\n❌ Skipping rest days (got injured in week 8)\n\nThis community is genuinely special. Every like, every comment kept me going on the hard days. Thank you all 🙏\n\n<span class="post-tag">#6MonthTransformation</span> <span class="post-tag">#FitnessJourney</span> <span class="post-tag">#LockedInFitness</span>`,
      comments_data: [
        { id:6, author:USERS[0], text:'Olivia this is INCREDIBLE. 13% body fat lost in 6 months is elite level progress. 🔥', time:'4h ago', liked:true },
        { id:7, author:USERS[1], text:'The sustainable deficit point is everything. So many people crash and burn on 1000 cals.', time:'3h ago', liked:false },
        { id:8, author:USERS[6], text:'You just inspired me to finally take my starting photos today. Thank you!', time:'2h ago', liked:false },
      ],
    },

    /* 4 ─── NUTRITION ────────────────────────────────────────── */
    {
      id: 104, author: USERS[1], category: 'nutrition', liked: false,
      likes: 224, comments: 38, shares: 57,
      timestamp: new Date(Date.now() - 9 * 3600000).toISOString(),
      content: `Sunday meal prep done! 🥗 This is my "athlete's power bowl" that I rotate weekly. High satiety, great macros, easy to scale up for batch cooking.\n\n🍳 INGREDIENTS (1 serving)\n• 180g grilled chicken thigh (seasoned with harissa)\n• 120g cooked quinoa\n• 80g roasted sweet potato (cubed)\n• 50g edamame\n• Mixed greens + cucumber\n• 2 tbsp tahini-lemon dressing\n\nPrep time: 35 mins | Batch: makes 5 servings`,
      widget: MACRO_WIDGET({ protein: 48, carbs: 55, fat: 18, cal: 574 }),
      extra: `\n\nMacros per serving 👆\n\n<span class="post-tag">#MealPrep</span> <span class="post-tag">#HighProtein</span> <span class="post-tag">#SportsNutrition</span>`,
      comments_data: [
        { id:9, author:USERS[3], text:'48g protein from one bowl?! Saving this immediately 😍', time:'7h ago', liked:false },
        { id:10, author:USERS[5], text:'Does the tahini dressing affect the macros significantly?', time:'6h ago', liked:false },
      ],
    },

    /* 5 ─── QUESTION ─────────────────────────────────────────── */
    {
      id: 105, author: USERS[5], category: 'question', liked: false,
      likes: 89, comments: 74, shares: 12,
      timestamp: new Date(Date.now() - 14 * 3600000).toISOString(),
      content: `🤔 Genuine question for the coaches here:\n\nI've been lifting for 8 months consistently. My bench went from 95 lbs → 175 lbs. But for the last 6 weeks it's been STUCK at 185 lbs. I eat enough, sleep enough, I'm not overtraining.\n\nI've tried:\n• Deload week (helped slightly)\n• Different grip width\n• More chest isolation work\n\nCoaches, what am I missing? Is this just a normal plateau and I need to wait it out, or is there something specific I should change in my programming?\n\n<span class="post-tag">#BenchPress</span> <span class="post-tag">#PlateauHelp</span> <span class="post-tag">#PowerliftingAdvice</span>`,
      widget: POLL_WIDGET({
        question: 'What broke your bench plateau?',
        options: [
          { label: 'Changed rep scheme (5×5 → 3×8 etc.)', pct: 38 },
          { label: 'More tricep / shoulder accessory work', pct: 29 },
          { label: 'Longer rest periods between sets', pct: 18 },
          { label: 'Just waited it out with consistency', pct: 15 },
        ],
        totalVotes: 1247,
      }),
      comments_data: [
        { id:11, author:USERS[0], text:'Classic plateau. Try switching to 3×3 heavy for 3 weeks, then come back to 5×5. Neural adaptation is real.', time:'12h ago', liked:true },
        { id:12, author:USERS[2], text:'Your triceps might be the weak link. Add close-grip bench and overhead tricep extension for 4 weeks.', time:'11h ago', liked:false },
        { id:13, author:USERS[4], text:'I was stuck at 185 for 2 months! What fixed it was simply more food. Even in a "maintenance" phase I was slightly under eating.', time:'9h ago', liked:false },
      ],
    },

    /* 6 ─── MOTIVATION ───────────────────────────────────────── */
    {
      id: 106, author: USERS[8], category: 'motivation', liked: true,
      likes: 891, comments: 203, shares: 341,
      timestamp: new Date(Date.now() - 20 * 3600000).toISOString(),
      content: `A client cried in my studio today — not from pain, but from seeing herself in the mirror for the first time and actually liking what she saw.\n\nShe told me:\n\n"I've hated my body since I was 14. I'm 38 now. This is the first time in 24 years I've felt at home in my skin."\n\nI had to step out for a moment.\n\nThis is why I coach. Not for the six-packs, not for the before-and-afters. For THIS.\n\nFor the person who gave up a dozen times before and decided to try ONE MORE TIME.\n\nIf that's you — keep going. You're closer than you think.\n\n🌿 <span class="post-tag">#MindsetMatters</span> <span class="post-tag">#FitnessIsForEveryone</span> <span class="post-tag">#YogaAndWellness</span>`,
      comments_data: [
        { id:14, author:USERS[3], text:'I genuinely teared up reading this. Thank you for sharing. 🙏', time:'18h ago', liked:true },
        { id:15, author:USERS[0], text:'Sofia this is beautiful. The real wins are always the ones you can\'t photograph.', time:'17h ago', liked:true },
        { id:16, author:USERS[4], text:'I saved this to re-read on my hard days. This is what it\'s about.', time:'15h ago', liked:false },
      ],
    },

    /* 7 ─── TIPS ─────────────────────────────────────────────── */
    {
      id: 107, author: USERS[6], category: 'tips', liked: false,
      likes: 156, comments: 29, shares: 43,
      timestamp: new Date(Date.now() - 28 * 3600000).toISOString(),
      content: `Certified Sports Nutritionist hot take 🌶️\n\nYou don't need:\n❌ A $60 pre-workout\n❌ "Muscle activation" supplements\n❌ BCAAs if you're eating enough protein\n❌ A "detox cleanse" (your liver does that)\n❌ Collagen protein (it's incomplete)\n\nYou DO need:\n✅ Creatine monohydrate ($15/month, most researched supplement)\n✅ Vitamin D3 + K2 if you're indoors a lot\n✅ Omega-3 (anti-inflammatory, joint health)\n✅ Magnesium glycinate (sleep + recovery)\n\nSave your money. Invest it in whole foods and a solid gym membership. The basics beat everything.\n\n<span class="post-tag">#SupplementTruths</span> <span class="post-tag">#EvidenceBased</span> <span class="post-tag">#SportsNutrition</span>`,
      comments_data: [
        { id:17, author:USERS[1], text:'Priya saying what we\'ve all been thinking. The supplement industry is wild.', time:'25h ago', liked:true },
        { id:18, author:USERS[5], text:'What\'s your take on ashwagandha? Seeing it everywhere lately.', time:'22h ago', liked:false },
      ],
    },

    /* 8 ─── WORKOUT ──────────────────────────────────────────── */
    {
      id: 108, author: USERS[4], category: 'workout', liked: false,
      likes: 78, comments: 21, shares: 9,
      timestamp: new Date(Date.now() - 36 * 3600000).toISOString(),
      content: `I used to think I needed an hour at the gym to make it "count."\n\nToday I had 25 minutes. This is what I did:\n\n⚡ 25-MINUTE DUMBBELL CIRCUIT (no rest between exercises, 60s rest between rounds)\n\nRound 1–3:\n• DB Thrusters × 15\n• Renegade Rows × 10 each arm\n• Jump Squats × 20\n• Push-up to T-rotation × 8 each\n• DB Romanian Deadlift × 12\n\nI was absolutely wrecked. Full body. More effective than my usual 60-min session.\n\nThe gym doesn't have to be hours long to be effective. START. ANYWHERE. TODAY. 💪\n\n<span class="post-tag">#QuickWorkout</span> <span class="post-tag">#25MinuteWorkout</span> <span class="post-tag">#NoExcuses</span>`,
      comments_data: [
        { id:19, author:USERS[2], text:'DB Thrusters into jump squats? You mad? 😂 Love it', time:'33h ago', liked:false },
        { id:20, author:USERS[3], text:'Saving this for my travel days when I only have hotel gym time!', time:'30h ago', liked:false },
      ],
    },

    /* 9 ─── PROGRESS ─────────────────────────────────────────── */
    {
      id: 109, author: USERS[7], category: 'progress', liked: false,
      likes: 134, comments: 44, shares: 17,
      timestamp: new Date(Date.now() - 48 * 3600000).toISOString(),
      content: `One year ago I couldn't jog for 5 minutes without stopping. Today I ran my first half marathon 🏃\n\n21.1 km | 2:09:47 | Pace: 6:09/km\n\nI was dead last in my age group. I did not care. I crossed that finish line and sobbed like a baby.\n\nFor anyone starting their running journey: Week 1 is supposed to feel impossible. Month 1 is supposed to be hard. The question is just: will you show up again tomorrow?\n\nI always did. And today I got my answer.\n\nNext goal: sub-2 hour. 👊\n\n<span class="post-tag">#HalfMarathon</span> <span class="post-tag">#RunningCommunity</span> <span class="post-tag">#CardioGains</span>`,
      comments_data: [
        { id:21, author:USERS[8], text:'Tyler this is absolutely massive! 2:09 for your first half is not slow — that\'s incredible!', time:'45h ago', liked:true },
        { id:22, author:USERS[3], text:'Crying at "I was dead last and did not care." Absolute definition of a winner.', time:'44h ago', liked:false },
        { id:23, author:USERS[0], text:'The mental shift from "I can\'t jog 5 minutes" to finishing a half in one year. This is it. This is the whole post.', time:'40h ago', liked:true },
      ],
    },

    /* 10 ─── NUTRITION ───────────────────────────────────────── */
    {
      id: 110, author: USERS[1], category: 'nutrition', liked: false,
      likes: 167, comments: 31, shares: 52,
      timestamp: new Date(Date.now() - 60 * 3600000).toISOString(),
      content: `Hot take from a Nutritionist: eating the same 5-6 meals on rotation is SMART, not boring.\n\nHere's why 👇\n\n1. Removes decision fatigue — you always know what to eat\n2. Makes macro tracking effortless — you've already calculated everything\n3. Grocery shopping takes 15 minutes because the list never changes\n4. You stop relying on motivation to "eat healthy" — it becomes automatic\n\nMy personal rotation:\n🌅 Breakfast: Greek yogurt + granola + berries\n☀️ Lunch: Chicken rice bowl (see my Sunday meal prep post)\n🌙 Dinner: Salmon + roasted veggies + quinoa\n🍌 Snack: Banana + 2 tbsp almond butter\n\nVariety is overrated. Consistency is king.\n\n<span class="post-tag">#NutritionTips</span> <span class="post-tag">#MealPrep</span> <span class="post-tag">#ConsistencyWins</span>`,
      comments_data: [
        { id:24, author:USERS[6], text:'This is literally what I tell every client. The "boring = sustainable" principle is underrated.', time:'58h ago', liked:true },
        { id:25, author:USERS[5], text:'Finally someone said it. I eat the same 6 meals and people think I\'m crazy!', time:'55h ago', liked:false },
      ],
    },

    /* 11 ─── QUESTION ────────────────────────────────────────── */
    {
      id: 111, author: USERS[4], category: 'question', liked: false,
      likes: 44, comments: 58, shares: 5,
      timestamp: new Date(Date.now() - 72 * 3600000).toISOString(),
      content: `Real talk: how do you actually stick to a program?\n\nI've bought 3 different programs. Started each one. Made it to week 3-4. Then… life happens. Travel, busy at work, one bad week turns into two.\n\nI know the "just be consistent" advice. I know the "make it a habit" advice. But what actually worked FOR YOU specifically?\n\nNot looking for generic answers. Looking for real, gritty, honest strategies you've personally used to stay on track when everything was against you.\n\n<span class="post-tag">#Accountability</span> <span class="post-tag">#HelpMe</span>`,
      comments_data: [
        { id:26, author:USERS[0], text:'Tell one person your goal. Someone who will ask you about it. Social accountability is more powerful than any app.', time:'70h ago', liked:true },
        { id:27, author:USERS[8], text:'Reduce the barrier to zero. Sleeping in gym clothes. Pre-packing bag the night before. Gym bag in the car. Don\'t give yourself a reason to skip.', time:'68h ago', liked:true },
        { id:28, author:USERS[2], text:'2-for-1 rule: missed a session? Fine. But you CANNOT miss two in a row. Ever. That simple rule changed my life.', time:'65h ago', liked:false },
      ],
    },

    /* 12 ─── MOTIVATION ──────────────────────────────────────── */
    {
      id: 112, author: USERS[0], category: 'motivation', liked: false,
      likes: 1043, comments: 287, shares: 412,
      timestamp: new Date(Date.now() - 4 * 86400000).toISOString(),
      content: `The most underrated fitness advice I've ever given:\n\n"Protect your identity."\n\nStop saying "I'm trying to exercise more." Start saying "I'm an athlete."\n\nStop saying "I'm trying to eat better." Start saying "I'm someone who fuels their body well."\n\nIdentity precedes behavior. If you believe you're the type of person who works out, you'll find a way to work out. If you're still negotiating with yourself each morning whether today is a gym day — you haven't made the identity shift yet.\n\nWhen you skip a session, an athlete thinks: "That was a bad day. Tomorrow I'm back."\nWhen a "person trying to exercise" skips: "I failed. I'm not cut out for this."\n\nWhich one are you?\n\n🔥 <span class="post-tag">#IdentityBasedHabits</span> <span class="post-tag">#MindsetShift</span> <span class="post-tag">#FitnessPhilosophy</span>`,
      comments_data: [
        { id:29, author:USERS[8], text:'This is the most important thing anyone has ever said to me about fitness. Sharing this everywhere.', time:'4d ago', liked:true },
        { id:30, author:USERS[1], text:'"Identity precedes behavior." Printing this and putting it on my fridge.', time:'4d ago', liked:true },
        { id:31, author:USERS[3], text:'Literally cried reading this at 6am in my car before deciding to go in. Thank you.', time:'3d ago', liked:false },
      ],
    },
  ];

  /* ── Sidebar data ────────────────────────────────────────────── */
  const CONTRIBUTORS = [
    { user: USERS[0], posts: 48, rank: '1', cls: 'gold' },
    { user: USERS[1], posts: 37, rank: '2', cls: 'silver' },
    { user: USERS[2], posts: 31, rank: '3', cls: 'bronze' },
    { user: USERS[8], posts: 24, rank: '4',  cls: 'rest' },
    { user: USERS[6], posts: 19, rank: '5',  cls: 'rest' },
  ];

  const ACTIVITY_STATS = [
    { label: 'Workouts',  count: 384, pct: 90, color: 'var(--color-pink)' },
    { label: 'Nutrition', count: 271, pct: 64, color: 'var(--color-primary)' },
    { label: 'Progress',  count: 198, pct: 47, color: 'var(--color-primary)' },
    { label: 'Tips',      count: 156, pct: 37, color: 'var(--color-primary)' },
    { label: 'Questions', count: 112, pct: 27, color: 'var(--color-primary)' },
    { label: 'Motivation', count: 89, pct: 21, color: 'var(--color-primary)' },
  ];

  const TAGS = [
    { tag:'#LegDay', count: 342 }, { tag:'#MealPrep', count: 278 },
    { tag:'#Transformation', count: 195 }, { tag:'#IF', count: 156 },
    { tag:'#MindsetMatters', count: 128 }, { tag:'#PRSeason', count: 103 },
    { tag:'#HighProtein', count: 98 }, { tag:'#NoExcuses', count: 87 },
    { tag:'#SleepMatters', count: 76 }, { tag:'#CalisthenicsLife', count: 64 },
  ];

  /* ══════════════════════════════════════════════════════════════
     RENDERING
  ══════════════════════════════════════════════════════════════ */

  function renderComment(c) {
    return `
      <div class="comment-item" data-comment-id="${c.id}">
        ${avatarHTML(c.author, 'sm')}
        <div class="comment-body">
          <div class="comment-author">
            ${escHtml(c.author.name)}${c.author.verified ? ' <i class="bi bi-patch-check-fill" style="color:var(--color-primary);font-size:.65rem;"></i>' : ''}
          </div>
          <p class="comment-text">${escHtml(c.text)}</p>
          <div class="comment-meta">
            <span>${c.time}</span>
            <button class="comment-like-btn${c.liked ? ' text-primary' : ''}" data-cid="${c.id}">
              <i class="bi ${c.liked ? 'bi-heart-fill' : 'bi-heart'}"></i> Like
            </button>
            <button class="comment-reply-btn" data-cid="${c.id}">
              <i class="bi bi-reply"></i> Reply
            </button>
          </div>
        </div>
      </div>`;
  }

  function renderPost(post) {
    const liked = post.liked;
    const cd    = post.comments_data || [];
    const commentsHTML = cd.map(renderComment).join('');
    const commentTotal = totalCommentCount(post);
    const authorFirstName = escHtml((post.author.name || '').split(' ')[0] || 'author');

    // Build body: member posts are plain text and must be escaped; sample posts contain trusted markup.
    const renderedContent = post.isMemberPost
      ? formatMemberPostHtml(post.content || '')
      : (post.content || '').replace(/\n/g, '<br>');
    let bodyHTML = `<p class="post-content-text">${renderedContent}</p>`;
    if (post.widget) bodyHTML += post.widget;
    if (post.extra)  bodyHTML += `<p style="margin-top:var(--space-sm);color:var(--color-text);font-size:var(--fs-base);line-height:var(--lh-relaxed);">${post.extra.replace(/\n/g,'<br>')}</p>`;

    return `
    <article class="post-card fade-in-up" data-post-id="${escHtml(post.id)}" data-category="${escHtml(post.category)}">
      <div class="post-header">
        ${avatarHTML(post.author)}
        <div class="post-author-info">
          <div class="post-author-name">
            ${escHtml(post.author.name)}
            ${post.author.verified ? '<i class="bi bi-patch-check-fill verified-badge"></i>' : ''}
          </div>
          <div class="post-author-role">
            ${escHtml(post.author.role)}
            <span>·</span>
            <span>${relTime(post.timestamp)}</span>
            <span>·</span>
            ${catBadge(post.category)}
          </div>
        </div>
        <div class="dropdown">
          <button class="post-menu-btn" data-bs-toggle="dropdown" aria-label="Post options" id="menu-${escHtml(post.id)}">
            <i class="bi bi-three-dots"></i>
          </button>
          <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="menu-${escHtml(post.id)}">
            <li><a class="dropdown-item" href="#" data-action="save"><i class="bi bi-bookmark me-2"></i>Save post</a></li>
            <li><a class="dropdown-item" href="#" data-action="follow"><i class="bi bi-person-plus me-2"></i>Follow ${authorFirstName}</a></li>
            <li><a class="dropdown-item" href="#" data-action="copy"><i class="bi bi-share me-2"></i>Copy link</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item text-danger report-post-btn" href="#" data-post-id="${escHtml(post.id)}"><i class="bi bi-flag me-2"></i>Report post</a></li>
          </ul>
        </div>
      </div>

      <div class="post-body">${bodyHTML}</div>

      <div class="post-stats">
        <span class="post-stat like-stat-${escHtml(post.id)}">
          <i class="bi bi-heart-fill text-danger"></i>${post.likes.toLocaleString()} likes
        </span>
        <span class="post-stat cmt-stat-${escHtml(post.id)}">${commentTotal} comment${commentTotal === 1 ? '' : 's'}</span>
        <span class="post-stat">${post.shares} shares</span>
      </div>

      <div class="post-actions">
        <button class="post-action-btn like-btn${liked ? ' liked' : ''}" data-post-id="${post.id}">
          <i class="bi ${liked ? 'bi-heart-fill' : 'bi-heart'}"></i>
          <span>${liked ? 'Liked' : 'Like'}</span>
        </button>
        <button class="post-action-btn comment-toggle-btn" data-post-id="${post.id}">
          <i class="bi bi-chat"></i> Comment
        </button>
        <button class="post-action-btn share-post-btn" data-post-id="${post.id}">
          <i class="bi bi-share"></i> Share
        </button>
      </div>

      <div class="comments-section" id="comments-${post.id}" style="display:none;">
        <div class="comments-list" id="clist-${post.id}">${commentsHTML}</div>
        ${commentAuthor() ? `<div class="comment-input-wrap">
          ${avatarHTML(commentAuthor(), 'sm')}
          <input type="text" class="form-control-li" placeholder="Write a comment… (Enter to post)"
            data-post-id="${post.id}" id="cinput-${post.id}" maxlength="500">
          <button class="btn-li-primary btn-sm send-comment-btn" data-post-id="${post.id}" title="Send">
            <i class="bi bi-send"></i>
          </button>
        </div>` : '<p class="small mb-0">Please <a href="/login">log in</a> to write a comment.</p>'}
      </div>
    </article>`;
  }

  /* ── Feed state ──────────────────────────────────────────────── */
  let activeFilter = 'all';
  let sortMode     = 'newest';
  let displayedPosts = [...ALL_POSTS];

  const feedEl    = document.getElementById('posts-feed');
  const countEl   = document.getElementById('feed-count');

  function applySort(arr) {
    const copy = [...arr];
    if (sortMode === 'popular')  return copy.sort((a,b) => b.likes - a.likes);
    if (sortMode === 'comments') return copy.sort((a,b) => totalCommentCount(b) - totalCommentCount(a));
    return copy.sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  function renderFeed() {
    const filtered = activeFilter === 'all'
      ? ALL_POSTS : ALL_POSTS.filter(p => p.category === activeFilter);
    displayedPosts  = applySort(filtered);

    if (!displayedPosts.length) {
      feedEl.innerHTML = `
        <div class="feed-empty-state">
          <span class="empty-icon">🔍</span>
          <div class="empty-title">No posts yet</div>
          <p>Be the first to post in this category!</p>
        </div>`;
    } else {
      feedEl.innerHTML = displayedPosts.map(renderPost).join('');
    }

    if (countEl) countEl.textContent = `${displayedPosts.length} post${displayedPosts.length !== 1 ? 's' : ''}`;
  }

  renderFeed();

  /* ── Member posts + saved likes and comments from the server ─── */
  // Member-written posts from /api/community/posts/ appear alongside sample posts.
  const toast = (text, type) => { if (typeof showToast === 'function') showToast(text, type); };
  const serverComment = c => {
    const pal = paletteIndexFor(c.author.id || c.author.name, PAL.length);
    return {
      id: `s${c.id}`, text: c.text, time: relTime(c.createdAt), liked: false,
      author: {
        id: c.author.id,
        name: c.author.name,
        initials: c.author.initials,
        role: c.author.role,
        verified: Boolean(c.author.verified),
        pal,
        palette: pal,
      },
    };
  };
  const samplePosts = ALL_POSTS.map(post => ({
    ...post,
    baseLikes: post.likes,
    baseComments: post.comments,
    liked: false,
    initialComments: [...(post.comments_data || [])],
  }));
  ALL_POSTS = [...samplePosts];
  renderFeed();

  api('/community/posts/')
    .catch(() => [])
    .then(rawPosts => {
      const memberPosts = Array.isArray(rawPosts)
        ? rawPosts.map(raw => ({ ...mapServerPost(raw, PAL.length), initialComments: [] }))
        : [];
      ALL_POSTS = mergePosts(memberPosts, samplePosts);
      renderFeed();
      const keys = ALL_POSTS.map(post => post.id).join(',');
      return keys ? api(`/community/activity/?posts=${encodeURIComponent(keys)}`) : null;
    })
    .then(activity => {
      if (!activity) return;
      ALL_POSTS.forEach(post => {
        const saved = activity[String(post.id)];
        if (!saved) return;
        post.likes = (post.baseLikes ?? 0) + saved.likes;
        post.liked = saved.liked;
        post.comments_data = [...(post.initialComments || []), ...saved.comments.map(serverComment)];
      });
      renderFeed();
    })
    .catch(() => { /* Sample content still shows if the server is unreachable. */ });

  /* ── Sidebar: Top Contributors ───────────────────────────────── */
  const contribEl = document.getElementById('contributor-list');
  if (contribEl) {
    contribEl.innerHTML = CONTRIBUTORS.map(c => `
      <div class="contributor-item">
        <span class="contributor-rank ${c.cls}">${c.rank}</span>
        ${avatarHTML(c.user, 'sm')}
        <div class="contributor-info">
          <div class="contributor-name">${c.user.name}${c.user.verified ? ' <i class="bi bi-patch-check-fill" style="color:var(--color-primary);font-size:.65rem;"></i>' : ''}</div>
          <div class="contributor-posts">${c.posts} posts this week</div>
        </div>
      </div>`).join('');
  }

  /* ── Sidebar: Activity Stats ─────────────────────────────────── */
  const actEl = document.getElementById('activity-stats');
  if (actEl) {
    actEl.innerHTML = ACTIVITY_STATS.map(s => `
      <div class="activity-stat-row">
        <span class="activity-stat-label">${s.label}</span>
        <div class="activity-stat-bar">
          <div class="activity-stat-fill" style="width:0%;background:${s.color};" data-target="${s.pct}"></div>
        </div>
        <span class="activity-stat-num">${s.count}</span>
      </div>`).join('');

    // Animate bars on page load
    setTimeout(() => {
      actEl.querySelectorAll('.activity-stat-fill').forEach(el => {
        el.style.width = el.dataset.target + '%';
      });
    }, 300);
  }

  /* ── Sidebar: Tags Cloud ─────────────────────────────────────── */
  const tagsEl = document.getElementById('tags-cloud');
  if (tagsEl) {
    tagsEl.innerHTML = TAGS.map(t => `
      <button class="tag-pill" data-tag="${t.tag}">
        ${t.tag} <span class="tag-count">${t.count}</span>
      </button>`).join('');

    tagsEl.addEventListener('click', e => {
      const pill = e.target.closest('.tag-pill');
      if (!pill) return;
      tagsEl.querySelectorAll('.tag-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      // Reset filter to all when a tag is clicked
      activeFilter = 'all';
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      document.querySelector('.filter-chip[data-filter="all"]')?.classList.add('active');
      renderFeed();
    });
  }

  /* ── Filter chips ────────────────────────────────────────────── */
  document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeFilter = chip.dataset.filter;
      tagsEl?.querySelectorAll('.tag-pill').forEach(p => p.classList.remove('active'));
      renderFeed();
    });
  });

  /* ── Sort ────────────────────────────────────────────────────── */
  document.getElementById('feed-sort')?.addEventListener('change', e => {
    sortMode = e.target.value;
    renderFeed();
  });

  /* ── Like ────────────────────────────────────────────────────── */
  document.addEventListener('click', e => {
    const btn = e.target.closest('.like-btn');
    if (!btn) return;
    const pid = btn.dataset.postId;
    const post = ALL_POSTS.find(p => String(p.id) === String(pid));
    if (!post || btn.disabled) return;
    if (!requireCommentAuthor()) return;
    const show = () => {
      btn.classList.toggle('liked', post.liked);
      const icon = btn.querySelector('i');
      if (icon) icon.className = post.liked ? 'bi bi-heart-fill' : 'bi bi-heart';
      const lbl = btn.querySelector('span');
      if (lbl) lbl.textContent = post.liked ? 'Liked' : 'Like';
      const stat = document.querySelector(`.like-stat-${pid}`);
      if (stat) stat.innerHTML = `<i class="bi bi-heart-fill text-danger"></i>${post.likes.toLocaleString()} likes`;
    };
    const before = { liked: post.liked, likes: post.likes };
    post.liked = !post.liked;
    post.likes += post.liked ? 1 : -1;
    show();
    btn.disabled = true;
    api(`/community/posts/${pid}/like/`, { method: 'POST' })
      .then(result => { post.liked = result.liked; post.likes = (post.baseLikes ?? 0) + result.likes; })
      .catch(error => { Object.assign(post, before); toast(error.detail, 'danger'); })
      .finally(() => { btn.disabled = false; show(); });
  });

  /* ── Toggle comments ─────────────────────────────────────────── */
  document.addEventListener('click', e => {
    const btn = e.target.closest('.comment-toggle-btn');
    if (!btn) return;
    const sec = document.getElementById(`comments-${btn.dataset.postId}`);
    if (!sec) return;
    const vis = sec.style.display !== 'none';
    sec.style.display = vis ? 'none' : '';
    if (!vis) {
      const inp = document.getElementById(`cinput-${btn.dataset.postId}`);
      if (inp) setTimeout(() => inp.focus(), 50);
    }
  });

  /* ── Send comment ────────────────────────────────────────────── */
  function sendComment(pid) {
    const author = requireCommentAuthor();
    if (!author) return;
    const inp = document.getElementById(`cinput-${pid}`);
    const txt = inp?.value.trim();
    if (!txt || inp.disabled) return;
    inp.disabled = true;
    api(`/community/posts/${pid}/comments/`, { method: 'POST', body: { text: txt } })
      .then(saved => { showComment(pid, serverComment(saved)); inp.value = ''; toast('Comment posted!', 'success'); })
      .catch(error => toast(error.detail, 'danger'))
      .finally(() => { inp.disabled = false; inp.focus(); });
  }

  function showComment(pid, nc) {
    const list = document.getElementById(`clist-${pid}`);
    if (list) {
      const div = document.createElement('div');
      div.innerHTML = renderComment(nc);
      const item = div.firstElementChild;
      item.classList.add('fade-in-up');
      list.appendChild(item);
    }
    const post = ALL_POSTS.find(p => String(p.id) === String(pid));
    if (post) {
      post.comments_data = [...(post.comments_data || []), nc];
      const total = totalCommentCount(post);
      const cstat = document.querySelector(`.cmt-stat-${pid}`);
      if (cstat) cstat.textContent = `${total} comment${total === 1 ? '' : 's'}`;
    }
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('.send-comment-btn');
    if (btn) sendComment(btn.dataset.postId);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches('.comment-input-wrap input')) {
      if (isImeConfirmingEnter(e)) return;
      e.preventDefault();
      sendComment(e.target.dataset.postId);
    }
  });

  /* ── Comment like / reply ────────────────────────────────────── */
  document.addEventListener('click', e => {
    const lb = e.target.closest('.comment-like-btn');
    if (lb) {
      const isLiked = lb.classList.toggle('text-primary');
      const i = lb.querySelector('i');
      if (i) i.className = isLiked ? 'bi bi-heart-fill' : 'bi bi-heart';
      return;
    }
    const rb = e.target.closest('.comment-reply-btn');
    if (rb) {
      if (!requireCommentAuthor()) return;
      const citem = rb.closest('.comment-item');
      const name  = citem?.querySelector('.comment-author')?.textContent?.trim().split('\n')[0]?.trim() || '';
      const pid   = rb.closest('.comments-section')?.id?.replace('comments-', '');
      const inp   = pid ? document.getElementById(`cinput-${pid}`) : null;
      if (inp) { inp.value = `@${name.split(' ')[0]} `; inp.focus(); }
    }
  });

  /* ── Dropdown actions ────────────────────────────────────────── */
  document.addEventListener('click', e => {
    const item = e.target.closest('[data-action]');
    if (!item) return;
    e.preventDefault();
    const msg = { save:'Post saved! 📌', follow:'Now following!', copy:'Link copied!' }[item.dataset.action];
    if (msg && typeof showToast === 'function') showToast(msg, 'success');
    if (item.dataset.action === 'copy' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
  });

  /* ── Share buttons ───────────────────────────────────────────── */
  document.addEventListener('click', e => {
    if (!e.target.closest('.share-post-btn')) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href)
        .then(() => typeof showToast === 'function' && showToast('Link copied!', 'info'))
        .catch(() => {});
    }
  });

  /* ── Report modal ────────────────────────────────────────────── */
  let reportingPostId = null;
  document.addEventListener('click', e => {
    const btn = e.target.closest('.report-post-btn');
    if (!btn) return;
    e.preventDefault();
    reportingPostId = btn.dataset.postId;
    document.querySelectorAll('#report-reason-list li').forEach(li => li.classList.remove('selected'));
    const modalEl = document.getElementById('reportModal');
    if (modalEl) new bootstrap.Modal(modalEl).show();
  });
  document.querySelectorAll('#report-reason-list li').forEach(li => {
    li.addEventListener('click', () => {
      document.querySelectorAll('#report-reason-list li').forEach(l => l.classList.remove('selected'));
      li.classList.add('selected');
    });
  });
  document.getElementById('submit-report-btn')?.addEventListener('click', () => {
    const sel = document.querySelector('#report-reason-list li.selected');
    if (!sel) {
      if (typeof showToast === 'function') showToast('Please select a reason.', 'warning');
      return;
    }
    const reasonText = sel.textContent.trim();
    if (reportingPostId) {
      const post = ALL_POSTS.find(p => String(p.id) === String(reportingPostId));
      const reporter = commentAuthor();
      if (post) {
        const plainPreview = String(post.content || '').replace(/<[^>]+>/g, '');
        AdminStore.fileReport({
          type: 'Post',
          targetName: post.author.name,
          targetInitials: post.author.initials,
          targetId: post.id,
          reason: reasonText,
          description: `Community member flagged this post for ${reasonText}.`,
          contentPreview: plainPreview.length > 120 ? plainPreview.slice(0, 120) + '…' : plainPreview,
          reportedBy: reporter ? reporter.name : 'Community Member',
          priority: reasonText.toLowerCase().includes('dangerous') || reasonText.toLowerCase().includes('harassment') ? 'high' : 'medium',
        });
      }
    }
    bootstrap.Modal.getInstance(document.getElementById('reportModal'))?.hide();
    reportingPostId = null;
    if (typeof showToast === 'function')
      showToast('Report submitted. Thanks for keeping the community safe.', 'info');
  });
}
