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

All nutrition values on the site are **per 100 g of food**. The dataset has **309 foods** in
**12 food groups**: Dairy, Fats & Oils, Meat & Poultry, Fish & Seafood, Vegetables, Fruits,
Grains & Breads, Soups, Desserts & Sweets, Jams & Sugars, Seeds & Nuts and Drinks.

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
   (grams per 100 g).
3. A coloured bar showing **where the calories in those foods come from**, as % of calories
   from protein (P), carbs (C) and fat (F). Protein and carbs count 4 kcal per gram, fat 9 kcal per gram.
4. **Tips for you**, worked out from their foods and goal:
   - **Macro balance.** Each macro is compared with the recommended share of daily calories
     (protein 10–35%, carbs 45–65%, fat 20–35%). If a macro is below its range, the tip names
     good sources of it. If it is above, the tip suggests balancing it with the other macros.
   - **Goal "lose weight".** Takes their highest-calorie favourite and suggests the
     lowest-calorie food from the same food group (one they haven't chosen) as a swap.
   - **Goal "gain weight".** Suggests the highest-calorie food from Seeds & Nuts they haven't
     chosen, with its calories and protein.
   - **Fibre.** If their favourites average less than 1.5 g of fibre per 100 g, it suggests
     berries, seeds and whole grains.
   - If none of these apply, it says their favourites are well balanced.
5. A link to **Edit my profile**. If some of their saved foods are no longer in the dataset,
   a note says how many and links to update the profile.

**The Users' Favourites**
- A bar chart of the **10 foods chosen most often by all users**, with the number of votes.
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
- Two charts: the **10 lowest-calorie foods** and the **10 highest-calorie foods** (side by side
  on wide screens, one above the other otherwise).

**What are the Food Groups?**
- 13 rounded buttons, each with an emoji and its own colour: **Overview** (open by default, with
  the Irish food pyramid; click it to open the HSE Healthy Eating Guidelines) and one for each of
  the 12 food groups.
- Each food group panel has a short explanation, a bar showing the **% of calories from protein,
  carbs and fat** (calculated from the dataset), and a pie chart of the same numbers.
- The button you click is filled with its colour, the panel is tinted to match, and only that
  group's content is shown.

**What are Macronutrients?**
- How many calories one gram of each macro gives: protein 4, carbs 4, fat 9, shown as three
  coloured boxes.
- Four cards that open and close when clicked (an arrow shows if they are open), each with an
  icon, a one-line summary, charts and advice:
  - **Proteins**: the 10 highest-protein foods.
  - **Carbohydrates**: the 10 highest-carb foods.
  - **Fats**: the 10 highest-fat foods and the 10 highest in saturated fat, to compare healthier
    and less healthy fats.
  - **Fibre**: the 10 highest-fibre foods.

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
| 4 | Favourite foods | List (checkboxes) | 1 to 10 different foods from the dataset |

**Choosing foods**
- All 309 foods are listed in alphabetical order, under a heading for each food group. The
  calories per 100 g are shown next to each food.
- A **search box** filters the list as you type. A **food group menu** shows only one group.
- Chosen foods are highlighted in the list.
- A counter shows how many foods are chosen (e.g. "3 / 10").
- Chosen foods appear above the list as chips. Clicking a chip removes that food.
- Once 10 foods are chosen, the other checkboxes are greyed out until one is removed.

**Editing an existing profile**
- When you type a username that already exists and leave the box, the saved profile is
  loaded: its calories, goal and foods fill the form, with a "Welcome back" message.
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
- Seven numbered boxes showing how many foods were left after each cleaning step:

| Step | What happened | Foods left |
|---|---|---|
| 1 | Raw Kaggle dataset | 335 |
| 2 | Removed placeholder / broken rows | 329 |
| 3 | Removed duplicate foods | 326 |
| 4 | Removed rows with missing values | 323 |
| 5 | Converted text values (t = trace) to numbers | 322 |
| 6 | Converted all values to per 100 g | 322 |
| 7 | Removed rows with impossible values (validation) | 309 |

- A **before and after** example: the "Milk skim" row as it is in the raw file, and the same
  food after cleaning.
- Two expandable sections: **Which files do what?** (the Python scripts, the server and the
  JavaScript) and **Why were some foods removed by validation?** (the rules every row must pass).

### 3.2 Build your own chart
A sentence made of menus. The chart redraws as soon as any menu changes:

> Show the **[highest / lowest]** **[5 / 10 / 15 / 20]** foods by **[nutrient]** in **[food group]**

- Nutrients: Calories, Protein, Carbohydrates, Fat, Saturated fat, Fibre.
- Food group: all food groups, or any one of the 12.
- Default: the highest 10 foods by protein in all food groups.
- A line under the chart describes exactly what it shows.

### 3.3 Compare foods
- Compares up to **5 foods** in one bar chart: protein, carbs, fat and fibre for each food,
  with its calories in the label.
- Starts with Salmon, lean ground beef and Lentils.
- Foods are added by ticking **Compare** in the table below, and removed by clicking their chip
  or unticking them. When 5 foods are chosen, the other checkboxes are greyed out.

### 3.4 All foods table
- Every food with its group, calories, protein, carbs, fat, saturated fat and fibre (per 100 g).
- A **search box** (by food name) and a **food group menu** filter the table. A counter shows
  how many foods match (e.g. "12 of 309").
- **Click a column heading to sort.** Food and group columns sort A–Z first, number columns
  sort largest first, and clicking the same heading again reverses the order. An arrow (▲ ▼)
  shows the current sort.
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

1. **`cleaningData.py`** (pandas) turns the raw Kaggle file into clean data:
   - reads numbers written with commas (e.g. "1,419");
   - gives unclear names their full name (e.g. "uncreamed" → "Cottage cheese, uncreamed");
   - fixes known wrong values and categories;
   - removes broken rows, duplicates and rows with missing values;
   - turns "t" (trace) into 0;
   - converts everything to per 100 g;
   - removes rows that break the validation rules:
     - saturated fat must not be more than total fat;
     - fibre must not be more than total carbs;
     - protein + fat + carbs must not be more than 100 g per 100 g;
     - calories must roughly match the macros (drinks are not checked, because alcohol isn't in the data).

   It saves `nutrients_cleaned.csv`, `foods.json` and `js/data.js` (the data the website uses).
The two chart scripts share their fonts, colours and text sizes through **`chartStyle.py`**.

2. **`graphs.py`** (pygal), Algorithm 1: the Top 10 bar charts (protein, carbs, fat, saturated
   fat, fibre, highest calories, lowest calories), saved in `charts/`.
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
  - the compare chart becomes a table of the chosen foods (calories, protein, carbs, fat and
    fibre), which updates as foods are added or removed;
  - the pygal charts still show their values, but without hover tooltips.
- **Accessibility:** charts have text descriptions for screen readers, tabs and expandable
  sections report whether they are open, keyboard users get a clear orange outline and a
  "Skip to content" link, and text that users type is always shown as plain text, never run as code.
