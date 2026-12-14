// profile.js - the My Profile page.
// Collects 3+ types of input (text username, number of calories, a choice of
// goal and a list of foods), checks them, and saves them with UserStore.

const MAX_FOODS = 10;
const chosen = new Set();           // the foods the user has ticked
const optionsBox = document.getElementById("food-options");
const searchBox = document.getElementById("food-search");
const categorySelect = document.getElementById("food-category");
const errorBox = document.getElementById("form-error");
const successBox = document.getElementById("form-success");

// ---- Food list ------------------------------------------------------------------
// The list is built once, grouped by category. Searching only hides/shows rows.
function buildFoodList() {
  const categories = [...new Set(FOODS.map(f => f.category))];
  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = categoryLabel(category);
    categorySelect.appendChild(option);

    const group = document.createElement("div");
    group.className = "food-group";
    group.dataset.category = category;
    const heading = document.createElement("h4");
    heading.textContent = categoryLabel(category);
    group.appendChild(heading);

    FOODS.filter(f => f.category === category)
      .sort((a, b) => a.food.localeCompare(b.food))
      .forEach(food => {
        const label = document.createElement("label");
        label.className = "food-option";
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.value = food.food;
        checkbox.addEventListener("change", () => toggleFood(food.food, checkbox.checked));
        const kcal = document.createElement("span");
        kcal.className = "kcal";
        kcal.textContent = `${Math.round(food.calories)} kcal`;
        label.append(checkbox, " " + food.food, kcal);
        group.appendChild(label);
      });
    optionsBox.appendChild(group);
  });
}

function filterFoods() {
  const text = searchBox.value.trim().toLowerCase();
  const category = categorySelect.value;
  optionsBox.querySelectorAll(".food-group").forEach(group => {
    const groupMatches = !category || group.dataset.category === category;
    let visible = 0;
    group.querySelectorAll(".food-option").forEach(label => {
      const show = groupMatches && label.textContent.toLowerCase().includes(text);
      label.hidden = !show;
      if (show) visible++;
    });
    group.hidden = visible === 0;
  });
}

function toggleFood(name, isChecked) {
  if (isChecked && chosen.size >= MAX_FOODS) {
    // Stop the 11th box from being ticked straight away.
    optionsBox.querySelector(`input[value="${CSS.escape(name)}"]`).checked = false;
    return;
  }
  if (isChecked) chosen.add(name);
  else chosen.delete(name);
  updateChosen();
}

function updateChosen() {
  document.getElementById("food-count").textContent = `${chosen.size} / ${MAX_FOODS}`;
  // Tick the right boxes, and lock the rest when 10 are chosen.
  optionsBox.querySelectorAll("input[type=checkbox]").forEach(box => {
    box.checked = chosen.has(box.value);
    box.disabled = !box.checked && chosen.size >= MAX_FOODS;
  });
  // Show the chosen foods as removable chips.
  const chips = document.getElementById("chosen");
  chips.innerHTML = "";
  if (chosen.size === 0) {
    chips.innerHTML = '<span class="hint">No foods chosen yet. Tick up to 10 below.</span>';
  }
  chosen.forEach(name => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = name + " ✕";
    chip.title = "Remove " + name;
    chip.addEventListener("click", () => { chosen.delete(name); updateChosen(); });
    chips.appendChild(chip);
  });
}

// ---- Loading an existing profile ---------------------------------------------------
async function loadExisting(username) {
  if (!/^[A-Za-z0-9]{3,20}$/.test(username)) return;
  const hint = document.getElementById("username-hint");
  try {
    const profile = await UserStore.getProfile(username);
    if (!profile) {
      hint.textContent = "New username: a new profile will be created.";
      return;
    }
    hint.textContent = `Welcome back, ${profile.username}! Your saved profile was loaded. Change anything and save again.`;
    document.getElementById("calories").value = profile.calories;
    const goal = document.querySelector(`input[name=goal][value="${profile.goal}"]`);
    if (goal) goal.checked = true;
    chosen.clear();
    profile.foods.filter(f => FOOD_BY_NAME.has(f)).forEach(f => chosen.add(f));
    updateChosen();
  } catch (e) {
    hint.textContent = "Couldn't check that username right now.";
  }
}

// ---- Checking and saving -------------------------------------------------------------
function readForm() {
  const username = document.getElementById("username").value.trim();
  const caloriesText = document.getElementById("calories").value;
  const calories = Number(caloriesText);
  const goal = document.querySelector("input[name=goal]:checked").value;
  const foods = [...chosen];

  if (!/^[A-Za-z0-9]{3,20}$/.test(username)) return { error: "Username must be 3-20 letters or numbers (no spaces)." };
  if (caloriesText === "" || !Number.isInteger(calories)) return { error: "Daily calories must be a whole number." };
  if (calories < 800 || calories > 10000) return { error: "Daily calories must be between 800 and 10000." };
  if (foods.length < 1) return { error: "Choose at least 1 favourite food." };
  return { profile: { username, calories, goal, foods } };
}

document.getElementById("food-form").addEventListener("submit", async event => {
  event.preventDefault();
  errorBox.textContent = "";
  successBox.innerHTML = "";
  const { profile, error } = readForm();
  if (error) {
    errorBox.textContent = error;
    return;
  }
  try {
    const saved = await UserStore.saveProfile(profile);
    UserStore.rememberUser(saved.username);
    successBox.innerHTML = `Saved! <a class="button-link" href="artefact.html?user=${encodeURIComponent(saved.username)}">
      See my Favourites and tips</a>`;
  } catch (e) {
    errorBox.textContent = e.message;
  }
});

// ---- Start --------------------------------------------------------------------------
buildFoodList();
updateChosen();
searchBox.addEventListener("input", filterFoods);
categorySelect.addEventListener("change", filterFoods);

const usernameInput = document.getElementById("username");
usernameInput.addEventListener("change", () => loadExisting(usernameInput.value.trim()));

(async () => {
  const mode = await UserStore.getMode();
  document.getElementById("storage-note").textContent = mode === "server"
    ? "Your profile will be saved on the server (users.csv)."
    : "Your profile will be saved in this browser only. Run app.py to save it for all users.";

  // Values sent from the calculator or the Favourites box, e.g. ?calories=2100&goal=lose
  const params = new URLSearchParams(location.search);
  if (params.get("user")) {
    usernameInput.value = params.get("user");
    await loadExisting(usernameInput.value);
  }
  if (params.get("calories")) document.getElementById("calories").value = params.get("calories");
  const goal = document.querySelector(`input[name=goal][value="${params.get("goal")}"]`);
  if (goal) goal.checked = true;
})();
