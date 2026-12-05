import React, { useState } from 'react';
import AppIcon from '../AppIcon';
import { buildMonthGrid, streakNudge, studiedToday } from '../../lib/studyProgressView';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/**
 * This month's study days next to the streak and quiz average. A study day
 * has a finished lesson or a quiz attempt, the same days the streak counts.
 */
const StudyCalendar = ({ activity, streakDays, quizAverage, lessonsCompleted }) => {
    // The API returns about two months of study days.
    const [monthOffset, setMonthOffset] = useState(0);
    const month = buildMonthGrid(activity, monthOffset);
    const doneToday = studiedToday(activity);

    return (
        <section className="grid min-w-0 gap-6 rounded-[28px] border border-border-subtle bg-surface p-5 md:grid-cols-[minmax(0,1fr)_200px] md:p-6">
            <div className="min-w-0">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-bold text-text-primary">{month.title}</h2>
                    <div className="flex gap-1">
                        <button
                            type="button"
                            onClick={() => setMonthOffset(-1)}
                            disabled={monthOffset === -1}
                            aria-label="Previous month"
                            className="inline-flex size-11 items-center justify-center rounded-full border border-border-subtle text-text-primary disabled:opacity-35"
                        >
                            <AppIcon name="chevron_left" className="text-[18px]" aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setMonthOffset(0)}
                            disabled={monthOffset === 0}
                            aria-label="Next month"
                            className="inline-flex size-11 items-center justify-center rounded-full border border-border-subtle text-text-primary disabled:opacity-35"
                        >
                            <AppIcon name="chevron_right" className="text-[18px]" aria-hidden="true" />
                        </button>
                    </div>
                </div>
                <div className="mt-4 grid grid-cols-7 gap-y-2 text-center" aria-hidden="true">
                    {WEEKDAYS.map((letter, index) => (
                        <span key={index} className="text-caption text-text-muted">{letter}</span>
                    ))}
                </div>
                <ol className="mt-2 grid grid-cols-7 gap-y-2 text-center" aria-label={`Study days in ${month.title}`}>
                    {Array.from({ length: month.leadingBlanks }, (_, index) => (
                        <li key={`blank-${index}`} aria-hidden="true" />
                    ))}
                    {month.days.map((day) => (
                        <li key={day.key} className="flex justify-center">
                            <span
                                className={`inline-flex size-8 items-center justify-center rounded-full text-caption ${
                                    day.studied
                                        ? 'bg-inverse-surface font-bold text-inverse-on-surface dark:bg-primary dark:text-white'
                                        : day.isToday
                                            ? 'border-2 border-dashed border-text-primary/70 font-bold text-text-primary'
                                            : day.isFuture
                                                ? 'text-text-muted opacity-50'
                                                : 'text-text-muted'
                                }`}
                            >
                                {day.day}
                                <span className="sr-only">{day.studied ? ' studied' : day.isToday ? ' today' : ''}</span>
                            </span>
                        </li>
                    ))}
                </ol>
            </div>
            <dl className="grid content-start gap-5 border-t border-border-subtle pt-5 sm:grid-cols-3 md:grid-cols-1 md:border-l md:border-t-0 md:pl-6 md:pt-0">
                <div>
                    <dt className="sr-only">Current streak</dt>
                    <dd>
                        <span className="font-grotesk text-[34px] font-extrabold leading-none text-text-primary">{streakDays}</span>
                        <span className="ml-1.5 text-body-sm font-bold text-text-primary">day streak</span>
                    </dd>
                    <dd className="mt-1 text-caption text-text-secondary">{streakNudge(streakDays, doneToday)}</dd>
                </div>
                <div>
                    <dt className="sr-only">Quiz average</dt>
                    <dd className="font-grotesk text-[28px] font-extrabold leading-none text-text-primary">{quizAverage}%</dd>
                    <dd className="mt-1 text-caption text-text-secondary">Quiz average, best scores</dd>
                </div>
                <div>
                    <dt className="sr-only">Lessons finished</dt>
                    <dd className="font-grotesk text-[28px] font-extrabold leading-none text-text-primary">{lessonsCompleted}</dd>
                    <dd className="mt-1 text-caption text-text-secondary">Lessons finished</dd>
                </div>
            </dl>
        </section>
    );
};

export default StudyCalendar;
