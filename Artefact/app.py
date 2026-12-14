"""
app.py - a small Flask server for the website.

It serves the website and stores every user's profile in users.csv, so the
data is the same on every browser and computer that uses the server
(localStorage only kept it inside one browser).

Run it with:   python app.py      then open http://127.0.0.1:5000

API:
  GET  /api/status                  -> tells the website the server is running
  GET  /api/profile/<username>      -> one user's profile
  POST /api/profile                 -> create or update a profile
  GET  /api/favourites              -> the Top 10 foods voted by all users
"""
import csv
import json
import os
import re
from datetime import datetime

import pandas as pd
from flask import Flask, abort, jsonify, redirect, request, send_from_directory

HERE = os.path.dirname(os.path.abspath(__file__))
USERS_FILE = os.path.join(HERE, "users.csv")
FIELDS = ["username", "calories", "goal", "foods", "updated"]
GOALS = {"lose", "maintain", "gain"}
USERNAME_RULE = re.compile(r"^[A-Za-z0-9]{3,20}$")

with open(os.path.join(HERE, "foods.json"), encoding="utf-8") as f:
    FOOD_NAMES = {item["food"] for item in json.load(f)}

app = Flask(__name__, static_folder=None)


# ---- reading and writing users.csv ---------------------------------------------
def read_users():
    """Return {lower-case username: profile dict} from users.csv."""
    users = {}
    if not os.path.exists(USERS_FILE):
        return users
    with open(USERS_FILE, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            users[row["username"].lower()] = {
                "username": row["username"],
                "calories": int(row["calories"]),
                "goal": row["goal"],
                # Foods are stored in one cell, separated by "|"
                "foods": [x for x in row["foods"].split("|") if x],
                "updated": row["updated"],
            }
    return users


def write_users(users):
    with open(USERS_FILE, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS)
        writer.writeheader()
        for u in users.values():
            writer.writerow({**u, "foods": "|".join(u["foods"])})


def validate(data):
    """Check the 3 types of input. Returns (profile, None) or (None, error)."""
    username = str(data.get("username", "")).strip()
    if not USERNAME_RULE.match(username):
        return None, "Username must be 3-20 letters or numbers."
    try:
        calories = int(data.get("calories"))
    except (TypeError, ValueError):
        return None, "Daily calories must be a whole number."
    if not 800 <= calories <= 10000:
        return None, "Daily calories must be between 800 and 10000."
    goal = data.get("goal")
    if goal not in GOALS:
        return None, "Choose a goal: lose, maintain or gain."
    foods = data.get("foods")
    if not isinstance(foods, list) or not 1 <= len(foods) <= 10:
        return None, "Choose between 1 and 10 foods."
    if len(set(foods)) != len(foods) or any(food not in FOOD_NAMES for food in foods):
        return None, "Foods must be different foods from the dataset."
    return {"username": username, "calories": calories, "goal": goal,
            "foods": foods, "updated": datetime.now().isoformat(timespec="seconds")}, None


# ---- API ----------------------------------------------------------------------
@app.get("/api/status")
def status():
    return jsonify(storage="server", users=len(read_users()))


@app.get("/api/profile/<username>")
def get_profile(username):
    user = read_users().get(username.lower())
    if user is None:
        return jsonify(error="No profile with that username yet."), 404
    return jsonify(user)


@app.post("/api/profile")
def save_profile():
    profile, error = validate(request.get_json(silent=True) or {})
    if error:
        return jsonify(error=error), 400
    users = read_users()
    # Saving again with the same username updates the profile instead of
    # adding a second one, so nobody's votes are counted twice.
    users[profile["username"].lower()] = profile
    write_users(users)
    return jsonify(profile)


@app.get("/api/favourites")
def favourites():
    """Count how many users chose each food, using pandas."""
    users = read_users()
    votes = pd.Series([food for u in users.values() for food in u["foods"]], dtype=str)
    # Old profiles can still contain foods from the Kaggle dataset: skip those.
    votes = votes[votes.isin(FOOD_NAMES)]
    top = votes.value_counts().head(10)
    return jsonify(users=len(users),
                   top=[{"food": food, "votes": int(n)} for food, n in top.items()])


# ---- website files -----------------------------------------------------------
@app.get("/")
def home():
    return redirect("/artefact.html")


@app.get("/<path:filename>")
def site_files(filename):
    # Only website files are served (never users.csv or the Python code).
    if not filename.endswith((".html", ".css", ".js", ".svg", ".png", ".ico", ".json", ".woff2", ".txt")):
        abort(404)
    return send_from_directory(HERE, filename)


if __name__ == "__main__":
    app.run(debug=True)
