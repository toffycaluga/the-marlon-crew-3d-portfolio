// src/three/lights/lightsController.js

import { viewLightingPresets } from "./presets/viewLightingPresets.js";
import { logger } from "../utils/logger.js";

/* ===============================
   Helpers
================================= */

const clamp01 = (v) => Math.max(0, Math.min(1, v ?? 1));

function forEachLightInGroup(group, cb) {
  if (!group) return;

  // Caso 1: Map
  if (group instanceof Map) {
    group.forEach((lightApi, lightName) => {
      cb(lightApi, lightName);
    });
    return;
  }

  // Caso 2: Array
  if (Array.isArray(group)) {
    group.forEach((lightApi, i) => {
      cb(lightApi, `idx_${i}`);
    });
    return;
  }

  // Caso 3: Object plano
  if (typeof group === "object") {
    Object.entries(group).forEach(([name, lightApi]) => {
      cb(lightApi, name);
    });
  }
}

function safeCall(lightApi, method, value) {
  if (!lightApi) return;
  if (typeof lightApi[method] === "function") {
    lightApi[method](value);
  }
}

/* ===============================
   Controller
================================= */

export function createLightsController(lightsRig, motionController = null) {

  function resetAll() {
    if (typeof lightsRig?.allOff === "function") {
      lightsRig.allOff();
      return;
    }

    // fallback manual si no existe allOff
    if (lightsRig?.lights) {
      Object.values(lightsRig.lights).forEach((lightApi) => {
        safeCall(lightApi, "setOn", false);
      });
    }
  }

  function applyGroups(preset, viewName) {
    if (!preset?.groups) return;

    Object.entries(preset.groups).forEach(([groupKey, cfg]) => {

      const group = lightsRig?.groups?.[groupKey];
      if (!group) {
        logger.warn("[lightsController] group not found in rig", {
          viewName,
          groupKey,
        });
        return;
      }

      const on = cfg?.on !== false;
      const dimmer = clamp01(cfg?.dimmer ?? 1);

      forEachLightInGroup(group, (lightApi, lightName) => {

        if (on) {
          safeCall(lightApi, "setOn", true);
          safeCall(lightApi, "setDimmer", dimmer);
        } else {
          safeCall(lightApi, "setOn", false);
        }

      });
    });
  }

  function applyIndividualLights(preset, viewName) {
    if (!preset?.lights) return;

    Object.entries(preset.lights).forEach(([lightKey, cfg]) => {

      const lightApi = lightsRig?.lights?.[lightKey];

      if (!lightApi) {
        logger.warn("[lightsController] light not found in rig", {
          viewName,
          lightKey,
        });
        return;
      }

      safeCall(lightApi, "setOn", true);

      if (cfg?.dimmer != null) {
        safeCall(lightApi, "setDimmer", clamp01(cfg.dimmer));
      }

      if (cfg?.color) {
        safeCall(lightApi, "setColor", cfg.color);
      }

      if (cfg?.zoomDeg != null) {
        safeCall(lightApi, "setZoomDeg", cfg.zoomDeg);
      }

      if (cfg?.target) {
        safeCall(lightApi, "setTarget", cfg.target);
      }
    });
  }

  function applyMotion(preset) {
    if (!motionController) return;

    motionController.stopAll?.();

    if (preset?.motion) {
      motionController.apply?.(preset.motion, lightsRig);
    }
  }

  function applyView(viewName) {

    logger.info("[lightsController] applyView", { viewName });

    const preset = viewLightingPresets?.[viewName];

    if (!preset) {
      logger.warn("[lightsController] no preset for view", { viewName });
      return;
    }

    // 1️⃣ Reset total
    resetAll();

    // 2️⃣ Groups
    applyGroups(preset, viewName);

    // 3️⃣ Overrides individuales
    applyIndividualLights(preset, viewName);

    // 4️⃣ Motion
    applyMotion(preset);

    logger.info("[lightsController] applied", {
      viewName,
      groups: Object.keys(preset.groups || {}),
      lights: Object.keys(preset.lights || {}),
      motion: Object.keys(preset.motion || {}),
    });
  }

  return {
    applyView,
  };
}
