import { esc } from "../html.js";

/* a simple page in the same layout (title + a short message): /ar "Coming soon" and the not-found page */
export default (m, link) => ({
  title: m.title,
  size: "md",
  bg: "#FFFFFF",
  html: `<section class="message"><p class="eyebrow">${esc(m.title)}</p><h2 class="message-heading">${esc(m.heading)}</h2><p class="message-body">${esc(m.body)}</p>${link ? `<a class="chip chip--link" href="${esc(link.href)}">${esc(link.label)}</a>` : ""}</section>`
});
