# Settings feature

The Owner's store settings (epic E3): store details, tax rate, Senior/PWD discount, payment options, receipt footer and default low-stock level, with a live receipt preview.

| File                 | Purpose                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------- |
| `SettingsPage.tsx`   | The form: checks a field when you leave it, clears errors once fixed, saves with one button |
| `ReceiptPreview.tsx` | Live softcopy receipt preview with a sample ₱100.00 item                                    |
| `settingsSchema.ts`  | Row shape (Zod), form values, field checks, and the conversion to a database update         |
| `settingsApi.ts`     | Loads and saves the one `store_settings` row                                                |

**Reads and writes:** `public.store_settings` (one row). Row-level security lets only the Owner read and update it; nobody can add or delete rows.

**Money and percentages:** percentages are stored as thousandths (12% = `12000`) and converted with `percentToThousandths` / `thousandthsToPercent` from `@sms/shared`. The preview's tax line uses the shared `calculateTax`, so it matches checkout.
