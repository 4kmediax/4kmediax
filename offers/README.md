# 4KMEDIA Offers: Free Website Program 2027

The campaign site for `offers.4kmedia.in`: landing page, nine-screen application form and admin area.
It is a separate Next.js app inside the main website's repository, with its own dependencies and its own Vercel project.

## Before launch

```bash
npm run launch-check
```

This lists every commercial term nobody has approved yet, and exits with an error while any remain.
Until a value is set in `src/config/campaign.ts`, the site hides it or says it is being finalised.

| Setting | Decides |
| --- | --- |
| `terms.*` | Page limit, updates limit, hosting renewal, deadline, selection date, timeline, source code, ownership, minimum operating period, data retention |
| `extras` | SSL and SEO setup: shown only when `approved: true` |
| `projects` | Portfolio. The section is hidden while empty. Add only verified work, and client names or links only with permission |
| `campaign.legalApproved` | Removes the "Draft" notice from the terms, privacy and guidelines pages |
| `campaign.policyVersion` | Stored with every consent. Change it whenever those texts change |

`terms.minimumOperatingMonths` is displayed but not enforced: the form asks only for the year of establishment, so reviewers check it.

## Run locally

Needs Node 22.18 or later.

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

The public pages work without a database. The form then explains that it cannot submit; it never pretends to succeed.

## Set up Supabase

1. Create a project. A region in India (Mumbai) keeps applicant data close.
2. Run the files in `supabase/migrations` in order in the SQL editor, or use `supabase db push`.
3. Under Authentication, turn off new sign-ups.
4. Add yourself under Authentication > Users, then grant access with your user's id:

```sql
insert into public.admin_users (user_id, full_name, role)
values ('<user id>', '<your name>', 'admin');
```

| Role | Can do |
| --- | --- |
| `viewer` | Read applications and the audit log |
| `reviewer` | Also add notes, record verification, score, schedule, and move stages up to Not Selected |
| `admin` | Also select businesses, export CSV, change settings, delete applications |

Set `active = false` in `admin_users` to remove someone's access immediately.

The database enforces all of this. Browsers and the service key cannot read tables directly, every admin change goes through a function that checks the role and writes the audit log, and the limit of five holds even if two admins select at the same moment. Selected, Project Onboarding and Completed all count towards the limit.

## Deploy to Vercel

1. Import this repository as a **new** Vercel project. Keep the main website's project as it is.
2. Set **Root Directory** to `offers`. The framework is detected as Next.js.
3. Add the variables from `.env.example`. The four Supabase values and `NEXT_PUBLIC_SITE_URL` are required. `NEXT_PUBLIC_*` values are fixed at build time, so redeploy after changing one.
4. Under Settings > Domains, add `offers.4kmedia.in`. At your DNS provider, create the CNAME record Vercel shows for the name `offers`. HTTPS is issued automatically.
5. Submit a test application, find it in `/admin`, then delete it.

Rate limits rely on the `x-real-ip` header, which Vercel sets. On another host, make sure the proxy overwrites that header.

## Who is refused

- Anyone who answers "No" to an eligibility question, including whether the business is formally registered, or who names no registration in the verification step. Trade licences, bank proof and similar documents do not count. The server checks this again on submission.
- A business that has applied before. The database refuses a second application that shares an email, mobile number, GSTIN or domain. Delete the first application in the admin area to let a business apply again.

## Optional services

- **Email (Resend).** Set `RESEND_API_KEY`. The sender's domain must be verified in Resend.
- **Zoho CRM.** Create a Self Client at the Zoho API console with the scopes `ZohoCRM.modules.leads.CREATE,ZohoCRM.modules.leads.UPDATE,ZohoCRM.modules.leads.READ`, exchange the code for a refresh token, and set the three `ZOHO_` credentials. Leads are matched by email, and the lead source is "Free Website Program 2027" (add it to the picklist). Map custom fields with `ZOHO_FIELD_MAP`; unmapped values go into the lead's description. Failures show on the application with a "Sync now" button.
- **Another CRM.** Implement `CrmAdapter` from `src/lib/crm/types.ts` and return it from `getCrm()`.
- **Analytics.** Set the GA4 and Meta Pixel ids. Events: `apply_now_click`, `application_started`, `eligibility_completed`, `application_step_completed`, `application_abandoned`, `application_submitted`, `consultation_booked`. They carry step names, never answers. Abandonment fires when someone leaves the page mid-form, including a refresh, so read it as an upper limit.
- **Turnstile.** Set both keys to add a CAPTCHA before submission.

## Checks

```bash
npm run lint
```

```bash
npm run typecheck
```

```bash
npm test
```

```bash
npm run test:db
```

`test:db` needs a local, non-Supabase PostgreSQL server and a superuser. It creates and drops its own database.

## Where things are

| Path | Holds |
| --- | --- |
| `src/config` | Campaign terms, company details and page copy |
| `src/lib/application` | Form fields, validation shared by browser and server, scoring suggestions |
| `src/app/(site)` | Public pages |
| `src/app/admin`, `src/lib/admin` | Admin area |
| `src/app/api` | Eligibility and application endpoints |
| `supabase` | Migration and database tests |
