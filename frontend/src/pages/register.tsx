import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useApi } from '../hooks/useApi';
import { registerUser, verifyRegistration } from '../lib/api';
import { validateEmail, validatePassword } from '../lib/validators';
import EmailVerificationInput from '../components/EmailVerificationInput';
import PasswordStrengthIndicator from '../components/PasswordStrengthIndicator';
import PasswordInput from '../components/PasswordInput';
import styles from '../styles/AuthForm.module.css';

export default function RegisterPage() {
    const router = useRouter();
    const { isLoading } = useApi(registerUser);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showVerification, setShowVerification] = useState(false);
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    const validateForm = () => {
        const errors: Record<string, string> = {};
        const emailError = validateEmail(email);
        if (emailError) errors.email = emailError;
        const passwordError = validatePassword(password);
        if (passwordError) errors.password = passwordError;
        if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
        if (!termsAccepted) errors.terms = 'You must accept the terms of service';
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;
        try {
            await registerUser(email, password, termsAccepted);
            setShowVerification(true);
        } catch (err: any) {
            setFormErrors({ general: err.message || 'Registration failed' });
        }
    };

    const handleVerificationComplete = async (code: string) => {
        try {
            await verifyRegistration(email, code);
            router.push('/login');
        } catch (err: any) {
            setFormErrors({ general: err.message || 'Verification failed' });
        }
    };

    if (showVerification) {
        return (
            <div className={styles.container}>
                <div className={styles.card}>
                    <h1 className={styles.title}>Verify Your Email</h1>
                    <p className={styles.description}>
                        We sent a verification code to {email}. Please enter it below.
                    </p>
                    <EmailVerificationInput
                        email={email}
                        onVerify={handleVerificationComplete}
                        onResend={() => {}}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <h1 className={styles.title}>Create Account</h1>
                {formErrors.general && (
                    <div className={styles.error}>{formErrors.general}</div>
                )}
                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.field}>
                        <label htmlFor="email" className={styles.label}>Email</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className={`${styles.input} ${formErrors.email ? styles.inputError : ''}`}
                            placeholder="you@example.com"
                            required
                        />
                        {formErrors.email && (
                            <span className={styles.fieldError}>{formErrors.email}</span>
                        )}
                    </div>
                    <div className={styles.field}>
                        <label htmlFor="password" className={styles.label}>Password</label>
                        <PasswordInput
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Create a strong password"
                            error={formErrors.password}
                            required
                        />
                        <PasswordStrengthIndicator password={password} />
                        {formErrors.password && (
                            <span className={styles.fieldError}>{formErrors.password}</span>
                        )}
                    </div>
                    <div className={styles.field}>
                        <label htmlFor="confirmPassword" className={styles.label}>Confirm Password</label>
                        <PasswordInput
                            id="confirmPassword"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Repeat your password"
                            error={formErrors.confirmPassword}
                            required
                        />
                        {formErrors.confirmPassword && (
                            <span className={styles.fieldError}>{formErrors.confirmPassword}</span>
                        )}
                    </div>
                    <div className={styles.field}>
                        <label className={styles.checkboxLabel}>
                            <input
                                type="checkbox"
                                checked={termsAccepted}
                                onChange={(e) => setTermsAccepted(e.target.checked)}
                                className={styles.checkbox}
                            />
                            <span>I have read and accept the{' '}
                                <Link href="/terms" className={styles.link}>Terms of Service</Link>
                            </span>
                        </label>
                        {formErrors.terms && (
                            <span className={styles.fieldError}>{formErrors.terms}</span>
                        )}
                    </div>
                    <button
                        type="submit"
                        className={styles.submitButton}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Creating Account...' : 'Create Account'}
                    </button>
                </form>
                <p className={styles.footerText}>
                    Already have an account?{' '}
                    <Link href="/login" className={styles.link}>Log in</Link>
                </p>
            </div>
        </div>
    );
}
