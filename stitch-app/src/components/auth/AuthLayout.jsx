import React from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../BrandLogo';
import AppIcon from '../AppIcon';

/**
 * Sign-up and log-in layout: the form on the left, a preview of what
 * ChewnPour makes from a lecture file on the right (desktop only).
 */

const PREVIEW_CARD = 'rounded-[18px] bg-white p-[18px] shadow-[0_10px_30px_rgba(0,0,0,0.07)]';

const Citation = ({ children }) => (
    <span className="inline-flex items-center gap-1.5 self-start rounded-md bg-[#FFF4C2] px-2 py-[3px] text-[11px] font-semibold text-[#7a5200] shadow-[inset_0_0_0_1px_#E8A400]">
        <AppIcon name="description" className="text-[12px]" aria-hidden="true" />
        {children}
    </span>
);

export const PreviewFile = () => (
    <div className={`flex items-center gap-3 self-start !py-2.5 !pl-2.5 !pr-4 ${PREVIEW_CARD}`}>
        <span className="flex size-[38px] items-center justify-center rounded-[10px] bg-[#E5484D] text-[10px] font-extrabold text-white">PDF</span>
        <span className="flex flex-col">
            <span className="text-sm font-bold text-[#141414]">Lecture 3 slides.pdf</span>
            <span className="text-xs text-[#6b6b70]">PSY 201 · 42 slides</span>
        </span>
    </div>
);

export const PreviewLesson = () => (
    <div className={`flex flex-col gap-2.5 ${PREVIEW_CARD}`}>
        <span className="text-xs font-semibold text-[#6b6b70]">Lesson · Working memory</span>
        <span className="font-grotesk text-xl font-extrabold leading-tight text-[#141414]">The central executive</span>
        <span className="text-sm leading-[1.55] text-[#3f3f46]">
            The central executive directs attention and coordinates the phonological loop and the visuospatial sketchpad.
        </span>
        <Citation>Lecture 3 · slide 12</Citation>
    </div>
);

const QuizOption = ({ letter, children, right = false }) => (
    <span
        className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] ${
            right ? 'bg-[#E8F7EE] font-bold text-[#11733e]' : 'bg-[#f4f4f5] font-medium text-[#3f3f46]'
        }`}
    >
        <span
            className={`flex size-[22px] flex-none items-center justify-center rounded-[7px] text-[11px] font-extrabold ${
                right ? 'bg-[#1a9e55] text-white' : 'bg-white text-[#6b6b70]'
            }`}
        >
            {right ? <AppIcon name="check" className="text-[13px]" aria-hidden="true" /> : letter}
        </span>
        {children}
    </span>
);

export const PreviewQuiz = () => (
    <div className={`flex flex-col gap-2 ${PREVIEW_CARD}`}>
        <span className="text-xs font-semibold text-[#6b6b70]">Quiz · question 3 of 10</span>
        <span className="mb-1 text-[15px] font-bold leading-snug text-[#141414]">Which part directs attention?</span>
        <QuizOption letter="A">Phonological loop</QuizOption>
        <QuizOption letter="B" right>Central executive</QuizOption>
    </div>
);

export const PreviewTutor = () => (
    <div className="flex flex-col gap-3">
        <span className="max-w-[300px] self-end rounded-[18px_18px_6px_18px] bg-[#141414] px-4 py-3.5 text-sm leading-normal text-white">
            Why is it called a loop?
        </span>
        <span className={`max-w-[340px] !rounded-[18px_18px_18px_6px] text-sm leading-normal text-[#3f3f46] ${PREVIEW_CARD}`}>
            Because you rehearse sounds to keep them active, like repeating a phone number. Your slide 14 calls this articulatory rehearsal.
        </span>
    </div>
);

