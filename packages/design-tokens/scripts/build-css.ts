// Writes tokens.css from src/tokens.ts. Run: pnpm --filter @sms/design-tokens generate
import { writeFileSync } from 'node:fs';

import { toCss } from '../src/css.ts';

writeFileSync(new URL('../tokens.css', import.meta.url), toCss());
process.stdout.write('Wrote packages/design-tokens/tokens.css\n');
