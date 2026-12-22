// A one-way line from page content to the particle field. Content calls pulseField() when
// something happens (the project stage changes project, a row is hovered) and the field
// answers with a brief outward ripple. Kept as a plain module value, not React state, so
// firing it never re-renders anything.

let pending = 0;

/** Ask the field for a ripple. Strength is 0 to 1; several calls in one frame keep the strongest. */
export function pulseField(strength = 1) {
  pending = Math.max(pending, strength);
}

/** Read and clear the pending ripple. Called by the field once per frame. */
export function takePulse() {
  const strength = pending;
  pending = 0;
  return strength;
}

// How far the visitor has scrolled into the hero's dive, 0 (hero at rest) to 1 (through
// the vortex). The hero writes it on scroll; the field reads it every frame.
let dive = 0;

export function setDive(progress: number) {
  dive = Math.min(1, Math.max(0, progress));
}

export function getDive() {
  return dive;
}

// How far the visitor has scrolled into the closing sequence before the contact section,
// 0 to 1. Same idea as the dive: written on scroll, read by the field every frame.
let outro = 0;

export function setOutro(progress: number) {
  outro = Math.min(1, Math.max(0, progress));
}

export function getOutro() {
  return outro;
}

// Asks the field to play its opening fly-in again. The gate calls this as it lifts, so the
// vortex assembles in front of the visitor instead of behind the gate.
let introReplay = false;

export function replayFieldIntro() {
  introReplay = true;
}

export function takeFieldIntroReplay() {
  const replay = introReplay;
  introReplay = false;
  return replay;
}
