import React, { useState, useEffect, useCallback } from 'react';
import styles from './EmailVerificationInput.module.css';

interface EmailVerificationInputProps {
    onVerify: (code: string) => void;
    onResend: () => void;
    email?: string;
    cooldownSeconds?: number;
}

const EmailVerificationInput: React.FC<EmailVerificationInputProps> = ({
    onVerify,
    onResend,
    email,
    cooldownSeconds = 60,
}) => {
    const [code, setCode] = useState('');
    const [cooldown, setCooldown] = useState(0);

    useEffect(() => {
        if (cooldown > 0) {
            const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [cooldown]);

    const handleResend = useCallback(() => {
        if (cooldown === 0) {
            onResend();
            setCooldown(cooldownSeconds);
        }
    }, [cooldown, cooldownSeconds, onResend]);

    const handleVerify = useCallback(() => {
        if (code.length > 0) {
            onVerify(code);
        }
    }, [code, onVerify]);

    return (
        <div className={styles.container}>
            {email && <p className={styles.emailLabel}>Verification code sent to {email}</p>}
            <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter verification code"
                className={styles.input}
            />
            <button onClick={handleVerify} className={styles.verifyButton}>
                Verify
            </button>
            <button
                onClick={handleResend}
                disabled={cooldown > 0}
                className={styles.resendButton}
            >
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
            </button>
        </div>
    );
};

export default EmailVerificationInput;
