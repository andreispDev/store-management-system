# @sms/mobile: POS app

React Native + Expo app for cashiers and managers. Works offline and syncs when back online.

| Command                               | What it does              |
| ------------------------------------- | ------------------------- |
| `pnpm --filter @sms/mobile dev`       | Start the Expo dev server |
| `pnpm --filter @sms/mobile typecheck` | Type-check                |

**Adding a library:** use `npx expo install <package>` from this folder, not `pnpm add`, so you get a version that matches the Expo SDK. See [AGENTS.md](AGENTS.md) for more Expo rules.

Offline sync (PowerSync), the Bluetooth printer and secure storage need native code, so from epic E7 onward the app runs as a **development build**, not in Expo Go.
