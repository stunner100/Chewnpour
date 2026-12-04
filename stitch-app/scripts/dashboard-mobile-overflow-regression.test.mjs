import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const read = (relativePath) => fs.readFile(path.join(root, relativePath), 'utf8');

const [dashboardSource, layoutSource, sidebarSource, quizSource] = await Promise.all([
  read('src/pages/StudentDashboard.jsx'),
  read('src/components/DashboardLayout.jsx'),
  read('src/components/ui/sidebar.jsx'),
  read('src/pages/ActiveQuizSession.jsx'),
]);

const requireIncludes = (source, snippet, label) => {
  if (!source.includes(snippet)) {
    throw new Error(`${label} is missing: ${snippet}`);
  }
};

requireIncludes(
  sidebarSource,
  '"relative flex w-full min-w-0 max-w-full flex-1 flex-col bg-background',
  'SidebarInset must shrink below intrinsic content width on mobile',
);
requireIncludes(
  sidebarSource,
  'max-w-full min-w-0 overflow-x-hidden',
  'Dashboard shell must not grow past the phone viewport',
);
requireIncludes(
  layoutSource,
  'flex min-h-0 w-full min-w-0 max-w-full flex-1 flex-col',
  'Dashboard BlurFade wrapper must not force the page wider than the viewport',
);
requireIncludes(
  layoutSource,
  'overflow-x-hidden overflow-y-auto',
  'Dashboard main must clip horizontal overflow instead of widening the page',
);
requireIncludes(
  dashboardSource,
  'mt-10 grid min-w-0 gap-x-6 gap-y-10 lg:grid-cols-[minmax(0,1fr)_300px]',
  'Courses and recent materials grid must allow shrinking so long filenames do not overflow',
);
requireIncludes(
  dashboardSource,
  'mt-4 grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_300px]',
  'Jump back in and streak row must allow shrinking on phones',
);
requireIncludes(
  dashboardSource,
  '<section className="min-w-0 overflow-hidden" aria-labelledby="home-materials">',
  'Recent materials must clip to the column instead of expanding it',
);
requireIncludes(
  dashboardSource,
  'className="flex min-h-16 min-w-0 items-center gap-3 py-3"',
  'Recent materials rows must shrink so long names truncate',
);
requireIncludes(
  dashboardSource,
  'block truncate font-semibold text-text-primary',
  'Recent material names must truncate instead of stretching the row',
);
requireIncludes(
  dashboardSource,
  '-my-2 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-end text-body-sm font-semibold text-text-secondary hover:text-text-primary',
  'See all and View library must stay visible and be 44px touch targets',
);
requireIncludes(
  dashboardSource,
  'inline-flex min-h-11 items-center rounded-full bg-surface px-4',
  'Course card buttons must be 44px touch targets',
);
if (dashboardSource.includes('min-h-9')) {
  throw new Error('Study home buttons must not drop below 44px on phones');
}

// Progress on phones: 44px chips and month buttons, score bars visible, plan first.
const [topicList, calendar, progressPage] = await Promise.all([
  read('src/components/progress/TopicStrengthList.jsx'),
  read('src/components/progress/StudyCalendar.jsx'),
  read('src/pages/StudyProgressMastery.jsx'),
]);
requireIncludes(topicList, 'min-h-11 rounded-full px-4', 'Topic filter chips must be 44px touch targets');
requireIncludes(topicList, 'order-last col-span-2 block h-1.5', 'Topic score bars must show on phones, under the title');
requireIncludes(calendar, 'inline-flex size-11 items-center justify-center rounded-full', 'Month buttons must be 44px touch targets');
requireIncludes(progressPage, 'order-first lg:sticky lg:top-6 lg:order-none', 'The study plan must come right after the summary on phones');
if (!dashboardSource.includes('[overflow-wrap:anywhere]')) {
  throw new Error('Long course and topic titles must wrap instead of clipping at the card edge');
}

requireIncludes(
  quizSource,
  'min-h-[calc(100dvh-4rem)] min-w-0 max-w-full bg-background-light',
  'Quiz hub page must shrink and clip instead of widening the phone viewport',
);
requireIncludes(
  quizSource,
  'grid min-w-0 gap-4 md:grid-cols-2',
  'Quiz hub grid must allow shrinking so long topic titles do not overflow',
);
requireIncludes(
  quizSource,
  'flex h-full min-w-0 max-w-full flex-col overflow-hidden rounded-[24px]',
  'Practice quizzes card must clip to the column instead of expanding it',
);
requireIncludes(
  quizSource,
  'className="flex min-w-0 items-center justify-between gap-3 rounded-xl',
  'Quiz topic rows must shrink so the card stays inside the viewport',
);
requireIncludes(
  quizSource,
  '<span className="min-w-0 truncate" title={topic.title}>{topic.title}</span>',
  'Quiz topic titles must truncate instead of stretching the card',
);

console.log('dashboard-mobile-overflow-regression.test.mjs passed');
