// explore.js - the Explore the Data page.

const NUTRIENTS = {
  calories: "Calories (kcal)",
  protein: "Protein (g)",
  carbs: "Carbohydrates (g)",
  fat: "Fat (g)",
  satFat: "Saturated fat (g)",
  fiber: "Fibre (g)",
};
const categories = [...new Set(FOODS.map(f => f.category))];

function fillCategorySelect(select) {
  categories.forEach(c => select.add(new Option(categoryLabel(c), c)));
}

// ---- 1. Pipeline ---------------------------------------------------------------
document.getElementById("pipeline").innerHTML = CLEANING_REPORT
  .map(s => `<li><span class="rows">${s.rows}</span>${escapeHtml(s.step)}</li>`).join("");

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
    .filter(f => !category || f.category === category)
    .sort((a, b) => (order === "desc" ? b[key] - a[key] : a[key] - b[key]))
    .slice(0, count);

  const where = category ? categoryLabel(category) : "all food groups";
  cb("builder-note").textContent =
    `${order === "desc" ? "Highest" : "Lowest"} ${rows.length} foods by ${NUTRIENTS[key].toLowerCase()} per 100 g, in ${where}.`;

  setChartHeight("builder-chart", rows.length);
  const colourKey = key === "satFat" ? "fat" : key;
  const drawn = drawChart("builder-chart", {
    type: "bar",
    data: {
      labels: rows.map(f => f.food),
      datasets: [{ label: NUTRIENTS[key], data: rows.map(f => f[key]), backgroundColor: MACRO_COLOURS[colourKey] }],
    },
    options: BASE_OPTIONS,
  });
  if (!drawn) cb("builder-box").textContent = rows.map(f => `${f.food}: ${f[key]}`).join(" · ");
}
["cb-nutrient", "cb-order", "cb-count", "cb-category"].forEach(id => cb(id).addEventListener("change", drawBuilder));
drawBuilder();

// ---- 3. Compare -----------------------------------------------------------------
const MAX_COMPARE = 5;
const compared = new Set(["Salmon", "Ground beef, lean", "Lentils"].filter(f => FOOD_BY_NAME.has(f)));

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
  const macros = ["protein", "carbs", "fat", "fiber"];
  const drawn = drawChart("compare-chart", {
    type: "bar",
    data: {
      labels: foods.map(f => `${f.food} (${f.calories} kcal)`),
      datasets: macros.map(m => ({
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
  });
  if (!drawn) showCompareText(foods, macros);
}

// Text version of the comparison, used when Chart.js couldn't load (e.g. no internet).
function showCompareText(foods, macros) {
  cb("compare-box").hidden = true;
  const box = cb("compare-text");
  box.hidden = false;
  if (foods.length === 0) {
    box.innerHTML = '<p class="small">No foods chosen yet. Tick some in the table below.</p>';
    return;
  }
  box.innerHTML = `
    <table>
      <thead><tr><th>Food</th><th>kcal</th>${macros.map(m => `<th>${escapeHtml(NUTRIENTS[m])}</th>`).join("")}</tr></thead>
      <tbody>${foods.map(f => `
        <tr><td>${escapeHtml(f.food)}</td><td>${f.calories}</td>${macros.map(m => `<td>${f[m]}</td>`).join("")}</tr>`).join("")}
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
const tbody = document.querySelector("#food-table tbody");
let sortKey = "food";
let sortAsc = true;
fillCategorySelect(cb("table-category"));

function drawTable() {
  const text = cb("table-search").value.trim().toLowerCase();
  const category = cb("table-category").value;
  const rows = FOODS
    .filter(f => (!category || f.category === category) && f.food.toLowerCase().includes(text))
    .sort((a, b) => {
      const result = typeof a[sortKey] === "string" ? a[sortKey].localeCompare(b[sortKey]) : a[sortKey] - b[sortKey];
      return sortAsc ? result : -result;
    });

  cb("row-count").textContent = `${rows.length} of ${FOODS.length}`;
  tbody.innerHTML = rows.map(f => `
    <tr>
      <td><input type="checkbox" value="${escapeHtml(f.food)}" aria-label="Compare ${escapeHtml(f.food)}"></td>
      <td>${escapeHtml(f.food)}</td>
      <td>${escapeHtml(categoryLabel(f.category))}</td>
      <td>${f.calories}</td><td>${f.protein}</td><td>${f.carbs}</td>
      <td>${f.fat}</td><td>${f.satFat}</td><td>${f.fiber}</td>
    </tr>`).join("");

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
