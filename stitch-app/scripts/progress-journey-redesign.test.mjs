/**
 * Regression: /dashboard/progress and the study home, rebuilt from the
 * December 2026 mockups on real /api/progress data.
 *
 * - Study days come from the server (progress.activity), the same UTC days the
 *   streak counts; the week strip and calendar never invent them.
 * - Topic strength buckets use the honest labels (Needs review / Developing /
 *   Strong) at the server's 50 and 80 thresholds; never "mastery".
 * - The study plan lists only what is due or unfinished.
 *
 * Run: node scripts/progress-journey-redesign.test.mjs
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    STRENGTH_BUCKETS,
    buildMonthGrid,
    buildStudyPlan,
    buildTopicStrength,
    buildWeekStrip,
    materialStatus,
    streakNudge,
    studiedToday,
} from '../src/lib/studyProgressView.js';
import { buildStudyActivity } from '../server/progress.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(root, path), 'utf8');
const page = read('src/pages/StudyProgressMastery.jsx');
const home = read('src/pages/StudentDashboard.jsx');
const progressServer = read('server/progress.js');
const componentsDir = join(root, 'src/components/progress');
const components = readdirSync(componentsDir)
    .filter((file) => file.endsWith('.jsx'))
    .map((file) => read(`src/components/progress/${file}`));

// ── Server: study days use the streak's UTC day index ──
const DAY = 24 * 60 * 60 * 1000;
const now = Date.parse('2026-12-04T19:00:00Z');
const activity = buildStudyActivity(
    [
        Date.parse('2026-11-29T08:00:00Z'),
        Date.parse('2026-11-30T23:59:00Z'),
        Date.parse('2026-12-01T10:00:00Z'),
        Date.parse('2026-12-01T12:00:00Z'),
        Date.parse('2026-12-03T00:01:00Z'),
        now - 70 * DAY,
        Number.NaN,
    ],
    now,
);
assert.equal(activity.today, '2026-12-04');
assert.deepEqual(activity.days, ['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-03'], 'deduped, sorted, windowed');
assert.match(progressServer, /const streakDays = computeStreakDays\(studyTimestamps\);/, 'streak and calendar share one list');
assert.match(progressServer, /activity: buildStudyActivity\(studyTimestamps\)/);
assert.match(progressServer, /courseTitle: attempt\.course_title/, 'topic rows carry their course');
assert.match(progressServer, /\.\.\.completedLessons\.map\(\(row\) => new Date\(row\.completed_at\)\.getTime\(\)\)/, 'finished lessons extend the streak');
assert.match(progressServer, /accuracy: overallPreparedness \|\| accuracy/, 'accuracy stays quiz-only');

// ── Week strip: Monday to Sunday around today ──
const week = buildWeekStrip(activity);
assert.deepEqual(week.map((day) => day.key), [
    '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06',
]);
assert.deepEqual(week.map((day) => day.studied), [true, true, false, true, false, false, false]);
assert.equal(week[4].isToday, true);
assert.equal(week[5].isFuture, true);
assert.equal(studiedToday(activity), false);
assert.equal(studiedToday({ today: '2026-12-03', days: ['2026-12-03'] }), true);

// ── Calendar: December 2026 starts on a Tuesday ──
const december = buildMonthGrid(activity, 0);
assert.equal(december.title, 'December 2026');
assert.equal(december.leadingBlanks, 1);
assert.equal(december.days.length, 31);
assert.equal(december.studiedCount, 2);
assert.equal(december.days[3].isToday, true);
const november = buildMonthGrid(activity, -1);
assert.equal(november.title, 'November 2026');
assert.equal(november.leadingBlanks, 6, 'November 2026 starts on a Sunday');
assert.equal(november.studiedCount, 2);
assert.equal(buildMonthGrid({ today: '2027-01-15', days: [] }, -1).title, 'December 2026', 'year rolls back');

// ── Streak copy matches whether today is already studied ──
assert.equal(streakNudge(0, false), 'Finish a lesson or a quiz today to start a streak.');
assert.equal(streakNudge(5, false), 'Study anything today to make it 6.');
assert.equal(streakNudge(5, true), 'Done for today. Study tomorrow to make it 6.');

// ── Topic strength: weakest first, honest labels, server thresholds ──
const strength = buildTopicStrength({
    needsWork: [{ topicId: 't1', title: 'Retrieval', courseTitle: 'PSY 201', best: 12 }],
    progressing: [{ topicId: 't2', title: 'Encoding', best: 64 }],
    mastered: [{ topicId: 't3', title: 'Attention', best: 91 }, { topicId: 't4', title: 'Memory', best: 80 }],
});
assert.deepEqual(strength.rows.map((row) => row.topicId), ['t1', 't2', 't4', 't3']);
assert.deepEqual(strength.counts, { needsWork: 1, progressing: 1, mastered: 2 });
assert.equal(strength.total, 4);
assert.equal(buildTopicStrength(null).total, 0);

// ── Study plan: only what is due or unfinished, no duplicate topic ──
const resumeTarget = { href: '/dashboard/topic/t9', topicId: 't9', kind: 'lesson' };
const resumeCopy = { cta: 'Continue studying', heading: 'Working memory', badge: 'In progress' };
const plan = buildStudyPlan({ reviewDueCount: 6, resumeTarget, resumeCopy, weakest: strength.rows[0] });
assert.deepEqual(plan.map((item) => item.href), ['/dashboard/review', '/dashboard/topic/t9', '/dashboard/topic/t1']);
assert.equal(plan[0].title, 'Review 6 due questions');
assert.equal(buildStudyPlan({ reviewDueCount: 1 })[0].title, 'Review 1 due question');
assert.equal(
    buildStudyPlan({ resumeTarget: { ...resumeTarget, topicId: 't1' }, resumeCopy, weakest: strength.rows[0] }).length,
    1,
    'weakest topic is not repeated when it is the resume target',
);
assert.deepEqual(buildStudyPlan({}), []);

// ── Upload status uses the six real generation stages ──
assert.equal(materialStatus({ status: 'error' }).label, 'Could not finish');
assert.equal(
    materialStatus({ status: 'ready', extractionStatus: 'complete', processingStep: 'writing' }).label,
    'Writing lessons and questions',
);
assert.equal(
    materialStatus({ status: 'ready', extractionStatus: 'complete', processingStep: 'writing' }).step,
    'step 4 of 6',
);
assert.equal(
    materialStatus({ status: 'ready', extractionStatus: 'complete', courseId: 'c1', topicCount: 3 }).tone,
    'success',
);

// ── Pages: real data, honest labels, no invented numbers ──
assert.match(page, /fetch\('\/api\/progress'/, 'progress page must fetch /api/progress');
assert.match(page, /credentials:\s*'include'/, 'progress fetch must include credentials');
assert.match(page, /fetch\('\/api\/review'[^\n]*\.catch\(\(\) => null\)/, 'a review failure must not blank progress');
assert.doesNotMatch(page, /from ['"]convex\/react['"]/, 'page must not depend on Convex');
assert.match(page, /resumeActivityCopy\(resumeTarget\)/, 'plan derives resume copy via resumeActivityCopy');
assert.match(page, /overallPreparedness \?\? userStats\?\.accuracy/, 'quiz average prefers overallPreparedness');
assert.match(page, /<ProgressSkeleton \/>/, 'page keeps its loading state');
assert.match(page, /activity=\{progress\?\.activity\}/, 'calendar reads server study days');
assert.match(home, /activity=\{progress\?\.activity\}/, 'home week strip reads server study days');
assert.doesNotMatch(page + home, /streakActiveDays|todayDay - index/, 'study days are never inferred from the streak count');
assert.doesNotMatch(page, /conceptReviewQueue/, 'page must not surface the empty concept review queue stub');
// "mastered" is the server's data key (performanceInsights.mastered); only
// identifiers are stripped, so any rendered label or copy is still checked.
for (const rendered of [page, home, ...components]) {
    const labelsOnly = rendered.replace(/StudyProgressMastery|\bmastered(?=:)/g, '');
    assert.doesNotMatch(labelsOnly, /master(y|ed)\b/i, 'rendered progress UI must never claim mastery');
}
assert.deepEqual(STRENGTH_BUCKETS.map((bucket) => bucket.label), ['Needs review', 'Developing', 'Strong']);

console.log('progress-journey-redesign.test.mjs passed');
