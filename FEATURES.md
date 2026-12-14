# Health Goals Through Nutrition: what the website does

The website has three pages, linked by a navigation bar that stays at the top of the screen
while you scroll:

| Page | File | Purpose |
|---|---|---|
| Home | `artefact.html` | Learn about nutrition, calculate your daily calories, see your favourites and everyone else's |
| My Profile | `myProfile.html` | Enter your details and your favourite foods |
| Explore the Data | `explore.html` | Search the dataset, build charts, compare foods, see how the data was cleaned |

The navigation bar has these links: **Home**, **My Profile**, **Learn** (jumps to the Learn
section of the home page), **Calorie Calculator** (jumps to the calculator) and **Explore the
Data** (on the right). The current page is highlighted. On the home page, the link for the
section you are reading (Learn or Calorie Calculator) is highlighted as you scroll, and clicking
a link scrolls there smoothly. On phones the links are folded into a **Menu** button.

Each page starts with a header showing the page title over the food photo. The home page header
also has two buttons: **Create my profile** and **Calculate my calories**.

All nutrition values on the site are **per 100 g of food**. The data comes from the **German
Nutrient Database (BLS 4.0)** by the Max Rubner-Institut (CC BY 4.0, credited in every page's
footer). The site uses **3,057 foods** in **15 food groups**: Bread & bakery; Cakes, biscuits &
snacks; Dairy & eggs; Drinks; Fish & seafood; Fruit; Grains & cereals; Meat; Oils & fats;
Potatoes & starches; Poultry, game & offal; Pulses, nuts & tofu; Sausages & cold cuts;
Sweets & sugar; Vegetables. Each food has calories, protein, carbs, sugar, fat, saturated fat,
fibre and salt. A few values (9 saturated fat, 7 fibre) are unknown in the database; they are
shown as "–" and skipped in averages, never counted as 0.

---

## 1. Home page

### 1.1 Favourites box (left side)

On a computer the box stays on screen while you scroll the rest of the page (it scrolls by
itself if it is taller than the screen). On phones and narrow windows it moves below the main content.

**Looking up a profile**
- Type a username (3–20 letters or numbers) and press **Enter**.
- If the profile exists, it is shown below (see next list). Upper/lower case doesn't matter:
  "Ana" and "ana" are the same user.
- If it doesn't exist, a message offers a link to create it in My Profile, with the username
  already filled in.
- The page remembers the last username looked up or saved in this browser and shows that
  profile automatically next time. A link with `?user=name` at the end of the address opens
  that user's profile directly.
- A line under the box says where profiles are stored: on the server and shared by all users,
  or in this browser only (see section 4).

**What a profile shows**
1. A sentence with the user's name, goal (lose / maintain / gain weight) and daily calorie goal.
2. A chart of their favourite foods. Each food is a bar split into protein, carbs and fat
   (grams per 100 g). Long food names are shortened on the chart; hovering shows the full name.
3. A coloured bar showing **where the calories in those foods come from**, as % of calories
   from protein (P), carbs (C) and fat (F). Protein and carbs count 4 kcal per gram, fat 9 kcal per gram.
