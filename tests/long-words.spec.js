import { test, expect } from '@playwright/test';

for (const layout of ['cols-2', 'base-rtl', 'base-vertical']) {
  test(`long words stay within the line in ${layout}`, async ({ page }) => {
    await page.goto(`/tests/${layout}.html`);
    const sizes = await page.evaluate(() => {
      document.body.innerHTML = '<p><span></span></p><ul><li><cite></cite></li></ul>';
      document.body.style.fontSize = '2rem';
      const axis = getComputedStyle(document.body).writingMode.startsWith('vertical')
        ? 'height' : 'width';
      return [...document.querySelectorAll('span, cite')].map((inline) => {
        inline.textContent = 'm'.repeat(80);
        const line = inline.parentElement.getBoundingClientRect()[axis];
        const longest = Math.max(...Array.from(inline.getClientRects(), rect => rect[axis]));
        return { line, longest };
      });
    });

    for (const { line, longest } of sizes) {
      expect(longest).toBeGreaterThan(0);
      expect(longest).toBeLessThanOrEqual(line + 1);
    }
  });
}

test('the publication can keep a phrase on one line', async ({ page }) => {
  await page.goto('/tests/cols-2.html');
  const lines = await page.evaluate(() => {
    document.body.innerHTML = '<p><span style="white-space: nowrap"></span></p>';
    const phrase = document.querySelector('span');
    phrase.textContent = 'two words '.repeat(30);
    return phrase.getClientRects().length;
  });
  expect(lines).toBe(1);
});
