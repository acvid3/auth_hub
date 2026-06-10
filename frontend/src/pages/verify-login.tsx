import { useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../hooks/useAuth';
import EmailVerificationInput from '../components/EmailVerificationInput';
import styles from '../styles/Verify.module.css';

export default function VerifyLoginPage() {
    const router = useRouter();
    const { user } = useAuth();
    const [email, setEmail] = useState(user?.email || '');

    const handleVerificationComplete = () => {
        router.push('/profile');
    };

    if (!user) {
        return (
            <div className={styles.container}>
                <div className={styles.card}>
                    <h1 className={styles.title}>Verification Required</h1>
                    <p className={styles.description}>
                        Please log in first to verify your identity.
                    </p>
                    <button
                        onClick={() => router.push('/login')}
                        className={styles.button}
                    >
                        Go to Login
                    </button>
                </div>
            </div>
        );
    }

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