4. **Tips for you**, worked out from their foods and goal:
   - **Macro balance.** Each macro is compared with the recommended share of daily calories
     (protein 10–35%, carbs 45–65%, fat 20–35%). If a macro is below its range, the tip names
     good sources of it. If it is above, the tip suggests balancing it with the other macros.
   - **Goal "lose weight".** Takes their highest-calorie favourite and suggests a lower-calorie
     food from the same food group (one they haven't chosen) as a swap. It prefers the same kind
     of food (same first word, e.g. "Pork …" for a pork product), otherwise the lightest food in the group.
   - **Goal "gain weight".** Suggests the highest-calorie nut or seed (at least 15 g protein and
     40 g fat per 100 g) they haven't chosen, with its calories and protein.
   - **Fibre.** If their favourites average less than 1.5 g of fibre per 100 g, it suggests
     wholemeal bread, oats, beans, lentils, vegetables and berries.
   - **Sugar and salt.** Names any favourite that is high in sugar (more than 22.5 g per 100 g)
     or salt (more than 1.5 g per 100 g), the UK Food Standards Agency "red" limits.
   - If none of these apply, it says their favourites are well balanced.
5. A link to **Edit my profile**. If some of their saved foods are no longer in the food list
   (profiles saved when the site used the old Kaggle dataset), a note says how many and links
   to the profile to choose them again.

**The Users' Favourites**
- A bar chart of the **10 foods chosen most often by all users**, with the number of votes.
  Foods that are no longer in the food list are not counted.
  The caption says how many users have saved a profile.
- It updates every time someone saves or changes their favourites.
- If no one has saved a profile yet, it shows "No one has saved their favourites yet. Be the first!"

### 1.2 How the website works
Four step cards explaining My Profile, the Favourites box, the calculator and the Explore page.

### 1.3 Learn section

**Nutrition and Health Goals**
- A quote from the World Health Organization and the aim of the website.

**BMI and Daily Calories**
- What BMI is, what it can't tell you, and why the calorie estimate uses a different formula.
- A note that the formulas are for adults (18+). Younger people, or anyone with a medical
  condition, should talk to a GP or dietitian.

**Calorie Calculator**

| Input | Allowed values |
|---|---|
| Sex | Female, Male |
| Age | 18–100 years |
| Height | 120–230 cm |
| Weight | 30–300 kg (one decimal place allowed) |
| Activity level | Little or no exercise (×1.2), light 1–3 days/week (×1.375), moderate 3–5 days/week (×1.55, default), hard 6–7 days/week (×1.725), very hard or physical job (×1.9) |
| Goal | Lose weight, Maintain weight (default), Gain weight / muscle |

Pressing **Calculate** shows a result card with:
- The **recommended daily calories** in big numbers (worked out as explained below).
- **BMI** = weight ÷ height² (in metres), to one decimal place. The WHO category is shown
  next to it: underweight below 18.5, healthy weight 18.5–24.9, overweight 25–29.9, obese 30 or more.
  A coloured scale from 15 to 40 marks where the BMI falls.
- **Calories at rest (BMR)**, from the Mifflin-St Jeor equation:
  10 × weight + 6.25 × height − 5 × age, then +5 for men or −161 for women.
- **Maintenance calories** = BMR × activity level.
- **Recommended daily calories** = maintenance −500 kcal to lose weight, unchanged to maintain,
  or +400 kcal to gain. It is never lower than the BMR or 1200 kcal, and it is rounded to the nearest 10.
- A button, **Use … kcal in My Profile**, that opens My Profile with that number and goal
  already filled in.

**What are Calories?**
- An explanation of energy in vs. energy out for losing and gaining weight.
- Two charts: the **10 lowest-calorie foods** and the **10 highest-calorie foods**, one above the other.
  The lowest-calorie chart leaves out drinks and other liquids (juices, stocks), so it shows foods.

**What are the Food Groups?**
- 16 rounded buttons, each with an emoji and its own colour: **Overview** (open by default, with
  the Irish food pyramid; click it to open the HSE Healthy Eating Guidelines) and one for each of
  the 15 food groups.
- Each food group panel has a short explanation, a bar showing the **% of calories from protein,
  carbs and fat** (calculated from the dataset), and a pie chart of the same numbers.
- The button you click is filled with its colour, the panel is tinted to match, and only that
  group's content is shown.

**What are Macronutrients?**
- How many calories one gram of each macro gives: protein 4, carbs 4, fat 9, shown as three
  coloured boxes.
- Five cards that open and close when clicked (an arrow shows if they are open), each with an
  icon, a one-line summary, charts and advice:
  - **Proteins**: the 10 highest-protein foods.
  - **Carbohydrates**: the 10 highest-carb foods.
  - **Fats**: the 10 highest-fat foods and the 10 highest in saturated fat, to compare healthier
    and less healthy fats.
  - **Fibre**: the 10 highest-fibre foods.
  - **Salt**: the 10 saltiest foods, with the WHO advice of less than 5 g of salt a day.
- The Top 10 charts leave out ingredients that nobody eats 100 g of (powders, dried and instant
  products, protein isolates, extracts and sweeteners), so they show everyday foods.

**Interactive charts:** hovering over a bar or pie slice in any chart in the Learn section
shows its exact value.

---

## 2. My Profile page

The form collects four types of input:

| # | Input | Type | Rules |
|---|---|---|---|
| 1 | Username | Text | 3–20 letters or numbers, no spaces |
| 2 | Daily calorie goal | Whole number | 800–10000 kcal |
| 3 | Health goal | Choice (three clickable cards) | Lose weight / Maintain weight (default) / Gain weight / muscle |
| 4 | Favourite foods | Search + checkboxes | 1 to 10 different foods from the food list |

**Choosing foods**
- With over 3,000 foods, the list starts empty: type in the **search box** or pick a group in the
  **food group menu** to see foods. Every word typed must appear in the name ("salmon raw").
- Up to 60 matches are shown, under a heading for each food group, with the calories per 100 g
  next to each food. Names that start with the search come first, so "apple" shows "Apple raw"
  before apple cakes. If there are more matches, a note asks you to type more.
- If nothing matches, a message suggests a shorter word or another group.
- Chosen foods are highlighted in the list.
- A counter shows how many foods are chosen (e.g. "3 / 10").
- Chosen foods appear above the list as chips. Clicking a chip removes that food.
- Once 10 foods are chosen, the other checkboxes are greyed out until one is removed.

**Editing an existing profile**
- When you type a username that already exists and leave the box, the saved profile is
  loaded: its calories, goal and foods fill the form, with a "Welcome back" message. Foods from
  the old Kaggle food list are left out, and the message says how many.
- For a new username, the message says a new profile will be created.
- Saving with an existing username **replaces** that profile, so one person's votes are never
  counted twice.

**Saving**
- If an input breaks a rule, a red message explains what to fix and nothing is saved.
- After saving, a green message appears with a button, **See my Favourites and tips**, that
  opens the home page with the profile shown.
- A line at the top of the form says where the profile will be saved (see section 4).

**Pre-filled values**
- The page can be opened with values in the address: `?user=`, `?calories=` and `?goal=`.
  The calculator and the Favourites box use this.

---

## 3. Explore the Data page

### 3.1 How this data was made
- Five numbered boxes showing how many foods were left after each step:

| Step | What happened | Foods left |
|---|---|---|
| 1 | Raw BLS 4.0 database | 7,140 |
| 2 | Kept only the basic version of each food | 3,256 |
| 3 | Removed recipes/dishes and salt & spices | 3,057 |
| 4 | Converted text markers (TR, <LOD) to numbers | 3,057 |
| 5 | Removed rows with impossible values (validation) | 3,057 |

- A **before and after** example: the "Wheat beer filtered" row as it is in the raw file
  (with "TR" trace markers), and the same food after cleaning.
- Three expandable sections: **Which files do what?** (the Python scripts, the server and the
  JavaScript), **Why only 3,000 of the 7,140 foods?** and **How was the data checked?**
  (the rules every food must pass).

### 3.2 Build your own chart
A sentence made of menus. The chart redraws as soon as any menu changes:

> Show the **[highest / lowest]** **[5 / 10 / 15 / 20]** foods by **[nutrient]** in **[food group]**

- Nutrients: Calories, Protein, Carbohydrates, Sugar, Fat, Saturated fat, Fibre, Salt.
  Foods with an unknown value for the chosen nutrient are left out.
- Food group: all food groups, or any one of the 15.
- Default: the highest 10 foods by protein in all food groups.
- A line under the chart describes exactly what it shows.

### 3.3 Compare foods
- Compares up to **5 foods** in one bar chart: protein, carbs, sugar, fat and fibre for each
  food, with its calories in the label.
- Starts with Salmon raw, Chicken breast fillet (raw) and Lentil mature.
- Foods are added by ticking **Compare** in the table below, and removed by clicking their chip
  or unticking them. When 5 foods are chosen, the other checkboxes are greyed out.

### 3.4 All foods table
- Every food with its group, calories, protein, carbs, fat, saturated fat, sugar, fibre and salt
  (per 100 g). Unknown values are shown as "–".
- A **search box** (by food name) and a **food group menu** filter the table. A counter shows
  how many foods match (e.g. "12 of 3,057"). To stay fast, only the first 200 matching rows are
  drawn, with a note asking you to search or pick a group to see the rest.
- **Click a column heading to sort.** Food and group columns sort A–Z first, number columns
  sort largest first, and clicking the same heading again reverses the order. An arrow (▲ ▼)
  shows the current sort. Unknown values always go last, and names starting with a quote mark
  (e.g. '"Berliner" doughnut') are sorted by their first letter.
- The table scrolls inside its box, and the headings stay visible.

---

## 4. Where profiles are saved

The site works in two ways, and the pages always say which one is in use:

| | With the server (`python app.py`) | Opened directly from the folder |
|---|---|---|
| Where profiles are saved | `Artefact/users.csv` on the computer running the server | The browser's own storage (localStorage) |
| Who sees the same data | Everyone using the site through the server | Only that browser on that computer |
| Favourites ranking | Counted by the server with pandas | Counted in the browser |

- **Server checks:** the server checks every profile with the same rules as the form, so bad
  data can't be saved even by skipping the form.
- **Files the server won't send:** it only sends website files (`.html`, `.css`, `.js`, `.svg`,
  `.png`, `.ico`, `.json`, fonts and the font licences), so `users.csv` and the Python code can't be downloaded through the site.
