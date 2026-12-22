// ==========================================================
//  articles.js: ALL the magazine's content lives in this file.
//  To add an article: copy one block inside ARTICLES, change
//  the text, give it a new unique "id". That's it.
// ==========================================================

/**
 * @typedef {Object} Media
 * @property {string} [src]      Path to a picture, e.g. "img/kitchen.jpg". Leave out for a grey placeholder.
 * @property {string} [alt]      Describe the picture for screen readers.
 * @property {string} [caption]  Small text under the picture.
 *
 * @typedef {{type: "p" | "h2" | "quote", text: string} | {type: "image", src?: string, alt?: string, caption?: string}} Block
 *
 * @typedef {Object} Article
 * @property {string} id            Short unique name, lowercase with hyphens. Used in the page address.
 * @property {string} section       Category label, e.g. "Features", "Notes".
 * @property {string} title
 * @property {string} summary       One line, shown on the front page.
 * @property {string} standfirst    Short intro under the headline.
 * @property {string} author
 * @property {string} [photographer]
 * @property {string} date
 * @property {string} readingTime   e.g. "6 min read"
 * @property {string} page          Page number shown in the contents list.
 * @property {Media}  [hero]        The big photo at the top of the article.
 * @property {Block[]} body         The story, block by block.
 */

// The current issue: which article leads, which are the short stories.
const ISSUE = {
  label: "Issue No. 12 · Winter 2026",
  lead: "long-way-home",
  briefs: ["slow-kitchen", "harbour-portraits"],
  pullQuote: {
    text: "A pull quote from one of the articles can break up the column and invite readers in.",
    author: "[Author name]",
  },
};

/** @type {Article[]} The order here is the order of the contents list and the "next story" links. */
const ARTICLES = [
  {
    id: "long-way-home",
    section: "Cover story",
    title: "Title",
    summary: "The lead story gets the most room: a big image, a large headline and a short intro that makes you want to read on.",
    standfirst: "A short standfirst sums up the story in a sentence or two, so readers know what they are about to spend time with.",
    author: "[Author]",
    photographer: "[Photographer]",
    date: "[Date]",
    readingTime: "12 min read",
    page: "12",
    hero: { caption: "[Photo caption and credit sit here, small and quiet.]" },
    body: [
      { type: "p", text: "The opening paragraph starts with a drop cap, a small detail that makes a page feel like print. Keep lines to about sixty-five characters so the text stays easy to read on a wide screen, and let the photo above carry the mood." },
      { type: "p", text: "Later paragraphs run in a single comfortable column with generous spacing between them. Subheads, lists and captions can break up longer stories without crowding the page." },
      { type: "quote", text: "A pull quote breaks up the column and gives skimmers a way in." },
      { type: "p", text: "After the quote the story carries on as before. At the end of the article, a short line can point readers to the next story or back to the contents page of the issue." },
    ],
  },
  {
    id: "slow-kitchen",
    section: "Notes",
    title: "Title",
    summary: "Short pieces work well in a narrow column: one image, one headline, two lines of text.",
    standfirst: "A short standfirst sums up the story in a sentence or two, so readers know what they are about to spend time with.",
    author: "[Author]",
    photographer: "[Photographer]",
    date: "[Date]",
    readingTime: "6 min read",
    page: "28",
    hero: { caption: "[Photo caption and credit.]" },
    body: [
      { type: "p", text: "The opening paragraph starts with a drop cap, which the stylesheet adds automatically to the first paragraph. Just write your text." },
      { type: "p", text: "Later paragraphs follow in the same single column. Keep them short enough to read comfortably, three to six sentences is a good rule of thumb." },
      { type: "h2", text: "A subheading splits a longer story" },
      { type: "p", text: "Use a subheading when the story changes direction. It gives readers a place to rest and helps people who scan the page." },
      { type: "image", caption: "[Caption for this photo.]" },
      { type: "quote", text: "A pull quote breaks up the column and gives skimmers a way in." },
      { type: "p", text: "End the story with a closing paragraph, then point readers to the next piece below." },
    ],
  },
  {
    id: "harbour-portraits",
    section: "Photography",
    title: "Title",
    summary: "A photo essay can sit here, with a link through to the full gallery.",
    standfirst: "A photo story needs very little text: a few lines to set the scene, then the pictures do the talking.",
    author: "[Author]",
    photographer: "[Photographer]",
    date: "[Date]",
    readingTime: "4 min read",
    page: "36",
    hero: { caption: "[Photo caption and credit.]" },
    body: [
      { type: "p", text: "A short introduction sets the scene for the photographs that follow." },
      { type: "image", caption: "[Caption for the first photo.]" },
      { type: "image", caption: "[Caption for the second photo.]" },
      { type: "p", text: "A closing note can add where and when the pictures were taken." },
    ],
  },
  {
    id: "lighthouse-keeper",
    section: "Interview",
    title: "Title",
    summary: "Interviews can run as simple paragraphs, with the questions written in a subheading.",
    standfirst: "A short introduction says who is being interviewed and why their story matters.",
    author: "[Author]",
    date: "[Date]",
    readingTime: "9 min read",
    page: "48",
    hero: { caption: "[Photo caption and credit.]" },
    body: [
      { type: "h2", text: "[First question]" },
      { type: "p", text: "The answer goes here, in the interviewee's own words." },
      { type: "h2", text: "[Second question]" },
      { type: "p", text: "And the next answer follows." },
    ],
  },
  {
    id: "letters-page",
    section: "Readers",
    title: "Title",
    summary: "Reader letters and replies from the editor.",
    standfirst: "Letters from readers, and a few words in reply.",
    author: "[Editor]",
    date: "[Date]",
    readingTime: "3 min read",
    page: "62",
    body: [
      { type: "p", text: "A letter from a reader goes here." },
      { type: "p", text: "The editor's reply goes here." },
    ],
  },
];
