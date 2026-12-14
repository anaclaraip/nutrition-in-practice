// nutrition.js - shared helpers used by every page.
// Needs js/data.js (FOODS) to be loaded first.

const MACRO_COLOURS = {
  protein: "#a0522d",
  carbs: "#d6408c",
  fat: "#c9a400",
  fiber: "#4a7c2a",
  sugar: "#b0306e",
  salt: "#4f6d8f",
  calories: "#cc3600",
};

// Food name -> food object, for quick lookups.
const FOOD_BY_NAME = new Map(FOODS.map(f => [f.food, f]));

// The food groups, in the order they are listed on the site.
const CATEGORIES = [...new Set(FOODS.map(f => f.category))].sort();

// "Traffic light" limits per 100 g from the UK Food Standards Agency:
// above these, a food is high in sugar or salt.
const HIGH = { sugar: 22.5, salt: 1.5 };

// A few values are unknown in the database (null). They are shown as "–".
const show = v => (v === null || v === undefined ? "–" : v);

// Recommended share of daily calories from each macro for adults
// (Acceptable Macronutrient Distribution Ranges, US Institute of Medicine).
const GUIDELINES = {
  protein: { min: 10, max: 35, label: "Protein" },
  carbs: { min: 45, max: 65, label: "Carbs" },
  fat: { min: 20, max: 35, label: "Fat" },
};

const GOAL_TEXT = { lose: "lose weight", maintain: "maintain weight", gain: "gain weight" };

// Stops food names or usernames being read as HTML.
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// ---- calculations ----------------------------------------------------------

// % of calories from protein, carbs and fat for a list of foods (per 100 g each).
// Protein and carbs give 4 kcal per gram, fat gives 9.
function energyShares(foods) {
  const kcal = { protein: 0, carbs: 0, fat: 0 };
  foods.forEach(f => {
    kcal.protein += f.protein * 4;
    kcal.carbs += f.carbs * 4;
    kcal.fat += f.fat * 9;
  });
  const total = kcal.protein + kcal.carbs + kcal.fat;
  if (total === 0) return { protein: 0, carbs: 0, fat: 0 };
  return {
    protein: Math.round((100 * kcal.protein) / total),
    carbs: Math.round((100 * kcal.carbs) / total),
    fat: Math.round((100 * kcal.fat) / total),
  };
}

// Average of one nutrient. Unknown values (null) are skipped, not counted as 0.
function average(foods, key) {
  const known = foods.map(f => f[key]).filter(v => v !== null && v !== undefined);
  if (known.length === 0) return 0;
  return known.reduce((sum, v) => sum + v, 0) / known.length;
}

// BMI = weight (kg) / height (m) squared. Categories from the WHO.
function bmi(weightKg, heightCm) {
  const value = weightKg / (heightCm / 100) ** 2;
  let category;
  if (value < 18.5) category = "underweight";
  else if (value < 25) category = "a healthy weight";
  else if (value < 30) category = "overweight";
  else category = "obese";
  return { value: Math.round(value * 10) / 10, category };
}

// Daily calories with the Mifflin-St Jeor equation:
//   BMR = 10 x weight + 6.25 x height - 5 x age (+5 for men, -161 for women)
// then multiplied by the activity level, and adjusted for the goal.
function dailyCalories({ weightKg, heightCm, age, sex, activity, goal }) {
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === "male" ? 5 : -161);
  const maintenance = bmr * activity;
  const change = { lose: -500, maintain: 0, gain: 400 }[goal];
  // Never recommend less than the BMR itself or less than 1200 kcal.
  const target = Math.max(maintenance + change, bmr, 1200);
  return {
    bmr: Math.round(bmr),
    maintenance: Math.round(maintenance),
    target: Math.round(target / 10) * 10,
  };
}

// ---- recommendations from a user's favourites --------------------------------

// Where to find more of a macro, based on the pie charts.
const SOURCES = {
  protein: "fish & seafood, chicken or turkey breast, low-fat dairy, eggs or lentils and beans",
  carbs: "fruit, vegetables, potatoes or whole grains",
  fat: "nuts and seeds, or oils like olive and rapeseed oil",
};

// A lower-calorie food from the same group, preferring the same kind of food
// (same first word, e.g. "Pork belly" -> "Pork fillet").
function lighterSwap(food, exclude) {
  const group = FOODS.filter(f => f.category === food.category && f.calories > 0 && !exclude.includes(f.food));
  const firstWord = food.food.split(/[ ,/]/)[0].toLowerCase();
  const sameKind = group.filter(f => f.food.toLowerCase().startsWith(firstWord));
  const options = sameKind.length ? sameKind : group;
  if (options.length === 0) return null;
  const lightest = options.reduce((a, b) => (b.calories < a.calories ? b : a));
  return lightest.calories < food.calories ? lightest : null;
}

