"""
cleaningData.py - turns the German Nutrient Database (BLS 4.0) into the
website's food list.

Data source: Bundeslebensmittelschluessel (BLS) 4.0, Max Rubner-Institut,
licensed CC BY 4.0 - https://blsdb.de/
Download "BLS_4_0_2025_DE.zip" from that site and unzip it so this file exists:
    ../bls_raw/extracted/BLS_4_0_2025_DE/BLS_4_0_Daten_2025_DE.xlsx
(or pass another path:  python cleaningData.py path/to/BLS_4_0_Daten_2025_DE.xlsx)

Output: nutrients_cleaned.csv   (one row per food, every value per 100 g)
        foods.json              (the same data for the website's JavaScript)
        js/data.js              (foods + row counts of each step, for the website)

Steps (each one is numbered below):
  1. Read the Excel file (all values per 100 g already).
  2. Keep only the basic version of each food (not boiled/fried/... variants).
  3. Remove recipes/dishes and salt & spices.
  4. Convert text markers ("TR", "<LOD", "-") to numbers or "unknown".
  5. Give each food one of the website's 15 groups.
  6. Make every food name unique (profiles store foods by name).
  7. Validate: drop rows whose numbers are physically impossible.
  8. Save the CSV, the JSON for the website and the cleaning report.
"""
import json
import sys
import pandas as pd

SOURCE = (sys.argv[1] if len(sys.argv) > 1 else
          "../bls_raw/extracted/BLS_4_0_2025_DE/BLS_4_0_Daten_2025_DE.xlsx")

# BLS nutrient code -> name used on the website. Every value is per 100 g.
NUTRIENTS = {
    "ENERCC": "calories",   # energy, kcal
    "PROT625": "protein",   # protein, g
    "FAT": "fat",           # total fat, g
    "FASAT": "satFat",      # saturated fatty acids, g
    "CHO": "carbs",         # AVAILABLE carbohydrate, g (fibre not included)
    "SUGAR": "sugar",       # mono- and disaccharides, g
    "FIBT": "fiber",        # total dietary fibre, g
    "NACL": "salt",         # salt (sodium chloride), g
    "ALC": "alcohol",       # ethanol, g        \
    "OA": "acids",          # organic acids, g   } only used for the energy check
    "POLYL": "polyols",     # sugar alcohols, g /
}
CHECK_ONLY = ["alcohol", "acids", "polyols"]

# The first letter of a BLS code is its food group. The 20 BLS groups are
# merged into 15 groups that fit the website (R and X/Y are removed in step 3).
GROUPS = {
    "B": "Bread & bakery",
    "C": "Grains & cereals", "E": "Grains & cereals",
    "K": "Potatoes & starches",
    "D": "Cakes, biscuits & snacks",
    "F": "Fruit",
    "G": "Vegetables",
    "H": "Pulses, nuts & tofu",
    "M": "Dairy & eggs",
    "T": "Fish & seafood",
    "U": "Meat",
    "V": "Poultry, game & offal",
    "W": "Sausages & cold cuts",
    "S": "Sweets & sugar",
    "N": "Drinks", "P": "Drinks",
    "Q": "Oils & fats",
}
# A few BLS groups mix two kinds of food. The first two characters of the code
# tell them apart: E1... are eggs (the rest of E is pasta) and K7... are
# mushrooms (the rest of K is potatoes and starches).
SUBGROUPS = {"E1": "Dairy & eggs", "K7": "Vegetables"}

report = []  # (step description, rows left) - shown on the website


def log(step, df):
    report.append({"step": step, "rows": int(len(df))})
    print(f"{step:<60} rows: {len(df)}")


# 1. Read the data ------------------------------------------------------------
# Each nutrient has three columns: the value, where it came from and a
# reference. Only the value columns are needed; their header starts with the
# nutrient code and contains the unit in [brackets], e.g. "FAT Fett [g/100g]".
# dtype=str keeps markers like "TR" exactly as they are written.
raw = pd.read_excel(SOURCE, dtype=str)
value_cols = {}
for col in raw.columns:
    code = col.split(" ")[0]
    if code in NUTRIENTS and "[" in col:
        value_cols[col] = NUTRIENTS[code]
missing = set(NUTRIENTS.values()) - set(value_cols.values())
if missing:
    sys.exit(f"Columns not found in {SOURCE}: {missing}")

df = raw[["BLS Code", "Food name"] + list(value_cols)].rename(
    columns={"BLS Code": "code", "Food name": "food", **value_cols})
df["food"] = df["food"].str.strip()
log("Raw BLS 4.0 database", df)

# 2. Basic versions only --------------------------------------------------------
# The last two digits of a code say how a food was prepared: "00" is the food
# as bought, other endings are boiled, fried, braised... versions of it
# ("Pork mince, raw" / "..., boiled" / "..., fried without fat (pan)").
# Keeping them all would fill the lists with near-duplicates.
df = df[df["code"].str.endswith("00")]
log("Kept only the basic version of each food", df)

