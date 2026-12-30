import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './LandingPage.module.css';

const nav = [
  ['Home', 'home'], ['Features', 'features'],
  ['How it works', 'how-it-works'], ['Solutions', 'solutions'], ['About', 'about'], ['Help & FAQ', 'help']
];

const SUPPORT_EMAIL = 'hiteshkhutela@gmail.com';
// Add your photo to frontend/public/founder.jpg, then set this to '/founder.jpg'.
const FOUNDER_PHOTO = '';

const solutions = [
  { icon: 'profile', color: 'blue', title: 'For students', text: 'Take ownership of your career journey.', points: ['Build your profile and CV', 'Discover eligible drives', 'Track applications and outcomes'], action: 'Explore student portal', to: '/student-login' },
  { icon: 'briefcase', color: 'teal', title: 'For placement teams', text: 'Manage recruitment workflows in one workspace.', points: ['Publish opportunities and drives', 'Review applicants and round results', 'Coordinate updates with students'], action: 'Staff portal', to: '/admin' },
  { icon: 'shield', color: 'purple', title: 'For institutions', text: 'Connect departments with a structured placement workflow.', points: ['Role-based access for university staff', 'Student verification and oversight', 'Institution-specific setup and data'], action: 'Discuss implementation', email: true }
];

const faqs = [
  ['Who is PlacePro designed for?', 'PlacePro is designed for universities and colleges, their students, placement officers, coordinators and administrative teams. Each institution can configure its departments, courses and placement processes for its deployment.'],
  ['How do I register as a student?', 'Choose Register, complete your personal and academic details, and submit the form. Your placement coordinator reviews your registration before you can sign in.'],
  ['When can I start applying for drives?', 'After your student account is approved, sign in, complete the required profile and CV information, and check the eligibility criteria for the available placement drives.'],
  ['How do staff members access PlacePro?', 'Use Login as staff and sign in with an authorized institutional Google account. Staff access is assigned by the administrator for your institution.'],
  ['I forgot my password. What should I do?', 'On the student login screen, select Forgot password and follow the email or roll-number verification steps to reset your password.'],
  ['Can my college or university implement PlacePro?', 'Yes, PlacePro is intended to be adaptable to different institutions. Deployment, institutional configuration and data setup should be planned with your placement team. Contact the developer to discuss implementation.'],
  ['Where can I report an issue or suggest a feature?', 'Email the developer using the support link below. Include a brief description of the issue and any relevant error message, but never include passwords or confidential student information.']
];

const features = [
  { icon: 'profile', color: 'blue', title: 'Student onboarding', description: 'Register your university profile and submit it for coordinator verification.' },
  { icon: 'document', color: 'purple', title: 'CV builder', description: 'Create and maintain a professional CV with your education, skills, projects and experience.' },
  { icon: 'briefcase', color: 'teal', title: 'Placement drives', description: 'Explore opportunities, check eligibility and apply for campus placement drives.' },
  { icon: 'track', color: 'orange', title: 'Application tracking', description: 'Follow your applications, selection rounds and placement results from one place.' },
  { icon: 'bell', color: 'blue', title: 'Placement updates', description: 'Stay informed about important announcements and changes to your placement journey.' },
  { icon: 'shield', color: 'purple', title: 'Staff management', description: 'Separate portals for placement officers, coordinators, chairpersons, deans and administrators.' }
];

const steps = [
  ['01', 'Create your account', 'Register with your student details to start your profile.'],
  ['02', 'Get verified', 'Your coordinator reviews the registration before access is granted.'],
  ['03', 'Prepare & apply', 'Build your CV, complete your profile and explore eligible drives.'],
  ['04', 'Track your progress', 'Follow application updates, round results and offer information.']
];

function Glyph({ name, className = '' }) {
  return <span aria-hidden="true" className={`${styles.glyph} ${styles[name] || ''} ${className}`}><i /></span>;
}

function Brand() {
  return <a className={styles.brand} href="#home" aria-label="PlacePro home">
    <span className={styles.brandMark} aria-hidden="true"><i/><i/><i/></span>
    <span>Place<span className={styles.brandAccent}>Pro</span></span>
  </a>;
}

