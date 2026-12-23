# Cyber Advent Calendar 2026 · Cyberattacks and data breaches

[**Explore the calendar**](https://xmas.karlcloud.de/) · [**Add a report**](https://xmas.karlcloud.de/#contribute) · [Suggest a correction](https://github.com/StasonJatham/cyber-advent-calendar/issues/new?template=report.yml)

Search public cybersecurity reports from December 1–24, 2026 by date, organization or source. Reports cover named organizations with confirmed unauthorized access or data exposure.

[Research sources and public breach registers](SOURCES.md)

[![December 2026 Cyber Advent Calendar with the latest report count](https://xmas.karlcloud.de/cyber-advent-linkedin.png)](https://xmas.karlcloud.de/)

## Add a report

[What qualifies](CONTRIBUTING.md#what-qualifies) · No phishing campaigns, vulnerability news or unverified claims.
1. [Search the archive](https://xmas.karlcloud.de/#archive) for the organization.
2. [Fill in the five fields](https://xmas.karlcloud.de/#contribute). The calendar generates the file and filename for you.
3. Review the draft on GitHub, fork if prompted, then **Propose changes** and **Create pull request**.

No local setup required. You can also [send a public tip without a pull request](https://github.com/StasonJatham/cyber-advent-calendar/issues/new?template=report.yml). Include a reputable source and leave out personal details or leaked material.

## How to read the data

Each entry uses the publication or notification date. A single supplier breach can generate several reports. Daily totals include regulatory filings, follow-up coverage and customer notices. They measure reporting volume, not the number of unique attacks.

[Browse December 18](https://xmas.karlcloud.de/#dec-18) · [Download the JSON dataset](https://xmas.karlcloud.de/reports.json) · [View individual contributions](reports/)

Each JSON row contains the December day, affected organization, report type, English summary and source pairs. Original sources may be in other languages.

## Development

[Contribution guide and build instructions](CONTRIBUTING.md) · [GitHub Actions](https://github.com/StasonJatham/cyber-advent-calendar/actions/workflows/calendar.yml)

Pull requests run automated checks. After review and merge, the main branch rebuilds the calendar and publishes to Cloudflare Pages.

## Email notifications

Select **Get notified**, enter your email and at least one filter, then select **Verify my email** in the message within 24 hours. No account is needed. Filters match the whole field without regard to case. Use `*` for any text, e.g. `Acme*` or `*patient data*`. If you fill in both fields, both must match. Existing reports are previewed only.

Each update sends at most one digest per address. The first five matches include dates, descriptions and linked sources. For more, the calendar link applies the matching filters to the full archive. The link contains your filter terms, so take care when sharing it. **Unsubscribe from all alerts** removes the address, filters and delivery history in one click.

### Running the alert service

The build generates `alerts-feed.json`. Keep report file names stable because they identify reports across edits. For another tracker, use stable, namespaced IDs and ISO dates. Set SITE (with trailing slash), API and the Worker origin for that deployment, and replace the optional inline banner and sender branding. Matching and deduplication have no calendar cutoff.

After a successful main deployment, a separate workflow signs a wake-up request with the production secret ALERT_SIGNING_KEY. The Worker checks Turnstile for subscriptions and relays requests over a private service’s outbound socket. Local n8n triggers reconciliation and delivery, including a five-minute fallback. PostgreSQL stores verification state, receipts and the delivery queue. The first feed seeds history silently. One sender spaces messages 2–5 seconds apart, retries transient failures with jittered exponential backoff and holds ambiguous SMTP outcomes for review. Completed messages lose their payload and expire after 30 days. Receipts persist until unsubscribe.

Run `node --test alerts/test.mjs` for template and filter checks. For integration tests use a fresh, disposable PostgreSQL database named alerts_test. From alerts/ run `npm ci --ignore-scripts` then `PGDATABASE=alerts_test node integration.mjs`. Never use the production database for these tests.
