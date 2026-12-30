/*
 * PlacePro V2 installer — run from the existing NewPlace repository root.
 * Works on the original routing or our unchanged V1 package.
 * Does not install dependencies, edit the database, commit, or push.
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = process.cwd();
const src = path.join(root, 'frontend', 'src');
const packageSrc = path.join(__dirname, 'frontend', 'src', 'pages');
const changes = [];
let checks = 0;
const normalize = text => text.replace(/\r\n/g, '\n');
const digest = text => crypto.createHash('sha256').update(normalize(text)).digest('hex');
const originalV1 = {
  'LandingPage.jsx': 'c9be014b2fe6442626b0e494598fa7a5d5f9760e926b943958de88d1a17cfbc4',
  'LandingPage.module.css': '72d6c36c94efc513af6160aff7b2af272e51f16042570143301976a3bde9ca95'
};
function fail(msg){ throw new Error(msg + ' No changes written.'); }
function replaceOnce(text, needle, replacement, file) {
  const count = text.split(needle).length - 1;
  if (count !== 1) fail(`${file}: expected one matching source section, found ${count}.`);
  checks++;
  return text.replace(needle, replacement);
}
function replacePattern(text, pattern, replacement, file) {
  const count = [...text.matchAll(new RegExp(pattern.source, 'g'))].length;
  if (count !== 1) fail(`${file}: expected one matching route, found ${count}.`);
  checks++;
  return text.replace(pattern, replacement);
}
function update(relative, transform) {
  const file = path.join(src, relative);
  if (!fs.existsSync(file)) fail(`Missing file: ${relative}. Run from the placement-system root.`);
  const original = fs.readFileSync(file, 'utf8');
  let revised = transform(normalize(original), relative);
  if (original.includes('\r\n')) revised = revised.replace(/\n/g, '\r\n');
  if (original !== revised) changes.push({ file, original, revised });
}
function addPackage(name) {
  const file = path.join(src, 'pages', name);
  const revised = fs.readFileSync(path.join(packageSrc, name), 'utf8');
  const original = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (original !== null && normalize(original) !== normalize(revised) && digest(original) !== originalV1[name]) {
    fail(`${name} already exists with modifications. Preserve your work and merge manually.`);
  }
  if (original === null || normalize(original) !== normalize(revised)) changes.push({file, original, revised});
}
function addStyle(relative, name) {
  update(relative, (text, file) => {
    if (text.includes('PLACEPRO_V2_STYLE_START')) fail(`${file}: V2 style already present; check git status before reinstalling.`);
    return text.trimEnd() + '\n\n' + normalize(fs.readFileSync(path.join(__dirname,'overrides', name),'utf8'));
  });
}
try {
  update('App.jsx', (text, file) => {
    if (text.includes("import AuthLayout")) fail('AuthLayout already installed; check your branch instead of reinstalling.');
    if (!text.includes("import LandingPage from './pages/LandingPage';")) {
      text = replaceOnce(text, "import StudentLogin from './pages/StudentLogin';", "import StudentLogin from './pages/StudentLogin';\nimport LandingPage from './pages/LandingPage';", file);
      text = replaceOnce(text, '{/* ── PUBLIC: Student login (Instagram-style) ── */}', '{/* ── PUBLIC: Landing page and student authentication ── */}', file);
      text = replacePattern(text, /<Route\s+path="\/"\s+element=\{\s*<PublicRoute\s+studentPublic>\s*<StudentLogin\s*\/>\s*<\/PublicRoute>\s*\}\s*\/>/,
        '<Route path="/" element={<LandingPage />} />\n        <Route path="/student-login" element={\n          <PublicRoute studentPublic><StudentLogin key="login" /></PublicRoute>\n        } />\n        <Route path="/register" element={\n          <PublicRoute studentPublic><StudentLogin key="register" initialScreen="register" /></PublicRoute>\n        } />', file);
      text = replaceOnce(text, '<Route path="/student-login" element={<Navigate to="/" replace />} />', '{/* Student login is served directly above. */}', file);
      text = text.replace('{/* 404 → student login */}', '{/* 404 → landing page */}');
    }
    text = replaceOnce(text, "import LandingPage from './pages/LandingPage';", "import LandingPage from './pages/LandingPage';\nimport AuthLayout from './pages/AuthLayout';", file);
    text = replaceOnce(text, '<PublicRoute studentPublic><StudentLogin key="login" /></PublicRoute>', '<PublicRoute studentPublic><AuthLayout mode="student"><StudentLogin key="login" /></AuthLayout></PublicRoute>', file);
    text = replaceOnce(text, '<PublicRoute studentPublic><StudentLogin key="register" initialScreen="register" /></PublicRoute>', '<PublicRoute studentPublic><AuthLayout mode="register"><StudentLogin key="register" initialScreen="register" /></AuthLayout></PublicRoute>', file);
    return replaceOnce(text, '<PublicRoute staffOnly><Login /></PublicRoute>', '<PublicRoute staffOnly><AuthLayout mode="staff"><Login /></AuthLayout></PublicRoute>', file);
  });
  update(path.join('components','ProtectedRoute.jsx'), (text, file) => {
    if (!text.includes("requiredRole === 'student' ? '/student-login' : '/admin'")) {
      text = replaceOnce(text, "requiredRole === 'student' ? '/' : '/admin'", "requiredRole === 'student' ? '/student-login' : '/admin'", file);
    }
    return text.replace('// Students go to /, staff go to /admin', '// Students go to /student-login, staff go to /admin')
      .replace('// studentPublic → / page:', '// studentPublic → student auth pages:')
      .replace("// / page — logged-in staff shouldn't be here", "// Student auth pages — logged-in staff shouldn't be here");
  });
  update(path.join('pages','StudentLogin.jsx'), (text, file) => {
    if (!text.includes("initialScreen = 'login'")) {
      text = replaceOnce(text, 'export default function StudentLogin() {', "export default function StudentLogin({ initialScreen = 'login' }) {", file);
      text = replaceOnce(text, "const [screen, setScreen] = useState('login');", 'const [screen, setScreen] = useState(initialScreen);', file);
      if (!text.includes("setScreen('login')")) fail('Student login back navigation not found.');
      text = text.replaceAll("setScreen('login')", 'returnToLogin()');
      text = replaceOnce(text, '  // Login form', "  const returnToLogin = () => {\n    setScreen('login');\n    if (initialScreen === 'register') navigate('/student-login', { replace: true });\n  };\n\n  // Login form", file);
    }
    text = replaceOnce(text, '<div className={styles.logo}>PlacePro</div>\n        <p className={styles.logoSub}>Student Portal</p>', '<h1 className={styles.logo}>Welcome back</h1>\n        <p className={styles.logoSub}>Sign in to your student placement account.</p>', file);
    text = replaceOnce(text, '<input className={styles.input} value={identifier}', '<label className={styles.formLabel} htmlFor="student-identifier">Roll number or email</label>\n            <input id="student-identifier" className={styles.input} value={identifier}', file);
    text = replaceOnce(text, '<input className={styles.input} type={showPass', '<label className={styles.formLabel} htmlFor="student-password">Password</label>\n            <input id="student-password" className={styles.input} type={showPass', file);
    text = replaceOnce(text, 'className={styles.eyeInner} onClick={() => setShowPass(p=>!p)}>{showPass?\'🙈\':\'👁\'}', 'className={styles.eyeInner} aria-label={showPass ? "Hide password" : "Show password"} onClick={() => setShowPass(p=>!p)}>{showPass ? "Hide" : "Show"}', file);
    text = replaceOnce(text, 'setGoogleUser(null); setScreen(\'register\');', "setGoogleUser(null); navigate('/register');", file);
    return replaceOnce(text, 'theme="filled_black"', 'theme="outline"', file);
  });
  update(path.join('pages','Login.jsx'), (text, file) => {
    text = replaceOnce(text, 'theme="filled_black"', 'theme="outline"', file);
    text = replaceOnce(text, 'Students use the main login page at /', 'Students use the student login page at /student-login', file);
    return text;
  });
  update(path.join('components','StudentRegistrationForm.jsx'), (text, file) => {
    text = replaceOnce(text, '<div className={styles.page}>', '<div className={styles.page} data-placepro-registration>', file);
    text = replaceOnce(text, 'Create Student Account</h1>', 'Create your account</h1>', file);
    // These are presentation-only labels. Keep backend field names untouched.
    text = text.replaceAll('Skill Faculty', 'Faculty');
    text = replaceOnce(text, "{showPass?'🙈':'👁'}", "{showPass ? 'Hide' : 'Show'}", file);
    text = replaceOnce(text, "{showConfirm?'🙈':'👁'}", "{showConfirm ? 'Hide' : 'Show'}", file);
    text = replaceOnce(text, 'className={styles.eyeBtn} onClick={() => setShowPass', 'className={styles.eyeBtn} aria-label={showPass ? "Hide password" : "Show password"} onClick={() => setShowPass', file);
    text = replaceOnce(text, 'className={styles.eyeBtn} onClick={() => setShowConfirm', 'className={styles.eyeBtn} aria-label={showConfirm ? "Hide password confirmation" : "Show password confirmation"} onClick={() => setShowConfirm', file);
    text = replaceOnce(text, '<div className={styles.photoWrap} onClick={() => fileRef.current?.click()}>', '<button type="button" aria-label="Upload profile photo" className={styles.photoWrap} onClick={() => fileRef.current?.click()}>', file);
    text = replaceOnce(text, '<div className={styles.photoOverlay}>Change</div>\n              </div>', '<div className={styles.photoOverlay}>Change</div>\n              </button>', file);
    return text;
  });
  addStyle(path.join('pages','StudentLogin.module.css'), 'StudentLogin.css');
  addStyle(path.join('pages','Login.module.css'), 'Login.css');
  addStyle(path.join('components','StudentRegistrationForm.module.css'), 'Registration.css');
  for (const name of ['LandingPage.jsx','LandingPage.module.css','AuthLayout.jsx','AuthLayout.module.css']) addPackage(name);

  // All checks are done before any write; rollback if a file write fails.
  const written=[];
  try {
    for(const change of changes){written.push(change);fs.writeFileSync(change.file,change.revised,'utf8');}
  } catch(error) {
    for(const change of written.reverse()){
      if(change.original===null){if(fs.existsSync(change.file))fs.unlinkSync(change.file);}
      else fs.writeFileSync(change.file,change.original,'utf8');
    }
    throw error;
  }
  console.log(`Success: ${checks} source checks passed. Updated ${changes.length} frontend files:`);
  for(const c of changes) console.log(' - '+path.relative(root,c.file));
  console.log('\nRun git diff and test the frontend before committing.');
  // Report any old institution labels remaining elsewhere without changing data,
  // email domains, or tenant identifiers in unrelated application code.
  const matches=[];
  function scan(dir){
    for(const item of fs.readdirSync(dir,{withFileTypes:true})){
      const p=path.join(dir,item.name);
      if(item.isDirectory())scan(p);
      else if(/\.(jsx|tsx|html|css)$/.test(item.name)){
        const lines=fs.readFileSync(p,'utf8').split(/\r?\n/);
        lines.forEach((line,i)=>{if(/\bSVSU\b|Shri\s*Vishwakarma\s*Skill\s*University/i.test(line))matches.push(path.relative(root,p)+':'+(i+1));});
      }
    }
  }
  try{scan(src);if(matches.length){console.log('\nReview remaining institution-specific references (may be data/config or UI):');matches.forEach(m=>console.log(' - '+m));}else console.log('No legacy institution labels found in scanned frontend source.');}catch(e){console.log('Optional branding check could not finish: '+e.message);}
} catch(err) {
  console.error('PlacePro installer stopped: '+err.message);process.exitCode=1;
}
