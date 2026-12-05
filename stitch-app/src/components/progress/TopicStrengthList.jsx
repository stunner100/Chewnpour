import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCourseTitle } from '../../lib/courseTitle';
import { STRENGTH_BUCKETS, topicStudyHref } from '../../lib/studyProgressView';

const VISIBLE_ROWS = 4;
const BAR_TONES = { needsWork: 'bg-error', progressing: 'bg-warning', mastered: 'bg-success' };

/**
 * Quizzed topics, weakest first, filtered to one strength bucket.
 */
const TopicStrengthList = ({ strength }) => {
    const firstFilled = STRENGTH_BUCKETS.find((bucket) => strength.counts[bucket.id] > 0)?.id || 'needsWork';
    const [selected, setSelected] = useState(firstFilled);
    const [expanded, setExpanded] = useState(false);
    const rows = strength.rows.filter((row) => row.bucket === selected);
    const visible = expanded ? rows : rows.slice(0, VISIBLE_ROWS);
    const hidden = rows.length - visible.length;

    return (
        <section className="min-w-0 rounded-[28px] border border-border-subtle bg-surface p-5 md:p-6" aria-labelledby="topic-strength-heading">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
                <h2 id="topic-strength-heading" className="text-lg font-bold text-text-primary">Topics by strength</h2>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter topics">
                    {STRENGTH_BUCKETS.map((bucket) => {
                        const active = bucket.id === selected;
                        return (
                            <button
                                key={bucket.id}
                                type="button"
                                aria-pressed={active}
                                onClick={() => {
                                    setSelected(bucket.id);
                                    setExpanded(false);
                                }}
                                className={`min-h-11 rounded-full px-4 text-body-sm font-semibold transition-colors ${
                                    active
                                        ? 'bg-inverse-surface text-inverse-on-surface dark:bg-primary dark:text-white'
                                        : 'bg-surface-soft text-text-secondary hover:text-text-primary'
                                }`}
                            >
                                {bucket.label} · {strength.counts[bucket.id] || 0}
                            </button>
                        );
                    })}
                </div>
            </div>
            {rows.length === 0 ? (
                <p className="mt-4 rounded-2xl bg-surface-soft px-4 py-5 text-body-sm text-text-secondary">
                    No topics here yet.
                </p>
            ) : (
                <ul className="mt-3 divide-y divide-border-subtle">
                    {visible.map((row) => (
                        <li key={row.topicId}>
                            <Link to={topicStudyHref(row.topicId)} className="grid min-h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-3 sm:grid-cols-[minmax(0,1fr)_160px_44px]">
                                <span className="min-w-0">
                                    <span className="block truncate font-semibold text-text-primary">{row.title}</span>
                                    {row.courseTitle ? (
                                        <span className="block truncate text-caption text-text-secondary">
                                            {formatCourseTitle(row.courseTitle) || row.courseTitle}
                                        </span>
                                    ) : null}
                                </span>
                                <span
                                    className="order-last col-span-2 block h-1.5 overflow-hidden rounded-full bg-surface-soft sm:order-none sm:col-span-1"
                                    role="progressbar"
                                    aria-label={`${row.title} best score`}
                                    aria-valuenow={row.best}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                >
                                    <span className={`block h-full rounded-full ${BAR_TONES[row.bucket]}`} style={{ width: `${Math.max(4, row.best)}%` }} />
                                </span>
                                <span className="text-right text-body-sm font-bold text-text-primary">{row.best}%</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
            {hidden > 0 ? (
                <button
                    type="button"
                    onClick={() => setExpanded(true)}
                    className="mt-1 min-h-11 text-body-sm font-bold text-text-primary hover:underline"
                >
                    Show {hidden} more
                </button>
            ) : null}
        </section>
    );
};

export default TopicStrengthList;
