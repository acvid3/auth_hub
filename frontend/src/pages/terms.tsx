import Link from 'next/link';
import styles from '../styles/Terms.module.css';

export default function TermsPage() {
    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <h1 className={styles.title}>Terms of Service</h1>
                <div className={styles.content}>
                    <section className={styles.section}>
                        <h2 className={styles.sectionTitle}>1. Acceptance of Terms</h2>
                        <p className={styles.text}>
                            By accessing or using this application, you agree to be bound by these Terms of Service.
                            If you do not agree, please do not use the service.
                        </p>
                    </section>
                    <section className={styles.section}>
                        <h2 className={styles.sectionTitle}>2. User Responsibilities</h2>
                        <p className={styles.text}>
                            You are responsible for maintaining the confidentiality of your account credentials
                            and for all activities that occur under your account.
                        </p>
                    </section>
                    <section className={styles.section}>
                        <h2 className={styles.sectionTitle}>3. Privacy</h2>
                        <p className={styles.text}>
                            We respect your privacy. Please review our Privacy Policy to understand how we
                            collect, use, and protect your personal information.
                        </p>
                    </section>
                    <section className={styles.section}>
                        <h2 className={styles.sectionTitle}>4. Prohibited Activities</h2>
                        <p className={styles.text}>
                            You agree not to use the service for any unlawful purpose or in violation of any
                            applicable laws or regulations.
                        </p>
                    </section>
                    <section className={styles.section}>
                        <h2 className={styles.sectionTitle}>5. Limitation of Liability</h2>
                        <p className={styles.text}>
                            We shall not be liable for any indirect, incidental, special, or consequential damages
                            arising from your use of the service.
                        </p>
                    </section>
                    <section className={styles.section}>
                        <h2 className={styles.sectionTitle}>6. Changes to Terms</h2>
                        <p className={styles.text}>
                            We reserve the right to modify these terms at any time. Continued use of the service
                            after changes constitutes acceptance of the new terms.
                        </p>
                    </section>
                </div>
                <div className={styles.footer}>
                    <Link href="/register" className={styles.link}>Back to Registration</Link>
                </div>
            </div>
        </div>
    );
}
