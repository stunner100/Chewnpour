import React from 'react';
import { Link } from 'react-router-dom';
import AppIcon from '../AppIcon';
import { STRENGTH_BUCKETS, topicStudyHref } from '../../lib/studyProgressView';

const BUCKET_TONES = {
    needsWork: { soft: 'bg-error-soft', fill: 'bg-error' },
    progressing: { soft: 'bg-warning-soft', fill: 'bg-warning' },
    mastered: { soft: 'bg-success-soft', fill: 'bg-success' },
};

/**
 * Quizzed topics in three buckets by best score. Each tile fills with that
 * bucket's share of all quizzed topics.
 */
const StrengthSummary = ({ strength, weakest }) => {
    if (strength.total === 0) {
        return (
            <section className="flex flex-col gap-4 rounded-[28px] bg-surface-soft p-6 sm:flex-row sm:items-center sm:justify-between md:p-7">
                <div>
                    <h2 className="text-lg font-bold text-text-primary">No quiz scores yet</h2>
                    <p className="mt-1 text-body-sm text-text-secondary">
                        Take a quiz on any topic to see which ones have stuck and which need work.
                    </p>
                </div>
                <Link to="/dashboard/quiz" className="btn-primary inline-flex min-h-11 shrink-0 text-body-sm">
                    Practice a quiz
                </Link>
            </section>
        );
    }
    return (
        <section
            className="grid gap-5 rounded-[28px] bg-surface-soft p-6 sm:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-center md:p-7"
            aria-label="Topics by strength"
        >
            {STRENGTH_BUCKETS.map((bucket) => {
                const count = strength.counts[bucket.id] || 0;
                const share = Math.round((count / strength.total) * 100);
                const tone = BUCKET_TONES[bucket.id];
                return (
                    <div key={bucket.id} className="flex items-center gap-4">
                        <span className={`relative size-14 shrink-0 overflow-hidden rounded-2xl ${tone.soft}`} aria-hidden="true">
                            <span className={`absolute inset-x-0 bottom-0 ${tone.fill}`} style={{ height: `${share}%` }} />
                        </span>
                        <div className="min-w-0">
                            <p className="font-grotesk text-[34px] font-extrabold leading-none text-text-primary">{count}</p>
                            <p className="mt-1 text-body-sm font-bold text-text-primary">{bucket.label}</p>
                            <p className="text-caption text-text-secondary">{bucket.range}</p>
                        </div>
                    </div>
                );
            })}
            <div className="flex flex-col gap-2 sm:col-span-3 sm:flex-row sm:items-center sm:justify-between lg:col-span-1 lg:flex-col lg:items-end">
                <p className="text-body-sm text-text-secondary">
                    {strength.total} quizzed topic{strength.total === 1 ? '' : 's'}
                </p>
                {weakest ? (
                    <Link to={topicStudyHref(weakest.topicId)} className="btn-primary inline-flex min-h-11 text-body-sm">
                        Study weakest topic
                        <AppIcon name="arrow_forward" className="text-[18px]" aria-hidden="true" />
                    </Link>
                ) : null}
            </div>
        </section>
    );
};

export default StrengthSummary;
