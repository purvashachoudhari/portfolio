import * as THREE from "three";
import { camera } from "../scene/renderer.js";
import { reduce } from "../utils.js";

/* ---------- intro fly-in: tuning ---------- */
export const INTRO_HOLD = 0.5;           // s on the wide shot before the swoop starts
export const INTRO_SWOOP = 3.0;          // s for the swoop down into the chase cam (ease-in-out)
export const INTRO_SKIP = 0.4;           // s to fast-forward to the end when the visitor scrolls, swipes or presses a key
export const INTRO_HUD_AT = 0.85;        // swoop progress (0–1) at which the HUD starts fading in
/* start shot: high and diagonally off the loop's sea-side (+x, +z) corner, looking down at the centre of the loop.
   The loop spans about x ±48 m, z ±28 m including the lawn; portrait screens sit further out along the long axis. */
export const INTRO_START = {
  desktop: { x: 52, y: 52, z: 58 },
  mobile:  { x: 82, y: 58, z: 40 }
};
export const INTRO_LOOK = { x: 0, y: 0, z: 0 };   // centre of the loop
/* the swoop bends out over the sea between the start and her: how far sideways and how high the arc's midpoint sits */
export const INTRO_ARC = { out: 16, up: 24 };

/* chase camera: outside the loop on the sea side, behind her and high up, looking down
   across her so the far straight, the park and the other gates show, with the sea up top.
   Offsets are in the course frame, so the angle holds all the way round. */
const VIEW = {
  desktop: { back: 17, side: 5, up: 9, ahead: 7.6 },          // she's centred ~60% down, horizon near the top
  mobile:  { back: 14, side: 4.2, up: 11, ahead: 6.7 }        // portrait (wider vertical FOV): same composition
};
/* the true horizon sits this many CSS px below the top of the screen (more sea, less sky); the line you see, where the
   warm haze turns into blue water, lands ~25px lower on desktop (~55px) and ~17px lower on phones (~40px).
   The pitch needed is worked out from the field of view and screen height every frame, and the whole rig
   (camera + look target) is turned about her middle, so she keeps her size and her place on screen. */
export const HORIZON_PX = { desktop: 29, mobile: 23 };
const PIVOT_Y = 0.9;
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), want = new THREE.Vector3(), look = new THREE.Vector3(), dir = new THREE.Vector3();
const pivot = new THREE.Vector3(), axis = new THREE.Vector3(), tiltQ = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
let camReady = false;
export function resetCamera() { camReady = false; }

/* intro state: plays on every load, skipped entirely with reduced motion */
const html = document.documentElement;
let intro = reduce ? null : { t: 0, skipAt: null, skipFrom: 0, p: 0 };
if (!intro) html.classList.remove("intro");
export const introActive = () => intro !== null;
export function skipIntro() { if (intro && intro.skipAt === null) { intro.skipAt = intro.t; intro.skipFrom = intro.p; } }
const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const iStart = new THREE.Vector3(), iMid = new THREE.Vector3(), iLook = new THREE.Vector3(), iLookMid = new THREE.Vector3();
const posPath = new THREE.CatmullRomCurve3([iStart, iMid, want], false, "centripetal");
const lookPath = new THREE.CatmullRomCurve3([iLook, iLookMid, look], false, "centripetal");
function flyIn(dt, mobile) {
  intro.t += dt;
  /* progress along the arc: hold, then ease-in-out over the swoop; a skip eases the rest in INTRO_SKIP */
  intro.p = intro.skipAt !== null
    ? intro.skipFrom + (1 - intro.skipFrom) * ease((intro.t - intro.skipAt) / INTRO_SKIP)
    : ease((intro.t - INTRO_HOLD) / INTRO_SWOOP);
  const S = mobile ? INTRO_START.mobile : INTRO_START.desktop;
  iStart.set(S.x, S.y, S.z); iLook.set(INTRO_LOOK.x, INTRO_LOOK.y, INTRO_LOOK.z);
  /* arc midpoint: halfway, pushed out sideways (away from the loop centre) and lifted */
  iMid.lerpVectors(iStart, want, 0.5); dir.set(iMid.x - iLook.x, 0, iMid.z - iLook.z).normalize();
  iMid.addScaledVector(dir, INTRO_ARC.out); iMid.y += INTRO_ARC.up;
  iLookMid.lerpVectors(iLook, look, 0.5);
  posPath.getPoint(intro.p, camPos); lookPath.getPoint(intro.p, camLook);
  if (intro.p >= INTRO_HUD_AT) html.classList.remove("intro");
  if (intro.p >= 1) { camPos.copy(want); camLook.copy(look); intro = null; html.classList.remove("intro"); }   // lands exactly on the chase pose
  camReady = true;
}

export function updateCamera(dt, q, pos) {
  const mobile = window.innerWidth < 820, V = mobile ? VIEW.mobile : VIEW.desktop;
  want.set(pos.x - q.fx * V.back + q.ox * V.side, V.up, pos.z - q.fz * V.back + q.oz * V.side);
  /* aim through her at a ground point past her, so she sits centred */
  dir.set(pos.x - want.x, 0, pos.z - want.z).normalize();
  look.set(pos.x + dir.x * V.ahead, 0, pos.z + dir.z * V.ahead);
  /* pitch so the horizon (eye level, straight ahead) lands HORIZON_PX from the top: tan(pitch) = (1 - 2·px/H)·tan(fov/2) */
  const T = mobile ? HORIZON_PX.mobile : HORIZON_PX.desktop;
  const pitch = Math.atan((1 - (2 * T) / window.innerHeight) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  const pitch0 = Math.atan2(want.y - look.y, Math.hypot(want.x - look.x, want.z - look.z));
  pivot.set(pos.x, PIVOT_Y, pos.z); axis.crossVectors(dir, UP).normalize(); tiltQ.setFromAxisAngle(axis, -(pitch - pitch0));
  want.sub(pivot).applyQuaternion(tiltQ).add(pivot); look.sub(pivot).applyQuaternion(tiltQ).add(pivot);
  if (intro) flyIn(dt, mobile);
  else {
    const k = reduce || !camReady ? 1 : 1 - Math.pow(0.88, dt * 60);
    camPos.lerp(want, k); camLook.lerp(look, k); camReady = true;
  }
  camera.position.copy(camPos); camera.lookAt(camLook);
}
