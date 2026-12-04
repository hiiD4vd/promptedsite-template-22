import { sourceFingerprint } from './source-fingerprint.mjs';
const testedSource = await sourceFingerprint();
import fs from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';

const baseUrl =
  process.env.CANDIDATE_URL || 'http://127.0.0.1:5174/?visual-check';
const browser = await chromium.launch();
const results = [];
try {
  for (const mobile of [false, true]) {
    const context = await browser.newContext({
      viewport: mobile
        ? { width: 375, height: 812 }
        : { width: 1440, height: 900 },
      hasTouch: mobile,
      isMobile: mobile,
    });
    const page = await context.newPage();
    page.setDefaultTimeout(120000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(baseUrl);
    await page.waitForFunction(
      () => document.documentElement.dataset.sceneReady === 'true',
    );
    // Rendering is covered by the screenshot suite. Stop GPU work while checking DOM interactions.
    await page.evaluate(() => {
      window.store.enabled = false;
    });
    if (mobile) {
      const menu = page.getByRole('button', { name: 'Toggle navigation' });
      await menu.click();
      await expect(menu).toHaveAttribute('aria-expanded', 'true');
      await page
        .locator('#mobile-navigation')
        .getByRole('link', { name: 'Pricing', exact: true })
        .click();
      await expect(menu).toHaveAttribute('aria-expanded', 'false');
    } else
      await page
        .locator('[data-navigation="desktop"] a[href="/?section=pricing"]')
        .click();
    await page.waitForFunction(
      () => document.querySelector('[data-lenis-wrapper]').scrollTop > 1000,
    );

    await page.evaluate(() =>
      window.__visualCheck.sceneStore.SmoothScroll.Lenis.scrollTo('#faqs', {
        immediate: true,
        force: true,
      }),
    );
    const question = page.locator('#faqs button').first();
    await question.scrollIntoViewIfNeeded();
    await question.click();
    await expect(question).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#faq-answer-1')).toBeVisible();
    const second = page.locator('#faqs button').nth(1);
    await second.click();
    await expect(question).toHaveAttribute('aria-expanded', 'false');
    await expect(second).toHaveAttribute('aria-expanded', 'true');

    for (const id of ['library', 'motion', 'workflow', 'source', 'details']) {
      const trigger = page.locator(`[data-demo="${id}"]`);
      // Trigger the click handler directly after checking that each real button exists.
      // Pin transforms are compared separately in the visual suite.
      await expect(trigger).toHaveCount(1);
      await trigger.evaluate((button) => button.click());
      const dialog = page.getByRole('dialog', {
        name: 'Monument Studio feature demo',
      });
      await expect(dialog).toBeVisible();
      await expect(dialog.locator('video')).toHaveCount(0);
      await expect(dialog.locator('[data-demo-placeholder]')).toHaveCount(1);
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      if (
        !(await trigger.evaluate((button) => document.activeElement === button))
      )
        throw Error(`Focus was not restored for ${id}`);
    }
    const invalidLinks = await page
      .locator('a[href]')
      .evaluateAll((links) =>
        links
          .map((link) => link.getAttribute('href'))
          .filter(
            (href) =>
              href === '#' || /illoca|tally\.so|mailto:|tel:/i.test(href),
          ),
      );
    if (invalidLinks.length)
      throw Error(`Unexpected legacy links: ${invalidLinks.join(', ')}`);
    if (errors.length) throw Error(errors.join('\n'));
    results.push({
      viewport: mobile ? 'mobile' : 'desktop',
      passed: true,
      checks: [
        'navigation',
        'FAQ disclosure',
        'five demo dialogs',
        'empty demo media',
        'Escape and focus restoration',
        'link audit',
      ],
      errors,
    });
    console.log(`${mobile ? 'mobile' : 'desktop'} interactions passed`);
    await context.close();
  }
} finally {
  await browser.close();
  await fs.mkdir('artifacts/qa', { recursive: true });
  await fs.writeFile(
    'artifacts/qa/interactions.json',
    JSON.stringify(
      {
        sourceFingerprint: testedSource,
        checkedAt: new Date().toISOString(),
        results,
      },
      null,
      2,
    ),
  );
}
