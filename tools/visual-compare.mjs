import { sourceFingerprint } from './source-fingerprint.mjs';
const testedSource = await sourceFingerprint();
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { applyRequestedBranding } from './reference-content.mjs';

const referenceUrl = process.env.REFERENCE_URL || 'http://127.0.0.1:8082/';
const candidateUrl =
  process.env.CANDIDATE_URL || 'http://127.0.0.1:5174/?visual-check';
const output = path.resolve('artifacts/visual');
await fs.mkdir(output, { recursive: true });
const sizes = process.argv.includes('--desktop-only')
  ? [{ name: 'desktop', width: 1440, height: 900 }]
  : [
      { name: 'desktop', width: 1440, height: 900 },
      { name: 'mobile', width: 375, height: 812 },
    ];
const browser = await chromium.launch();
const results = [];
try {
  for (const size of sizes) {
    const captures = {};
    let checkpoints;
    for (const [label, url] of [
      ['reference', referenceUrl],
      ['candidate', candidateUrl],
    ]) {
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        deviceScaleFactor: 1,
        locale: 'en-US',
        timezoneId: 'Asia/Jakarta',
        colorScheme: 'light',
      });
      await context.addInitScript(() => {
        let state = 123456789;
        Math.random = () => {
          state = (1664525 * state + 1013904223) >>> 0;
          return state / 4294967296;
        };
      });
      const page = await context.newPage();
      page.setDefaultTimeout(180000);
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error' && !m.text().includes('Hydration'))
          errors.push(m.text().slice(0, 1000));
      });
      page.on('response', (r) => {
        if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
      });
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(
        () =>
          window.store?.built || document.documentElement.dataset.sceneError,
      );
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(8000);
      await page.evaluate(async (label) => {
        if (label === 'reference') {
          const original = await import('/_nuxt/DGk6hhCZ.js');
          window.__visualCheck = {
            gsap: original.b5,
            ScrollTrigger: original.b5.core.globals().ScrollTrigger,
            emitSceneEvent: original.ac,
            sceneStore: original.s,
          };
        }
      }, label);
      if (label === 'reference') await applyRequestedBranding(page);
      await page.evaluate(() => window.__visualCheck.ScrollTrigger.refresh());
      if (label === 'reference')
        checkpoints = await page.evaluate((heroOnly) => {
          const list = [{ name: 'hero', y: 0 }];
          if (heroOnly) return list;
          const triggers = window.__visualCheck.ScrollTrigger.getAll();
          for (const [i, name] of [
            'library',
            'motion',
            'workflow',
            'source',
            'details',
          ].entries()) {
            const t = triggers.find((t) =>
              String(t.vars.onUpdate).includes(`scrollProgress:${i * 2 + 2}`),
            );
            if (t) list.push({ name, y: (t.start + t.end) / 2 });
          }
          const cubes = triggers.find((trigger) =>
            String(trigger.vars.onUpdate).includes('cubesProgress'),
          );
          if (cubes)
            list.push({ name: 'cubes', y: (cubes.start + cubes.end) / 2 });
          const envelope = triggers.find(
            (trigger) =>
              trigger.vars.pin &&
              trigger.trigger?.className.includes('h-[200dvh]'),
          );
          if (envelope)
            list.push({
              name: 'letter',
              y: envelope.start + (envelope.end - envelope.start) * 0.4,
            });
          for (const [name, selector] of [
            ['pricing', '#pricing'],
            ['faq', '#faqs'],
            ['footer', 'footer'],
          ]) {
            const el = document.querySelector(selector);
            if (el)
              list.push({
                name,
                y: Math.max(
                  0,
                  el.getBoundingClientRect().top +
                    scrollY -
                    (name === 'pricing' ? 120 : 0),
                ),
              });
          }
          return list;
        }, process.argv.includes('--hero-only'));
      if (process.argv.includes('--content-only'))
        checkpoints = checkpoints.filter((point) =>
          ['pricing', 'faq', 'footer'].includes(point.name),
        );
      if (process.argv.includes('--letter-only'))
        checkpoints = checkpoints.filter((point) =>
          ['cubes', 'letter'].includes(point.name),
        );
      console.log(
        `${size.name}/${label}: loaded, ${checkpoints.length} checkpoints`,
      );
      for (const checkpoint of checkpoints) {
        await page.evaluate((y) => {
          const a = window.__visualCheck;
          a.gsap.ticker.wake();
          a.sceneStore.SmoothScroll.Lenis.scrollTo(y, {
            immediate: true,
            force: true,
          });
          a.ScrollTrigger.update();
        }, checkpoint.y);
        await page.waitForTimeout(checkpoint.name === 'hero' ? 500 : 2200);
        await page.evaluate(() => {
          const a = window.__visualCheck,
            engine = window.store;
          for (const trigger of a.ScrollTrigger.getAll())
            trigger.getTween()?.progress?.(1);
          a.gsap.ticker.sleep();
          engine.globalUniforms.uTime.value = 20;
          engine.globalUniforms.uDelta.value = 0.016;
          engine.normalizedDelta = 1;
          engine.clockDelta = 0.016;
          engine.globalUniforms.uNormalizedDelta.value = 1;
          a.emitSceneEvent('global:raf', 20);
          engine.render();
        });
        const file = path.join(
          output,
          `${size.name}-${checkpoint.name}-${label}.png`,
        );
        await page.screenshot({ path: file, timeout: 180000 });
        captures[`${label}:${checkpoint.name}`] = file;
        console.log(`${size.name}/${label}/${checkpoint.name}: captured`);
      }
      results.push({
        viewport: size.name,
        target: label,
        errors: [...new Set(errors)],
      });
      await context.close();
    }
    for (const section of checkpoints) {
      const a = PNG.sync.read(
          await fs.readFile(captures[`reference:${section.name}`]),
        ),
        b = PNG.sync.read(
          await fs.readFile(captures[`candidate:${section.name}`]),
        );
      const diff = new PNG({ width: a.width, height: a.height });
      const differentPixels = pixelmatch(
        a.data,
        b.data,
        diff.data,
        a.width,
        a.height,
        { threshold: 0.1 },
      );
      await fs.writeFile(
        path.join(output, `${size.name}-${section.name}-diff.png`),
        PNG.sync.write(diff),
      );
      const matchPercent = 100 * (1 - differentPixels / (a.width * a.height));
      results.push({
        viewport: size.name,
        section: section.name,
        matchPercent,
        scrollY: section.y,
      });
      console.log(`${size.name}/${section.name}: ${matchPercent.toFixed(2)}%`);
    }
  }
} finally {
  await browser.close();
  await fs.writeFile(
    path.join(output, 'report.json'),
    JSON.stringify(
      {
        referenceUrl,
        sourceFingerprint: testedSource,
        candidateUrl,
        capturedAt: new Date().toISOString(),
        fixedShaderTime: 20,
        baselineAdjustments:
          'Explicit Monument Studio copy corrections and replacement of the legacy footer wordmark; see tools/expected-content-changes.json. The preserved reference files are unchanged.',
        results,
      },
      null,
      2,
    ),
  );
}
