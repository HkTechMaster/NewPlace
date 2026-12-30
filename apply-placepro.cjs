/*
 * PlacePro landing page installer. Run this from the NewPlace repository root.
 * No dependency installs, commits, pushes or backend changes are performed.
 * All known source anchors are checked before modifying any project file.
 */
const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd();
const src = path.join(root, 'frontend', 'src');
const packageSrc = path.join(__dirname, 'frontend', 'src', 'pages');
const changes = [];
let checks = 0;

function replaceOnce(text, needle, replacement, filename) {
  const count = text.split(needle).length - 1;
  if (count !== 1) throw new Error(`${filename}: expected one matching source section, found ${count}. No changes written. Check your current branch/version.`);
  checks++;
  return text.replace(needle, replacement);
}
function replacePattern(text, pattern, replacement, filename) {
  const count = [...text.matchAll(new RegExp(pattern.source, 'g'))].length;
  if (count !== 1) throw new Error(`${filename}: expected one matching route, found ${count}. No changes written.`);
  checks++;
  return text.replace(pattern, replacement);
}
function update(relative, transform) {
  const file = path.join(src, relative);
  if (!fs.existsSync(file)) throw new Error(`Missing file: ${file}. Run this from the placement-system root.`);
  const original = fs.readFileSync(file, 'utf8');
  const crlf = original.includes('\r\n');
  let revised = transform(original.replace(/\r\n/g, '\n'));
  if (crlf) revised = revised.replace(/\n/g, '\r\n');
  changes.push({ file, original, revised });
}

try {
  update('App.jsx', text => {
    text = replaceOnce(text, "import StudentLogin from './pages/StudentLogin';", "import StudentLogin from './pages/StudentLogin';\nimport LandingPage from './pages/LandingPage';", 'App.jsx');
    text = replaceOnce(text,
      '{/* ── PUBLIC: Student login (Instagram-style) ── */}',
      '{/* ── PUBLIC: Landing page and student authentication ── */}', 'App.jsx');
    text = replacePattern(text,
      /<Route\s+path="\/"\s+element=\{\s*<PublicRoute\s+studentPublic>\s*<StudentLogin\s*\/>\s*<\/PublicRoute>\s*\}\s*\/>/,
      '<Route path="/" element={<LandingPage />} />\n        <Route path="/student-login" element={\n          <PublicRoute studentPublic><StudentLogin key="login" /></PublicRoute>\n        } />\n        <Route path="/register" element={\n          <PublicRoute studentPublic><StudentLogin key="register" initialScreen="register" /></PublicRoute>\n        } />', 'App.jsx');
    text = replaceOnce(text,
      '<Route path="/student-login" element={<Navigate to="/" replace />} />', 
      '{/* Student login is now served directly above. */}', 'App.jsx');
    text = text.replace('{/* 404 → student login */}', '{/* 404 → landing page */}');
    return text;
  });
  update(path.join('components', 'ProtectedRoute.jsx'), text => {
    text = replaceOnce(text, "requiredRole === 'student' ? '/' : '/admin'", "requiredRole === 'student' ? '/student-login' : '/admin'", 'ProtectedRoute.jsx');
    return text.replace('// Students go to /, staff go to /admin', '// Students go to /student-login, staff go to /admin')
      .replace('// studentPublic → / page:', '// studentPublic → student auth pages:')
      .replace("// / page — logged-in staff shouldn't be here", "// Student auth pages — logged-in staff shouldn't be here");
  });
  update(path.join('pages', 'StudentLogin.jsx'), text => {
    text = replaceOnce(text, 'export default function StudentLogin() {', "export default function StudentLogin({ initialScreen = 'login' }) {", 'StudentLogin.jsx');
    text = replaceOnce(text, "const [screen, setScreen] = useState('login');", 'const [screen, setScreen] = useState(initialScreen);', 'StudentLogin.jsx');
    // The existing login/registration/OTP component keeps all its original handlers.
    // Back to Login from /register should leave the direct registration route.
    const count = text.split("setScreen('login')").length - 1;
    if (count < 1) throw new Error('StudentLogin.jsx: cannot locate existing login navigation. No changes written.');
    text = text.replaceAll("setScreen('login')", 'returnToLogin()');
    text = replaceOnce(text, '  // Login form', "  const returnToLogin = () => {\n    setScreen('login');\n    if (initialScreen === 'register') navigate('/student-login', { replace: true });\n  };\n\n  // Login form", 'StudentLogin.jsx');
    return text;
  });

  for (const name of ['LandingPage.jsx', 'LandingPage.module.css']) {
    const file = path.join(src, 'pages', name);
    if (fs.existsSync(file)) throw new Error(`Target already exists: ${file}. No changes written; avoid overwriting work.`);
    changes.push({ file, original: null, revised: fs.readFileSync(path.join(packageSrc, name), 'utf8') });
  }

  // All preflight validation completed. Roll back any already-written files on write failure.
  const written = [];
  try {
    for (const change of changes) {
      written.push(change);
      fs.writeFileSync(change.file, change.revised, 'utf8');
    }
  } catch (error) {
    for (const change of written.reverse()) {
      if (change.original === null) { if (fs.existsSync(change.file)) fs.unlinkSync(change.file); }
      else fs.writeFileSync(change.file, change.original, 'utf8');
    }
    throw error;
  }
  console.log(`Success: ${checks} source checks passed. Updated ${changes.length} frontend files:`);
  for (const change of changes) console.log(' - ' + path.relative(root, change.file));
  console.log('\nReview with git diff and run the frontend before committing.');
} catch (err) {
  console.error('PlacePro installer stopped: ' + err.message);
  process.exitCode = 1;
}
