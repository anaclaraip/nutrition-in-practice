// nutrition.js - shared helpers used by every page.
// Needs js/data.js (FOODS) to be loaded first.

const MACRO_COLOURS = {
  protein: "#a0522d",
  carbs: "#d6408c",
  fat: "#c9a400",
  fiber: "#4a7c2a",
  calories: "#cc3600",
};

// Food name -> food object, for quick lookups.
const FOOD_BY_NAME = new Map(FOODS.map(f => [f.food, f]));

// Shorter category names for buttons and tables.
const CATEGORY_LABELS = {
  "Dairy products": "Dairy",
  "Fats, Oils, Shortenings": "Fats & Oils",
  "Meat, Poultry": "Meat & Poultry",
  "Fish, Seafood": "Fish & Seafood",
  "Vegetables": "Vegetables",
  "Fruits": "Fruits",
  "Breads, cereals, fastfood,grains": "Grains & Breads",
  "Soups": "Soups",
  "Desserts, sweets": "Desserts & Sweets",
  "Jams, Jellies": "Jams & Sugars",
  "Seeds and Nuts": "Seeds & Nuts",
  "Drinks,Alcohol, Beverages": "Drinks",
};
const categoryLabel = c => CATEGORY_LABELS[c] || c;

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

function average(foods, key) {
  if (foods.length === 0) return 0;
  return foods.reduce((sum, f) => sum + f[key], 0) / foods.length;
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
  protein: "Fish & Seafood, lean Meat & Poultry or Dairy",
  carbs: "Fruits, Vegetables or Grains & Breads",
  fat: "Seeds & Nuts or oils like olive oil",
};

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
    const sameGroup = FOODS.filter(f => f.category === highest.category && !profile.foods.includes(f.food));
    if (profile.goal === "lose" && sameGroup.length) {
      const lighter = sameGroup.filter(f => f.calories > 0).reduce((a, b) => (b.calories < a.calories ? b : a));
      if (lighter.calories < highest.calories) {
        tips.push(`Swap idea for losing weight: <b>${escapeHtml(highest.food)}</b> has ${highest.calories} kcal per 100 g. ` +
          `<b>${escapeHtml(lighter.food)}</b>, from the same food group, has only ${lighter.calories} kcal.`);
      }
    } else if (profile.goal === "gain") {
      const dense = FOODS.filter(f => f.category === "Seeds and Nuts" && !profile.foods.includes(f.food))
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
      `Berries, seeds and whole grains are some of the highest in the dataset.`);
  }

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

const BASE_OPTIONS = {
  indexAxis: "y",
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: { x: { beginAtZero: true } },
};
