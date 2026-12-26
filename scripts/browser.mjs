// Shared: launch headless Chromium. Uses CHROME_PATH if set, otherwise Playwright's own Chromium
// (install it once with: npx playwright install chromium).
let pw;
try { pw = await import('playwright'); } catch { pw = await import('playwright-core'); }
export const chromium = pw.chromium;
export const launch = () => chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--force-color-profile=srgb', '--allow-file-access-from-files'],
});
