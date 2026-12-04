import { esc } from "../lib/html.js";
import "./Chip.css";

/* Chip: the one chip / tag / pill of every case study (Chip.css), in the case's tint and ink.
   chip(text, mod) one chip on its own (a <span>; mod "solid": the accent behind white text); chipRow(items) a wrapping list of them */
export const chip = (text, mod = "") => `<span class="cs-chip${mod ? ` cs-chip--${mod}` : ""}">${esc(text)}</span>`;
export const chipRow = (items) => `<ul class="cs-chips">${items.map((i) => `<li class="cs-chip">${esc(i)}</li>`).join("")}</ul>`;
