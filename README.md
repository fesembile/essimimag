<<<<<<< HEAD
# Essimi Magazine

A small digital magazine: plain HTML, CSS and JavaScript for the pages, plus a tiny Python (Flask) server that handles newsletter sign-ups.

## Run it

You need Python 3.9 or newer.

```bash
pip install -r requirements.txt
python app.py
```

Open <http://localhost:5000>. Press Ctrl+C in the terminal to stop.

Open the site through this address (not by double-clicking `index.html`), otherwise the Subscribe form can't reach the server.

## Folders and files

| Path | What it does |
| --- | --- |
| `app.py` | The Python server: sign-up form, confirmation and unsubscribe links, export. |
| `requirements.txt` | Python packages to install. |
| `subscribers.db` | Created automatically on first start. Keep it private, back it up. |
| `public/` | The website. Only this folder is visible in the browser. |
| `public/articles.js` | **All the content.** Every article and the issue settings. |
| `public/render.js` | Builds the front page and article pages from `articles.js`. |
| `public/index.html`, `article.html`, `subscribe.html` | The three page templates. |
| `public/styles.css` | Colours, fonts and layout (variables at the top change the whole look). |
| `public/script.js` | Phone menu, Save, Share and the Subscribe form. |

## How subscribing works

1. A reader enters their email on `subscribe.html`. `script.js` sends it to `POST /api/subscribe`.
2. `app.py` checks it and saves it as **unconfirmed**, then sends a link like `/confirm/<token>`.
3. Clicking the link marks the address as **confirmed**. Only confirmed addresses count.
4. Every subscriber has an unsubscribe link: `/unsubscribe/<token>`. Put it in every newsletter you send.

**Without email settings** the confirmation link is printed in the terminal instead of being emailed. That is enough to try everything on your own computer: copy the link into your browser.

### Send real confirmation emails

Set these environment variables before `python app.py` (the values come from your email provider's SMTP settings):

```bash
export SMTP_HOST=smtp.example.com
export SMTP_PORT=587
export SMTP_USER=you@example.com
export SMTP_PASSWORD=your-password
export MAIL_FROM="Essimi Magazine <you@example.com>"
export SITE_URL=https://your-real-address.example   # used inside the links
```

### Get your subscriber list

```bash
python app.py export
```

Prints one line per confirmed subscriber: the email address, a tab, then that person's unsubscribe link.

## Before the site goes online

- This server is for trying things out. Put it online with a proper host (for example PythonAnywhere or Render) and run it with `gunicorn app:app` instead of `python app.py`.
- Use HTTPS, and set `SITE_URL` to your real address.
- Add a privacy policy and your legal details (in Germany: Impressum and Datenschutzerklärung) and link the policy in the fine print on `subscribe.html`. The confirmation email (double opt-in) is already built in.
- Add rate limiting (for example with the `Flask-Limiter` package) so nobody can flood the form.
- Sending the newsletter itself is separate from collecting addresses. Use an email service for that, or a script that goes through `python app.py export`.

## Add an article

1. Open `public/articles.js`.
2. Copy one article block inside `ARTICLES` and paste it below the last one.
3. Change the `id` (unique, lowercase, hyphens), the title, text and so on.
4. Save and refresh the browser. It appears in the contents list and gets its own page.

To feature it on the front page, put its `id` in `ISSUE.lead` (big story) or `ISSUE.briefs` (short stories).

Blocks you can use in `body`:

- `{ type: "p", text: "A paragraph." }`
- `{ type: "h2", text: "A subheading." }`
- `{ type: "quote", text: "A pull quote." }`
- `{ type: "image", src: "img/x.jpg", alt: "...", caption: "..." }`

Put pictures in `public/img/` and refer to them as `img/name.jpg`. For the big photo at the top of an article add `hero: { src: "img/name.jpg", alt: "...", caption: "..." }`.

If something doesn't show, press F12 in the browser and open the Console tab: `render.js` prints a warning for missing fields, duplicate ids and unknown ids.
=======
# essimimag
magazine webapplication
>>>>>>> cc397c6c70d836c374c0fae0e91cc1bf7fc60487
