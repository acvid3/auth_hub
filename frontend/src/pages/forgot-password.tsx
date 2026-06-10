import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { apiRequest } from '../lib/api';
import { validateEmail } from '../lib/validators';
import PasswordInput from '../components/PasswordInput';
import styles from '../styles/AuthForm.module.css';

export default function ForgotPasswordPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState<'email' | 'code'>('email');
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    const handleSendCode = async (e: React.FormEvent) => {
        e.preventDefault();
        const emailError = validateEmail(email);
        if (emailError) {
            setFormErrors({ email: emailError });
            return;
        }
        setFormErrors({});
        setLoading(true);
        try {
            await apiRequest('/api/auth/forgot-password', {
                method: 'POST',
                body: JSON.stringify({ email }),
            });
            setStep('code');
        } catch (err: any) {
            setFormErrors({ general: err.message || 'Failed to send code' });
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!code || !newPassword) {
            setFormErrors({ general: 'Please fill in all fields' });
            return;
        }
        setFormErrors({});
        setLoading(true);
        try {
            await apiRequest('/api/auth/reset-password', {
                method: 'POST',
                body: JSON.stringify({ email, code, new_password: newPassword }),
            });
            router.push('/login');
        } catch (err: any) {
            setFormErrors({ general: err.message || 'Failed to reset password' });
        } finally {
            setLoading(false);
        }
    };

    if (step === 'code') {
        return (
            <div className={styles.container}>
                <div className={styles.card}>
                    <h1 className={styles.title}>Reset Password</h1>
                    <p className={styles.description}>
                        Enter the code sent to {email} and your new password.
                    </p>
                    {formErrors.general && (
                        <div className={styles.error}>{formErrors.general}</div>
                    )}
                    <form onSubmit={handleResetPassword} className={styles.form}>
                        <div className={styles.field}>
                            <label htmlFor="code" className={styles.label}>Verification Code</label>
                            <input
                                id="code"
                                type="text"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                className={styles.input}
                                placeholder="Enter code from email"
                                required
                            />
                        </div>
                        <div className={styles.field}>
                            <label htmlFor="newPassword" className={styles.label}>New Password</label>
                            <PasswordInput
                                id="newPassword"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Enter new password"
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className={styles.submitButton}
                            disabled={loading}
                        >
                            {loading ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </form>
                    <p className={styles.footerText}>
                        <Link href="/login" className={styles.link}>Back to Login</Link>
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <h1 className={styles.title}>Forgot Password</h1>
                {formErrors.general && (
                    <div className={styles.error}>{formErrors.general}</div>
                )}
                <form onSubmit={handleSendCode} className={styles.form}>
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
                    <button
                        type="submit"
                        className={styles.submitButton}
                        disabled={loading}
                    >
                        {loading ? 'Sending...' : 'Send Reset Code'}
                    </button>
                </form>
                <p className={styles.footerText}>
                    Remember your password?{' '}
                    <Link href="/login" className={styles.link}>Log in</Link>
                </p>
            </div>
        </div>
    );
}
