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
