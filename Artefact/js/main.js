// main.js - the home page (artefact.html).
// Needs data.js, storage.js and nutrition.js to be loaded first.

// ---- Accordions (Proteins / Carbohydrates / Fats / Fibre) ----------------------
// One loop for every accordion, instead of one copy of the code per accordion.
// The panel slides open to its full height, then the height limit is removed so
// it still fits if the window is resized. Closing does the opposite.
document.querySelectorAll(".accordion").forEach(button => {
  const panel = button.nextElementSibling;
  panel.addEventListener("transitionend", () => {
    if (button.classList.contains("open")) panel.style.maxHeight = "none";
  });
  button.addEventListener("click", () => {
    const open = button.classList.toggle("open");
    button.setAttribute("aria-expanded", open);
    if (open) {
      panel.style.maxHeight = panel.scrollHeight + "px";
    } else {
      panel.style.maxHeight = panel.scrollHeight + "px"; // from "none" back to a number...
      requestAnimationFrame(() => { panel.style.maxHeight = "0px"; }); // ...so it can slide closed
    }
  });
});

// ---- Food group pills -------------------------------------------------------------
// Each pill and its panel are coloured with the group's colour (data-color).
function openCategory(button) {
  document.querySelectorAll(".tabcontent").forEach(t => t.classList.remove("open"));
  document.querySelectorAll(".tablink").forEach(b => {
    b.classList.remove("selected");
    b.setAttribute("aria-selected", "false");
  });
  const tab = document.getElementById(button.dataset.tab);
  tab.classList.add("open");
  button.classList.add("selected");
  button.setAttribute("aria-selected", "true");
}

document.querySelectorAll(".tablink").forEach(button => {
  button.setAttribute("role", "tab");
  button.setAttribute("aria-controls", button.dataset.tab);
  button.style.setProperty("--c", button.dataset.color);
  document.getElementById(button.dataset.tab).style.setProperty("--c", button.dataset.color);
  button.addEventListener("click", () => openCategory(button));
});
openCategory(document.querySelector(".tablink"));

// Under each group's text, a bar showing where its calories come from,
// calculated from the dataset (the same numbers as the pie chart).
document.querySelectorAll(".tabcontent[data-category]").forEach(tab => {
  const s = energyShares(FOODS.filter(f => f.category === tab.dataset.category));
  tab.querySelector(".tab-text").insertAdjacentHTML("beforeend", energyBarHtml(s));
});

function energyBarHtml(s) {
  const seg = (cls, letter, v) => `<span class="${cls}" style="width:${v}%">${v > 8 ? letter + " " + v + "%" : ""}</span>`;
  return `<div class="energy-bar" role="img" aria-label="Protein ${s.protein}%, carbs ${s.carbs}%, fat ${s.fat}%">
    ${seg("seg-protein", "P", s.protein)}${seg("seg-carbs", "C", s.carbs)}${seg("seg-fat", "F", s.fat)}</div>`;
}

// ---- Favourites: one user's profile ------------------------------------------------
const myBox = document.getElementById("my-favourites");

function showMessage(html) {
  myBox.innerHTML = `<p>${html}</p>`;
}

function showProfile(profile) {
  const result = analyseFavourites(profile);
  const name = escapeHtml(profile.username);
  const s = result.shares;

  myBox.innerHTML = `
    <p class="profile-meta"><b>${name}</b> wants to <b>${GOAL_TEXT[profile.goal]}</b>
       with <b>${profile.calories} kcal</b> a day.</p>
    <p>${name}'s favourite foods (grams per 100 g):</p>
    <div class="chart-box" id="my-chart-box"><canvas id="my-chart" aria-label="${name}'s favourite foods"></canvas></div>
    <ol class="fallback-list" id="my-list"></ol>
    <p>Where the calories in these foods come from:</p>
    ${energyBarHtml(s)}
    <h4>Tips for you</h4>
    <ul class="tips">${result.tips.map(t => `<li>${t}</li>`).join("")}</ul>
    ${result.missing ? `<p class="small">${result.missing} of your saved foods ${result.missing === 1 ? "isn't" : "aren't"} in the
      food list any more (the site now uses the German Nutrient Database instead of the old Kaggle dataset).
      <a href="myProfile.html?user=${encodeURIComponent(profile.username)}">Choose them again in your profile</a>.</p>` : ""}
    <p class="small"><a href="myProfile.html?user=${encodeURIComponent(profile.username)}">Edit my profile</a></p>`;

  const foods = result.foods;
  setChartHeight("my-chart", foods.length);
  const drawn = drawChart("my-chart", foodLabels({
    type: "bar",
    data: {
      datasets: [
        { label: "Protein", data: foods.map(f => f.protein), backgroundColor: MACRO_COLOURS.protein },
        { label: "Carbs", data: foods.map(f => f.carbs), backgroundColor: MACRO_COLOURS.carbs },
        { label: "Fat", data: foods.map(f => f.fat), backgroundColor: MACRO_COLOURS.fat },
      ],
    },
    options: {
      ...BASE_OPTIONS,
      plugins: { legend: { display: true, position: "bottom" } },
      scales: { x: { stacked: true, beginAtZero: true, max: 100 }, y: { stacked: true } },
    },
  }, foods.map(f => f.food), 20)); // the sidebar is narrow
  if (!drawn) {
    // Chart.js couldn't load (e.g. no internet): show a simple list instead.
    document.getElementById("my-chart-box").remove();
    document.getElementById("my-list").innerHTML = foods
      .map(f => `<li>${escapeHtml(f.food)}: ${f.calories} kcal</li>`).join("");
  }
}

