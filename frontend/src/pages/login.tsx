import { useState, useEffect, useContext } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useApi } from '../hooks/useApi';
import { loginUser, verifyLoginCode, getProfile } from '../lib/api';
import { AuthContext } from '../context/AuthContext';
import { validateEmail } from '../lib/validators';
import PasswordInput from '../components/PasswordInput';
import EmailVerificationInput from '../components/EmailVerificationInput';
import styles from '../styles/AuthForm.module.css';

export default function LoginPage() {
    const router = useRouter();
    const auth = useContext(AuthContext);
    const { isLoading, error } = useApi(loginUser);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showVerification, setShowVerification] = useState(false);
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (!auth.state.isLoading && auth.state.user) {
            router.push('/profile');
        }
    }, [auth.state.user, auth.state.isLoading, router]);

    const validateForm = () => {
        const errors: Record<string, string> = {};
        const emailError = validateEmail(email);
        if (emailError) errors.email = emailError;
        if (!password) errors.password = 'Password is required';
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;
        try {
            await loginUser(email, password);
            setShowVerification(true);
        } catch (err: any) {
            setFormErrors({ general: err.message || 'Login failed' });
        }
    };

    const handleVerificationComplete = async (code: string) => {
        try {
            const tokens = await verifyLoginCode(email, code);
            const user = await getProfile();
            auth.login(tokens.access_token, user);
        } catch (err: any) {
            setFormErrors({ general: err.message || 'Verification failed' });
        }
    };

    if (showVerification) {
        return (
            <div className={styles.container}>
                <div className={styles.card}>
                    <h1 className={styles.title}>Two-Factor Verification</h1>
                    <p className={styles.description}>
                        We sent a verification code to {email}. Please enter it below to complete login.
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
                <h1 className={styles.title}>Welcome Back</h1>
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
                            placeholder="Enter your password"
                            error={formErrors.password}
                            required
                        />
                        {formErrors.password && (
                            <span className={styles.fieldError}>{formErrors.password}</span>
                        )}
                    </div>
                    <button
                        type="submit"
                        className={styles.submitButton}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Logging in...' : 'Log In'}
                    </button>
                </form>
                <div className={styles.links}>
                    <Link href="/forgot-password" className={styles.link}>Forgot Password?</Link>
                    <Link href="/register" className={styles.link}>Create Account</Link>
                </div>
            </div>
        </div>
    );
}