function analyseFavourites(profile) {
  const foods = profile.foods.map(name => FOOD_BY_NAME.get(name)).filter(Boolean);
  const missing = profile.foods.length - foods.length;
  const shares = energyShares(foods);
  const tips = [];

  // 1. Compare the macro balance with the guidelines.
  Object.entries(GUIDELINES).forEach(([macro, g]) => {
    const share = shares[macro];
    if (share < g.min) {
      tips.push(`Only <b>${share}%</b> of the calories in your favourites come from ${g.label.toLowerCase()} ` +
        `(guideline: ${g.min}-${g.max}%). Good sources: ${SOURCES[macro]}.`);
    } else if (share > g.max) {
      tips.push(`<b>${share}%</b> of the calories in your favourites come from ${g.label.toLowerCase()}, ` +
        `above the ${g.min}-${g.max}% guideline. Balance it with foods that are higher in the other macros.`);
    }
  });

  // 2. A tip that depends on the user's goal.
  if (foods.length > 0) {
    const highest = foods.reduce((a, b) => (b.calories > a.calories ? b : a));
    if (profile.goal === "lose") {
      const lighter = lighterSwap(highest, profile.foods);
      if (lighter) {
        tips.push(`Swap idea for losing weight: <b>${escapeHtml(highest.food)}</b> has ${highest.calories} kcal per 100 g. ` +
          `<b>${escapeHtml(lighter.food)}</b>, from the same food group, has only ${lighter.calories} kcal.`);
      }
    } else if (profile.goal === "gain") {
      // Nuts and seeds: calorie-dense, but also full of protein, fibre and healthy fats.
      const dense = FOODS.filter(f => f.category === "Pulses, nuts & tofu" && f.protein >= 15 && f.fat >= 40 &&
                                      !profile.foods.includes(f.food))
        .sort((a, b) => b.calories - a.calories)[0];
      if (dense) {
        tips.push(`To gain weight, add calorie-dense foods that are still nutritious, e.g. <b>${escapeHtml(dense.food)}</b> ` +
          `(${dense.calories} kcal and ${dense.protein} g protein per 100 g).`);
      }
    }
  }

  // 3. Fibre
  const fiber = average(foods, "fiber");
  if (foods.length > 0 && fiber < 1.5) {
    tips.push(`Your favourites are low in fibre (average ${fiber.toFixed(1)} g per 100 g). ` +
      `Wholemeal bread, oats, beans, lentils, vegetables and berries are good sources.`);
  }

  // 4. Sugar and salt: name the favourites that are "high" by the FSA limits.
  [["sugar", "sugar", "unsweetened versions"], ["salt", "salt", "fresh instead of cured, salted or processed versions"]]
    .forEach(([key, word, instead]) => {
      const high = foods.filter(f => f[key] > HIGH[key]);
      if (high.length) {
        tips.push(`${high.length === 1 ? "One of your favourites is" : `${high.length} of your favourites are`} high in ${word} ` +
          `(more than ${HIGH[key]} g per 100 g): ${high.map(f => `<b>${escapeHtml(f.food)}</b> (${f[key]} g)`).join(", ")}. ` +
          `Enjoy them in small amounts, or try ${instead}.`);
      }
    });

  if (tips.length === 0) {
    tips.push("Your favourites are well balanced against the guidelines. Nice!");
  }

  return { foods, missing, shares, avgCalories: Math.round(average(foods, "calories")), tips };
}

// ---- charts (Chart.js, loaded from a CDN) ---------------------------------------
const charts = {}; // canvas id -> chart, so a chart can be redrawn

function chartsAvailable() {
  return typeof Chart !== "undefined";
}

function drawChart(canvasId, config) {
  if (!chartsAvailable()) return false;
  if (charts[canvasId]) charts[canvasId].destroy();
  charts[canvasId] = new Chart(document.getElementById(canvasId), config);
  return true;
}

function setChartHeight(canvasId, rows) {
  // Horizontal bar charts need more height when there are more bars.
  document.getElementById(canvasId).parentElement.style.height = `${60 + rows * 34}px`;
}

// Chart labels: long food names are shortened, the tooltip shows the full name.
function shortLabel(name, max = 30) {
  return name.length > max ? name.slice(0, max - 1).trimEnd() + "…" : name;
}
const FULL_NAME_TOOLTIP = { callbacks: { title: items => items[0].chart.$fullNames[items[0].dataIndex] } };

// Labels for a chart of foods: short names on the axis, full names kept for the tooltip.
function foodLabels(config, names, max = 30) {
  config.data.labels = names.map(n => shortLabel(n, max));
  config.plugins = [{ id: "fullNames", beforeInit: chart => { chart.$fullNames = names; } }];
  config.options.plugins = { ...config.options.plugins, tooltip: FULL_NAME_TOOLTIP };
  return config;
}

const BASE_OPTIONS = {
  indexAxis: "y",
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: { x: { beginAtZero: true } },
};
