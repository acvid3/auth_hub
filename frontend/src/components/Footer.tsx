import React from 'react';
import styles from './Footer.module.css';

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.inner}>
                <p>&copy; {new Date().getFullYear()} AuthApp. All rights reserved.</p>
            </div>
        </footer>
    );
}
