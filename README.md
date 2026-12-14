# Health Goals Through Nutrition

A website that uses data analysis of a Kaggle food dataset to help people learn about
nutrition and work towards their health goals. Originally made as an LCCS coursework project.

## Run it

```bash
python -m venv .venv
.venv\Scripts\activate            # Windows  (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
cd Artefact
python app.py
```

Then open <http://127.0.0.1:5000>.

With the server running, user profiles are saved in `Artefact/users.csv` and are shared by
everyone using the site. You can also open `Artefact/artefact.html` directly without the server.
In that case profiles are only kept in that browser (localStorage).

## Rebuild the data and charts

Run these from inside `Artefact/`, in this order:

| Script | What it does |
|---|---|
| `cleaningData.py` | Cleans `nutrients_csvfile.csv` and writes `nutrients_cleaned.csv`, `foods.json` and `js/data.js` |
| `graphs.py` | Algorithm 1: Top 10 bar charts for each nutrient, saved in `charts/` |
| `pieCharts.py` | Algorithm 2: the % of calories from each macro per food group, saved in `charts/` |

Both chart scripts take their fonts and colours from `chartStyle.py`.

## Pages

For a full description of every feature, see [FEATURES.md](FEATURES.md).

- `artefact.html`: home page, with the Favourites box, the calorie calculator and the Learn section
- `myProfile.html`: enter a username, a daily calorie goal, a health goal and up to 10 favourite foods
- `explore.html`: how the data was cleaned, a chart builder, a food comparison and a searchable table