# 3. Recipes and seasonings ---------------------------------------------------
# X and Y are recipes and whole dishes (calculated from their ingredients).
# R is salt, spices and additives - eaten in tiny amounts, so "per 100 g"
# values would be misleading next to normal foods.
df = df[df["code"].str[0].isin(GROUPS.keys())]
log("Removed recipes/dishes and salt & spices", df)

# 4. Text -> numbers --------------------------------------------------------
# "TR" = trace, "<LOD"/"<LOQ" = below what the lab can measure: almost 0.
# "-" = not known. That is NOT zero, so it becomes empty (None in the JSON).
numeric = list(NUTRIENTS.values())
for col in numeric:
    text = df[col].str.strip()
    text = text.mask(text.isin(["TR"]) | text.str.startswith("<"), "0")
    df[col] = pd.to_numeric(text, errors="coerce").round(1)
log("Converted text markers (TR, <LOD) to numbers", df)

# 5. Groups -------------------------------------------------------------------
df["category"] = df["code"].str[0].map(GROUPS)
for prefix, group in SUBGROUPS.items():
    df.loc[df["code"].str.startswith(prefix), "category"] = group

# 6. Unique names -------------------------------------------------------------
# A few different foods share an English name. Profiles store favourite foods
# by name, so the BLS code is added to the name in those cases.
dupes = df["food"].duplicated(keep=False)
df.loc[dupes, "food"] = df.loc[dupes, "food"] + " (" + df.loc[dupes, "code"] + ")"
print(f"Names made unique by adding the code: {int(dupes.sum())}")

# 7. Validation -------------------------------------------------------------
# A row is impossible if:
#  - saturated fat is more than total fat (it is a part of fat)
#  - sugar is more than the carbohydrates (it is a part of them)
#  - protein + fat + carbs + fibre is more than 100 g in 100 g. 10 g of room
#    is allowed: dry foods like soya flour reach ~108 g because protein is
#    estimated from nitrogen (x 6.25), which slightly overestimates it.
#  - the calories don't match the nutrients. The BLS documentation (5.2) gives
#    the formula it uses: 4 kcal/g protein, 9 fat, 4 carbs (without polyols),
#    2 fibre, 7 alcohol, 3 organic acids and 2.4 polyols (sugar alcohols),
#    so the check works for drinks, lemons and sweeteners too.
#  - the energy is unknown or negative.
# Unknown values ("-") are skipped by these checks, not counted as 0; the
# energy check is skipped for a food with any unknown value.
f = df[numeric].fillna(0)
estimated = (4 * f["protein"] + 9 * f["fat"] + 4 * (f["carbs"] - f["polyols"])
             + 2 * f["fiber"] + 7 * f["alcohol"] + 3 * f["acids"]
             + 2.4 * f["polyols"])
all_known = df[numeric].notna().all(axis=1)   # energy check needs every value
problems = (
    (df["satFat"] > df["fat"] + 0.5)
    | (df["sugar"] > df["carbs"] + 0.5)
    | (f["protein"] + f["fat"] + f["carbs"] + f["fiber"] > 110)
    | (all_known & ((df["calories"] - estimated).abs()
                    > (0.1 * df["calories"]).clip(lower=10)))
    | ~(df["calories"] >= 0)
)
if problems.any():
    print("\nRows removed by validation:")
    print(df[problems][["code", "food"] + numeric].to_string())
df = df[~problems]
log("Removed rows with impossible values (validation)", df)

# 8. Save -----------------------------------------------------------------------
df = df.drop(columns=CHECK_ONLY).sort_values(["category", "food"])
df.to_csv("nutrients_cleaned.csv", index=False)

FIELDS = ["code", "food", "category", "calories", "protein", "fat", "satFat",
          "carbs", "sugar", "fiber", "salt"]
foods = [
    {k: (None if pd.isna(r[k]) else r[k]) for k in FIELDS}
    for _, r in df.iterrows()
]
with open("foods.json", "w", encoding="utf-8") as fh:
    json.dump(foods, fh, ensure_ascii=False, indent=1)

# The website also gets the data as a JavaScript file. Browsers block fetch()
# on pages opened straight from a folder (file://), but a <script> tag still
# works, so the site works with or without the Python server.
with open("js/data.js", "w", encoding="utf-8") as fh:
    fh.write("// Generated by cleaningData.py - do not edit by hand.\n")
    fh.write("// Data: BLS 4.0, Max Rubner-Institut, CC BY 4.0 (https://blsdb.de/)\n")
    fh.write("const FOODS = " + json.dumps(foods, ensure_ascii=False) + ";\n")
    fh.write("const CLEANING_REPORT = " + json.dumps(report) + ";\n")

print(f"\nSaved {len(df)} foods to nutrients_cleaned.csv, foods.json and js/data.js")
print(df.groupby("category").size().to_string())
print("\nUnknown values per nutrient:")
print(df[[c for c in numeric if c not in CHECK_ONLY]].isna().sum().to_string())
