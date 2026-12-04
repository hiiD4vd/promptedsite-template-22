import fs from 'node:fs/promises';
import { sourceFingerprint } from './source-fingerprint.mjs';

const current = await sourceFingerprint();
const read = (file) => fs.readFile(file, 'utf8').then(JSON.parse);
const [build, visual, interactions] = await Promise.all([
  read('artifacts/qa/build.json'),
  read('artifacts/visual/report.json'),
  read('artifacts/qa/interactions.json'),
]);
const failures = [];
for (const [name, report] of Object.entries({ build, visual, interactions }))
  if (report.sourceFingerprint !== current)
    failures.push(`${name}: results do not cover the current source.`);
if (!build.passed) failures.push('Production build failed.');
const sections = [
  'hero',
  'library',
  'motion',
  'workflow',
  'source',
  'details',
  'cubes',
  'letter',
  'pricing',
  'faq',
  'footer',
];
for (const viewport of ['desktop', 'mobile']) {
  for (const section of sections) {
    const result = visual.results.find(
      (result) => result.viewport === viewport && result.section === section,
    );
    if (!result || result.matchPercent < 98)
      failures.push(
        `${viewport}/${section}: ${result?.matchPercent?.toFixed(2) ?? 'missing'}%`,
      );
  }
  if (
    !interactions.results.some(
      (result) => result.viewport === viewport && result.passed,
    )
  )
    failures.push(`${viewport}: interaction checks missing.`);
}
for (const result of visual.results)
  if (result.target === 'candidate' && result.errors?.length)
    failures.push(...result.errors);
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else
  console.log(
    'Build, both interaction suites, and all 22 visual checkpoints passed for the current source.',
  );
