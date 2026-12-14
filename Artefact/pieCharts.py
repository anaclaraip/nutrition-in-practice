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
from chartStyle import PYGAL_CSS, make_style  # shared fonts and colours

KCAL_PER_GRAM = {"protein": 4, "carbs": 4, "fat": 9}
LABELS = {"protein": "Protein", "carbs": "Carbs", "fat": "Fat"}
COLOURS = ("#a0522d", "#d6408c", "#c9a400")  # protein, carbs, fat (same as website)

df = pd.read_csv("nutrients_cleaned.csv")
os.makedirs("charts", exist_ok=True)


def slug(text):
    """'Fish & seafood' -> 'fish_seafood' (a safe file name)."""
    return re.sub(r"[^a-z0-9]+", "_", text.lower()).strip("_")


style = make_style(COLOURS)

summary = {}
for group in sorted(df["category"].unique()):
    group_data = df[df["category"] == group]

    # Calories from each macro, summed over every food in the group.
    energy = {m: (group_data[m] * k).sum() for m, k in KCAL_PER_GRAM.items()}
    total = sum(energy.values())
    shares = {m: round(100 * e / total, 1) for m, e in energy.items()}
    summary[group] = {"file": f"charts/pie_{slug(group)}.svg", "foods": int(len(group_data)),
                      "shares": shares}

    chart = pygal.Pie(style=style, css=PYGAL_CSS, inner_radius=0.45, print_values=True, height=420,
                      legend_at_bottom=True, legend_at_bottom_columns=3, margin=14)
    # The website shows the group name next to the chart, so the title stays short.
    chart.title = "% of calories from each macro"
    chart.value_formatter = lambda v: f"{v:.0f}%"
    for macro, share in shares.items():
        chart.add(LABELS[macro], share)
    chart.render_to_file(summary[group]["file"])
    print(f"{group:<35} {shares}")

with open("charts/pie_summary.json", "w", encoding="utf-8") as f:
    json.dump(summary, f, indent=1)
print("Saved a pie chart for each food group in charts/")