const ProductPanel = ({ title, subtitle, children }) => (
    <section className="m-5 hidden min-h-[calc(100dvh-2.5rem)] flex-1 flex-col gap-7 overflow-hidden rounded-[32px] bg-[#f4f4f5] px-10 py-12 lg:flex xl:gap-9 xl:px-14 xl:py-16">
        <div className="flex max-w-[520px] flex-col gap-3.5">
            <h2 className="m-0 font-grotesk text-[36px] font-extrabold xl:text-[44px] leading-[1.04] tracking-[-0.015em] text-[#141414] [text-wrap:balance]">
                {title}
            </h2>
            <p className="m-0 text-[17px] leading-normal text-[#6b6b70]">{subtitle}</p>
        </div>
        <div aria-hidden="true" className="flex max-w-[460px] flex-1 flex-col justify-center gap-4 [&>*:nth-child(n+3)]:hidden xl:[&>*:nth-child(n+3)]:flex [@media(max-height:820px)]:[&>*:nth-child(n+3)]:hidden">
            {children}
        </div>
    </section>
);

const AuthLayout = ({ panelTitle, panelSubtitle, panel, children }) => (
    <div className="flex min-h-dvh bg-white font-body text-[#141414]">
        <section className="flex min-w-0 flex-1 flex-col px-5 pb-6 pt-3 sm:px-12 sm:py-9 lg:max-w-[50%] [@media(max-height:820px)]:py-4">
            <Link to="/" className="inline-flex min-h-11 items-center self-start" aria-label="ChewnPour home">
                <BrandLogo size={28} decorative />
            </Link>
            <main className="flex flex-1 items-center justify-center py-3 sm:py-8 [@media(max-height:820px)]:py-2">
                <div className="flex w-full max-w-[400px] flex-col gap-4 sm:gap-5 [@media(max-height:820px)]:gap-3">{children}</div>
            </main>
        </section>
        <ProductPanel title={panelTitle} subtitle={panelSubtitle}>{panel}</ProductPanel>
    </div>
);

/**
 * One centred card on a soft page, for single-task account screens
 * (password reset). Same logo position as AuthLayout.
 */
export const AuthCardLayout = ({ children }) => (
    <div className="flex min-h-dvh flex-col bg-[#f4f4f5] px-4 py-3 font-body text-[#141414] sm:px-12 sm:py-9">
        <Link to="/" className="inline-flex min-h-11 items-center self-start" aria-label="ChewnPour home">
            <BrandLogo size={28} decorative />
        </Link>
        <main className="flex flex-1 items-center justify-center py-6 sm:py-10">
            <div className="flex w-full max-w-[440px] flex-col gap-5 rounded-[28px] bg-white p-6 sm:p-10">{children}</div>
        </main>
    </div>
);

// Icon tile at the top of a card: mail (sent), lock (new password), alert (expired).
export const CardIcon = ({ name, tone = 'neutral' }) => (
    <span
        className={`flex size-14 items-center justify-center rounded-[18px] ${
            tone === 'blue' ? 'bg-[#E8F2FF] text-[#0058c4]' : tone === 'red' ? 'bg-[#FDECEC] text-[#a4161a]' : 'bg-[#f4f4f5] text-[#141414]'
        }`}
        aria-hidden="true"
    >
        <AppIcon name={name} className="text-[26px]" />
    </span>
);

// Sign up / Log in switch. They are two pages, so these are links.
export const AuthTabs = ({ active }) => (
    <nav aria-label="Account" className="flex gap-1 rounded-full bg-[#f4f4f5] p-1">
        {[
            { to: '/signup', label: 'Sign up' },
            { to: '/login', label: 'Log in' },
        ].map((tab) => {
            const on = tab.label === active;
            return (
                <Link
                    key={tab.to}
                    to={tab.to}
                    aria-current={on ? 'page' : undefined}
                    className={`flex min-h-11 flex-1 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                        on ? 'bg-white text-[#141414] shadow-[0_1px_3px_rgba(0,0,0,0.08)]' : 'text-[#6b6b70] hover:text-[#141414]'
                    }`}
                >
                    {tab.label}
                </Link>
            );
        })}
    </nav>
);

