// src/three/lights/motion/motionController.js
import { logger } from "../../utils/logger.js";

export function createMotionController() {
  let rafId = null;
  let running = false;

  function stopAll() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  function apply(motionConfig, lightsRig) {
    stopAll();
    if (!motionConfig || !lightsRig?.lights) return;

    running = true;
    const start = performance.now();

    const patterns = Object.values(motionConfig);

    const tick = (now) => {
      if (!running) return;

      const t = (now - start) / 1000; // segundos

      patterns.forEach((p) => {
        if (!p?.keys?.length) return;

        switch (p.type) {
          case "sweep":
            applySweep(p, lightsRig, t);
            break;

          case "circle":
            applyCircle(p, lightsRig, t);
            break;

          case "figure8":
            applyFigure8(p, lightsRig, t);
            break;

          default:
            // compat: si no trae type pero se llama beamsSweep, asume sweep
            applySweep(p, lightsRig, t);
            break;
        }
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    logger.info("[motionController] started", { patterns: patterns.length });
  }

  return { apply, stopAll };
}

/* ------------------------------
   Patterns
-------------------------------- */

function applySweep(p, lightsRig, t) {
  const {
    keys,
    center = [0, 8, 0],
    ampX = 8,
    ampZ = 6,
    speed = 0.6,
    phaseStep = 0.7,
    y = null, // si lo das, fija la altura
  } = p;

  keys.forEach((key, i) => {
    const light = lightsRig.lights[key];
    if (!light?.setTarget) return;

    const phase = i * phaseStep;
    const x = center[0] + Math.sin((t * speed) + phase) * ampX;
    const z = center[2] + Math.cos((t * speed) + phase) * ampZ;
    const yy = y != null ? y : center[1];

    light.setTarget([x, yy, z]);
  });
}

function applyCircle(p, lightsRig, t) {
  const {
    keys,
    center = [0, 8, 0],
    radius = 6,
    speed = 0.8,
    phaseStep = 0.8,
    y = null,
  } = p;

  keys.forEach((key, i) => {
    const light = lightsRig.lights[key];
    if (!light?.setTarget) return;

    const phase = i * phaseStep;
    const x = center[0] + Math.cos((t * speed) + phase) * radius;
    const z = center[2] + Math.sin((t * speed) + phase) * radius;
    const yy = y != null ? y : center[1];

    light.setTarget([x, yy, z]);
  });
}

function applyFigure8(p, lightsRig, t) {
  const {
    keys,
    center = [0, 8, 0],
    ampX = 8,
    ampZ = 4,
    speed = 0.7,
    phaseStep = 0.6,
    y = null,
  } = p;

  keys.forEach((key, i) => {
    const light = lightsRig.lights[key];
    if (!light?.setTarget) return;

    const phase = i * phaseStep;
    // Lemniscate-ish: sin(t) y sin(2t)
    const x = center[0] + Math.sin((t * speed) + phase) * ampX;
    const z = center[2] + Math.sin((t * speed * 2) + phase) * ampZ;
    const yy = y != null ? y : center[1];

    light.setTarget([x, yy, z]);
  });
}
