"""
cleaningData.py - cleans the Kaggle "nutrients_csvfile.csv" dataset.

Input : nutrients_csvfile.csv   (raw Kaggle data, one row per food *portion*)
Output: nutrients_cleaned.csv   (one row per food, every value per 100 g)
        foods.json              (the same data for the website's JavaScript)
        js/data.js              (foods + row counts of each step, for the website)

Steps (each one is numbered below):
  1. Read the file, treating "1,419"-style numbers as numbers.
  2. Give unclear names (e.g. "uncreamed", "Fresh, raw") their full name.
  3. Fix individual wrong values and categories.
  4. Remove duplicate foods and rows with missing values.
  5. Convert text values ("t" = trace) to numbers.
  6. Convert every value to "per 100 g".
  7. Validate: drop rows whose numbers are physically impossible.
  8. Save the CSV, the JSON for the website and the cleaning report.
"""
import json
import pandas as pd

NUMERIC = ["Grams", "Calories", "Protein", "Fat", "Sat.Fat", "Fiber", "Carbs"]
MACROS = ["Calories", "Protein", "Fat", "Sat.Fat", "Fiber", "Carbs"]
report = []  # (step description, rows left) - shown on the website


def log(step, df):
    report.append({"step": step, "rows": int(len(df))})
    print(f"{step:<60} rows: {len(df)}")


# 1. Read the data ------------------------------------------------------------
# thousands="," turns "1,419" into 1419. Without it, those rows become text and
# were previously lost (e.g. "Fortified milk").
df = pd.read_csv("nutrients_csvfile.csv", thousands=",", encoding="utf-8",
                 encoding_errors="replace")
log("Raw Kaggle dataset", df)

# The "Measure" column (e.g. "1 cup") is not needed because everything is
# converted to per 100 g using the "Grams" column.
df = df.drop(columns=["Measure"])

