import fs from 'node:fs/promises';

// These are intentional product changes, separate from the framework migration.
// Keep them explicit in the report; the original snapshot is never modified.
export async function applyRequestedBranding(page) {
  const changes = JSON.parse(
    await fs.readFile(
      new URL('./expected-content-changes.json', import.meta.url),
      'utf8',
    ),
  );
  await page.evaluate(({ replacements }) => {
    const footerChanges = {
      LinkedIn: 'Catalog',
      'X / Twitter': 'Free prompts',
      Instagram: 'Lifetime',
      Connect: 'Explore',
    };
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement?.closest('script,style')) continue;
      for (const [before, after] of Object.entries(replacements))
        node.nodeValue = node.nodeValue.replaceAll(before, after);
      if (node.parentElement?.closest('footer'))
        for (const [before, after] of Object.entries(footerChanges))
          node.nodeValue = node.nodeValue.replaceAll(before, after);
    }
    const group = document.querySelector('footer svg > g');
    if (group) {
      const text = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'text',
      );
      for (const [name, value] of Object.entries({
        x: '0',
        y: '285',
        textLength: '1400',
        lengthAdjust: 'spacingAndGlyphs',
        'font-family': 'Space Grotesk, sans-serif',
        'font-weight': '600',
        'font-size': '260',
        fill: '#0B1941',
        'fill-opacity': '0.3',
      }))
        text.setAttribute(name, value);
      text.textContent = 'Monument Studio';
      group.replaceChildren(text);
    }
    for (const label of document.querySelectorAll('#faqs a .font-geist > div'))
      label.textContent = 'Browse prompts';
  }, changes);
  return changes.reason;
}
