"""
chartStyle.py - the look shared by every pygal chart (used by graphs.py and pieCharts.py).

The charts use the same fonts as the website. The SVG files live in charts/,
so the font files are linked as ../fonts/...
"""
import os
import pygal
from pygal.style import Style

BODY_FONT = "'Nunito Sans', Candara, 'Segoe UI', Helvetica, sans-serif"
TITLE_FONT = "Fraunces, Georgia, serif"

FONT_CSS = (
    "inline:"
    "@font-face{font-family:'Nunito Sans';src:url(../fonts/nunito-sans.woff2) format('woff2');font-weight:300 800}"
    "@font-face{font-family:'Fraunces';src:url(../fonts/fraunces.woff2) format('woff2');font-weight:300 800}"
    ".title{font-weight:700;font-variation-settings:'SOFT' 100}"
)

# pygal looks for its "style.css" in the current folder first. This folder has
# the website's style.css, so pygal must be given the full path to its own CSS,
# otherwise the charts lose their colours.
PYGAL_CSS = ["file://" + os.path.join(os.path.dirname(pygal.__file__), "css", name)
             for name in ("style.css", "graph.css")] + [FONT_CSS]


def make_style(colours):
    """A pygal Style with the website's fonts, big enough to read at half width."""
    return Style(
        colors=tuple(colours),
        background="white",
        plot_background="white",
        foreground="#4a3a30",
        foreground_strong="#2b2118",
        foreground_subtle="#d9cfc7",
        font_family=BODY_FONT,
        title_font_family=TITLE_FONT,
        title_font_size=26,
        label_font_size=17,
        major_label_font_size=17,
        value_font_size=16,
        legend_font_size=19,
        tooltip_font_size=17,
        opacity=".88",
        opacity_hover="1",
    )
