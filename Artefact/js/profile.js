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
// There are over 3,000 foods, far too many to show at once. The list only shows
// the foods that match the search box and the food group, at most MAX_SHOWN of
// them, grouped by food group. It is rebuilt every time the search changes.
const MAX_SHOWN = 60;

function fillCategories() {
  CATEGORIES.forEach(c => categorySelect.add(new Option(c, c)));
}

function matchingFoods() {
  const words = searchBox.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const category = categorySelect.value;
  if (words.length === 0 && !category) return null; // nothing to search for yet
  return FOODS
    .filter(f => (!category || f.category === category) &&
                 words.every(w => f.food.toLowerCase().includes(w)))
    // Foods whose name starts with the search come first ("apple" -> "Apple raw" before "Pineapple").
    .sort((a, b) => {
      const w = words[0] || "";
      const aStarts = a.food.toLowerCase().startsWith(w), bStarts = b.food.toLowerCase().startsWith(w);
      return (bStarts - aStarts) || a.food.length - b.food.length || a.food.localeCompare(b.food);
    });
}

function message(text) {
  const p = document.createElement("p");
  p.className = "hint picker-note";
  p.textContent = text;
  return p;
}

function drawFoodList() {
  optionsBox.innerHTML = "";
  const foods = matchingFoods();
  if (foods === null) {
    optionsBox.appendChild(message(`Type a food (e.g. "salmon", "oat", "cheese") or choose a food group to see the foods. ` +
      `There are ${FOODS.length.toLocaleString("en-IE")} to choose from.`));
    return;
  }
  if (foods.length === 0) {
    optionsBox.appendChild(message("No foods match. Try a shorter word, or another food group."));
    return;
  }
  const shown = foods.slice(0, MAX_SHOWN);
  // Groups appear in the order of their best match, so "apple" shows Fruit before Cakes.
  [...new Set(shown.map(f => f.category))].forEach(category => {
    const inGroup = shown.filter(f => f.category === category);
    const group = document.createElement("div");
    group.className = "food-group";
    const heading = document.createElement("h4");
    heading.textContent = category;
    group.appendChild(heading);
    inGroup.forEach(food => {
      const label = document.createElement("label");
      label.className = "food-option";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.value = food.food;
      checkbox.checked = chosen.has(food.food);
      checkbox.disabled = !checkbox.checked && chosen.size >= MAX_FOODS;
      checkbox.addEventListener("change", () => toggleFood(food.food, checkbox.checked));
      const kcal = document.createElement("span");
      kcal.className = "kcal";
      kcal.textContent = `${Math.round(food.calories)} kcal`;
      label.append(checkbox, " " + food.food, kcal);
      group.appendChild(label);
    });
    optionsBox.appendChild(group);
  });
  if (foods.length > MAX_SHOWN) {
    optionsBox.appendChild(message(`Showing ${MAX_SHOWN} of ${foods.length.toLocaleString("en-IE")} matching foods. ` +
      "Type more of the name to narrow the list."));
  }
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
    chips.innerHTML = '<span class="hint">No foods chosen yet. Search below and tick up to 10.</span>';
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
    const gone = profile.foods.length - chosen.size;
    if (gone > 0) {
      hint.textContent += ` ${gone} of your saved foods came from the old food list and ${gone === 1 ? "isn't" : "aren't"} ` +
        "available any more. Search for them again below.";
    }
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
fillCategories();
drawFoodList();
updateChosen();
searchBox.addEventListener("input", drawFoodList);
categorySelect.addEventListener("change", drawFoodList);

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