# 2. Fix unclear names ---------------------------------------------------------
# In the original source, many rows are sub-items of the row above them, e.g.
# "Powdered milk" followed by "skim, instant". On their own those names make no
# sense (and two different foods were both called "Fresh, raw"), so each one is
# given its full name. Keys are the row numbers in the raw file.
RENAMES = {
    3: "Evaporated milk, undiluted", 6: "Powdered milk, skim, instant",
    7: "Powdered milk, skim, non-instant", 9: "Milkshake (with ice cream)",
    11: "Cocoa, made with skim milk", 12: "Cornstarch pudding",
    16: "Cream, half-and-half", 17: "Cream, whipping",
    18: "Cottage cheese, creamed", 19: "Cottage cheese, uncreamed",
    21: "Cheddar, grated", 26: "Eggs, raw", 27: "Eggs, scrambled or fried",
    28: "Egg yolks", 46: "Ground beef, lean",
    49: "Steak, lean (round)", 51: "Corned beef hash, canned",
    52: "Dried beef", 54: "Beef stew", 55: "Chicken, broiled",
    56: "Fried chicken (breast or leg and thigh)", 60: "Lamb chop, broiled",
    61: "Lamb leg, roasted", 62: "Lamb shoulder, braised", 63: "Pork chop",
    64: "Ham, pan-broiled", 65: "Ham, luncheon meat", 71: "Veal roast",
    93: "Green beans", 94: "Lima beans", 95: "Lima beans, dry, cooked",
    96: "Navy beans, baked with pork", 97: "Red kidney beans",
    104: "Cabbage, steamed", 106: "Carrots, raw, grated",
    107: "Carrot strips, raw", 110: "Celery stalk, raw",
    111: "Chard, steamed", 114: "Corn, cooked or canned",
    115: "Cucumbers", 124: "Lettuce, iceberg", 125: "Mushrooms, canned",
    129: "Spring onions, raw", 133: "Peas, fresh, steamed",
    134: "Peas, frozen", 135: "Split peas, cooked", 136: "Peas, canned, heated",
    137: "Peppers, canned", 138: "Peppers, raw, green, sweet",
    139: "Peppers stuffed with beef and crumbs", 140: "Potatoes, baked",
    141: "French fries", 142: "Mashed potatoes (with milk and butter)",
    143: "Potatoes, pan-fried", 144: "Scalloped potatoes with cheese",
    145: "Potatoes, steamed", 151: "Squash, summer",
    152: "Squash, winter, mashed", 154: "Sweet potatoes, candied",
    156: "Tomatoes, raw", 161: "Watercress, raw", 162: "Apple juice, canned",
    164: "Apples, raw", 165: "Apples, stewed or canned",
    166: "Apricots, canned", 167: "Apricots, dried", 168: "Apricots, fresh",
    169: "Apricot nectar", 176: "Cherries, fresh, raw",
    177: "Cranberry sauce, sweetened", 179: "Figs, dried",
    180: "Figs, fresh, raw", 181: "Figs, canned with syrup",
    184: "Grapefruit, fresh", 187: "Grapes, European (Muscat, Tokay)",
    190: "Lemonade concentrate, frozen", 191: "Limeade concentrate, frozen",
    192: "Olives, large green", 193: "Olives, ripe", 194: "Oranges",
    196: "Orange juice, frozen concentrate", 199: "Peaches, fresh, raw",
    201: "Pears, raw", 204: "Pineapple, crushed", 205: "Pineapple, raw, diced",
    208: "Plums, raw", 213: "Raspberries, raw, red",
    214: "Rhubarb, sweetened", 216: "Strawberries, raw",
    221: "Bread, cracked wheat", 222: "Rye bread",
    225: "Whole-wheat bread", 226: "Corn bread", 228: "Corn grits, cooked",
    231: "Soda crackers", 234: "Wheat flour, all-purpose",
    235: "Wheat flour, whole", 237: "Macaroni, baked with cheese",
    241: "Pancakes", 242: "Wheat pancakes", 243: "Pizza",
    244: "Popcorn, salted", 246: "Puffed wheat, presweetened",
    247: "Rice (uncooked)", 248: "Rice, converted (uncooked)",
    249: "Rice, white (uncooked)", 253: "Rolls, refined flour",
    254: "Rolls, whole-wheat", 256: "Spaghetti with tomatoes and cheese",
    261: "Wheat-germ cereal, toasted", 262: "Wheat meal cereal, unrefined",
    267: "Chicken soup", 270: "Noodle soup", 273: "Vegetable soup",
    281: "Plain cake, no icing", 295: "Jams and preserves",
    299: "Apple pie", 301: "Custard pie", 302: "Lemon meringue pie",
    303: "Mince pie", 305: "Sugar, granulated", 
    307: "Brown sugar, dark", 309: "Table syrup blends",
    312: "Almonds, roasted and salted", 315: "Coconut, sweetened",
    325: "Wine, dessert", 326: "Wine, table (12.2% alcohol)",
    327: "Carbonated drinks, artificially sweetened",
}
for row, name in RENAMES.items():
    df.loc[row, "Food"] = name
df["Food"] = df["Food"].str.strip()

# 3. Fix individual values -----------------------------------------------------
# Changed only in the column where the problem is (the old version replaced the
# value everywhere in the table).
df.loc[df["Calories"] == "8-44", "Calories"] = "26"   # Artichoke: a range -> its middle
df.loc[df["Protein"] == "-1", "Protein"] = "1"        # French fries: negative protein
df.loc[161, "Category"] = "Vegetables A-E"            # Watercress is not a fruit

# Merge "Vegetables A-E", "Vegetables F-P"... into one category each.
df["Category"] = df["Category"].str.replace(r"^(Vegetables|Fruits) [A-Z]-[A-Z]$",
                                            r"\1", regex=True)

