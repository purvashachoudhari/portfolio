/* small helpers for building page markup from the content files */
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* an image slot: the picture when there is one, otherwise the light-blue placeholder (with its label, if any).
   width / height (the file's pixel size) reserve the space so nothing shifts while it loads; eager = above the fold, don't lazy-load */
export function media(m = {}, cls = "", attrs = "") {
  if (m.image) {
    const size = m.width && m.height ? ` width="${+m.width}" height="${+m.height}"` : "";
    return `<div class="ph ${cls}" ${attrs}><img src="${esc(m.image)}" alt="${esc(m.alt)}"${size} loading="${m.eager ? "eager" : "lazy"}" decoding="async"></div>`;
  }
  return `<div class="ph ${cls}" ${attrs}>${m.label ? `<span class="ph-label">${esc(m.label)}</span>` : ""}</div>`;
}

/* pastel quote card (About): optional big stat, text, closing quote mark bottom right */
export const quoteCard = (q, style = "") =>
  `<div class="quote quote--${esc(q.color || "green")}"${style ? ` style="${style}"` : ""}>${q.stat ? `<p class="quote-stat">${esc(q.stat)}</p>` : ""}<p class="quote-text">${esc(q.text)}</p><span class="quote-mark" aria-hidden="true">”</span></div>`;
