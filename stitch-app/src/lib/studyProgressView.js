// View models for the study home and progress pages, built from /api/progress
// and /api/review. Study days are UTC "YYYY-MM-DD" keys (server/progress.js),
// the same days the streak counts, so every date here is read in UTC.

import { GENERATION_STAGES, resolveGenerationStageIndex } from './generationStages.js';
import { isUploadStudyReady } from './uploadReadiness.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKDAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

const keyToDayIndex = (key) => {
    const ms = Date.parse(`${key}T00:00:00Z`);
    return Number.isFinite(ms) ? Math.floor(ms / DAY_MS) : null;
};
const dayIndexToKey = (index) => new Date(index * DAY_MS).toISOString().slice(0, 10);
// Monday = 0 … Sunday = 6.
const mondayOffset = (index) => (new Date(index * DAY_MS).getUTCDay() + 6) % 7;

const readActivity = (activity, now) => {
    const todayIndex = keyToDayIndex(activity?.today) ?? Math.floor(now / DAY_MS);
    const studied = new Set(
        (Array.isArray(activity?.days) ? activity.days : [])
            .map(keyToDayIndex)
            .filter((index) => index != null),
    );
    return { todayIndex, studied };
};

export const studiedToday = (activity, now = Date.now()) => {
    const { todayIndex, studied } = readActivity(activity, now);
    return studied.has(todayIndex);
};

// This week, Monday to Sunday.
export const buildWeekStrip = (activity, now = Date.now()) => {
    const { todayIndex, studied } = readActivity(activity, now);
    const monday = todayIndex - mondayOffset(todayIndex);
    return WEEKDAY_LETTERS.map((letter, offset) => {
        const index = monday + offset;
        return {
            key: dayIndexToKey(index),
            letter,
            studied: studied.has(index),
            isToday: index === todayIndex,
            isFuture: index > todayIndex,
        };
    });
};

// One calendar month, Monday-first. monthOffset 0 is the month of today.
export const buildMonthGrid = (activity, monthOffset = 0, now = Date.now()) => {
    const { todayIndex, studied } = readActivity(activity, now);
    const today = new Date(todayIndex * DAY_MS);
    const first = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + monthOffset, 1));
    const year = first.getUTCFullYear();
    const month = first.getUTCMonth();
    const firstIndex = Math.floor(first.getTime() / DAY_MS);
    const length = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const days = Array.from({ length }, (_, offset) => {
        const index = firstIndex + offset;
        return {
            key: dayIndexToKey(index),
            day: offset + 1,
            studied: studied.has(index),
            isToday: index === todayIndex,
            isFuture: index > todayIndex,
        };
    });
    return {
        title: `${MONTHS[month]} ${year}`,
        leadingBlanks: mondayOffset(firstIndex),
        days,
        studiedCount: days.filter((day) => day.studied).length,
    };
};

export const streakNudge = (streakDays, doneToday) => {
    const streak = Math.max(0, Math.round(Number(streakDays) || 0));
    if (streak === 0) return 'Finish a lesson or a quiz today to start a streak.';
    if (doneToday) return `Done for today. Study tomorrow to make it ${streak + 1}.`;
    return `Study anything today to make it ${streak + 1}.`;
};

// Honest labels for a best quiz score: never "mastery" (one quiz is not proof).
export const STRENGTH_BUCKETS = [
    { id: 'needsWork', label: 'Needs review', range: 'best score below 50%' },
    { id: 'progressing', label: 'Developing', range: 'best score 50 to 79%' },
    { id: 'mastered', label: 'Strong', range: 'best score 80% or higher' },
];

const clampPercent = (value) => Math.max(0, Math.min(100, Math.round(Number(value) || 0)));

// Quizzed topics by their best score, weakest first. Thresholds match the
// server's performanceInsights lists (80 mastered, 50 getting there).
export const buildTopicStrength = (performanceInsights) => {
    const rows = STRENGTH_BUCKETS.flatMap((bucket) =>
        (Array.isArray(performanceInsights?.[bucket.id]) ? performanceInsights[bucket.id] : []).map((topic) => ({
            topicId: String(topic.topicId || ''),
            title: String(topic.title || 'Untitled topic'),
            courseTitle: String(topic.courseTitle || ''),
            best: clampPercent(topic.best),
            bucket: bucket.id,
        })),
    ).sort((a, b) => a.best - b.best);
    const counts = Object.fromEntries(
        STRENGTH_BUCKETS.map((bucket) => [bucket.id, rows.filter((row) => row.bucket === bucket.id).length]),
    );
    return { rows, counts, total: rows.length };
};

export const topicStudyHref = (topicId) =>
    (topicId ? `/dashboard/topic/${encodeURIComponent(topicId)}` : '/dashboard/lessons');

// What to study next, in order, from what is actually due or unfinished.
export const buildStudyPlan = ({ reviewDueCount = 0, resumeTarget = null, resumeCopy = null, weakest = null } = {}) => {
    const plan = [];
    const due = Math.max(0, Math.round(Number(reviewDueCount) || 0));
    if (due > 0) {
        plan.push({
            key: 'review',
            title: `Review ${due} due question${due === 1 ? '' : 's'}`,
            meta: 'Missed questions, back on schedule',
            href: '/dashboard/review',
        });
    }
    if (resumeTarget?.href && resumeCopy) {
        plan.push({
            key: 'resume',
            title: `${resumeCopy.cta}: ${resumeCopy.heading}`,
            meta: resumeCopy.badge,
            href: resumeTarget.href,
        });
    }
    if (weakest?.topicId && String(weakest.topicId) !== String(resumeTarget?.topicId || '')) {
        plan.push({
            key: 'weakest',
            title: `Study ${weakest.title}, then quiz`,
            meta: `Best score ${weakest.best}%`,
            href: topicStudyHref(weakest.topicId),
        });
    }
    return plan;
};

// An upload's place in the six generation stages, for status pills.
export const materialStatus = (upload, course = null) => {
    const stageIndex = resolveGenerationStageIndex({
        status: upload?.status,
        extractionStatus: upload?.extractionStatus,
        processingStep: upload?.processingStep || '',
        topicCount: Number(course?.topicCount || upload?.topicCount || 0),
        quizzesReady: Number(course?.quizzesReady || upload?.quizzesReady || 0),
        studyReady: isUploadStudyReady(upload, course),
    });
    if (stageIndex < 0) return { stageIndex, tone: 'error', label: 'Could not finish' };
    if (stageIndex >= GENERATION_STAGES.length - 1) return { stageIndex, tone: 'success', label: 'Ready to study' };
    return {
        stageIndex,
        tone: 'progress',
        label: GENERATION_STAGES[stageIndex].label,
        step: `step ${stageIndex + 1} of ${GENERATION_STAGES.length}`,
    };
};

export const fileKindLabel = (fileType = '', fileName = '') => {
    const source = `${fileType} ${fileName}`.toLowerCase();
    if (source.includes('pdf')) return 'PDF';
    if (source.includes('ppt') || source.includes('presentation')) return 'PPTX';
    if (source.includes('doc')) return 'DOCX';
    if (source.includes('audio') || /\.(mp3|wav|m4a|aac)\b/.test(source)) return 'AUDIO';
    return 'FILE';
};
