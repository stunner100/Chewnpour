import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AppIcon from '../components/AppIcon';
import { formatCourseTitle } from '../lib/courseTitle';
import { resumeActivityCopy } from '../lib/resumeActivity';
import { reviewCardCopy } from '../lib/reviewQueue';
import SampleCourseCard from '../components/SampleCourseCard';
import { ExamPlanCard } from '../components/ExamPlanner';
import { buildDailyPlan, localTodayMs } from '../lib/examPlan';
import {
  buildTopicStrength,
  buildWeekStrip,
  fileKindLabel,
  materialStatus,
  streakNudge,
  studiedToday,
} from '../lib/studyProgressView';

const firstName = (value) => {
  const text = String(value || '').trim();
  if (!text) return 'there';
  return text.split(/\s+/)[0];
};

const courseHref = (course) => {
  if (!course?.id) return '/dashboard/lessons';
  return `/dashboard/lessons?courseId=${encodeURIComponent(course.id)}`;
};

const greetingForHour = (hour) => {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

const clampPercent = (value) => {
  const number = Math.round(Number(value));
  return Number.isFinite(number) ? Math.min(100, Math.max(0, number)) : 0;
};

const TONE_PILL = {
  success: 'bg-success-soft text-success',
  progress: 'bg-primary-subtle text-primary',
  error: 'bg-error-soft text-error',
};

const KIND_TILE = {
  PDF: 'bg-error text-white',
  PPTX: 'bg-warning text-white',
  DOCX: 'bg-primary text-white',
  AUDIO: 'bg-inverse-surface text-inverse-on-surface',
  FILE: 'bg-surface-soft text-text-secondary',
};

// Full-width row while questions are due; a quiet line once caught up.
const ReviewBanner = ({ review }) => {
  const copy = reviewCardCopy(review);
  if (copy.state === 'empty') return null;
  if (copy.state !== 'due') {
    return (
      <section className="mt-6 flex min-w-0 items-center gap-3 rounded-[20px] border border-border-subtle bg-surface px-5 py-4">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-success-soft text-success">
          <AppIcon name="verified" className="text-[18px]" aria-hidden="true" />
        </span>
        <p className="min-w-0 text-body-sm text-text-secondary [overflow-wrap:anywhere]">
          <span className="font-semibold text-text-primary">{copy.heading}.</span> {copy.hint}
        </p>
      </section>
    );
  }
  return (
    <section className="mt-6 flex min-w-0 flex-col gap-4 rounded-[24px] bg-primary px-5 py-5 text-white sm:flex-row sm:items-center sm:justify-between md:px-6">
      <div className="flex min-w-0 items-center gap-4">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
          <AppIcon name="history" className="text-[22px]" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-body-md font-bold [overflow-wrap:anywhere] md:text-lg">{copy.heading}</h2>
          <p className="mt-0.5 text-body-sm text-white/85 [overflow-wrap:anywhere]">{copy.hint}</p>
        </div>
      </div>
      <Link
        to="/dashboard/review"
        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-inverse-on-surface px-5 text-body-sm font-bold text-inverse-surface transition-opacity hover:opacity-90"
      >
        Start review
        <AppIcon name="arrow_forward" className="text-[18px]" aria-hidden="true" />
      </Link>
    </section>
  );
};

const JumpBackIn = ({ loading, resumeTarget, continueCourse, activity, continueHeading, continueHref, progressPct }) => {
  if (loading) {
    return <div className="min-h-[248px] animate-pulse rounded-[28px] bg-surface-soft" />;
  }
  if (!continueCourse && !resumeTarget) {
    return (
      <section className="flex min-w-0 flex-col justify-center rounded-[28px] border border-dashed border-border-default bg-surface p-6 md:p-8">
        <p className="text-body-sm font-medium text-text-secondary">Continue learning</p>
        <h2 className="mt-2 font-grotesk text-[28px] font-bold leading-tight text-text-primary">Nothing to study yet</h2>
        <p className="mt-2 max-w-lg text-body-md text-text-secondary">
          Upload a PDF, deck, Word doc, or class recording to generate your first lesson set.
        </p>
        <Link to="/dashboard/upload" className="btn-primary mt-6 inline-flex min-h-11 self-start text-body-sm">
          Upload material
        </Link>
      </section>
    );
  }
  const courseTitle = formatCourseTitle(resumeTarget?.courseTitle || continueCourse?.title) || '';
  const quizHref = resumeTarget?.topicId && resumeTarget.kind !== 'quiz' && resumeTarget.kind !== 'exam'
    ? `/dashboard/quiz/${encodeURIComponent(resumeTarget.topicId)}`
    : null;
  return (
    <section className="flex min-w-0 flex-col rounded-[28px] bg-inverse-surface p-6 text-inverse-on-surface dark:ring-1 dark:ring-white/15 md:p-8">
      <p className="min-w-0 truncate text-body-sm font-medium text-white/70">
        {resumeTarget ? 'Jump back in' : 'Continue learning'}
        {courseTitle ? ` · ${courseTitle}` : ''}
      </p>
      <h2 className="mt-2 font-grotesk text-[28px] font-bold leading-[1.1] text-white line-clamp-2 [overflow-wrap:anywhere] md:text-[34px]">
        {continueHeading}
      </h2>
      <p className="mt-3 max-w-xl text-body-md text-white/80 [overflow-wrap:anywhere]">{activity.hint}</p>
      <div className="mt-6 max-w-xl">
        <div className="mb-2 flex items-center justify-between text-caption font-semibold text-white/70">
          <span>Course progress</span>
          <span>{progressPct}%</span>
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-white/15"
          role="progressbar"
          aria-label="Course progress"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="h-full rounded-full bg-inverse-on-surface transition-all" style={{ width: `${progressPct}%` }} />
        </div>
      </div>
      <div className="mt-auto flex flex-wrap gap-3 pt-7">
        <Link
          to={continueHref}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-inverse-on-surface px-5 text-body-sm font-bold text-inverse-surface transition-opacity hover:opacity-90"
        >
          {activity.cta || 'Continue studying'}
          <AppIcon name="arrow_forward" className="text-[18px]" aria-hidden="true" />
        </Link>
        <Link
          to={quizHref || '/dashboard/ai-tutor'}
          className="inline-flex min-h-11 items-center rounded-full bg-white/10 px-5 text-body-sm font-semibold text-white transition-colors hover:bg-white/20"
        >
          {quizHref ? 'Quiz me instead' : 'Ask AI tutor'}
        </Link>
      </div>
    </section>
  );
};

const StreakCard = ({ loading, stats, activity, quizAverage }) => {
  const streak = Math.max(0, Math.round(Number(stats?.streakDays || 0)));
  const week = buildWeekStrip(activity);
  const doneToday = studiedToday(activity);
  return (
    <section className="min-w-0 rounded-[28px] border border-border-subtle bg-surface p-6" aria-label="Study streak">
      <p className="flex items-baseline gap-2">
        <span className="font-grotesk text-[44px] font-extrabold leading-none text-text-primary">{loading ? '—' : streak}</span>
        <span className="text-body-md font-bold text-text-primary">day streak</span>
      </p>
      <ol className="mt-5 grid grid-cols-7 gap-1.5" aria-label="This week">
        {week.map((day) => (
          <li key={day.key} className="flex flex-col items-center gap-1.5">
            <span
              className={`inline-flex aspect-square w-full max-w-9 items-center justify-center rounded-full ${
                day.studied
                  ? 'bg-inverse-surface text-inverse-on-surface dark:bg-primary dark:text-white'
                  : day.isToday
                    ? 'border-2 border-dashed border-text-primary/70'
                    : day.isFuture
                      ? 'border border-dashed border-border-default'
                      : 'bg-surface-soft'
              }`}
            >
              {day.studied ? <AppIcon name="local_fire_department" className="text-[16px]" aria-hidden="true" /> : null}
            </span>
            <span className={`text-caption ${day.isToday ? 'font-bold text-text-primary' : 'text-text-muted'}`}>
              {day.letter}
              <span className="sr-only">{day.studied ? ', studied' : day.isToday ? ', today' : ''}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-body-sm text-text-secondary">{loading ? '' : streakNudge(streak, doneToday)}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-2xl bg-surface-soft px-3.5 py-3">
          <p className="font-grotesk text-xl font-bold text-text-primary">{loading ? '—' : Math.max(0, Number(stats?.topics || 0))}</p>
          <p className="text-caption text-text-secondary">Topics studied</p>
        </div>
        <div className="rounded-2xl bg-surface-soft px-3.5 py-3">
          <p className="font-grotesk text-xl font-bold text-text-primary">{loading ? '—' : `${quizAverage}%`}</p>
          <p className="text-caption text-text-secondary">Quiz average</p>
        </div>
      </div>
    </section>
  );
};

const ProgressRing = ({ value }) => {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  return (
    <span className="relative inline-flex size-14 shrink-0 items-center justify-center">
      <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90 text-text-primary" aria-hidden="true">
        <circle cx="28" cy="28" r={radius} fill="none" strokeWidth="6" className="stroke-current opacity-15" />
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          className="stroke-current"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - value / 100)}
        />
      </svg>
      <span className="text-caption font-bold text-text-primary">{value}%</span>
    </span>
  );
};

// /api/courses lists ready courses; uploads still being prepared show their
// stage under Recent materials.
const CourseCard = ({ course, progressCourse }) => {
  const title = formatCourseTitle(course.title) || course.title || 'Untitled course';
  const topicCount = Number(progressCourse?.topicCount ?? course.topicCount ?? 0);
  const studied = Number(progressCourse?.studied || 0);
  const percent = clampPercent(progressCourse?.progress);
  const notStarted = Math.max(0, topicCount - studied);
  return (
    <li className="flex min-w-0 flex-col rounded-[24px] bg-surface-soft p-5">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <p className="min-w-0 font-semibold text-text-primary line-clamp-2 [overflow-wrap:anywhere]">{title}</p>
        <ProgressRing value={percent} />
      </div>
      <p className="mt-2 text-body-sm text-text-secondary">
        {topicCount} topic{topicCount === 1 ? '' : 's'}
        {notStarted > 0 ? ` · ${notStarted} not started` : ' · all studied'}
      </p>
      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <Link to={courseHref(course)} className="inline-flex min-h-11 items-center rounded-full bg-surface px-4 text-body-sm font-semibold text-text-primary">
          Open course
        </Link>
        <Link
          to={`/dashboard/exam?courseId=${encodeURIComponent(course.id)}`}
          className="inline-flex min-h-11 items-center rounded-full bg-surface px-4 text-body-sm font-semibold text-text-primary"
        >
          Timed exam
        </Link>
      </div>
    </li>
  );
};

const FirstRunHome = ({ greeting, displayName }) => (
    <div className="min-h-[calc(100dvh-4rem)] min-w-0 max-w-full bg-background-light px-4 py-8 md:px-8 md:py-10">
    <div className="mx-auto w-full min-w-0 max-w-3xl">
      <h1 className="font-display text-display-md font-bold tracking-[-0.02em] text-text-primary md:text-display-lg">
        {greeting}, {displayName}.
      </h1>
      <p className="mt-2 max-w-2xl text-body-md text-text-secondary">
        Upload a lecture PDF, slide deck, Word doc, or class recording. We generate lessons you can study.
      </p>

      <section className="mt-8 rounded-[28px] border border-dashed border-border-default bg-surface px-6 py-12 text-center shadow-sm md:px-12 md:py-16">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary-subtle text-primary md:size-20">
          <AppIcon name="cloud_upload" className="text-[32px] md:text-[40px]" aria-hidden="true" />
        </div>
        <h2 className="mt-5 font-display text-display-sm font-bold text-text-primary md:text-display-md">
          Drop a lecture PDF, slide deck, or recording
        </h2>
        <p className="mx-auto mt-2 max-w-md text-body-md text-text-secondary">
          PDF, PPTX, DOCX, or audio up to 50MB. Screenshots and camera photos are not supported.
        </p>
        <Link to="/dashboard/upload" className="btn-primary mt-8 inline-flex min-h-11 text-body-sm">
          <AppIcon name="upload" className="text-[18px]" aria-hidden="true" />
          Choose file
        </Link>
      </section>

      <div className="mt-4">
        <SampleCourseCard placement="first_run" />
      </div>
    </div>
  </div>
);

const StudentDashboard = () => {
  const { user, profile } = useAuth();
  const displayName = firstName(profile?.fullName || user?.name || user?.email);
  const greeting = greetingForHour(new Date().getHours());

  const [courses, setCourses] = useState([]);
  const [uploads, setUploads] = useState([]);
  const [progress, setProgress] = useState(null);
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    if (!user?.id) {
      setCourses([]);
      setUploads([]);
      setProgress(null);
      setReview(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const [coursesRes, uploadsRes, progressRes, reviewRes] = await Promise.all([
        fetch('/api/courses', { credentials: 'include', headers: { Accept: 'application/json' } }),
        fetch('/api/uploads', { credentials: 'include', headers: { Accept: 'application/json' } }),
        fetch('/api/progress', { credentials: 'include', headers: { Accept: 'application/json' } }),
        // Optional card: a review failure must not blank the study home.
        fetch('/api/review', { credentials: 'include', headers: { Accept: 'application/json' } }).catch(() => null),
      ]);
      const coursesPayload = await coursesRes.json().catch(() => ({}));
      const uploadsPayload = await uploadsRes.json().catch(() => ({}));
      const progressPayload = await progressRes.json().catch(() => ({}));
      const reviewPayload = reviewRes?.ok ? await reviewRes.json().catch(() => ({})) : {};
      if (!coursesRes.ok) throw new Error(coursesPayload.error || 'Failed to load courses');
      if (!uploadsRes.ok) throw new Error(uploadsPayload.error || 'Failed to load uploads');
      setCourses(Array.isArray(coursesPayload.courses) ? coursesPayload.courses : []);
      setUploads(Array.isArray(uploadsPayload.uploads) ? uploadsPayload.uploads : []);
      setProgress(progressPayload?.progress || null);
      setReview(reviewPayload?.review || null);
    } catch (err) {
      setError(err.message || 'Could not load your study home');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const resumeTarget = progress?.resumeTarget || null;
  const continueCourse = useMemo(() => {
    if (resumeTarget?.courseId) {
      const match = courses.find((course) => String(course.id) === String(resumeTarget.courseId));
      if (match) return match;
      return {
        id: resumeTarget.courseId,
        title: formatCourseTitle(resumeTarget.courseTitle || resumeTarget.title) || resumeTarget.courseTitle || resumeTarget.title || 'Continue learning',
      };
    }
    return courses[0] || null;
  }, [courses, resumeTarget]);

  const activity = useMemo(
    () => resumeActivityCopy(resumeTarget),
    [resumeTarget],
  );
  const continueHref = resumeTarget?.href
    || (continueCourse ? courseHref(continueCourse) : '/dashboard/upload');
  const continueHeading = resumeTarget
    ? resumeTarget.kind === 'exam'
      ? (formatCourseTitle(activity.heading) || activity.heading)
      : activity.heading
    : (formatCourseTitle(continueCourse?.title) || continueCourse?.title || 'No courses yet');
  const progressPct = clampPercent(resumeTarget?.progressPercent ?? continueCourse?.progressPercent ?? 0);

  const weakestTopic = useMemo(
    () => buildTopicStrength(progress?.performanceInsights).rows.find((row) => row.bucket === 'needsWork') || null,
    [progress],
  );
  const quizAverage = clampPercent(
    progress?.performanceInsights?.overallPreparedness ?? progress?.stats?.accuracy ?? 0,
  );

  const progressByCourseId = useMemo(
    () => new Map((progress?.courses || []).map((course) => [String(course.id), course])),
    [progress],
  );
  const courseByUploadId = useMemo(
    () => new Map(courses.filter((course) => course.uploadId).map((course) => [String(course.uploadId), course])),
    [courses],
  );
  const homeCourses = useMemo(() => courses.slice(0, 3), [courses]);
  const recentUploads = useMemo(() => uploads.slice(0, 4), [uploads]);

  const upcomingExams = useMemo(() => {
    const today = localTodayMs();
    const exams = Array.isArray(review?.exams) ? review.exams : [];
    return exams.filter((exam) => buildDailyPlan(exam, today)).slice(0, 3);
  }, [review]);
  const isFirstRun = !loading && uploads.length === 0 && courses.length === 0 && !resumeTarget;

  if (isFirstRun) {
    return <FirstRunHome greeting={greeting} displayName={displayName} />;
  }

  return (
    <div className="min-h-[calc(100dvh-4rem)] min-w-0 max-w-full bg-background-light px-4 py-8 md:px-8 md:py-10">
      <div className="mx-auto w-full min-w-0 max-w-6xl">
        <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="font-grotesk text-[34px] font-extrabold leading-[1.05] tracking-[-0.02em] text-text-primary md:text-[44px]">
              {greeting}, {displayName}.
            </h1>
            <p className="mt-2 max-w-2xl text-body-md text-text-secondary [overflow-wrap:anywhere]">
              {weakestTopic
                ? `${weakestTopic.title} is your weakest topic. Start there.`
                : 'Upload material, study generated lessons, practice quizzes, and ask the AI tutor.'}
            </p>
          </div>
          <Link to="/dashboard/upload" className="btn-primary inline-flex min-h-11 shrink-0 text-body-sm">
            <AppIcon name="upload" className="text-[18px]" aria-hidden="true" />
            Upload material
          </Link>
        </div>

        {error && (
          <div className="mt-6 rounded-[16px] border border-error/30 bg-error-soft px-4 py-3 text-body-sm text-error">
            {error}
          </div>
        )}

        {!loading && <ReviewBanner review={review} />}

        {!loading && upcomingExams.length > 0 && (
          <div className="mt-4 grid min-w-0 gap-4 md:grid-cols-2">
            {upcomingExams.map((exam) => (
              <ExamPlanCard key={exam.courseId} exam={exam} />
            ))}
          </div>
        )}

        <div className="mt-4 grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
          <JumpBackIn
            loading={loading}
            resumeTarget={resumeTarget}
            continueCourse={continueCourse}
            activity={activity}
            continueHeading={continueHeading}
            continueHref={continueHref}
            progressPct={progressPct}
          />
          <StreakCard loading={loading} stats={progress?.stats} activity={progress?.activity} quizAverage={quizAverage} />
        </div>

        <div className="mt-10 grid min-w-0 gap-x-6 gap-y-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="min-w-0" aria-labelledby="home-courses">
            <div className="flex min-w-0 items-center justify-between gap-3">
              <h2 id="home-courses" className="text-lg font-bold text-text-primary">Your courses</h2>
              <Link to="/dashboard/lessons" className="-my-2 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-end text-body-sm font-semibold text-text-secondary hover:text-text-primary">
                See all
              </Link>
            </div>
            {loading ? (
              <div className="mt-4 h-44 animate-pulse rounded-[24px] bg-surface-soft" />
            ) : homeCourses.length === 0 ? (
              <p className="mt-4 rounded-[24px] border border-dashed border-border-default px-4 py-6 text-body-sm text-text-secondary">
                Your courses appear here once your first upload is ready.
              </p>
            ) : (
              <ul className="mt-4 grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {homeCourses.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    progressCourse={progressByCourseId.get(String(course.id))}
                  />
                ))}
              </ul>
            )}
          </section>

          <section className="min-w-0 overflow-hidden" aria-labelledby="home-materials">
            <div className="flex min-w-0 items-center justify-between gap-3">
              <h2 id="home-materials" className="min-w-0 text-lg font-bold text-text-primary">Recent materials</h2>
              <Link to="/dashboard/library" className="-my-2 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-end text-body-sm font-semibold text-text-secondary hover:text-text-primary">
                View library
              </Link>
            </div>
            {loading ? (
              <div className="mt-4 h-44 animate-pulse rounded-[24px] bg-surface-soft" />
            ) : recentUploads.length === 0 ? (
              <p className="mt-4 rounded-[24px] border border-dashed border-border-default px-4 py-6 text-body-sm text-text-secondary">
                Nothing uploaded yet. Start with a lecture PDF or slide deck.
              </p>
            ) : (
              <ul className="mt-2 divide-y divide-border-subtle">
                {recentUploads.map((upload) => {
                  const course = courseByUploadId.get(String(upload.id)) || null;
                  const status = materialStatus(upload, course);
                  const kind = fileKindLabel(upload.fileType, upload.fileName);
                  const courseId = course?.id || upload.courseId;
                  return (
                    <li key={upload.id} className="min-w-0">
                      <Link
                        to={courseId && status.tone === 'success' ? courseHref({ id: courseId }) : '/dashboard/library'}
                        className="flex min-h-16 min-w-0 items-center gap-3 py-3"
                      >
                        <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-[10px] font-bold ${KIND_TILE[kind]}`}>
                          {kind}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold text-text-primary" title={upload.fileName || 'Untitled upload'}>
                            {upload.fileName || 'Untitled upload'}
                          </span>
                          <span className={`mt-1 inline-flex max-w-full rounded-full px-2 py-0.5 text-caption font-semibold ${TONE_PILL[status.tone]}`}>
                            <span className="truncate">{status.label}</span>
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
