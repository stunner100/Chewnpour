import React from 'react';
import { Link } from 'react-router-dom';

/**
 * What to study next, in order: due reviews, the unfinished activity, then
 * the weakest topic. Built by buildStudyPlan from real progress data.
 */
const StudyPlanCard = ({ plan }) => (
    <section
        className="rounded-[28px] bg-inverse-surface p-6 text-inverse-on-surface dark:ring-1 dark:ring-white/15"
        aria-labelledby="study-plan-heading"
    >
        <p className="text-body-sm text-white/65">Study plan</p>
        <h2 id="study-plan-heading" className="mt-1 font-grotesk text-2xl font-bold text-white">Next, in order</h2>
        {plan.length === 0 ? (
            <p className="mt-4 border-t border-white/15 pt-4 text-body-sm text-white/75">
                Nothing due right now. Upload new material or take a timed exam to keep practising.
            </p>
        ) : (
            <ol className="mt-4 divide-y divide-white/15 border-t border-white/15">
                {plan.map((item, index) => (
                    <li key={item.key}>
                        <Link to={item.href} className="flex min-h-14 items-start gap-3 py-3.5 hover:opacity-85">
                            <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-inverse-on-surface text-caption font-bold text-inverse-surface">
                                {index + 1}
                            </span>
                            <span className="min-w-0">
                                <span className="block font-semibold text-white [overflow-wrap:anywhere]">{item.title}</span>
                                <span className="block text-caption text-white/65">{item.meta}</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ol>
        )}
    </section>
);

export default StudyPlanCard;
