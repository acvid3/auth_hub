import { useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../hooks/useAuth';
import EmailVerificationInput from '../components/EmailVerificationInput';
import styles from '../styles/Verify.module.css';

export default function VerifyRegistrationPage() {
    const router = useRouter();
    const { user } = useAuth();
    const [email, setEmail] = useState(user?.email || '');

    const handleVerificationComplete = () => {
        router.push('/login');
    };

    if (!user) {
        return (
            <div className={styles.container}>
                <div className={styles.card}>
                    <h1 className={styles.title}>Verification Required</h1>
                    <p className={styles.description}>
                        Please register first before verifying your email.
                    </p>
                    <button
                        onClick={() => router.push('/register')}
                        className={styles.button}
                    >
                        Go to Register
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <h1 className={styles.title}>Verify Your Email</h1>
                <p className={styles.description}>
                    We sent a verification code to {email}. Please enter it below to activate your account.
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
