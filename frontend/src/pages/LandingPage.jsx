import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './LandingPage.module.css';

const nav = [
  ['Home', 'home'], ['Features', 'features'],
  ['How it works', 'how-it-works'], ['About', 'about']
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
    <span>Place<span className={styles.brandAccent}>Pro</span><small>SVSU PLACEMENT PORTAL</small></span>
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
    document.title = 'PlacePro | SVSU Placement Portal';
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'auto' });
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
              <Link className={styles.headerLogin} to="/student-login" onClick={() => setMenuOpen(false)}>Log in</Link>
              <Link className={`${styles.button} ${styles.primary} ${styles.navRegister}`} to="/register" onClick={() => setMenuOpen(false)}>Register <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
        </div>
      </header>
      <main id="main-content">
        <section className={styles.hero} id="home">
          <div className={`${styles.container} ${styles.heroGrid}`}>
            <div className={styles.heroCopy}>
              <div className={styles.university}><span className={styles.universityDot}/> Shri Vishwakarma Skill University</div>
              <h1>From campus<br className={styles.desktopBreak}/> to <span>career.</span><br/>All in one place.</h1>
              <p>Discover opportunities, build your professional profile and navigate campus placements with confidence. PlacePro brings students and university placement teams together.</p>
              <div className={styles.heroActions}>
                <Link className={`${styles.button} ${styles.primary}`} to="/register">Create student account <span aria-hidden="true">↗</span></Link>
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
              <span className={styles.eyebrow}>About PlacePro</span><h2>Built for our university. Designed for your future.</h2><p>PlacePro is the campus placement management portal for Shri Vishwakarma Skill University. It brings the student placement process, university verification and placement coordination into a common digital workspace.</p>
              <ul className={styles.aboutChecks}><li><span>✓</span> A central access point for students and staff</li><li><span>✓</span> Clear verification and application workflows</li><li><span>✓</span> Separate role-based access to existing dashboards</li></ul>
            </div>
          </div>
        </section>

        <section className={styles.ctaSection}>
          <div className={`${styles.container} ${styles.cta}`}>
            <div><h2>Ready for your next opportunity?</h2><p>Start your placement journey with PlacePro today.</p></div>
            <div className={styles.ctaActions}><Link className={`${styles.button} ${styles.ctaPrimary}`} to="/register">Register as student <span aria-hidden="true">↗</span></Link><Link className={styles.ctaLogin} to="/student-login">Already registered? Log in →</Link></div>
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        <div className={`${styles.container} ${styles.footerTop}`}><div><Brand/><p>Connecting SVSU students with their next step.</p></div><nav aria-label="Footer navigation">{nav.slice(1).map(([label, id]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav><div className={styles.footerStaff}><Link to="/admin">Staff login →</Link><Link to="/student-login">Student login →</Link></div></div>
        <div className={`${styles.container} ${styles.footerBottom}`}><span>© {new Date().getFullYear()} PlacePro · SVSU</span><a href="#home">Back to top ↑</a></div>
      </footer>
    </div>
  );
}
