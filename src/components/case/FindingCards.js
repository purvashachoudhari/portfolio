import { esc } from "../../ui/html.js";
import { chip } from "./Chip.js";
import "./FindingCards.css";

/* FindingCards (FindingCards.css; Figma 3165:13339 "Section — Result"): what user testing found, a 2×2 grid of equal
   cards, each a Chip (its kind), a title and one line. items: [{ type: "improvement" | "friction", title, text }],
   listed in reading order; L: the case's labels, whose improvement / friction name the chips */
export const findingCards = (items, L) => `<ul class="cs-findings">${items.map((i) => {
  const t = i.type === "friction" ? "friction" : "improvement";
  return `<li class="cs-finding cs-finding--${t}">${chip(L[t])}<h4 class="cs-finding-title">${esc(i.title)}</h4><p class="cs-finding-text">${esc(i.text)}</p></li>`;
}).join("")}</ul>`;
