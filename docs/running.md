# Running the analysis and publishing the site

The steps behind the short instructions in the [README](../README.md).

## The analysis

The Python scripts in `src/` turn NASA data into the result files in `reports/`. The app only reads those files.

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt

python -m src.weather_power_pipeline --fetch   # only if data/raw/nasa_power is empty
python -m src.four_elements_analysis           # statistics and charts across air, fire, water and earth
python -m src.trend_results                    # regional NO2 series and reports/trend_results.json
python -m src.build_web_bundle                 # data for the older dashboard in web/
```

Methods: [four elements](four-elements-methods.md), [fire](fire-methods.md), [data](data-methods.md). Findings: [four elements](four-elements-findings.md), [air](air-findings.md), [fire](fire-findings.md). Every analysis decision: [decisions.md](decisions.md).

## Tests

```bash
cd frontend && npm ci && npm test && cd ..     # the atlas
pip install -r backend/requirements-dev.txt
python -m pytest backend/tests                 # the API
python -m pytest tests                         # the analysis
```

Five of the analysis tests read the original NASA FIRMS fire files, which are not kept in Git. Without them in `data/raw/firms_viirs/`, those five fail with "FIRMS raw input directory does not exist". [fire-methods.md](fire-methods.md) lists the files. The automatic checks on GitHub therefore run the atlas and API tests only.

## The online version

The atlas only reads finished results, so the public site is a static copy. `scripts/export_static_api.py` saves every API response as a file, and the app is built with `VITE_STATIC_API=1` to read those files. To publish after a change:

```bash
bash scripts/deploy_pages.sh
```

## The older dashboard

`web/` holds the first version, which needs no server code:

```bash
python -m http.server 8080 --directory web
```
