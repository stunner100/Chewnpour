import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { resumeActivityCopy } from '../lib/resumeActivity';
import { buildStudyPlan, buildTopicStrength } from '../lib/studyProgressView';
import StrengthSummary from '../components/progress/StrengthSummary';
import TopicStrengthList from '../components/progress/TopicStrengthList';
import StudyPlanCard from '../components/progress/StudyPlanCard';
import StudyCalendar from '../components/progress/StudyCalendar';
import ProgressSkeleton from '../components/progress/ProgressSkeleton';

const clampPercent = (value) => Math.max(0, Math.min(100, Math.round(Number(value) || 0)));

/**
 * /dashboard/progress: how well each quizzed topic has stuck, what to study
 * next, and the days you studied.
 */
const StudyProgressMastery = () => {
    const { user } = useAuth();
    const [progress, setProgress] = useState(null);
    const [review, setReview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!user?.id) {
            setProgress(null);
            setReview(null);
            setLoading(false);
            return undefined;
        }

        let cancelled = false;
        setLoading(true);
        setError('');
        (async () => {
            try {
                const [response, reviewResponse] = await Promise.all([
                    fetch('/api/progress', {
                        method: 'GET',
                        credentials: 'include',
                        headers: { Accept: 'application/json' },
                    }),
                    // Optional: the plan still shows without due reviews.
                    fetch('/api/review', { credentials: 'include', headers: { Accept: 'application/json' } }).catch(() => null),
                ]);
                const payload = await response.json().catch(() => ({}));
                const reviewPayload = reviewResponse?.ok ? await reviewResponse.json().catch(() => ({})) : {};
                if (!response.ok) {
                    throw new Error(payload?.error || `Failed to load progress (${response.status})`);
                }
                if (!cancelled) {
                    setProgress(payload.progress || null);
                    setReview(reviewPayload?.review || null);
                }
            } catch (err) {
                console.error('Failed to load progress:', err);
                if (!cancelled) {
                    setError(err.message || 'Could not load progress.');
                    setProgress(null);
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [user?.id]);

    const strength = useMemo(() => buildTopicStrength(progress?.performanceInsights), [progress]);

    if (loading) return <ProgressSkeleton />;

    const userStats = progress?.stats || null;
    const resumeTarget = progress?.resumeTarget || null;
    const weakest = strength.rows.find((row) => row.bucket === 'needsWork') || null;
    const plan = buildStudyPlan({
        reviewDueCount: review?.dueCount,
        resumeTarget,
        resumeCopy: resumeActivityCopy(resumeTarget),
        weakest,
    });
    const streakDays = Math.max(0, Math.round(Number(userStats?.streakDays || 0)));
    const quizAverage = clampPercent(progress?.performanceInsights?.overallPreparedness ?? userStats?.accuracy ?? 0);
    const lessonsCompleted = Math.max(0, Math.round(Number(userStats?.lessonsCompleted || 0)));

    return (
        <div className="min-h-[calc(100dvh-4rem)] min-w-0 max-w-full bg-background-light px-4 py-8 md:px-8 md:py-10">
            <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-6">
                <header>
                    <h1 className="font-grotesk text-[34px] font-extrabold leading-[1.05] tracking-[-0.02em] text-text-primary md:text-[44px]">
                        Progress
                    </h1>
                    <p className="mt-2 max-w-2xl text-body-md text-text-secondary">
                        How well each topic has stuck, and what to study next.
                    </p>
                    {error ? (
                        <p
                            role="alert"
                            className="mt-3 rounded-[16px] border border-error/30 bg-error-soft px-4 py-3 text-body-sm text-error"
                        >
                            {error}
                        </p>
                    ) : null}
                </header>

                <StrengthSummary strength={strength} weakest={weakest} />

                <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                    <div className="flex min-w-0 flex-col gap-6">
                        {strength.total > 0 ? <TopicStrengthList strength={strength} /> : null}
                        <StudyCalendar
                            activity={progress?.activity}
                            streakDays={streakDays}
                            quizAverage={quizAverage}
                            lessonsCompleted={lessonsCompleted}
                        />
                    </div>
                    <div className="order-first lg:sticky lg:top-6 lg:order-none">
                        <StudyPlanCard plan={plan} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudyProgressMastery;
