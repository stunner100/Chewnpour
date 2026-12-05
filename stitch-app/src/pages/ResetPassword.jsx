import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { requestPasswordReset, resetPassword } from '../lib/auth-client';
import { watermelonToast } from '../components/watermelon/watermelonToast';
import { WatermelonToaster } from '../components/watermelon/WatermelonSonner';
import AppIcon from '../components/AppIcon';
import {
    AuthCardLayout,
    AuthField,
    CardIcon,
    FormAlert,
    ShowPasswordButton,
    SubmitButton,
} from '../components/auth/AuthLayout';
import {
    EMAIL_PATTERN,
    NETWORK_ERROR_MESSAGE,
    RESEND_COOLDOWN_SECONDS,
    formatCountdown,
    isInvalidTokenError,
    isNetworkError,
    newPasswordChecks,
} from '../lib/authErrors';

/**
 * /reset-password, four states:
 * - request: enter the email to send a link to
 * - sent: check your email, resend after a cooldown, or use another address
 * - choose (?token=…): pick a new password with live checks
 * - expired (?error=INVALID_TOKEN, or the token is rejected): ask for a new link
 */

const BackToLogIn = () => (
    <Link
        to="/login"
        className="-my-2 inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-[#6b6b70] hover:text-[#141414]"
    >
        <AppIcon name="arrow_back" className="text-[16px]" aria-hidden="true" />
        Back to log in
    </Link>
);

const CardHeading = ({ title, children }) => (
    <div className="flex flex-col gap-2">
        <h1 className="m-0 font-grotesk text-[28px] font-extrabold leading-[1.08] text-[#141414] [text-wrap:balance] sm:text-[32px]">
            {title}
        </h1>
        <p className="m-0 text-[15px] leading-normal text-[#6b6b70]">{children}</p>
    </div>
);

const Check = ({ ok, children }) => (
    <li className={`flex items-center gap-2.5 text-[13px] ${ok ? 'font-semibold text-[#11733e]' : 'font-medium text-[#6b6b70]'}`}>
        {ok ? (
            <span className="flex size-[18px] items-center justify-center rounded-full bg-[#1a9e55] text-white">
                <AppIcon name="check" className="text-[11px]" aria-hidden="true" />
            </span>
        ) : (
            <span className="size-[18px] rounded-full border-[1.5px] border-[#d4d4d8]" aria-hidden="true" />
        )}
        {children}
        <span className="sr-only">{ok ? ', done' : ', not yet'}</span>
    </li>
);

