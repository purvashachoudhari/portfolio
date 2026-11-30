import { esc } from "../../ui/html.js";
import "./Chip.css";

/* Chip: the one chip / tag / pill of every case study (Chip.css), in the case's tint and ink.
   chip(text) one chip on its own (a <span>); chipRow(items) a wrapping list of them */
export const chip = (text) => `<span class="cs-chip">${esc(text)}</span>`;
export const chipRow = (items) => `<ul class="cs-chips">${items.map((i) => `<li class="cs-chip">${esc(i)}</li>`).join("")}</ul>`;
