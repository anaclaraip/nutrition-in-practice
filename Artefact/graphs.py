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
from pygal.style import Style

# pygal looks for its "style.css" in the current folder first. This folder has
# the website's style.css, so pygal must be given the full path to its own CSS,
# otherwise the charts lose their colours.
PYGAL_CSS = ["file://" + os.path.join(os.path.dirname(pygal.__file__), "css", name)
             for name in ("style.css", "graph.css")]

df = pd.read_csv("nutrients_cleaned.csv")
os.makedirs("charts", exist_ok=True)

# (file name, column, chart title, colour, largest or smallest values)
CHARTS = [
    ("top_protein", "Protein", "Top 10 foods by protein (g per 100 g)", "#a0522d", "largest"),
    ("top_carbs", "Carbs", "Top 10 foods by carbohydrates (g per 100 g)", "#d6408c", "largest"),
    ("top_fats", "Fat", "Top 10 foods by fat (g per 100 g)", "#c9a400", "largest"),
    ("top_satfat", "Sat.Fat", "Top 10 foods by saturated fat (g per 100 g)", "#b8860b", "largest"),
    ("top_fiber", "Fiber", "Top 10 foods by fibre (g per 100 g)", "#4a7c2a", "largest"),
    ("top_kcals", "Calories", "Top 10 highest-calorie foods (kcal per 100 g)", "#cc3600", "largest"),
    ("low_kcals", "Calories", "Top 10 lowest-calorie foods (kcal per 100 g)", "#3d7a7a", "smallest"),
]


def create_bar_chart(title, rows, column, colour):
    """Build one horizontal bar chart from a DataFrame of 10 rows."""
    style = Style(colors=(colour,), background="white", plot_background="white",
                  font_family="Candara, Helvetica, sans-serif",
                  title_font_size=18, label_font_size=13, value_font_size=12)
    chart = pygal.HorizontalBar(style=style, css=PYGAL_CSS, show_legend=False,
                                print_values=True, height=420)
    chart.title = title
    # Reversed so the biggest value is at the top of the chart.
    rows = rows.iloc[::-1]
    chart.x_labels = list(rows["Food"])
    chart.add(column, list(rows[column]))
    return chart


for filename, column, title, colour, which in CHARTS:
    if which == "largest":
        rows = df.nlargest(10, column)
    else:
        rows = df.nsmallest(10, column)
    create_bar_chart(title, rows, column, colour).render_to_file(f"charts/{filename}.svg")
    print(f"charts/{filename}.svg:", ", ".join(rows["Food"]))