async function lookUp(username) {
  showMessage("Loading...");
  try {
    const profile = await UserStore.getProfile(username);
    if (!profile) {
      showMessage(`There is no profile called <b>${escapeHtml(username)}</b> yet.
        <a href="myProfile.html?user=${encodeURIComponent(username)}">Create it in My Profile</a>.`);
      return;
    }
    UserStore.rememberUser(profile.username);
    showProfile(profile);
  } catch (e) {
    showMessage("Sorry, the profile couldn't be loaded. " + escapeHtml(e.message));
  }
}

document.getElementById("lookup-form").addEventListener("submit", event => {
  event.preventDefault(); // stay on the page instead of sending the form
  lookUp(document.getElementById("lookup-username").value.trim());
});

// ---- Favourites: all users ---------------------------------------------------------
async function showAllFavourites() {
  const caption = document.getElementById("all-users-caption");
  let data;
  try {
    data = await UserStore.getFavourites();
  } catch (e) {
    caption.textContent = "The ranking couldn't be loaded.";
    return;
  }
  if (data.users === 0 || data.top.length === 0) {
    caption.innerHTML = 'No one has saved their favourites yet. <a href="myProfile.html">Be the first!</a>';
    document.getElementById("all-chart-box").remove();
    return;
  }
  caption.textContent = `Top ${data.top.length} foods chosen by ${data.users} user${data.users === 1 ? "" : "s"}:`;
  setChartHeight("all-chart", data.top.length);
  const drawn = drawChart("all-chart", foodLabels({
    type: "bar",
    data: {
      datasets: [{ label: "Votes", data: data.top.map(t => t.votes), backgroundColor: "#c33c3c" }],
    },
    options: { ...BASE_OPTIONS, scales: { x: { beginAtZero: true, ticks: { precision: 0 } } } },
  }, data.top.map(t => t.food), 20));
  if (!drawn) {
    document.getElementById("all-chart-box").remove();
    document.getElementById("all-list").innerHTML = data.top
      .map(t => `<li>${escapeHtml(t.food)} (${t.votes} vote${t.votes === 1 ? "" : "s"})</li>`).join("");
  }
}

// ---- Calorie calculator ---------------------------------------------------------
document.getElementById("calc-form").addEventListener("submit", event => {
  event.preventDefault();
  const value = id => document.getElementById(id).value;
  const input = {
    sex: value("calc-sex"),
    age: Number(value("calc-age")),
    heightCm: Number(value("calc-height")),
    weightKg: Number(value("calc-weight")),
    activity: Number(value("calc-activity")),
    goal: value("calc-goal"),
  };
  const b = bmi(input.weightKg, input.heightCm);
  const c = dailyCalories(input);
  const link = `myProfile.html?calories=${c.target}&goal=${input.goal}`;
  // The BMI scale goes from 15 to 40. The coloured zones in style.css match the
  // WHO limits: 18.5 (14%), 25 (40%) and 30 (60%).
  const markerPos = Math.min(100, Math.max(0, ((b.value - 15) / (40 - 15)) * 100));
  document.getElementById("calc-result").innerHTML = `
    <div class="result-big">
      <span class="number">${c.target.toLocaleString("en-IE")}</span>
      <span class="unit">kcal a day to ${GOAL_TEXT[input.goal]}</span>
    </div>
    <div class="result-details">
      <p>Your BMI is <b>${b.value}</b>, which the WHO classifies as <b>${b.category}</b>.</p>
      <div class="bmi-scale" role="img" aria-label="BMI ${b.value} on a scale from 15 to 40">
        <div class="bmi-track"><span class="bmi-marker" style="left:${markerPos}%"></span></div>
        <div class="bmi-labels"><span style="left:7%">Under</span><span style="left:27%">Healthy</span><span style="left:50%">Over</span><span style="left:80%">Obese</span></div>
      </div>
      <p>Your body uses about <b>${c.bmr} kcal</b> a day at rest, and about <b>${c.maintenance} kcal</b>
         with your activity level.</p>
    </div>
    <div class="result-actions">
      <a class="button-link" href="${link}">Use ${c.target} kcal in My Profile</a>
      <span class="small">This is an estimate. Everyone is different, so watch how your weight changes over a few weeks and adjust.</span>
    </div>`;
});

// ---- Start ------------------------------------------------------------------------
(async () => {
  const mode = await UserStore.getMode();
  document.getElementById("storage-note").textContent = mode === "server"
    ? "Profiles are saved on the server and shared by all users."
    : "Profiles are saved in this browser only. Run app.py to share them between users.";

  const params = new URLSearchParams(location.search);
  const user = params.get("user") || UserStore.lastUser();
  if (user) {
    document.getElementById("lookup-username").value = user;
    lookUp(user);
  }
  showAllFavourites();
})();
