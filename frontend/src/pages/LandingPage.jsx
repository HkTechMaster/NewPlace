import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './LandingPage.module.css';

const nav = [
  ['Home', 'home'], ['Features', 'features'],
  ['How it works', 'how-it-works'], ['Solutions', 'solutions'], ['About', 'about'], ['Help & FAQ', 'help']
];

const SUPPORT_EMAIL = 'hiteshkhutela@gmail.com';
// Add your photo to frontend/public/founder.jpg, then set this to '/founder.jpg'.
const FOUNDER_PHOTO = '/founder.jpg';

const solutions = [
  {
    icon: 'profile', color: 'blue', title: 'For students',
    text: 'Maintain one verified profile instead of repeatedly submitting the same details.',
    points: ['Register and update your academic details', 'Create your professional resume', 'View published drives and track applications'],
    action: 'Explore student portal', to: '/student-login'
  },
  {
    icon: 'briefcase', color: 'teal', title: 'For placement officers',
    text: 'Manage placement-related student information and activities in one workspace.',
    points: ['Access verified student records', 'Publish drives and review applications', 'Coordinate updates and track selection results'],
    action: 'Placement officer login', to: '/admin'
  },
  {
    icon: 'shield', color: 'purple', title: 'For university staff',
    text: 'Connect coordinators, faculty members and administrators through role-based workflows.',
    points: ['Review and verify student registrations', 'Organize records across departments', 'Coordinate with the placement office'],
    action: 'Staff portal', to: '/admin'
  }
];

const faqs = [
  ['What is PlacePro?', 'PlacePro is a campus placement management system. It replaces scattered student records and repetitive manual data collection with a shared digital workspace for students, coordinators, university staff and placement officers.'],
  ['Does PlacePro provide jobs or guarantee placements?', 'No. PlacePro helps institutions organize verified student records, resumes, campus drives and application activity. Opportunities are published and managed by the institution’s placement team; PlacePro does not recruit students or guarantee job offers.'],
  ['How do I register as a student?', 'Choose Register, complete your personal and academic details, and submit the form. Your placement coordinator reviews your registration before you can sign in.'],
  ['Can students create a professional resume?', 'Yes. Approved students can use the existing CV builder to organize their education, skills, projects and experience into a professional resume.'],
  ['How can I view or track placement drives?', 'After your student account is approved, sign in, complete the required profile and CV information, and check the placement drives published by your institution. You can follow your application status, selection rounds and available results.'],
  ['How do staff members access PlacePro?', 'Use Login as staff and sign in with an authorized institutional Google account. Staff access is assigned by the administrator for your institution.'],
  ['I forgot my password. What should I do?', 'On the student login screen, select Forgot password and follow the email or roll-number verification steps to reset your password.'],
  ['Can my college or university implement PlacePro?', 'PlacePro is designed to be adaptable to different institutions. Each deployment can be configured with institution-specific courses, departments, staff accounts and placement data. Contact the developer to discuss implementation.'],
  ['Where can I report an issue or suggest a feature?', 'Email the developer using the support link below. Include a brief description of the issue and any relevant error message, but never include passwords or confidential student information.']
];