# 4. Duplicates and missing values ------------------------------------------
# Rows that are clearly broken in the source: their values count up 112, 113,
# 114... (placeholder numbers), or a whole loaf is listed with impossible fibre.
#  297 Molasses: 8 g of fibre in 20 g of syrup is impossible.
KNOWN_BAD = [30, 31, 82, 223, 224, 297]
df = df.drop(index=KNOWN_BAD)
log("Removed placeholder / broken rows", df)

# Same food as another row, only in a different portion size
# (35 Margarine pat, 306 Sugar 3 teaspoons), plus rows with an identical name.
df = df.drop(index=[35, 306])
df = df.drop_duplicates(subset=["Food"])
log("Removed duplicate foods", df)

df = df.dropna()
log("Removed rows with missing values", df)

# 5. Text -> numbers --------------------------------------------------------
# "t" (and the typo "t'") means "trace", i.e. almost 0. "a" is also used once.
for col in NUMERIC:
    df[col] = df[col].astype(str).str.strip().replace({"t": "0", "t'": "0", "a": "0"})
    df[col] = pd.to_numeric(df[col], errors="coerce")
df = df.dropna()
log("Converted text values (t = trace) to numbers", df)

# 6. Per 100 g ----------------------------------------------------------------
# Portions in the raw data are all different sizes (1 cup, 1 slice, 3 oz...),
# so every value is converted to the amount in 100 g of the food.
df = df[df["Grams"] > 0]
for col in MACROS:
    df[col] = (df[col] * 100 / df["Grams"]).round(1)
df = df.drop(columns=["Grams"])
log("Converted all values to per 100 g", df)

# 7. Validation -------------------------------------------------------------
# A row is impossible if:
#  - saturated fat is more than total fat (it is a part of fat)
#  - fibre is more than total carbs (it is a part of carbs)
#  - protein + fat + carbs is more than 100 g in 100 g of food (+5 g for rounding)
#  - the calories don't match the macros. Protein and carbs have 4 kcal/g and
#    fat 9 kcal/g, so the calories can be estimated. Alcohol (7 kcal/g) is not
#    in the dataset, so drinks are not checked.
estimated = 4 * df["Protein"] + 4 * df["Carbs"] + 9 * df["Fat"]
is_drink = df["Category"].str.startswith("Drinks")
problems = (
    (df["Sat.Fat"] > df["Fat"] + 0.5)
    | (df["Fiber"] > df["Carbs"] + 0.5)
    | (df["Protein"] + df["Fat"] + df["Carbs"] > 105)
    | (~is_drink & ((df["Calories"] - estimated).abs() > (0.4 * df["Calories"]).clip(lower=40)))
)
print("\nRows removed by validation:")
print(df[problems][["Food"] + MACROS].to_string())
df = df[~problems]
log("Removed rows with impossible values (validation)", df)

# 8. Save -----------------------------------------------------------------------
df.to_csv("nutrients_cleaned.csv", index=False)

foods = [
    {"food": r["Food"], "category": r["Category"], "calories": r["Calories"],
     "protein": r["Protein"], "fat": r["Fat"], "satFat": r["Sat.Fat"],
     "fiber": r["Fiber"], "carbs": r["Carbs"]}
    for _, r in df.iterrows()
]
with open("foods.json", "w", encoding="utf-8") as f:
    json.dump(foods, f, ensure_ascii=False, indent=1)

# The website also gets the data as a JavaScript file. Browsers block fetch()
# on pages opened straight from a folder (file://), but a <script> tag still
# works, so the site works with or without the Python server.
with open("js/data.js", "w", encoding="utf-8") as f:
    f.write("// Generated by cleaningData.py - do not edit by hand.\n")
    f.write("const FOODS = " + json.dumps(foods, ensure_ascii=False) + ";\n")
    f.write("const CLEANING_REPORT = " + json.dumps(report) + ";\n")

print(f"\nSaved {len(df)} foods to nutrients_cleaned.csv, foods.json and js/data.js")
