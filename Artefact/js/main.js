// main.js - the home page (artefact.html).
// Needs data.js, storage.js and nutrition.js to be loaded first.

// ---- Accordions (Proteins / Carbohydrates / Fats / Fibre) ----------------------
// One loop for every accordion, instead of one copy of the code per accordion.
document.querySelectorAll(".accordion").forEach(button => {
  button.addEventListener("click", () => {
    const panel = button.nextElementSibling;
    const open = button.classList.toggle("open");
    button.setAttribute("aria-expanded", open);
    panel.style.maxHeight = open ? panel.scrollHeight + "px" : null;
  });
});

// Charts load after the page, so an open panel has to grow when they arrive.
document.querySelectorAll(".panel .chart").forEach(chart => {
  chart.addEventListener("load", () => {
    const panel = chart.closest(".panel");
    if (panel.style.maxHeight) panel.style.maxHeight = panel.scrollHeight + "px";
  });
});

// ---- Food group tabs ------------------------------------------------------------
function openCategory(button) {
  document.querySelectorAll(".tabcontent").forEach(t => { t.style.display = "none"; });
  document.querySelectorAll(".tablink").forEach(b => {
    b.style.backgroundColor = "";
    b.classList.remove("selected");
    b.setAttribute("aria-selected", "false");
  });
  const tab = document.getElementById(button.dataset.tab);
  tab.style.display = "block";
  tab.style.borderColor = button.dataset.color;
  button.style.backgroundColor = button.dataset.color;
  button.classList.add("selected");
  button.setAttribute("aria-selected", "true");
}

document.querySelectorAll(".tablink").forEach(button => {
  button.setAttribute("role", "tab");
  button.addEventListener("click", () => openCategory(button));
});
openCategory(document.querySelector(".tablink"));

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
    <div class="energy-bar" role="img" aria-label="Protein ${s.protein}%, carbs ${s.carbs}%, fat ${s.fat}%">
      <span class="seg-protein" style="width:${s.protein}%">${s.protein > 8 ? "P " + s.protein + "%" : ""}</span>
      <span class="seg-carbs" style="width:${s.carbs}%">${s.carbs > 8 ? "C " + s.carbs + "%" : ""}</span>
      <span class="seg-fat" style="width:${s.fat}%">${s.fat > 8 ? "F " + s.fat + "%" : ""}</span>
    </div>
    <h4>Tips for you</h4>
    <ul class="tips">${result.tips.map(t => `<li>${t}</li>`).join("")}</ul>
    ${result.missing ? `<p class="small">${result.missing} of your foods are no longer in the cleaned dataset.
      <a href="myProfile.html?user=${encodeURIComponent(profile.username)}">Update your profile</a>.</p>` : ""}
    <p class="small"><a href="myProfile.html?user=${encodeURIComponent(profile.username)}">Edit my profile</a></p>`;

  const foods = result.foods;
  setChartHeight("my-chart", foods.length);
  const drawn = drawChart("my-chart", {
    type: "bar",
    data: {
      labels: foods.map(f => f.food),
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
  });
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
  if (data.users === 0) {
    caption.innerHTML = 'No one has saved their favourites yet. <a href="myProfile.html">Be the first!</a>';
    document.getElementById("all-chart-box").remove();
    return;
  }
  caption.textContent = `Top ${data.top.length} foods chosen by ${data.users} user${data.users === 1 ? "" : "s"}:`;
  setChartHeight("all-chart", data.top.length);
  const drawn = drawChart("all-chart", {
    type: "bar",
    data: {
      labels: data.top.map(t => t.food),
      datasets: [{ label: "Votes", data: data.top.map(t => t.votes), backgroundColor: "#c33c3c" }],
    },
    options: { ...BASE_OPTIONS, scales: { x: { beginAtZero: true, ticks: { precision: 0 } } } },
  });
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
  document.getElementById("calc-result").innerHTML = `
    <p>Your BMI is <b>${b.value}</b>, which the WHO classifies as <b>${b.category}</b>.</p>
    <p>Your body uses about <b>${c.bmr} kcal</b> a day at rest, and about <b>${c.maintenance} kcal</b>
       with your activity level.</p>
    <p>To <b>${GOAL_TEXT[input.goal]}</b>, aim for around <b class="big">${c.target} kcal a day</b>.</p>
    <p class="small">This is an estimate. Everyone is different, so watch how your weight changes over a few weeks and adjust.</p>
    <a class="button-link" href="${link}">Use ${c.target} kcal in My Profile</a>`;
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
