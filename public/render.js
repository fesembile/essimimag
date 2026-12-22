// render.js: builds the pages from the data in articles.js.
// Text is always inserted as plain text (never as HTML), so odd characters
// in an article can't break the page.

const byId = new Map(ARTICLES.map((a) => [a.id, a]));
const articleUrl = (id) => "article.html?id=" + encodeURIComponent(id);

/** Small helper to create an element: h("p", { class: "label", text: "Hi" }, child, child...) */
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === "text") node.textContent = value;
    else if (key === "class") node.className = value;
    else node.setAttribute(key, value === true ? "" : value);
  }
  for (const child of children.flat()) {
    if (child != null && child !== false) node.append(child);
  }
  return node;
}

/** A photo box: a real <img> if there is a src, otherwise the grey placeholder. */
function photo(media, placeholderLabel) {
  const box = h("div", { class: "photo" });
  if (media && media.src) {
    box.append(h("img", { src: media.src, alt: media.alt || "" }));
  } else {
    box.textContent = placeholderLabel;
  }
  return box;
}

/** Warn in the browser console (F12) if something in articles.js looks wrong. */
function validate() {
  const seen = new Set();
  ARTICLES.forEach((a, i) => {
    for (const key of ["id", "section", "title", "standfirst", "author", "body"]) {
      if (!a[key] || (Array.isArray(a[key]) && a[key].length === 0)) {
        console.warn(`articles.js: article #${i + 1} (${a.id || "no id"}) is missing "${key}"`);
      }
    }
    if (seen.has(a.id)) console.warn(`articles.js: the id "${a.id}" is used twice`);
    seen.add(a.id);
  });
  [ISSUE.lead, ...ISSUE.briefs].forEach((id) => {
    if (!byId.has(id)) console.warn(`articles.js: ISSUE refers to "${id}", but no article has that id`);
  });
}

// ---------------------------------------------------------------- front page

function renderFront(root) {
  const lead = byId.get(ISSUE.lead);
  const briefs = ISSUE.briefs.map((id) => byId.get(id)).filter(Boolean);

  const briefsColumn = h("section", { class: "col col--briefs", "aria-label": "More stories" },
    briefs.map((a) =>
      h("article", { class: "brief" },
        photo(a.hero, "Photo"),
        h("p", { class: "label", text: a.section }),
        h("h3", {}, h("a", { href: articleUrl(a.id), text: a.title })),
        h("p", { class: "excerpt", text: a.summary })
      )
    )
  );

  const leadColumn = lead && h("section", { class: "col col--lead lead", "aria-label": "Cover story" },
    photo(lead.hero, "Lead photo"),
    h("p", { class: "label", text: lead.section }),
    h("h2", {}, h("a", { href: articleUrl(lead.id), text: lead.title })),
    h("p", { class: "standfirst", text: lead.summary }),
    h("p", { class: "byline", text: `Words by ${lead.author} · ${lead.readingTime}` })
  );

  const contentsColumn = h("aside", { class: "col col--toc", "aria-label": "In this issue" },
    h("h2", { class: "toc-title", text: "In this issue" }),
    h("ol", { class: "toc" },
      ARTICLES.map((a, i) =>
        h("li", {},
          h("span", { class: "num", text: String(i + 1).padStart(2, "0") }),
          h("a", { href: articleUrl(a.id), text: a.title }),
          h("span", { class: "page", text: `p. ${a.page}` })
        )
      )
    ),
    h("figure", { class: "pullquote" },
      h("blockquote", {}, h("p", { text: ISSUE.pullQuote.text })),
      h("figcaption", {}, h("cite", { text: ISSUE.pullQuote.author }))
    )
  );

  root.replaceChildren(...[briefsColumn, leadColumn, contentsColumn].filter(Boolean));
}

// ------------------------------------------------------------- article page

function bodyBlock(block) {
  switch (block.type) {
    case "p": return h("p", { text: block.text });
    case "h2": return h("h2", { text: block.text });
    case "quote": return h("blockquote", { text: block.text });
    case "image":
      return h("figure", {},
        photo(block, "Photo inside the text"),
        block.caption && h("figcaption", { text: block.caption })
      );
    default:
      console.warn(`articles.js: unknown block type "${block.type}"`);
      return null;
  }
}

function metaItem(label, value) {
  return value && h("div", {}, h("dt", { class: "label", text: label }), h("dd", { text: value }));
}

function renderArticle(root) {
  const id = new URLSearchParams(location.search).get("id");
  const a = byId.get(id);

  if (!a) {
    document.title = "Story not found · Essimi Magazine";
    root.replaceChildren(
      h("div", { class: "article-header" },
        h("h1", { text: "We couldn't find that story" }),
        h("p", { class: "standfirst" }, h("a", { href: "index.html", text: "Back to the front page" }))
      )
    );
    return;
  }

  document.title = `${a.title} · Essimi Magazine`;

  const index = ARTICLES.indexOf(a);
  const previous = ARTICLES[index - 1];
  const next = ARTICLES[index + 1];
  const related = ARTICLES.filter((x) => x !== a).slice(0, 3);

  const byline = [
    `Words by ${a.author}`,
    a.photographer && `Photographs by ${a.photographer}`,
    a.readingTime,
  ].filter(Boolean).join(" · ");

  root.replaceChildren(
    h("a", { class: "back-link", href: "index.html", text: `← ${ISSUE.label.split(" · ")[0]} · ${a.section}` }),

    h("header", { class: "article-header" },
      h("p", { class: "label", text: a.section }),
      h("h1", { text: a.title }),
      h("p", { class: "standfirst", text: a.standfirst }),
      h("p", { class: "byline", text: byline })
    ),

    h("figure", { class: "article-hero" },
      photo(a.hero, "Hero photo"),
      a.hero && a.hero.caption && h("figcaption", { text: a.hero.caption })
    ),

    h("div", { class: "article-layout" },
      h("aside", { class: "article-meta", "aria-label": "About this story" },
        h("dl", {},
          metaItem("Words", a.author),
          metaItem("Photographs", a.photographer),
          metaItem("Published", a.date)
        ),
        h("div", { class: "actions" },
          h("button", { class: "link-button", type: "button", "data-share": true, text: "Share" }),
          h("button", { class: "link-button", type: "button", "data-save": a.id, "aria-pressed": "false", text: "Save" })
        )
      ),

      h("article", { class: "article-body" }, a.body.map(bodyBlock)),

      h("aside", { class: "related", "aria-labelledby": "related-title" },
        h("h2", { id: "related-title", text: "More from this issue" }),
        related.map((r) =>
          h("article", {},
            photo(r.hero, "Photo"),
            h("p", { class: "label", text: r.section }),
            h("h3", {}, h("a", { href: articleUrl(r.id), text: r.title }))
          )
        )
      )
    ),

    h("nav", { class: "article-nav", "aria-label": "Story navigation" },
      previous ? h("a", { href: articleUrl(previous.id), text: "← Previous story" }) : h("span"),
      next ? h("a", { href: articleUrl(next.id), text: "Next story →" }) : h("span")
    )
  );
}

// ------------------------------------------------------------------- start

validate();

const issueLabel = document.querySelector("[data-issue]");
if (issueLabel) issueLabel.textContent = ISSUE.label;

const frontRoot = document.getElementById("front");
if (frontRoot) renderFront(frontRoot);

const articleRoot = document.getElementById("article-root");
if (articleRoot) renderArticle(articleRoot);
