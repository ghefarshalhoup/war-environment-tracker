# The Last Trend Bender

**An atlas of the environmental traces of war in Ukraine, built on NASA satellite data. Pick a place, open a variable, and see whether a change is a real trend, a sudden shock or just noise.**

[![Tests](https://github.com/ghefarshalhoup/war-environment-tracker/actions/workflows/tests.yml/badge.svg)](https://github.com/ghefarshalhoup/war-environment-tracker/actions/workflows/tests.yml)

**[Open the live atlas →](https://ghefarshalhoup.github.io/war-environment-tracker/#/atlas)**

![The atlas: an illustrated map of Ukraine with places to choose and four groups of variables](docs/screenshots/atlas-poc/1-choose-place-desktop.png)

Built by a team of two for the NASA Space Apps Challenge 2026.

## What we found

Did the 2022 invasion leave a mark that satellites can see? NO₂, a gas that comes mostly from traffic, industry and power plants, fell sharply in the cities under attack:

| City | NO₂ in March to August 2022, against 2015 to 2019 |
|---|---:|
| Kharkiv | −29% |
| Kyiv | −28% |
| Kraków, Poland (for comparison) | −11% |
| Prague, Czechia (for comparison) | −7.5% |

That is a **shock, not a trend**. Across 368 trend tests, the only place with a significant long-term trend is Prague, where NO₂ was already falling before the war.

The data shows when and where the air changed. It can't prove that the war was the cause.

## The decision that shaped it

**"Too little data" is a result.** A dramatic map would have been easy to make. Instead, every card gives a plain verdict: significant, not significant, or too little data. Fires, for example, have only four comparable seasons, so the atlas refuses to call a trend.

With 368 tests, some would look significant by pure luck, so the results are corrected for that. The trade-off is that a small real change could be missed.

![Two cards side by side: no significant NO₂ trend in southern Ukraine, a significant fall in Prague](docs/screenshots/atlas-poc/6-no2-prague-desktop.png)

## What you can explore

- Seven places in Ukraine, with Kraków and Prague for comparison
- 25 variables in four groups: air, fire, water and earth
- The full record from 2015 to 2022, or only the years before the invasion
- The definition, source, test and limits on the back of every card

## Run it

You need Python 3.11 and Node 20.19 or newer.

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r backend/requirements.txt
uvicorn backend.main:app --port 8000
```

In a second terminal:

```bash
cd frontend
npm ci
npm run dev                        # http://127.0.0.1:5173/#/atlas
```

To repeat the analysis, run the tests or publish the site, see [docs/running.md](docs/running.md).

## How it works

```mermaid
flowchart LR
    N["NASA data<br/>OMI, VIIRS, POWER"] --> P["Python analysis<br/>src/"]
    P --> R["Result files<br/>reports/"]
    R --> A["FastAPI<br/>backend/"]
    A --> F["React atlas<br/>frontend/"]
```

Nothing is calculated in the browser, so every number on screen can be traced to a file in this repository. Each choice in the analysis is written down in the [decisions log](docs/decisions.md).

## Team

- **[Ghefar Shalhoup](https://github.com/ghefarshalhoup):** study design, product decisions, the atlas and its story.
- **[Husam](https://github.com/HosamSh1408):** the data core, from NASA downloads to statistics and the data behind the API.

## Use of AI

Claude wrote most of the frontend, and parts of the backend, analysis, tests and documentation. Codex and ChatGPT were used for review and audits. Commits written with Claude say so.

The painted map is AI-generated and marked as such in the app. It is fitted to the true border, and every place is drawn from real coordinates ([how](docs/base-map.md)). All charts come from the result files.

## Sources

[NASA Giovanni](https://giovanni.gsfc.nasa.gov/) (OMI NO₂), [NASA FIRMS](https://firms.modaps.eosdis.nasa.gov/) (VIIRS fires), [NASA POWER](https://power.larc.nasa.gov/) (weather and soil). The study began by repeating [Ialongo et al. (2023)](https://www.nature.com/articles/s41598-023-42118-w).
