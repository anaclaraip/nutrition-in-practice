// explore.js - the Explore the Data page.

const NUTRIENTS = {
  calories: "Calories (kcal)",
  protein: "Protein (g)",
  carbs: "Carbohydrates (g)",
  sugar: "Sugar (g)",
  fat: "Fat (g)",
  satFat: "Saturated fat (g)",
  fiber: "Fibre (g)",
  salt: "Salt (g)",
};
const known = v => v !== null && v !== undefined;

function fillCategorySelect(select) {
  CATEGORIES.forEach(c => select.add(new Option(c, c)));
}

// ---- 1. Pipeline ---------------------------------------------------------------
document.getElementById("pipeline").innerHTML = CLEANING_REPORT
  .map(s => `<li><span class="rows">${s.rows.toLocaleString("en-IE")}</span>${escapeHtml(s.step)}</li>`).join("");

// ---- 2. Chart builder -------------------------------------------------------------
const cb = id => document.getElementById(id);
Object.entries(NUTRIENTS).forEach(([key, label]) => cb("cb-nutrient").add(new Option(label, key)));
cb("cb-nutrient").value = "protein";
fillCategorySelect(cb("cb-category"));

function drawBuilder() {
  const key = cb("cb-nutrient").value;
  const order = cb("cb-order").value;
  const count = Number(cb("cb-count").value);
  const category = cb("cb-category").value;
  const rows = FOODS
    .filter(f => (!category || f.category === category) && known(f[key]))
    .sort((a, b) => (order === "desc" ? b[key] - a[key] : a[key] - b[key]))
    .slice(0, count);

  const where = category || "all food groups";
  cb("builder-note").textContent =
    `${order === "desc" ? "Highest" : "Lowest"} ${rows.length} foods by ${NUTRIENTS[key].toLowerCase()} per 100 g, in ${where}.`;

  setChartHeight("builder-chart", rows.length);
  const colourKey = key === "satFat" ? "fat" : key;
  const drawn = drawChart("builder-chart", foodLabels({
    type: "bar",
    data: {
      datasets: [{ label: NUTRIENTS[key], data: rows.map(f => f[key]), backgroundColor: MACRO_COLOURS[colourKey] }],
    },
    options: { ...BASE_OPTIONS },
  }, rows.map(f => f.food)));
  if (!drawn) cb("builder-box").textContent = rows.map(f => `${f.food}: ${f[key]}`).join(" · ");
}
["cb-nutrient", "cb-order", "cb-count", "cb-category"].forEach(id => cb(id).addEventListener("change", drawBuilder));
drawBuilder();

// ---- 3. Compare -----------------------------------------------------------------
const MAX_COMPARE = 5;
const compared = new Set(["Salmon raw", "Chicken breast fillet, raw", "Lentil mature"].filter(f => FOOD_BY_NAME.has(f)));
const COMPARE_KEYS = ["protein", "carbs", "sugar", "fat", "fiber"];

function drawCompare() {
  const chips = cb("compare-chips");
  chips.innerHTML = "";
  compared.forEach(name => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = name + " ✕";
    chip.addEventListener("click", () => { compared.delete(name); updateCompare(); });
    chips.appendChild(chip);
  });

  const foods = [...compared].map(n => FOOD_BY_NAME.get(n));
  const config = foodLabels({
    type: "bar",
    data: {
      datasets: COMPARE_KEYS.map(m => ({
        label: NUTRIENTS[m].replace(" (g)", ""),
        data: foods.map(f => f[m]),
        backgroundColor: MACRO_COLOURS[m],
      })),
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom" } },
      scales: { y: { beginAtZero: true, title: { display: true, text: "grams per 100 g" } } },
    },
  }, foods.map(f => `${f.food} (${f.calories} kcal)`));
  // Shorten only the name, so the calories always stay visible.
  config.data.labels = foods.map(f => `${shortLabel(f.food, 24)} (${f.calories} kcal)`);
  const drawn = drawChart("compare-chart", config);
  if (!drawn) showCompareText(foods, COMPARE_KEYS);
}

