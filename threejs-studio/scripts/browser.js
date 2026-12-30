import { existsSync } from 'node:fs';
import { chromium } from 'playwright';

// Claude cloud sessions come with a browser here. Elsewhere, use Playwright's own.
const cloud = '/opt/pw-browsers/chromium';

// Uses the graphics card when there is one, and software rendering otherwise.
export const launch = () => chromium.launch({
  ...(existsSync(cloud) ? { executablePath: cloud } : { channel: 'chromium' }),
  args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
});
