"""Essimi Magazine: a tiny Flask server for newsletter sign-ups.

    pip install -r requirements.txt
    python app.py                 # then open http://localhost:5000
    python app.py export          # print confirmed subscribers (email + unsubscribe link)

It also serves the website itself from the "public" folder, so the page and the
sign-up form live on the same address and everything just works.
"""

import os
import re
import secrets
import smtplib
import sqlite3
import sys
from contextlib import closing
from datetime import datetime, timezone
from email.message import EmailMessage
from pathlib import Path

from flask import Flask, jsonify, redirect, request, send_from_directory

BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"
DB_PATH = Path(os.environ.get("DB_PATH", BASE_DIR / "subscribers.db"))
SITE_URL = os.environ.get("SITE_URL", "http://localhost:5000").rstrip("/")

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
THANKS = "Thank you! Please check your inbox and click the link to confirm your subscription."

# static_folder=None: we serve files ourselves below, only from the "public" folder
app = Flask(__name__, static_folder=None)


# ------------------------------------------------------------------ database

def db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with closing(db()) as conn, conn:
        conn.execute(
            """CREATE TABLE IF NOT EXISTS subscribers (
                   id           INTEGER PRIMARY KEY AUTOINCREMENT,
                   email        TEXT NOT NULL UNIQUE,
                   token        TEXT NOT NULL UNIQUE,
                   confirmed    INTEGER NOT NULL DEFAULT 0,
                   created_at   TEXT NOT NULL,
                   confirmed_at TEXT
               )"""
        )


def now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


# --------------------------------------------------------------------- email

def send_confirmation(email, token):
    """Email the confirmation link. Without SMTP settings, print it in the terminal instead."""
    link = f"{SITE_URL}/confirm/{token}"
    host = os.environ.get("SMTP_HOST")

    if not host:
        print(f"[no SMTP configured] confirmation link for {email}: {link}", flush=True)
        return

    msg = EmailMessage()
    msg["Subject"] = "Please confirm your subscription to Essimi Magazine"
    msg["From"] = os.environ["MAIL_FROM"]
    msg["To"] = email
    msg.set_content(
        "Thanks for subscribing to Essimi Magazine.\n\n"
        f"Please confirm your email address here:\n{link}\n\n"
        "If you didn't sign up, just ignore this message and nothing will happen."
    )
    with smtplib.SMTP(host, int(os.environ.get("SMTP_PORT", "587")), timeout=15) as smtp:
        smtp.starttls()
        smtp.login(os.environ["SMTP_USER"], os.environ["SMTP_PASSWORD"])
        smtp.send_message(msg)


# ----------------------------------------------------------------------- API

@app.post("/api/subscribe")
def subscribe():
    data = request.get_json(silent=True) or {}
    email = str(data.get("email", "")).strip().lower()

    # Hidden "website" field: real people leave it empty, simple bots fill it in.
    if data.get("website"):
        return jsonify(ok=True, message=THANKS)

    if len(email) > 254 or not EMAIL_RE.match(email):
        return jsonify(ok=False, message="Please enter a valid email address."), 400

    with closing(db()) as conn, conn:
        row = conn.execute(
            "SELECT token, confirmed FROM subscribers WHERE email = ?", (email,)
        ).fetchone()

        if row is None:
            token = secrets.token_urlsafe(24)
            conn.execute(
                "INSERT INTO subscribers (email, token, created_at) VALUES (?, ?, ?)",
                (email, token, now()),
            )
        elif row["confirmed"]:
            # Already subscribed: say the same thing, so nobody can probe who is on the list.
            return jsonify(ok=True, message=THANKS)
        else:
            token = row["token"]  # not confirmed yet: send the link again

    try:
        send_confirmation(email, token)
    except Exception:
        app.logger.exception("Could not send confirmation email")
        return jsonify(ok=False, message="Sorry, we couldn't send the confirmation email. Please try again later."), 500

    return jsonify(ok=True, message=THANKS)


@app.get("/confirm/<token>")
def confirm(token):
    with closing(db()) as conn, conn:
        conn.execute(
            "UPDATE subscribers SET confirmed = 1, confirmed_at = ? WHERE token = ? AND confirmed = 0",
            (now(), token),
        )
        found = conn.execute("SELECT 1 FROM subscribers WHERE token = ?", (token,)).fetchone()
    return redirect(f"/subscribe.html?status={'confirmed' if found else 'invalid'}")


@app.get("/unsubscribe/<token>")
def unsubscribe(token):
    with closing(db()) as conn, conn:
        cur = conn.execute("DELETE FROM subscribers WHERE token = ?", (token,))
    return redirect(f"/subscribe.html?status={'unsubscribed' if cur.rowcount else 'invalid'}")


# ------------------------------------------------------------------ the site

@app.get("/")
def home():
    return send_from_directory(PUBLIC_DIR, "index.html")


@app.get("/<path:filename>")
def site_files(filename):
    # send_from_directory refuses anything outside "public" (app.py and the database stay private)
    return send_from_directory(PUBLIC_DIR, filename)


# ------------------------------------------------------------------- startup

init_db()


def export_confirmed():
    with closing(db()) as conn:
        for row in conn.execute("SELECT email, token FROM subscribers WHERE confirmed = 1 ORDER BY id"):
            print(f"{row['email']}\t{SITE_URL}/unsubscribe/{row['token']}")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "export":
        export_confirmed()
    else:
        app.run(port=5000, debug=os.environ.get("FLASK_DEBUG") == "1")