// Text version of the comparison, used when Chart.js couldn't load (e.g. no internet).
function showCompareText(foods, keys) {
  cb("compare-box").hidden = true;
  const box = cb("compare-text");
  box.hidden = false;
  if (foods.length === 0) {
    box.innerHTML = '<p class="small">No foods chosen yet. Tick some in the table below.</p>';
    return;
  }
  box.innerHTML = `
    <table>
      <thead><tr><th>Food</th><th>kcal</th>${keys.map(m => `<th>${escapeHtml(NUTRIENTS[m])}</th>`).join("")}</tr></thead>
      <tbody>${foods.map(f => `
        <tr><td>${escapeHtml(f.food)}</td><td>${f.calories}</td>${keys.map(m => `<td>${show(f[m])}</td>`).join("")}</tr>`).join("")}
      </tbody>
    </table>
    <p class="small">The chart couldn't load (it needs an internet connection), so the comparison is shown as a table.
       All values are per 100 g.</p>`;
}

function updateCompare() {
  drawCompare();
  tbody.querySelectorAll("input[type=checkbox]").forEach(box => {
    box.checked = compared.has(box.value);
    box.disabled = !box.checked && compared.size >= MAX_COMPARE;
  });
}

// ---- 4. Table ------------------------------------------------------------------
// Drawing all 3,000 rows on every key press would be slow, so only the first
// MAX_ROWS matches are shown. Searching or choosing a group narrows the list.
const MAX_ROWS = 200;
const tbody = document.querySelector("#food-table tbody");
let sortKey = "food";
let sortAsc = true;
fillCategorySelect(cb("table-category"));

function compareRows(a, b) {
  const x = a[sortKey], y = b[sortKey];
  if (!known(x) || !known(y)) return known(x) ? -1 : known(y) ? 1 : 0; // unknown always last
  // Names like '"Berliner" doughnut' are sorted by their first letter, not the quote mark.
  const letters = t => t.replace(/^[^A-Za-z0-9]+/, "");
  const result = typeof x === "string" ? letters(x).localeCompare(letters(y)) : x - y;
  return sortAsc ? result : -result;
}

function drawTable() {
  const text = cb("table-search").value.trim().toLowerCase();
  const category = cb("table-category").value;
  const rows = FOODS
    .filter(f => (!category || f.category === category) && f.food.toLowerCase().includes(text))
    .sort(compareRows);
  const shown = rows.slice(0, MAX_ROWS);

  cb("row-count").textContent = `${rows.length.toLocaleString("en-IE")} of ${FOODS.length.toLocaleString("en-IE")}`;
  tbody.innerHTML = shown.map(f => `
    <tr>
      <td><input type="checkbox" value="${escapeHtml(f.food)}" aria-label="Compare ${escapeHtml(f.food)}"></td>
      <td>${escapeHtml(f.food)}</td>
      <td>${escapeHtml(f.category)}</td>
      <td>${f.calories}</td><td>${f.protein}</td><td>${f.carbs}</td>
      <td>${f.fat}</td><td>${show(f.satFat)}</td><td>${f.sugar}</td><td>${show(f.fiber)}</td><td>${f.salt}</td>
    </tr>`).join("") + (rows.length > MAX_ROWS ? `
    <tr><td colspan="11" class="small">Showing the first ${MAX_ROWS} of ${rows.length.toLocaleString("en-IE")} foods.
      Search or choose a food group to see the rest.</td></tr>` : "");

  document.querySelectorAll("#food-table th[data-key]").forEach(th => {
    th.setAttribute("aria-sort", th.dataset.key === sortKey ? (sortAsc ? "ascending" : "descending") : "none");
  });
  updateCompare();
}

document.querySelectorAll("#food-table th[data-key]").forEach(th => {
  th.addEventListener("click", () => {
    if (sortKey === th.dataset.key) sortAsc = !sortAsc;
    else {
      sortKey = th.dataset.key;
      sortAsc = sortKey === "food" || sortKey === "category"; // numbers start biggest first
    }
    drawTable();
  });
});

tbody.addEventListener("change", event => {
  const box = event.target;
  if (box.checked) compared.add(box.value);
  else compared.delete(box.value);
  updateCompare();
});
cb("table-search").addEventListener("input", drawTable);
cb("table-category").addEventListener("change", drawTable);
drawTable();
