"""
graphs.py - Algorithm 1: bar charts of the Top 10 foods for each nutrient.

Input : nutrients_cleaned.csv (made by cleaningData.py)
Output: charts/top_<nutrient>.svg and charts/low_kcals.svg

Each chart uses one colour per nutrient (the same colours as the website), and
the bars are horizontal so the long food names stay readable.
"""
import os
import pandas as pd
import pygal
from chartStyle import PYGAL_CSS, make_style  # shared fonts and colours


# (file name, column, chart title, colour, largest or smallest values)
CHARTS = [
    ("top_protein", "protein", "Top 10 foods by protein (g per 100 g)", "#a0522d", "largest"),
    ("top_carbs", "carbs", "Top 10 foods by carbohydrates (g per 100 g)", "#d6408c", "largest"),
    ("top_fats", "fat", "Top 10 foods by fat (g per 100 g)", "#c9a400", "largest"),
    ("top_satfat", "satFat", "Top 10 foods by saturated fat (g per 100 g)", "#b8860b", "largest"),
    ("top_fiber", "fiber", "Top 10 foods by fibre (g per 100 g)", "#4a7c2a", "largest"),
    ("top_salt", "salt", "Top 10 foods by salt (g per 100 g)", "#4f6d8f", "largest"),
    ("top_kcals", "calories", "Top 10 highest-calorie foods (kcal per 100 g)", "#cc3600", "largest"),
    ("low_kcals", "calories", "Top 10 lowest-calorie foods (kcal per 100 g)", "#3d7a7a", "smallest"),
]

# The database also has ingredients that nobody eats 100 g of (protein
# isolate, dried garlic powder, sweetener tablets, soup powder...). They would
# fill every Top 10, so the charts only use foods eaten as they are.
INGREDIENTS = r"sweetener|powder|dried|isolate|concentrate|instant|extract|gluten \("

# Drinks and liquids are left out of the lowest-calorie chart: otherwise it is
# only water, stock and juices, which says little about what to eat.
NOT_IN_LOW_KCALS = ["Drinks"]
LIQUIDS = r"juice|stock|nectar|broth|water"

df = pd.read_csv("nutrients_cleaned.csv")
df = df[~df["food"].str.contains(INGREDIENTS, case=False)]
os.makedirs("charts", exist_ok=True)


def create_bar_chart(title, rows, column, colour):
    """Build one horizontal bar chart from a DataFrame of 10 rows."""
    chart = pygal.HorizontalBar(style=make_style([colour]), css=PYGAL_CSS, show_legend=False,
                                print_values=True, height=420, truncate_label=-1,
                                margin=14, spacing=12, show_y_guides=False)
    chart.title = title
    # Reversed so the biggest value is at the top of the chart.
    rows = rows.iloc[::-1]
    chart.x_labels = list(rows["food"])
    chart.add(column, list(rows[column]))
    # About 6-8 evenly spaced numbers on the axis (pygal's own choice can be
    # every whole number, which overlaps on short scales like salt).
    top = rows[column].max()
    step = next(s for s in (1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500) if top / s <= 8)
    chart.y_labels = list(range(0, int(top // step + 1) * step + 1, step))
    return chart


for filename, column, title, colour, which in CHARTS:
    if which == "largest":
        rows = df.nlargest(10, column)
    else:
        solid = ~df["category"].isin(NOT_IN_LOW_KCALS) & ~df["food"].str.contains(LIQUIDS, case=False)
        rows = df[solid].nsmallest(10, column)
    create_bar_chart(title, rows, column, colour).render_to_file(f"charts/{filename}.svg")
    print(f"charts/{filename}.svg:", "; ".join(f"{f} {v}" for f, v in zip(rows["food"], rows[column])))