const ResetPassword = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const token = useMemo(() => String(searchParams.get('token') || '').trim(), [searchParams]);
    const linkExpired = isInvalidTokenError(String(searchParams.get('error') || ''));

    const [email, setEmail] = useState('');
    const [emailError, setEmailError] = useState('');
    const [sentTo, setSentTo] = useState('');
    const [cooldown, setCooldown] = useState(0);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [tokenRejected, setTokenRejected] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const emailRef = useRef(null);

    useEffect(() => {
        if (cooldown <= 0) return undefined;
        const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
        return () => clearTimeout(timer);
    }, [cooldown]);

    const sendLink = async (address) => {
        setError('');
        setLoading(true);
        try {
            const { error: resetError } = await requestPasswordReset({
                email: address,
                redirectTo: `${window.location.origin}/reset-password`,
            });
            if (resetError) {
                setError(isNetworkError(resetError) ? NETWORK_ERROR_MESSAGE : resetError.message || 'Could not send the reset email. Please try again.');
                return false;
            }
            setSentTo(address);
            setCooldown(RESEND_COOLDOWN_SECONDS);
            return true;
        } catch {
            setError(NETWORK_ERROR_MESSAGE);
            return false;
        } finally {
            setLoading(false);
        }
    };

    const handleRequest = async (event) => {
        event.preventDefault();
        const address = email.trim();
        if (!EMAIL_PATTERN.test(address)) {
            setEmailError(address ? 'Please enter a valid email address' : 'Please enter your email');
            emailRef.current?.focus();
            return;
        }
        await sendLink(address);
    };

    const handleResend = async () => {
        if (cooldown > 0 || !sentTo) return;
        if (await sendLink(sentTo)) {
            watermelonToast('Sent again. Check your inbox.', { type: 'success' });
        }
    };

    // Leave the sent or expired state for a fresh request form.
    const startOver = () => {
        setSentTo('');
        setCooldown(0);
        setError('');
        setTokenRejected(false);
        if (searchParams.has('error') || searchParams.has('token')) {
            setSearchParams({}, { replace: true });
        }
        setTimeout(() => emailRef.current?.focus(), 0);
    };

    const checks = newPasswordChecks(password, confirmPassword);

    const handleSetPassword = async (event) => {
        event.preventDefault();
        if (!checks.ready) return;
        setError('');
        setLoading(true);
        try {
            const { error: resetError } = await resetPassword({ newPassword: password, token });
            if (resetError) {
                if (isInvalidTokenError(resetError)) {
                    setTokenRejected(true);
                    return;
                }
                setError(isNetworkError(resetError) ? NETWORK_ERROR_MESSAGE : resetError.message || 'Could not save your password. Please try again.');
                return;
            }
            // Shown by the log-in page: a toast fired here is lost when this page unmounts.
            navigate('/login', {
                replace: true,
                state: { watermelonToast: { message: 'Password updated. Log in with your new password.', type: 'success' } },
            });
        } catch {
            setError(NETWORK_ERROR_MESSAGE);
        } finally {
            setLoading(false);
        }
    };

    let card;
    if (linkExpired || tokenRejected) {
        card = (
            <>
                <CardIcon name="schedule" tone="red" />
                <CardHeading title="This link has expired">
                    Reset links work once and expire after about an hour. Ask for a new one and use it straight away.
                </CardHeading>
                <button
                    type="button"
                    onClick={startOver}
                    className="flex h-[50px] w-full items-center justify-center rounded-full bg-[#141414] text-[15px] font-bold text-white hover:bg-black"
                >
                    Send a new link
                </button>
                <BackToLogIn />
            </>
        );
    } else if (token) {
        card = (
            <>
                <CardIcon name="lock" />
                <CardHeading title="Choose a new password">
                    You&apos;ll use it to log in from now on.
                </CardHeading>
                {error ? <FormAlert>{error}</FormAlert> : null}
                <form className="flex flex-col gap-5" onSubmit={handleSetPassword}>
                    <AuthField
                        id="new-password"
                        label="New password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        trailing={<ShowPasswordButton shown={showPassword} onToggle={() => setShowPassword((value) => !value)} />}
                        minLength={8}
                        required
                    />
                    <AuthField
                        id="confirm-password"
                        label="Confirm new password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        minLength={8}
                        required
                    />
                    <ul className="m-0 flex list-none flex-col gap-2 p-0" aria-live="polite">
                        <Check ok={checks.longEnough}>At least 8 characters</Check>
                        <Check ok={checks.matches}>Both passwords match</Check>
                    </ul>
                    <SubmitButton loading={loading} loadingLabel="Saving…" disabled={loading || !checks.ready}>
                        Save password
                    </SubmitButton>
                </form>
            </>
        );
    } else if (sentTo) {
        card = (
            <>
                <CardIcon name="mail" tone="blue" />
                <CardHeading title="Check your email">
                    If an account uses <span className="font-bold text-[#141414] [overflow-wrap:anywhere]">{sentTo}</span>, we&apos;ve
                    sent it a reset link. The link expires in about an hour.
                </CardHeading>
                {error ? <FormAlert>{error}</FormAlert> : null}
                <div className="flex flex-col gap-2 rounded-2xl bg-[#f4f4f5] p-4 text-[13px] leading-normal text-[#3f3f46]">
                    <span className="font-bold text-[#141414]">Not there yet?</span>
                    <span>Check spam and promotions for an email from ChewnPour.</span>
                    <span>
                        Wrong address?{' '}
                        <button type="button" onClick={startOver} className="-my-3 inline-flex min-h-11 items-center font-bold text-[#141414] hover:underline">
                            Use a different email
                        </button>
                    </span>
                </div>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                    <button
                        type="button"
                        onClick={handleResend}
                        disabled={cooldown > 0 || loading}
                        aria-live="polite"
                        className="flex h-[50px] shrink-0 sm:flex-1 items-center justify-center rounded-full text-[15px] font-bold text-[#141414] shadow-[inset_0_0_0_1.5px_#e4e4e7] transition-colors hover:bg-[#fafafa] disabled:cursor-not-allowed disabled:text-[#8e8e93] disabled:hover:bg-transparent"
                    >
                        {loading ? 'Sending…' : cooldown > 0 ? `Resend in ${formatCountdown(cooldown)}` : 'Resend link'}
                    </button>
                    <Link
                        to="/login"
                        className="flex h-[50px] shrink-0 sm:flex-1 items-center justify-center rounded-full bg-[#141414] text-[15px] font-bold text-white hover:bg-black"
                    >
                        Back to log in
                    </Link>
                </div>
            </>
        );
    } else {
        card = (
            <>
                <BackToLogIn />
                <CardHeading title="Reset your password">
                    Enter the email you signed up with. We&apos;ll send a link to choose a new password.
                </CardHeading>
                {error ? <FormAlert>{error}</FormAlert> : null}
                <form className="flex flex-col gap-5" onSubmit={handleRequest} noValidate>
                    <AuthField
                        id="reset-email"
                        label="Email"
                        type="email"
                        autoComplete="email"
                        placeholder="student@university.edu"
                        inputRef={emailRef}
                        value={email}
                        error={emailError}
                        onChange={(event) => {
                            setEmail(event.target.value);
                            setEmailError('');
                        }}
                        required
                    />
                    <SubmitButton loading={loading} loadingLabel="Sending…" disabled={loading}>
                        Send reset link
                    </SubmitButton>
                </form>
                <p className="m-0 flex gap-2.5 rounded-2xl bg-[#f4f4f5] p-4 text-[13px] leading-normal text-[#3f3f46]">
                    <AppIcon name="info" className="mt-px shrink-0 text-[16px] text-[#6b6b70]" aria-hidden="true" />
                    <span>
                        Signed up with Google? There&apos;s no password to reset.{' '}
                        <Link to="/login" className="font-bold text-[#141414] hover:underline">Continue with Google</Link> on the log-in page instead.
                    </span>
                </p>
            </>
        );
    }

    return (
        <AuthCardLayout>
            {card}
            <WatermelonToaster position="bottom-center" />
        </AuthCardLayout>
    );
};

export default ResetPassword;