function DashboardPreview() {
  return <div className={styles.previewWrap} aria-label="Illustrative preview of a student's placement journey">
    <div className={styles.previewOrb}/>
    <div className={styles.preview}>
      <div className={styles.previewTop}>
        <div className={styles.previewDots}><i/><i/><i/></div>
        <span>Student dashboard</span><span className={styles.previewLabel}>PREVIEW</span>
      </div>
      <div className={styles.previewBody}>
        <aside className={styles.previewSidebar} aria-hidden="true">
          <div className={styles.miniBrand}>P<span>ro</span></div>
          <div className={styles.sidebarActive}><Glyph name="grid"/> Overview</div>
          <div><Glyph name="profile"/> Profile</div>
          <div><Glyph name="document"/> My CV</div>
          <div><Glyph name="briefcase"/> Drives</div>
          <div><Glyph name="bell"/> Updates</div>
        </aside>
        <div className={styles.previewContent}>
          <div className={styles.previewWelcome}><span>YOUR PLACEMENT JOURNEY</span><h3>You're ready to take<br/>the next step.</h3><div className={styles.previewCircle}>↗</div></div>
          <div className={styles.previewMetrics}>
            <div><span className={styles.miniIcon}><Glyph name="profile"/></span><small>Profile</small><strong>Verified</strong></div>
            <div><span className={`${styles.miniIcon} ${styles.miniPurple}`}><Glyph name="document"/></span><small>CV</small><strong>Created</strong></div>
            <div><span className={`${styles.miniIcon} ${styles.miniGreen}`}><Glyph name="briefcase"/></span><small>Applications</small><strong>In progress</strong></div>
          </div>
          <div className={styles.previewList}>
            <div className={styles.listHeading}><strong>Application journey</strong><span>Track status</span></div>
            {[
              ['Application submitted', 'Completed', 'done'],
              ['Eligibility review', 'Reviewed', 'done'],
              ['Selection round', 'Upcoming', 'pending']
            ].map(([title, status, type]) => <div className={styles.previewRow} key={title}>
              <span className={`${styles.statusDot} ${styles[type]}`}>{type === 'done' ? '✓' : '•'}</span>
              <span>{title}</span><small className={styles[type]}>{status}</small>
            </div>)}
          </div>
        </div>
      </div>
    </div>
    <div className={`${styles.floatCard} ${styles.floatVerified}`} aria-hidden="true"><span className={styles.floatCheck}>✓</span><div><strong>Profile verified</strong><small>Ready for opportunities</small></div></div>
    <div className={`${styles.floatCard} ${styles.floatUpdate}`} aria-hidden="true"><span className={styles.floatBell}><Glyph name="bell"/></span><div><strong>Never miss an update</strong><small>Stay placement-ready</small></div></div>
  </div>;
}

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('home');

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'PlacePro | Campus Placement Management';
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'auto' });
    else requestAnimationFrame(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView());
    const sections = nav.map(([, id]) => document.getElementById(id)).filter(Boolean);
    if (!('IntersectionObserver' in window)) return () => { document.title = previousTitle; };
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
    }, { rootMargin: '-25% 0px -50% 0px' });
    sections.forEach(section => observer.observe(section));

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add(styles.revealed);
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    if (!reduced) document.querySelectorAll('[data-placepro-reveal]').forEach(el => {
      el.classList.add(styles.reveal);
      revealObserver.observe(el);
    });
    return () => { observer.disconnect(); revealObserver.disconnect(); document.title = previousTitle; };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function close(e) { if (e.key === 'Escape') setMenuOpen(false); }
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [menuOpen]);

  return (
    <div className={styles.landing}>
      <a href="#main-content" className={styles.skip}>Skip to content</a>
      <header className={styles.header}>
        <div className={`${styles.container} ${styles.headerInner}`}>
          <Brand/>
          <button className={styles.menuButton} type="button" aria-controls="placepro-menu" aria-expanded={menuOpen} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen(v => !v)}><span/><span/><span/></button>
          <div id="placepro-menu" className={`${styles.menu} ${menuOpen ? styles.menuOpen : ''}`}>
            <nav className={styles.nav} aria-label="Main navigation">
              {nav.map(([label, id]) => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined} className={active === id ? styles.activeNav : ''} onClick={() => { setActive(id); setMenuOpen(false); }}>{label}</a>)}
            </nav>
            <div className={styles.headerActions}>
              <Link className={styles.headerLogin} to="/student-login" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link className={`${styles.button} ${styles.primary} ${styles.navRegister}`} to="/register" onClick={() => setMenuOpen(false)}>Register <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </div>
      </header>
      <main id="main-content">
        <section className={styles.hero} id="home">
          <div className={`${styles.container} ${styles.heroGrid}`}>
            <div className={styles.heroCopy}>
              <div className={styles.university}><span className={styles.universityDot}/> Placement management for higher education</div>
              <h1>Campus placements,<br/><span>made simpler.</span></h1>
              <p>Bring students, placement teams and university staff together in one platform. Manage profiles, recruitment drives and every step from application to offer.</p>
              <div className={styles.heroActions}>
                <Link className={`${styles.button} ${styles.primary}`} to="/register">Get started <span aria-hidden="true">→</span></Link>
                <Link className={`${styles.button} ${styles.secondary}`} to="/student-login">Student login <span aria-hidden="true">→</span></Link>
              </div>
              <Link className={styles.staffLink} to="/admin"><Glyph name="shield"/> Login as staff <span aria-hidden="true">→</span></Link>
            </div>
            <DashboardPreview/>
          </div>
        </section>

        <div className={styles.audienceBar}><div className={`${styles.container} ${styles.audienceInner}`}><span>One connected placement ecosystem</span><div><Glyph name="profile"/> Students</div><div><Glyph name="briefcase"/> Placement Officers</div><div><Glyph name="shield"/> University Staff</div></div></div>

        <section className={`${styles.section} ${styles.featuresSection}`} id="features">
          <div className={styles.container}>
            <div className={styles.sectionHeading} data-placepro-reveal>
              <span className={styles.eyebrow}>What you can do</span><h2>Everything your placement<br className={styles.desktopBreak}/> journey needs.</h2><p>From the first registration to your next career opportunity, keep the entire process organized in one platform.</p>
            </div>
            <div className={styles.featureGrid}>
              {features.map(({ icon, color, title, description }) => <article className={styles.featureCard} key={title} data-placepro-reveal>
                <span className={`${styles.featureIcon} ${styles[color]}`}><Glyph name={icon}/></span><h3>{title}</h3><p>{description}</p>
              </article>)}
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.workflow}`} id="how-it-works">
          <div className={styles.container}>
            <div className={styles.workflowHeading} data-placepro-reveal>
              <div><span className={styles.eyebrow}>How it works</span><h2>Your journey starts here.</h2></div>
              <p>Four simple steps to get started with campus placements, from registration to selection updates.</p>
            </div>
            <div className={styles.stepGrid}>
              {steps.map(([number, title, description]) => <article key={number} className={styles.step} data-placepro-reveal><div className={styles.stepNumber}>{number}</div><h3>{title}</h3><p>{description}</p></article>)}
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.solutionsSection}`} id="solutions">
          <div className={styles.container}>
            <div className={styles.solutionsHeading} data-placepro-reveal>
              <span className={styles.eyebrow}>Solutions</span><h2>One platform. Built for every placement role.</h2><p>Give each participant the tools they need, without losing sight of the bigger picture.</p>
            </div>
            <div className={styles.solutionGrid}>
              {solutions.map(({icon, color, title, text, points, action, to, email}) => <article className={styles.solutionCard} key={title} data-placepro-reveal>
                <span className={`${styles.featureIcon} ${styles[color]}`}><Glyph name={icon}/></span>
                <h3>{title}</h3><p>{text}</p>
                <ul>{points.map(point => <li key={point}><span aria-hidden="true">✓</span>{point}</li>)}</ul>
                {email ? <a href={`mailto:${SUPPORT_EMAIL}?subject=PlacePro%20implementation`}>{action} <span aria-hidden="true">→</span></a> : <Link to={to}>{action} <span aria-hidden="true">→</span></Link>}
              </article>)}
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.aboutSection}`} id="about">
          <div className={`${styles.container} ${styles.aboutGrid}`}>
            <div className={styles.aboutArt} data-placepro-reveal>
              <div className={styles.aboutOrbit} aria-hidden="true"/>
              <div className={styles.aboutCenter}><span className={styles.brandMark}><i/><i/><i/></span><strong>PlacePro</strong><small>One placement ecosystem</small></div>
              <div className={`${styles.aboutNode} ${styles.node1}`}><Glyph name="profile"/><span>Students</span></div>
              <div className={`${styles.aboutNode} ${styles.node2}`}><Glyph name="briefcase"/><span>Placement team</span></div>
              <div className={`${styles.aboutNode} ${styles.node3}`}><Glyph name="shield"/><span>Coordinators<br/>&amp; university staff</span></div>
            </div>
            <div className={styles.aboutCopy} data-placepro-reveal>
              <span className={styles.eyebrow}>About PlacePro</span><h2>A better placement experience for every institution.</h2><p>PlacePro is an adaptable campus placement management system designed for universities and colleges. It connects student onboarding, verification, recruitment and placement coordination in one digital workspace.</p>
              <ul className={styles.aboutChecks}><li><span>✓</span> Designed for colleges and universities of different sizes</li><li><span>✓</span> Clear verification and application workflows</li><li><span>✓</span> Separate role-based access to existing dashboards</li></ul>
            </div>
          </div>
        </section>

        <section className={styles.creatorSection} aria-labelledby="creator-heading">
          <div className={`${styles.container} ${styles.creator}`} data-placepro-reveal>
            <div className={styles.creatorPhoto}>
              {FOUNDER_PHOTO ? <img src={FOUNDER_PHOTO} alt="Hitesh Khutela" onError={e => { e.currentTarget.style.display = 'none'; }}/> : null}
              <span aria-hidden="true">HK</span>
            </div>
            <div className={styles.creatorCopy}><span className={styles.eyebrow}>Behind PlacePro</span><h2 id="creator-heading">Meet Hitesh Khutela.</h2><strong>Creator &amp; Developer</strong><p>I built PlacePro to simplify the campus placement process and make it easier for students and institutions to stay connected throughout recruitment.</p><a href={`mailto:${SUPPORT_EMAIL}`}>Get in touch <span aria-hidden="true">→</span></a></div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.helpSection}`} id="help">
          <div className={`${styles.container} ${styles.helpGrid}`}>
            <div className={styles.helpIntro} data-placepro-reveal>
              <span className={styles.eyebrow}>Help &amp; FAQ</span><h2>How can we help?</h2><p>Find answers about student access, placements and implementing PlacePro at your institution.</p>
              <div className={styles.contactCard}><span className={`${styles.featureIcon} ${styles.blue}`}><Glyph name="bell"/></span><h3>Still have a question?</h3><p>For technical support, feedback or institutional enquiries, contact the developer.</p><a href={`mailto:${SUPPORT_EMAIL}?subject=PlacePro%20support`}>{SUPPORT_EMAIL} <span aria-hidden="true">↗</span></a></div>
            </div>
            <div className={styles.faqList} data-placepro-reveal>{faqs.map(([question, answer]) => <details className={styles.faqItem} key={question}><summary>{question}<span aria-hidden="true" className={styles.faqToggle}/></summary><p>{answer}</p></details>)}</div>
          </div>
        </section>

        <section className={styles.ctaSection}>
          <div className={`${styles.container} ${styles.cta}`}>
            <div><h2>Ready for your next opportunity?</h2><p>Start your placement journey with PlacePro today.</p></div>
            <div className={styles.ctaActions}><Link className={`${styles.button} ${styles.ctaPrimary}`} to="/register">Create account <span aria-hidden="true">→</span></Link><Link className={styles.ctaLogin} to="/student-login">Already registered? Log in →</Link></div>
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        <div className={`${styles.container} ${styles.footerTop}`}><div><Brand/><p>Connecting education with opportunity.</p></div><nav aria-label="Footer navigation">{nav.slice(1).map(([label, id]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav><div className={styles.footerStaff}><Link to="/admin">Staff login →</Link><Link to="/student-login">Student login →</Link><a href={`mailto:${SUPPORT_EMAIL}`}>Contact support ↗</a></div></div>
        <div className={`${styles.container} ${styles.footerBottom}`}><span>© {new Date().getFullYear()} PlacePro. All rights reserved.</span><a href="#home">Back to top ↑</a></div>
      </footer>
    </div>
  );
}
