import * as THREE from "three";

export const PI = Math.PI, TAU = PI * 2;
export const $ = (id) => document.getElementById(id);
export const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* seeded random, so the city looks the same on every visit */
let seed = 9;
export const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const pick = (a) => a[Math.floor(rand() * a.length)];
export const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, metalness: 0, ...o });
export const dummy = new THREE.Object3D();
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const fmt = (sec) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
