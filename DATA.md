# Data and integration guide

Keep each event as a separate row. All example values and counts in [demo.json](examples/demo.json) are fictional.

| Field | Rule |
| --- | --- |
| `id` | Unique string of 1 to 48 characters. Start with an ASCII letter or digit. Remaining characters may also include a hyphen or underscore. |
| `title` | Event title, up to 110 characters. |
| `programme` | Health, Education, Water & hygiene, Welfare, Environment or Other. |
| `team` and `partner` | Organising team and optional partner organisation, up to 100 characters each. Leave partner empty if unknown. |
| `venue` and `region` | Venue or community up to 120 characters and state or region up to 75 characters. |
| `date` | Calendar date in YYYY-MM-DD format through the device’s current day, or `null` for an unconfirmed date. |
| `attendance` | Count of people at this event. A person who used multiple services contributes one to attendance. |
| `basis` | `counted` or `estimated`. Missing attendance sets the value to `unknown`. |
| `services` | Number of individual service contacts at the event, independent of the attendance count. |
| `volunteers` | Volunteers at the event. The same volunteer at two events contributes two shifts. |
| `summary` | Public-facing description of up to 1,300 characters. Exclude personal information. |
| `status` | `draft` or `reviewed`. Always treat unfamiliar imports as drafts. |

Counts are integers from 0 through 999,999,999 or `null`. Unknown values stay unknown. Totals add the known values, and the corresponding `Known` properties count how many reports supplied them. A group without any headcounts has `attendance: null`. If either counted or estimated data is absent, its numeric subtotal is zero, so check the coverage fields before labelling the result.

## Functions

Import the named functions from `src/core.js`. They are independent of the browser interface.

- `validateAll(rows)` returns cleaned copies and rejects malformed, duplicate or oversized batches. It checks duplicate IDs and repeated combinations of title, venue, region and date after basic text normalisation. Two otherwise identical undated events need distinct titles. The check cannot recognise all duplicates. The batch limit is 1,000 events.
- `matching(rows, {q, region, year, status})` accepts optional filters. A year is a four-digit string or `unknown`. Pass validated records to matching and reporting functions.
- `totals(rows)` and `breakdown(rows, 'region')` or `breakdown(rows, 'programme')` aggregate reviewed data. The total row also reports draft counts.
- `publicJSON(rows, sample)` and `publicCSV(rows, sample)` validate the records and return reviewed entries only. Pass `true` for fictional examples. The JSON envelope has `format` equal to `outreach-desk/public/v1`, a boolean `sample` and an array of `reports`. CSV adds a dataset label, quotes each cell and prefixes common spreadsheet formula triggers with an apostrophe. Prefer JSON if exact free text matters.
- `workingFile(rows)` creates a private JSON document that includes drafts. Use it for your own aggregate entries only. Its format is `outreach-desk/working/v1` and `sample` is false. `readWorkingFile(text)` validates it and resets review decisions. Pass `true` as the second argument only for a trusted copy.

All exports use an explicit list of fields. Extra fields are discarded, so retain original source files separately if necessary. The practical file limit is 12 MB. The app does not combine files, automatically check identity, process photos or connect directly to external form systems.
