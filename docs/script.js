// Essimi Magazine: small bits of interactivity (no libraries needed)

// 1. Phone menu: show / hide the main navigation
const toggle = document.querySelector(".menu-toggle");
const nav = document.getElementById("site-nav");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
}

// 2. "Save" button: remembers saved stories in the browser
const saveButton = document.querySelector("[data-save]");

if (saveButton) {
  const key = "saved:" + saveButton.dataset.save;

  const read = () => {
    try { return localStorage.getItem(key) === "1"; } catch { return false; }
  };
  const write = (value) => {
    try { value ? localStorage.setItem(key, "1") : localStorage.removeItem(key); } catch { /* storage blocked: ignore */ }
  };
  const render = (saved) => {
    saveButton.setAttribute("aria-pressed", String(saved));
    saveButton.textContent = saved ? "Saved" : "Save";
  };

  let saved = read();
  render(saved);

  saveButton.addEventListener("click", () => {
    saved = !saved;
    write(saved);
    render(saved);
  });
}

// 3. Subscribe form: sends the email address to the Python server (app.py)
const subscribeForm = document.getElementById("subscribe-form");

if (subscribeForm) {
  const status = document.getElementById("subscribe-status");
  const submit = subscribeForm.querySelector("button[type=submit]");

  const show = (message, ok) => {
    status.textContent = message;
    status.className = "form-status " + (ok ? "is-ok" : "is-error");
  };

  // Messages after clicking a link in an email (the server redirects here with ?status=...)
  const fromEmail = {
    confirmed: ["Your subscription is confirmed. Welcome!", true],
    unsubscribed: ["You have been unsubscribed.", true],
    invalid: ["Sorry, that link isn't valid (any more).", false],
  }[new URLSearchParams(location.search).get("status")];
  if (fromEmail) show(...fromEmail);

  subscribeForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (location.protocol === "file:") {
      show("Start the server (python app.py) and open http://localhost:5000 to try this.", false);
      return;
    }

    const email = subscribeForm.elements.email.value.trim();
    if (!email) {
      show("Please enter your email address.", false);
      return;
    }

    submit.disabled = true;
    show("Sending…", true);

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website: subscribeForm.elements.website.value }),
      });
      const data = await response.json();
      show(data.message, data.ok);
      if (data.ok) subscribeForm.reset();
    } catch {
      show("We couldn't reach the server. Please try again in a moment.", false);
    } finally {
      submit.disabled = false;
    }
  });
}

// 4. "Share" button: native share sheet on phones, copy link elsewhere
const shareButton = document.querySelector("[data-share]");

if (shareButton) {
  shareButton.addEventListener("click", async () => {
    const data = { title: document.title, url: location.href };
    try {
      if (navigator.share) {
        await navigator.share(data);
      } else {
        await navigator.clipboard.writeText(location.href);
        shareButton.textContent = "Link copied";
        setTimeout(() => (shareButton.textContent = "Share"), 2000);
      }
    } catch { /* user cancelled: ignore */ }
  });
}
