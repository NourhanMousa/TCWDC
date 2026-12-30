import { chromium } from 'playwright';

// Uses the graphics card when there is one, and software rendering otherwise.
export const launch = () => chromium.launch({
  channel: 'chromium',
  args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
});
