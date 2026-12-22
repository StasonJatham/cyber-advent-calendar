# Contribute to the Cyber Advent Calendar

[Prepare a pull request](https://xmas.karlcloud.de/#contribute) · [Suggest a report or correction](https://github.com/StasonJatham/cyber-advent-calendar/issues/new?template=report.yml)

The form prepares one JSON file. Review it in GitHub, fork if prompted, propose the change on a new branch and choose **Create pull request**. If GitHub loses the draft during sign-in, return to the form and download the file. Add it under [reports/](https://github.com/StasonJatham/cyber-advent-calendar/tree/main/reports).

## What qualifies

Use a public notice from the affected organization, regulatory filing or reputable news report dated December 1–24, 2026. Use the publication or notification date even if the incident occurred earlier.

All types of organizations qualify, including businesses, government agencies, schools, universities, hospitals, clubs and nonprofits. Confirmed unauthorized access is sufficient even when no data was stolen.

A source must name the affected organization and confirm at least one of the following.

- Someone accessed the organization’s systems or accounts without authorization. If data theft remains uncertain, say so.
- The organization’s data was exposed or stolen. For a supplier incident, list a customer only if the source confirms that the customer’s data was accessed or exposed.

Exclude phishing campaigns, attacks on product users, malicious downloads, vulnerability announcements, outages alone and unverified claims. For example, a confirmed intrusion into a retailer’s ordering system qualifies. A phishing email impersonating the retailer does not.

Check the archive, [open pull requests](https://github.com/StasonJatham/cyber-advent-calendar/pulls) and issues for the same incident under alternate names. Update existing reports when coverage repeats.

Use the [research directory](SOURCES.md) to find public notices. Add a stable link there when a new register or news outlet yields multiple qualifying reports.

## Add a report manually

1. Search the [archive](https://xmas.karlcloud.de/#archive) for the organization and incident first.
2. [Create a report on GitHub](https://github.com/StasonJatham/cyber-advent-calendar/new/main/reports). Sign in and fork if prompted. Name the file after the organization and date, for example `example-retail-12.json`.
3. Paste this example and replace all five values.

```json
{
  "day": 12,
  "name": "Example Retail",
  "summary": "The retailer confirmed unauthorized access to its order system. It said it was still investigating whether personal data was affected.",
  "source": "Example Retail",
  "url": "https://retail.example/security-notice"
}
```

4. Choose **Commit changes** or **Propose changes**, then **Create pull request**. Include the publication date and explain any overlap with another report. No local setup is required.

Use an integer from 1 to 24 for the December reporting day. Cite a public HTTPS link to an official notice or reputable news report. Write a short original summary in English. Distinguish allegations from confirmed facts. Never submit stolen data, private emails, credentials, personal details, exploit instructions or links to criminal sites. For corrections, edit the existing entry and explain the change.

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