const features = [
  { icon: 'profile', color: 'blue', title: 'Digital student data collection', description: 'Collect personal, academic and placement-related student details online instead of relying on repeated forms and scattered records.' },
  { icon: 'shield', color: 'teal', title: 'Verified student records', description: 'Coordinator review and approval help the placement office maintain an organized record of verified students.' },
  { icon: 'document', color: 'purple', title: 'Professional resume builder', description: 'Create and maintain a resume with education, skills, projects, experience and achievements.' },
  { icon: 'briefcase', color: 'blue', title: 'Centralized placement drives', description: 'Placement officers publish drive details and eligibility information so students can view relevant opportunities in one place.' },
  { icon: 'track', color: 'orange', title: 'Application tracking', description: 'Follow your applications, selection rounds and published placement results from one place.' },
  { icon: 'shield', color: 'purple', title: 'Staff management', description: 'Separate role-based portals for placement officers, coordinators, chairpersons, deans and administrators to review records and coordinate with students.' }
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
  return <div className={styles.previewWrap} aria-label="Illustrative preview of the student workspace">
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
          <div className={styles.previewWelcome}><span>STUDENT WORKSPACE</span><h3>Your profile &amp;<br/>placement activity</h3><div className={styles.previewCircle}>↗</div></div>
          <div className={styles.previewMetrics}>
            <div><span className={styles.miniIcon}><Glyph name="profile"/></span><small>Profile</small><strong>Verified</strong></div>
            <div><span className={`${styles.miniIcon} ${styles.miniPurple}`}><Glyph name="document"/></span><small>Resume</small><strong>Created</strong></div>
            <div><span className={`${styles.miniIcon} ${styles.miniGreen}`}><Glyph name="briefcase"/></span><small>Applications</small><strong>In progress</strong></div>
          </div>
          <div className={styles.previewList}>
            <div className={styles.listHeading}><strong>Drive application status</strong><span>Track activity</span></div>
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
    <div className={`${styles.floatCard} ${styles.floatVerified}`} aria-hidden="true"><span className={styles.floatCheck}>✓</span><div><strong>Profile verified</strong><small>Coordinator approved</small></div></div>
    <div className={`${styles.floatCard} ${styles.floatUpdate}`} aria-hidden="true"><span className={styles.floatBell}><Glyph name="bell"/></span><div><strong>Drive updates</strong><small>Placement office notices</small></div></div>
  </div>;
}

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('home');
  const navLock = useRef(null);

  function selectSection(id) {
    navLock.current = { id, until: Date.now() + 1200 };
    setActive(id);
    setMenuOpen(false);
  }

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'PlacePro | Campus Placement Management';
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'auto' });
    else requestAnimationFrame(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView());
    const sections = nav.map(([, id]) => document.getElementById(id)).filter(Boolean);
    let frame = 0;
    function syncFromScroll() {
      frame = 0;
      const lock = navLock.current;
      if (lock && Date.now() < lock.until) return;
      navLock.current = null;
      const offset = (document.querySelector('header')?.getBoundingClientRect().height || 76) + 42;
      let current = sections[0]?.id || 'home';
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= offset) current = section.id;
      }
      setActive(current);
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(syncFromScroll);
    }
    function onHashChange() {
      const id = window.location.hash.slice(1);
      if (sections.some(section => section.id === id)) {
        navLock.current = { id, until: Date.now() + 1200 };
        setActive(id);
      }
    }
    onHashChange();
    if (!window.location.hash) syncFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', onHashChange);
    const cleanupNavigation = () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', onHashChange);
      if (frame) cancelAnimationFrame(frame);
      document.title = previousTitle;
    };
    if (!('IntersectionObserver' in window)) return cleanupNavigation;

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
    return () => { revealObserver.disconnect(); cleanupNavigation(); };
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
              {nav.map(([label, id]) => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined} className={active === id ? styles.activeNav : ''} onClick={() => selectSection(id)}>{label}</a>)}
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
              <div className={styles.university}><span className={styles.universityDot}/> University placement management system</div>
              <h1><span className={styles.heroLine}>From campus{' '}</span><span className={styles.heroLine}>to <em>career.</em>{' '}</span><span className={styles.heroLastLine}>All in one place.</span></h1>
              <p>Replace manual student data collection and scattered records with one connected workspace. Manage verified student profiles, professional resumes, campus drives and placement coordination.</p>
              <div className={styles.heroActions}>
                <Link className={`${styles.button} ${styles.primary}`} to="/register">Register as student <span aria-hidden="true">→</span></Link>
                <Link className={`${styles.button} ${styles.secondary}`} to="/student-login">Student login <span aria-hidden="true">→</span></Link>
              </div>
              <Link className={styles.staffLink} to="/admin"><Glyph name="shield"/> Login as staff <span aria-hidden="true">→</span></Link>
            </div>
            <DashboardPreview/>
          </div>
        </section>

        <div className={styles.audienceBar}><div className={`${styles.container} ${styles.audienceInner}`}><span>Built to connect</span><div><Glyph name="profile"/> Students</div><div><Glyph name="briefcase"/> Placement Officers</div><div><Glyph name="shield"/> University Staff</div></div></div>

        <section className={`${styles.section} ${styles.featuresSection}`} id="features">
          <div className={styles.container}>
            <div className={styles.sectionHeading} data-placepro-reveal>
              <span className={styles.eyebrow}>Features</span><h2>Less manual work. More organized placement records.</h2><p>Replace fragmented spreadsheets, repeated forms and disconnected communication with a structured digital workflow.</p>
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
              <span className={styles.eyebrow}>Solutions</span><h2>One workspace for everyone involved in placements.</h2><p>Students, placement officers and university staff work through their own role-based portals while sharing one organized placement workflow.</p>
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
              <div className={styles.aboutCenter}><span className={styles.brandMark}><i/><i/><i/></span><strong>PlacePro</strong><small>Connected placement records</small></div>
              <div className={`${styles.aboutNode} ${styles.node1}`}><Glyph name="profile"/><span>Students</span></div>
              <div className={`${styles.aboutNode} ${styles.node2}`}><Glyph name="briefcase"/><span>Placement team</span></div>
              <div className={`${styles.aboutNode} ${styles.node3}`}><Glyph name="shield"/><span>Coordinators<br/>&amp; university staff</span></div>
            </div>
            <div className={styles.aboutCopy} data-placepro-reveal>
              <span className={styles.eyebrow}>About PlacePro</span><h2>Built to digitize the placement office.</h2><p>PlacePro is a campus placement management system designed for colleges and universities. It digitizes manual data collection, maintains verified student records, helps students build professional resumes and connects the people responsible for placement activities.</p>
              <ul className={styles.aboutChecks}><li><span>✓</span> Centralized student data and verified records</li><li><span>✓</span> Digital resumes, drive information and application tracking</li><li><span>✓</span> Connected staff, coordinators and placement officers</li></ul>
            </div>
          </div>
        </section>

        <section className={styles.creatorSection} aria-labelledby="creator-heading">
          <div className={`${styles.container} ${styles.creator}`} data-placepro-reveal>
            <div className={styles.creatorPhoto}>
              {FOUNDER_PHOTO ? <img src={FOUNDER_PHOTO} alt="Hitesh Khutela" onError={e => { e.currentTarget.style.display = 'none'; }}/> : null}
              <span aria-hidden="true">HK</span>
            </div>
            <div className={styles.creatorCopy}><span className={styles.eyebrow}>Behind PlacePro</span><h2 id="creator-heading">Meet Hitesh Khutela.</h2><strong>Creator &amp; Developer</strong><p>I built PlacePro to reduce repetitive manual work in campus placement offices. My goal is to bring student records, resume building, drive management and coordination between students and university staff into one organized system.</p><a href={`mailto:${SUPPORT_EMAIL}`}>Get in touch <span aria-hidden="true">→</span></a></div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.helpSection}`} id="help">
          <div className={`${styles.container} ${styles.helpGrid}`}>
            <div className={styles.helpIntro} data-placepro-reveal>
              <span className={styles.eyebrow}>Help &amp; FAQ</span><h2>How can we help?</h2><p>Find answers about student verification, resumes, drive tracking, staff access and institutional implementation.</p>
              <div className={styles.contactCard}><span className={`${styles.featureIcon} ${styles.blue}`}><Glyph name="bell"/></span><h3>Still have a question?</h3><p>For technical support, feedback or institutional enquiries, contact the developer.</p><a href={`mailto:${SUPPORT_EMAIL}?subject=PlacePro%20support`}>{SUPPORT_EMAIL} <span aria-hidden="true">↗</span></a></div>
            </div>
            <div className={styles.faqList} data-placepro-reveal>{faqs.map(([question, answer]) => <details className={styles.faqItem} key={question}><summary>{question}<span aria-hidden="true" className={styles.faqToggle}/></summary><p>{answer}</p></details>)}</div>
          </div>
        </section>

        <section className={styles.ctaSection}>
          <div className={`${styles.container} ${styles.cta}`}>
            <div><h2>Bring your placement workflow together.</h2><p>Register as a student, access your existing account or connect your placement team.</p></div>
            <div className={styles.ctaActions}><Link className={`${styles.button} ${styles.ctaPrimary}`} to="/register">Create account <span aria-hidden="true">→</span></Link><Link className={styles.ctaLogin} to="/student-login">Already registered? Log in →</Link></div>
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        <div className={`${styles.container} ${styles.footerTop}`}><div><Brand/><p>A connected workspace for verified student records, resumes and institutional placement management.</p></div><nav aria-label="Footer navigation"><h3 className={styles.footerTitle}>Explore</h3>{nav.slice(1).map(([label, id]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav><div className={styles.footerStaff}><h3 className={styles.footerTitle}>Portal access</h3><Link to="/admin">Staff login →</Link><Link to="/student-login">Student login →</Link><a href={`mailto:${SUPPORT_EMAIL}`}>Contact support ↗</a></div></div>
        <div className={`${styles.container} ${styles.footerBottom}`}><span>© {new Date().getFullYear()} PlacePro. All rights reserved.</span><a href="#home">Back to top ↑</a></div>
      </footer>
    </div>
  );
}
