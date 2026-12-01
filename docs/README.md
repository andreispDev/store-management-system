# Store Management System — Plan

A store management system with an offline-first POS terminal, for **one business with many branches**, built entirely on **free tiers**.

|                  |                                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------------ |
| **Apps**         | Admin Web (React + TypeScript) · POS app (React Native + Expo, Android + iPhone, works offline)        |
| **Backend**      | Supabase (Postgres, Google sign-in, storage) + PowerSync (offline sync) + Node.js functions on Netlify |
| **Sign-in**      | Google SSO for staff · device login + PIN for cashiers on the POS                                      |
| **Icons**        | Solar                                                                                                  |
| **Cost**         | $0/month · Apple Developer account $99/year for the iPhone app                                         |
| **Not included** | QR or barcode scanning, integrated card payments                                                       |

## Read in this order

| #   | Document                                   | What it answers                                                        |
| --- | ------------------------------------------ | ---------------------------------------------------------------------- |
| 1   | [PRD](01-PRD.md)                           | What we're building, for whom, which features, what success looks like |
| 2   | [Architecture](02-ARCHITECTURE.md)         | How the pieces fit, sign-in, offline sync, environments, security      |
| 3   | [Database](03-DATABASE.md)                 | Tables, row-level security, triggers, sync rules, size budget          |
| 4   | [UI & UX](04-UI-UX.md)                     | Screens, flows, design tokens, Solar icons, accessibility              |
| 5   | [Epics & stories](05-EPICS-AND-STORIES.md) | 16 epics, their issues, admin and cashier user stories, milestones     |
| 6   | [CI/CD](06-CI-CD.md)                       | GitHub Actions pipeline, backups, security scanning                    |
| 7   | [Coding standards](07-CODING-STANDARDS.md) | How the code stays readable and documented                             |

## Decisions log

| Date       | Decision                                                                                                              |
| ---------- | --------------------------------------------------------------------------------------------------------------------- |
| 2026-12-02 | Free tiers only (Apple fee accepted as the one exception)                                                             |
| 2026-12-02 | Supabase + PowerSync chosen over Firebase                                                                             |
| 2026-12-02 | Google is the only SSO provider                                                                                       |
| 2026-12-02 | Scope: one business, many branches                                                                                    |
| 2026-12-02 | Mobile targets Android and iPhone                                                                                     |
| 2026-12-02 | Web hosting on Netlify (Vercel's free plan is non-commercial only)                                                    |
| 2026-12-02 | Cashiers unlock the POS with a PIN on a manager-registered device                                                     |
| 2026-12-02 | GitHub repository is public: CodeQL enabled; no secrets, real customer data or client-identifying details in the repo |

## Open questions

1. Which country, currency and tax rules apply?
2. Which thermal printer model will the stores use?
3. ~~Public or private repository?~~ **Decided: public** (2026-12-02), so free CodeQL scanning is available.

## Waiting for your approval

- [x] Install `modern-web-guidance` and the `unslop` plugin (done 2026-12-02)
- [ ] Create the GitHub repository, labels, milestones, epics and issues
- [ ] Add the CI/CD workflows
- [ ] Start building (epic E1)