- **Old saved data:** profiles saved by the first version of the website are converted
  automatically. If a username was saved more than once, only its latest entry is kept.

**Server API** (used by the website's JavaScript):

| Request | Result |
|---|---|
| `GET /api/status` | Confirms the server is running and gives the number of users |
| `GET /api/profile/<username>` | One profile, or "not found" |
| `POST /api/profile` | Checks and saves (creates or replaces) a profile |
| `GET /api/favourites` | The 10 most chosen foods and the number of users |

---

## 5. Behind the scenes: the data pipeline

The data and charts are made with three Python scripts, run in this order inside `Artefact/`:

1. **`cleaningData.py`** (pandas) turns the BLS 4.0 Excel file into the website's food list.
   The Excel file isn't in the repository: download `BLS_4_0_2025_DE.zip` from
   <https://blsdb.de/> and unzip it into `bls_raw/extracted/` (or pass the file's path to the script).
   - reads only the columns it needs (8 nutrients, plus alcohol, organic acids and sugar
     alcohols for the energy check) out of 418;
   - keeps the basic version of each food (code ending in "00"), not its boiled, fried… versions;
   - removes recipes and dishes (codes X and Y) and salt, spices and additives (code R);
   - turns "TR" (trace), `<LOD` and `<LOQ` (too little to measure) into 0, and keeps "-"
     (unknown) as an empty value;
   - gives each food one of 15 groups from the first letter of its code (eggs, E1…, go to
     Dairy & eggs and mushrooms, K7…, to Vegetables);
   - checks every food:
     - saturated fat must not be more than total fat;
     - sugar must not be more than total carbs;
     - protein + fat + carbs + fibre must not be more than 110 g per 100 g;
     - calories must match the BLS energy formula (protein and carbs 4 kcal/g, fat 9, fibre 2,
       alcohol 7, organic acids 3, sugar alcohols 2.4) within 10%. Foods with an unknown value
       skip this check.

   It saves `nutrients_cleaned.csv`, `foods.json` and `js/data.js` (the data the website uses).
The two chart scripts share their fonts, colours and text sizes through **`chartStyle.py`**.

2. **`graphs.py`** (pygal), Algorithm 1: the Top 10 bar charts (protein, carbs, fat, saturated
   fat, fibre, salt, highest calories, lowest calories), saved in `charts/`.
3. **`pieCharts.py`** (pygal), Algorithm 2: one pie chart per food group showing the % of
   calories from protein, carbs and fat, saved in `charts/`.

---

## 6. Other details

- **Browser tab icon:** a grapefruit slice on every page.
- **Fonts:** headings use **Fraunces** (a soft serif) and text uses **Nunito Sans**. The font
  files are saved in `fonts/` with their licences, so they work without internet. The
  pygal charts use the same fonts.
- **Animations:** sections fade in gently as you scroll to them, and buttons lift slightly when
  you point at them. These animations are turned off for anyone whose device is set to reduce motion.
- **Phones and small screens:** the layout stacks into one column (the Favourites box moves
  below the main content), the navigation links fold into a Menu button, and the food group
  buttons wrap onto several lines.
- **Internet needed:** the user charts (Favourites box, chart builder, compare) use Chart.js,
  and the hover tooltips use pygal's script; both load from the internet. Without a connection:
  - the Favourites charts become plain lists;
  - the chart builder shows its results as text;
  - the compare chart becomes a table of the chosen foods (calories, protein, carbs, sugar, fat
    and fibre), which updates as foods are added or removed;
  - the pygal charts still show their values, but without hover tooltips.
- **Accessibility:** charts have text descriptions for screen readers, tabs and expandable
  sections report whether they are open, keyboard users get a clear orange outline and a
  "Skip to content" link, and text that users type is always shown as plain text, never run as code.
