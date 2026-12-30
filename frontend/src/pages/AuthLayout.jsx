import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import styles from './AuthLayout.module.css';

const content = {
  student: {
    headline: 'Your next opportunity starts here.',
    description: 'Manage your profile, discover placement drives and stay updated through each stage of your career journey.',
    steps: ['Build your professional profile', 'Explore placement opportunities', 'Track your application progress']
  },
  register: {
    headline: 'Start your placement journey.',
    description: 'Create your student account and submit your details for coordinator approval.',
    steps: ['Complete your profile', 'Get verified by your coordinator', 'Access placement opportunities']
  },
  staff: {
    headline: 'Bring your placement team together.',
    description: 'Access your institution’s placement workspace with your authorized staff account.',
    steps: ['Coordinate student verification', 'Manage recruitment workflows', 'Keep placement teams connected']
  }
};

export default function AuthLayout({ mode = 'student', children }) {
  const page = content[mode] || content.student;
  useEffect(() => {
    if (window.scrollY > 0) window.scrollTo(0, 0);
    const previous = document.title;
    document.title = mode === 'staff' ? 'Staff login | PlacePro' : mode === 'register' ? 'Register | PlacePro' : 'Student login | PlacePro';
    return () => { document.title = previous; };
  }, [mode]);
  return (
    <div className={`${styles.auth} ${mode === 'register' ? styles.registration : ''}`}>
      <header className={styles.header}>
        <Link to="/" className={styles.brand} aria-label="PlacePro home"><span className={styles.mark} aria-hidden="true"><i/><i/><i/></span><span>Place<strong>Pro</strong></span></Link>
        <div className={styles.headerLinks}>
          <Link to="/">← Back to home</Link>
          <a href="mailto:hiteshkhutela@gmail.com">Need help?</a>
        </div>
      </header>
      <main className={styles.main}>
        <aside className={styles.aside}>
          <div className={styles.asideContent}>
            <h2>{page.headline}</h2>
            <p>{page.description}</p>
            <div className={styles.journey}>
              {page.steps.map((step, i) => <div className={styles.journeyRow} key={step}><span className={styles.journeyNumber}>{String(i + 1).padStart(2, '0')}</span><span>{step}</span></div>)}
            </div>
          </div>
          <div className={styles.orbit} aria-hidden="true"/><div className={styles.orbit2} aria-hidden="true"/>
          <div className={styles.asideFoot}>PlacePro · Campus placement management</div>
        </aside>
        <section className={styles.content} aria-label={mode === 'staff' ? 'Staff access' : 'Student access'}>
          <div className={styles.formArea}>{children}</div>
          <div className={styles.switcher}>
            {mode === 'staff' ? <>Are you a student? <Link to="/student-login">Student login →</Link></> : <>University staff? <Link to="/admin">Login as staff →</Link></>}
          </div>
        </section>
      </main>
      <footer className={styles.footer}><span>© {new Date().getFullYear()} PlacePro</span><Link to="/#help">Help &amp; FAQ</Link></footer>
    </div>
  );
}
