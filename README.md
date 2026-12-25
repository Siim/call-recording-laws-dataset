---
license: cc-by-4.0
language:
- en
pretty_name: Call Recording Laws (84 places, with sources)
size_categories:
- n<1K
task_categories:
- question-answering
- text-classification
tags:
- legal
- law
- call-recording
- consent
- wiretapping
- privacy
- gdpr
- telephony
configs:
- config_name: jurisdictions
  default: true
  data_files: data/jurisdictions.csv
- config_name: sources
  data_files: data/sources.csv
- config_name: openers
  data_files: data/openers.csv
---

# Call recording laws dataset

Can you record a phone call you are part of? This dataset answers that for 84 places: all 50 US states, Washington DC and 33 countries (the EU, the UK, Norway, Iceland, Switzerland, Canada and Australia). Every answer comes with the law it rests on, 402 source links in total, a confidence rating and the date it was checked.

Try it as a tool: the [call recording laws checker](https://superscribe.io/tools/call-recording-laws) uses this data and also compares two places, for calls across a border.

## What is in it

| File | Contents |
|---|---|
| [data/jurisdictions.csv](data/jurisdictions.csv) | One row per place |
| [data/jurisdictions.json](data/jurisdictions.json) | The same records with sources and notes nested |
| [data/sources.csv](data/sources.csv) | 402 sources: statutes, regulators, courts and secondary guides |
| [data/openers.csv](data/openers.csv) | 37 polite ways to say "I record my calls, is that OK?" in the local language |
| [data/jurisdictions/](https://github.com/Siim/call-recording-laws-dataset/tree/main/data/jurisdictions) | On GitHub: the source files, one JSON per place. Edit these |

Of the 84 places, 53 let one participant record without asking and 31 need everyone to agree. That count is about a participant recording their own phone call. In most countries a business has extra duties, such as telling the other person at the start.

## Fields

| Field | Meaning |
|---|---|
| `slug` | The key, for example `texas` or `estonia`. Use this, because two-letter codes clash: `DE` is Delaware and Germany |
| `kind`, `code`, `region` | US state or country, its postal or ISO code, and a rough region |
| `phoneConsent` | `one-party` or `all-party`, for a participant recording a phone call. Where sources disagree, the stricter reading |
| `inPersonConsent` | Only where talks in person follow another rule (Connecticut, Nevada, Oregon) |
| `summary`, `phoneCalls`, `inPerson` | The rule in plain English |
| `business`, `disclosure`, `penalties` | What a business must do, what counts as notice or consent, and what a breach can cost |
| `statuteRef` | Short citation |
| `notes` | Exceptions, recent changes and disagreements between sources |
| `confidence` | `high` for 65 places, `medium` for 19 |
| `lastChecked` | All records: 14 October 2026 |

## Use it

```python
import pandas as pd

url = "https://raw.githubusercontent.com/Siim/call-recording-laws-dataset/main/data/jurisdictions.csv"
laws = pd.read_csv(url)
print(laws[laws.phoneConsent == "all-party"][["name", "statuteRef"]])
```

## How it was made, and what it is not

The records were researched in October 2026 with AI assistance, from official legislation sites, regulators, court decisions and established guides, and each one was checked a second time against its sources. No lawyer has reviewed them.

This is general information, not legal advice. A single label cannot carry every rule: the answer can change with where each person is, why the call is recorded and what happens to the recording afterwards. Read the notes and the linked statute before you rely on a record.

## Corrections

Laws change, and corrections are very welcome. Open an issue or a pull request [on GitHub](https://github.com/Siim/call-recording-laws-dataset) with the place, the field and a link to the statute, regulator or court page. Edit the file in `data/jurisdictions/`, then run `node scripts/build.ts` (Node 22.18 or later).

## Licence and credit

[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Use it for anything, also commercially, and credit it like this:

> Call recording laws dataset, Superscribe, https://superscribe.io/tools/call-recording-laws

The licence covers this compilation and its text. The linked laws and articles keep their own terms.
