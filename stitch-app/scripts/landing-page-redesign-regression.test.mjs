import { existsSync, readdirSync, readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');

const landingEntry = readFileSync(resolve(projectRoot, 'src/pages/LandingPage.jsx'), 'utf-8');
const landingDir = resolve(projectRoot, 'src/components/landing');
// The page is split into section files; check the page and its sections together.
const landingPage = [landingEntry, ...readdirSync(landingDir).sort().map((file) => readFileSync(resolve(landingDir, file), 'utf-8'))].join('\n');
const studentDashboard = readFileSync(resolve(projectRoot, 'src/pages/StudentDashboard.jsx'), 'utf-8');
const dashboardLayout = readFileSync(resolve(projectRoot, 'src/components/DashboardLayout.jsx'), 'utf-8');
const indexHtml = readFileSync(resolve(projectRoot, 'index.html'), 'utf-8');

let passed = 0;
let failed = 0;

const assert = (condition, label) => {
    if (condition) {
        console.log(`  ✓ ${label}`);
        passed++;
    } else {
        console.error(`  ✗ ${label}`);
        failed++;
    }
};

console.log('--- Landing "clean sheet" + dashboard regression ---\n');

// Behaviour that must survive any landing redesign
assert(landingPage.includes('useAuth'), 'Uses useAuth hook');
assert(landingPage.includes('<Navigate to="/dashboard" replace />'), 'Redirects logged-in users to dashboard');
assert(!landingPage.includes("from 'convex/react'"), 'Landing page is Convex-free');
assert(landingPage.includes('capturePostHogEvent'), 'Imports PostHog helper');
assert(landingPage.includes('landing_cta_clicked'), 'Tracks CTA analytics event');
for (const cta of ['nav_login', 'nav_get_started', 'hero_start_free', 'hero_past_questions', 'bottom_start_free']) {
    assert(landingPage.includes(`'${cta}'`), `Tracks the ${cta} CTA`);
}
assert(landingPage.includes('to="/signup"'), 'Signup route preserved');
assert(landingPage.includes('to="/login"'), 'Login route preserved');
assert(landingPage.includes('to="/past-questions"'), 'Hero links to public past questions');
assert(landingPage.includes("import BrandLogo from '../BrandLogo';"), 'Landing sections use shared BrandLogo component');

// Free product, no paid plans
assert(landingPage.includes('No subscription and no credit packs'), 'Landing states the product is free');
assert(!landingPage.includes('Basic Plan'), 'Paid Basic plan card removed');
assert(!landingPage.includes('Pro Plan'), 'Paid Pro plan card removed');
assert(!landingPage.includes('normalizeTopUpOptions'), 'Landing no longer uses top-up catalog helpers');

// Clean-sheet design
assert(landingPage.includes('cp-root'), 'Uses the clean-sheet root class');
assert(landingPage.includes("'Bricolage Grotesque'"), 'Headlines use Bricolage Grotesque');
assert(indexHtml.includes('family=Bricolage+Grotesque'), 'index.html loads Bricolage Grotesque');
assert(landingPage.includes('Upload <HeroPdfTile /> the slides.'), 'Hero sentence carries inline artifacts');
assert(landingPage.includes('SlideCitation'), 'Product mocks show slide citations');
assert(landingPage.includes('role="tablist"') && landingPage.includes('role="tabpanel"'), 'Study modes are accessible tabs');
for (const mode of ['LessonPanel', 'QuizPanel', 'ExamPanel', 'TutorPanel']) {
    assert(landingPage.includes(`const ${mode} =`), `Study mode demo has ${mode}`);
}
assert(landingPage.includes('Why:'), 'Quiz demo explains the correct answer');
assert(landingPage.includes('prefers-reduced-motion: no-preference'), 'Motion only runs when the user allows it');
assert(landingPage.includes(':focus-visible'), 'Visible keyboard focus');
for (const retired of ['HeroProductDemo.jsx', 'LessonStudyDemo.jsx', 'HeroDashboardStage.jsx', 'LandingProductPreviews.jsx']) {
    assert(!existsSync(resolve(landingDir, retired)), `Retired demo ${retired} stays deleted`);
}
assert(landingEntry.split('\n').length < 120, 'LandingPage.jsx stays a thin composition of section files');
assert(!landingPage.includes('/logonew.jpeg'), 'Landing page does not use legacy logo asset');

assert(existsSync(resolve(projectRoot, 'public/brand/logo.svg')), 'Standard logo asset exists');
assert(existsSync(resolve(projectRoot, 'public/brand/logo-white.svg')), 'Standard white logo asset exists');

assert(studentDashboard.includes('Continue studying'), 'Dashboard continue CTA present');
assert(studentDashboard.includes('Upload material'), 'Dashboard upload card present');
assert(studentDashboard.includes('Recent materials'), 'Dashboard recent materials present');
assert(studentDashboard.includes('rounded-[24px]'), 'Dashboard uses Slate large radii');
assert(dashboardLayout.includes('rounded-full bg-surface-soft'), 'Dashboard search uses pill shape');

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
