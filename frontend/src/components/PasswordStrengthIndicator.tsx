import React from 'react'
import styles from './PasswordStrengthIndicator.module.css'

interface PasswordStrengthIndicatorProps {
    password: string
}

const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({ password }) => {
    const getStrength = (): { label: string; score: number } => {
        if (!password) return { label: '', score: 0 }

        let score = 0
        if (password.length >= 8) score++
        if (password.length >= 12) score++
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
        if (/\d/.test(password)) score++
        if (/[^a-zA-Z0-9]/.test(password)) score++

        if (score <= 1) return { label: 'Weak', score: 1 }
        if (score <= 3) return { label: 'Medium', score: 2 }
        return { label: 'Strong', score: 3 }
    }

    const { label, score } = getStrength()

    if (!label) return null

    return (
        <div className={styles.container}>
            <div className={styles.bar}>
                <div
                    className={`${styles.fill} ${styles[`level${score}`]}`}
                    style={{ width: `${(score / 3) * 100}%` }}
                />
            </div>
            <span className={`${styles.label} ${styles[`level${score}`]}`}>{label}</span>
        </div>
    )
}

export default PasswordStrengthIndicator
