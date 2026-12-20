# Cyber Advent Calendar 2026

[Open the calendar](https://xmas.karlcloud.de/) · [Builds](https://github.com/StasonJatham/cyber-advent-calendar/actions/workflows/calendar.yml)

Browse public cybersecurity reports by the day they were published or customers were notified in December 2026. A supplier breach can trigger several notices. Each day counts all reports, including regulatory filings. Several reports may describe the same incident.

## Add a report

1. Search the [archive](https://xmas.karlcloud.de/#archive) for the organization and incident first.
2. [Create a report on GitHub](https://github.com/StasonJatham/cyber-advent-calendar/new/main/reports). Sign in and fork if prompted. Name the file after the organization and date, for example `example-library-12.json`.
3. Paste this example and replace all five values.

```json
{
  "day": 12,
  "name": "Example Library",
  "summary": "The library reported a disruption to its online catalog. It said it was still investigating whether personal data was affected.",
  "source": "Example Library",
  "url": "https://library.example/security-notice"
}
```

4. Choose **Commit changes** or **Propose changes**, then **Create pull request**. Include the publication date and explain any overlap with another report. No local setup is required.

Use an integer from 1 to 31 for the December reporting day. Cite a public HTTPS link to an official notice or reputable news report. Write a short original summary in English. Distinguish allegations from confirmed facts. Never submit stolen data, private emails, credentials, personal details, exploit instructions or links to criminal sites. For corrections, edit the existing entry and explain the change.

## Build and review

Use Node.js 24, ImageMagick, librsvg and a POSIX shell. On Ubuntu install `imagemagick librsvg2-bin`. With TMPDIR set to a writable temporary directory, run:

```sh
node build.mjs
sh social.sh
node check.mjs
```

Open `public/index.html`. The original December snapshot lives in `archive.json`. Its rows contain day, organization, category, note and an array of source pairs. New reports belong in `reports/`. The build generates the combined JSON, static HTML and LinkedIn artwork. Run `node art.mjs` only if editing the pixel illustrations.

Pull requests build without deployment credentials. Review the sources, dates and changes before merging. Only the production job on main publishes the checked static files to Cloudflare Pages. The Share button links to the selected date. The calendar has 24 Advent doors and expands for later December reports.

Jersey 10 is distributed under the [SIL Open Font License](public/OFL.txt).