export const AuthHeading = ({ title, subtitle }) => (
    <div className="flex flex-col gap-2 sm:mt-2">
        <h1 className="m-0 font-grotesk text-[32px] font-extrabold leading-[1.05] tracking-[-0.015em] text-[#141414] [text-wrap:balance] sm:text-[36px]">
            {title}
        </h1>
        <p className="m-0 text-[15px] leading-normal text-[#6b6b70]">{subtitle}</p>
    </div>
);

const GoogleMark = () => (
    <svg className="size-[18px]" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
);

export const GoogleButton = ({ onClick, disabled, loading }) => (
    <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="flex h-[50px] w-full items-center justify-center gap-2.5 rounded-full bg-white text-[15px] font-bold text-[#141414] shadow-[inset_0_0_0_1.5px_#e4e4e7] transition-colors hover:bg-[#fafafa] disabled:cursor-not-allowed disabled:opacity-60"
    >
        <GoogleMark />
        {loading ? 'Connecting…' : 'Continue with Google'}
    </button>
);

export const AuthDivider = () => (
    <div className="flex items-center gap-3 text-[13px] text-[#8e8e93]">
        <span className="h-px flex-1 bg-[#e4e4e7]" />
        or with email
        <span className="h-px flex-1 bg-[#e4e4e7]" />
    </div>
);

export const SubmitButton = ({ loading, loadingLabel, disabled, children }) => (
    <button
        type="submit"
        disabled={disabled}
        className="flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#141414] text-[15px] font-bold text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
    >
        {loading ? (
            <>
                <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden="true" />
                {loadingLabel}
            </>
        ) : children}
    </button>
);

// Form-level problems (Google, network) that belong to no single field.
export const FormAlert = ({ children }) => (
    <div role="alert" className="flex items-start gap-2 rounded-[14px] bg-[#FDECEC] px-4 py-3 text-sm leading-snug text-[#a4161a]">
        <AppIcon name="error" className="mt-px shrink-0 text-[18px]" aria-hidden="true" />
        <span>{children}</span>
    </div>
);

/**
 * Label, input and the line under it: an error (red, with role=alert) or a
 * hint. `trailing` sits inside the input on the right (the Show button).
 */
export const AuthField = ({ id, label, error, hint, labelAside, trailing, inputRef, ...inputProps }) => {
    const describedBy = error || hint ? `${id}-note` : undefined;
    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={id} className="text-sm font-semibold text-[#141414]">{label}</label>
                {labelAside}
            </div>
            <div className="relative">
                <input
                    id={id}
                    ref={inputRef}
                    aria-invalid={error ? 'true' : undefined}
                    aria-describedby={describedBy}
                    className={`h-[50px] w-full rounded-[14px] border-[1.5px] px-4 text-[15px] text-[#141414] outline-none transition-colors placeholder:text-[#8e8e93] focus:border-[#007AFF] focus:bg-white focus:ring-[3px] focus:ring-[#007AFF]/15 ${
                        trailing ? 'pr-[84px]' : ''
                    } ${error ? 'border-[#E5484D] bg-white' : 'border-transparent bg-[#f4f4f5]'}`}
                    {...inputProps}
                />
                {trailing ? <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div> : null}
            </div>
            {error ? (
                <div id={`${id}-note`} role="alert" className="flex items-start gap-2 text-[13px] leading-[1.45] text-[#a4161a]">
                    <AppIcon name="error" className="mt-px shrink-0 text-[16px]" aria-hidden="true" />
                    <span>{error}</span>
                </div>
            ) : hint ? (
                <div id={`${id}-note`} className="text-[13px] leading-[1.45] text-[#6b6b70]">{hint}</div>
            ) : null}
        </div>
    );
};

export const ShowPasswordButton = ({ shown, onToggle }) => (
    <button
        type="button"
        onClick={onToggle}
        aria-label={shown ? 'Hide password' : 'Show password'}
        aria-pressed={shown}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-[#6b6b70] hover:text-[#141414]"
    >
        <AppIcon name={shown ? 'visibility_off' : 'visibility'} className="text-[16px]" aria-hidden="true" />
        {shown ? 'Hide' : 'Show'}
    </button>
);

export default AuthLayout;
