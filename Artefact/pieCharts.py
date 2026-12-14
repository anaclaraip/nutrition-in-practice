"""
pieCharts.py - Algorithm 2: where the calories come from in each food group.

Input : nutrients_cleaned.csv (made by cleaningData.py)
Output: charts/pie_<group>.svg, one per category, and charts/pie_summary.json

Why the chart shows protein, carbs and fat only:
  Saturated fat is already part of fat, and fibre is already part of carbs.
  Adding them as separate slices would count the same grams twice.

Why it uses calories instead of grams:
  1 g of protein or carbs = 4 kcal, but 1 g of fat = 9 kcal. A chart in grams
  makes fat look less important than it really is in the diet.
"""
import json
import os
import re
import pandas as pd
import pygal
from pygal.style import Style

# pygal looks for its "style.css" in the current folder first. This folder has
# the website's style.css, so pygal must be given the full path to its own CSS,
# otherwise the charts lose their colours.
PYGAL_CSS = ["file://" + os.path.join(os.path.dirname(pygal.__file__), "css", name)
             for name in ("style.css", "graph.css")]

KCAL_PER_GRAM = {"Protein": 4, "Carbs": 4, "Fat": 9}
COLOURS = ("#a0522d", "#d6408c", "#c9a400")  # protein, carbs, fat (same as website)

df = pd.read_csv("nutrients_cleaned.csv")
os.makedirs("charts", exist_ok=True)


def slug(text):
    """'Fish, Seafood' -> 'fish_seafood' (a safe file name)."""
    return re.sub(r"[^a-z0-9]+", "_", text.lower()).strip("_")


style = Style(colors=COLOURS, background="white", plot_background="white",
              font_family="Candara, Helvetica, sans-serif",
              title_font_size=18, legend_font_size=14, value_font_size=14)

summary = {}
for group in df["Category"].unique():
    group_data = df[df["Category"] == group]

    # Calories from each macro, summed over every food in the group.
    energy = {m: (group_data[m] * k).sum() for m, k in KCAL_PER_GRAM.items()}
    total = sum(energy.values())
    shares = {m: round(100 * e / total, 1) for m, e in energy.items()}
    summary[group] = {"file": f"charts/pie_{slug(group)}.svg", "foods": int(len(group_data)),
                      "shares": shares}

    chart = pygal.Pie(style=style, css=PYGAL_CSS, inner_radius=0.4, print_values=True, height=420)
    chart.title = f"{group}: % of calories from each macro"
    chart.value_formatter = lambda v: f"{v:.0f}%"
    for macro, share in shares.items():
        chart.add(macro, share)
    chart.render_to_file(summary[group]["file"])
    print(f"{group:<35} {shares}")

with open("charts/pie_summary.json", "w", encoding="utf-8") as f:
    json.dump(summary, f, indent=1)
print("Saved a pie chart for each food group in charts/")
