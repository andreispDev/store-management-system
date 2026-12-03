// Writes src/icons.generated.ts. Run: pnpm --filter @sms/icons generate
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { generateIconsModule } from '../src/generate.ts';

const require = createRequire(import.meta.url);
const solar = JSON.parse(readFileSync(require.resolve('@iconify-json/solar/icons.json'), 'utf8'));

writeFileSync(new URL('../src/icons.generated.ts', import.meta.url), generateIconsModule(solar));
process.stdout.write('Wrote packages/icons/src/icons.generated.ts\n');
