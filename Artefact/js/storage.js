// storage.js - saves and loads user profiles.
//
// If the Python server (app.py) is running, profiles are saved in users.csv
// on the server, so everyone who uses the site shares the same data.
// If the page was opened straight from the folder (no server), it falls back
// to localStorage, which only keeps the data in this browser.
//
// Every function returns a Promise, so the rest of the code works the same
// way in both modes.

const UserStore = (() => {
  const LOCAL_KEY = "usersData";
  let mode = null; // "server" or "local", found out on first use

  async function getMode() {
    if (mode) return mode;
    try {
      const response = await fetch("/api/status");
      mode = response.ok ? "server" : "local";
    } catch (e) {
      mode = "local"; // fetch fails when the page is opened as a file
    }
    return mode;
  }

  // ---- localStorage version ----------------------------------------------
  function readLocal() {
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(LOCAL_KEY)) || [];
    } catch (e) {
      saved = [];
    }
    // The first version of the site saved {username, calories, favoriteFoods}
    // and added a new entry every time. Convert those and keep only the
    // latest entry for each username.
    const byName = {};
    saved.forEach(u => {
      if (!u || !u.username) return;
      byName[u.username.toLowerCase()] = {
        username: u.username,
        calories: Number(u.calories),
        goal: u.goal || "maintain",
        foods: u.foods || u.favoriteFoods || [],
        updated: u.updated || "",
      };
    });
    return Object.values(byName);
  }

  function findLocal(username) {
    return readLocal().find(u => u.username.toLowerCase() === username.toLowerCase()) || null;
  }

  function saveLocal(profile) {
    // Replace the user's old profile, so their votes aren't counted twice.
    const users = readLocal().filter(u => u.username.toLowerCase() !== profile.username.toLowerCase());
    users.push(profile);
    localStorage.setItem(LOCAL_KEY, JSON.stringify(users));
    return profile;
  }

  function favouritesLocal() {
    const users = readLocal();
    // Only foods still in the food list count (old profiles may have Kaggle foods).
    const current = new Set(FOODS.map(f => f.food));
    const counts = {};
    users.forEach(u => u.foods.filter(food => current.has(food))
      .forEach(food => { counts[food] = (counts[food] || 0) + 1; }));
    const top = Object.keys(counts)
      .sort((a, b) => counts[b] - counts[a] || a.localeCompare(b))
      .slice(0, 10)
      .map(food => ({ food, votes: counts[food] }));
    return { users: users.length, top };
  }

  // ---- public functions ----------------------------------------------------
  async function getProfile(username) {
    if ((await getMode()) === "local") return findLocal(username);
    const response = await fetch("/api/profile/" + encodeURIComponent(username));
    if (response.status === 404) return null;
    if (!response.ok) throw new Error("Could not load the profile.");
    return response.json();
  }

  async function saveProfile(profile) {
    if ((await getMode()) === "local") {
      return saveLocal({ ...profile, updated: new Date().toISOString().slice(0, 19) });
    }
    const response = await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not save the profile.");
    return data;
  }

  async function getFavourites() {
    if ((await getMode()) === "local") return favouritesLocal();
    const response = await fetch("/api/favourites");
    if (!response.ok) throw new Error("Could not load the favourites.");
    return response.json();
  }

  // Remembers the last username typed, so the Favourites box can show it again.
  function rememberUser(username) { localStorage.setItem("lastUser", username); }
  function lastUser() { return localStorage.getItem("lastUser") || ""; }

  return { getMode, getProfile, saveProfile, getFavourites, rememberUser, lastUser };
})();
