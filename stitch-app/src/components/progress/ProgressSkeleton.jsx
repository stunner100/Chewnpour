import React from 'react';

const Block = ({ className }) => (
    <div className={`rounded-[16px] bg-surface-soft ${className}`} />
);

/**
 * Loading state mirroring the progress page: summary, topics and plan, calendar.
 */
const ProgressSkeleton = () => (
    <div className="min-h-[calc(100dvh-4rem)] animate-pulse bg-background-light px-4 py-8 md:px-8 md:py-10">
        <div className="mx-auto max-w-6xl space-y-6">
            <div className="space-y-3">
                <Block className="h-10 w-44" />
                <Block className="h-4 w-80 max-w-full" />
            </div>
            <Block className="h-32 rounded-[28px]" />
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                <div className="space-y-6">
                    <Block className="h-80 rounded-[28px]" />
                    <Block className="h-72 rounded-[28px]" />
                </div>
                <Block className="h-72 rounded-[28px]" />
            </div>
        </div>
    </div>
);

export default ProgressSkeleton;
