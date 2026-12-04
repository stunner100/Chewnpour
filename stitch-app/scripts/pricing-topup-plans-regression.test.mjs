import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();

const read = async (relativePath) => fs.readFile(path.join(root, relativePath), 'utf8');

// The landing page is split into section files under src/components/landing.
const landingFiles = [
  'src/pages/LandingPage.jsx',
  ...(await fs.readdir(path.join(root, 'src/components/landing'))).sort().map((file) => `src/components/landing/${file}`),
];
const [landingSource, billingHttp] = await Promise.all([
  Promise.all(landingFiles.map(read)).then((sources) => sources.join('\n')),
  read('server/billingHttp.js'),
]);

for (const pattern of [
  'No subscription and no credit packs',
  'Start studying free',
]) {
  if (!landingSource.includes(pattern)) {
    throw new Error(`Expected the landing page to include "${pattern}".`);
  }
}

for (const pattern of [
  'normalizeTopUpOptions',
  'formatPlanPrice',
  'amountMajor: 20',
  'Basic Plan',
  'Pro Plan',
]) {
  if (landingSource.includes(pattern)) {
    throw new Error(`The landing page should not include paid pricing leftover "${pattern}".`);
  }
}

if (!billingHttp.includes('BILLING_RETIRED')) {
  throw new Error('Expected billing checkout to be retired.');
}

console.log('pricing-topup-plans-regression.test.mjs passed');
