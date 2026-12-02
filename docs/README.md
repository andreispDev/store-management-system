# Store Management System — Plan

A simple store management system with an offline-first POS, for **one small store** (a sari-sari store or any mini store) run by its **Owner** from **a phone and/or a desktop**, built entirely on **free tiers**.

|                  |                                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------------- |
| **Apps**         | Phone app (React Native + Expo, Android + iPhone, works offline) · Web app (React + TypeScript)   |
| **Backend**      | Supabase (Postgres, Google sign-in, storage) + PowerSync (offline sync); web hosted on Netlify    |
| **Sign-in**      | Google, Owner only                                                                                |
| **Store basics** | Philippine peso (₱) · editable tax rate · tingi · utang · Senior/PWD discount · softcopy receipts |
| **Icons**        | Solar                                                                                             |
| **Cost**         | ₱0/month · Apple Developer account $99/year for the iPhone app                                    |
| **Not included** | Staff accounts, branches, QR or barcode scanning, printers or other hardware, card payments       |

## Read in this order

| #   | Document                                        | What it answers                                                        |
| --- | ----------------------------------------------- | ---------------------------------------------------------------------- |
| 1   | [PRD](01-PRD.md)                                | What we're building, for whom, which features, what success looks like |
| 2   | [Architecture](02-ARCHITECTURE.md)              | How the pieces fit, sign-in, offline sync, environments, security      |
| 3   | [Database](03-DATABASE.md)                      | Tables, row-level security, triggers, sync rules, size budget          |
| 4   | [UI & UX](04-UI-UX.md)                          | Screens, flows, design tokens, Solar icons, receipt, accessibility     |
| 5   | [Epics & stories](05-EPICS-AND-STORIES.md)      | Epics, their GitHub issues, Owner user stories, milestones             |
| 6   | [CI/CD](06-CI-CD.md)                            | GitHub Actions pipeline, backups, security scanning                    |
| 7   | [Coding standards](07-CODING-STANDARDS.md)      | How the code stays readable and documented                             |
| —   | [Google sign-in setup](setup/google-sign-in.md) | Google Cloud client, staging and local Supabase                        |

## Decisions log

| Date       | Decision                                                                                                              |
| ---------- | --------------------------------------------------------------------------------------------------------------------- |
| 2026-12-02 | Free tiers only (Apple fee accepted as the one exception)                                                             |
| 2026-12-02 | Supabase + PowerSync chosen over Firebase                                                                             |
| 2026-12-02 | Google is the only sign-in provider                                                                                   |
| 2026-12-02 | Mobile targets Android and iPhone                                                                                     |
| 2026-12-02 | Web hosting on Netlify (Vercel's free plan is non-commercial only)                                                    |
| 2026-12-02 | GitHub repository is public: CodeQL enabled; no secrets, real customer data or client-identifying details in the repo |
| 2026-12-02 | **Re-planned for a small store:** a sari-sari or mini store using only a phone and/or a desktop; no other hardware    |
| 2026-12-02 | Owner is the only user: no staff, roles, branches, device logins or PINs (replaces "one business, many branches")     |
| 2026-12-02 | Keep both apps: phone app (offline) and web app                                                                       |
| 2026-12-02 | Currency: Philippine peso. Prices are tax-included; the tax rate is editable and starts at 0%                         |
| 2026-12-02 | Receipts are softcopy (image or PDF shared from the phone, PDF from the web); no printer                              |
| 2026-12-02 | Added utang (credit list), tingi (sell by piece), low-stock list and Senior/PWD discount                              |
| 2026-12-02 | Purchasing, suppliers, shifts, stock transfers and loyalty points dropped                                             |

## Open questions for the client

1. **BIR:** softcopy receipts aren't official receipts or invoices. How does the store handle BIR requirements today (e.g. a manual booklet)?
2. **Senior/PWD:** which discount rate applies to the goods they sell? (Both the rate and VAT exemption are settings.)
3. **VAT:** is the store VAT-registered? (Tax rate starts at 0%.)
