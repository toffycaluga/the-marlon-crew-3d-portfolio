// lights/presets/views/publico.js

/**
 * Preset: publico
 * - Respeta tu backstage tal cual.
 * - Cupula: defaults para 20 luces + overrides 1x1 (control total sin escribir 20 siempre).
 */

function buildCupulaOverrides({
  count = 10,
  defaults = {
    color: "#66aaff",
    zoomDeg: 24,
    dimmer: 0.7,
    target: [0, 2, 0],
    // beamVisible: true, // si tu controller soporta beamVisible por luz
    // intensity: 40,     // idem
  },
  overrides = {},
} = {}) {
  const out = {};
  for (let i = 1; i <= count; i++) {
    const key = `cupula_${String(i).padStart(2, "0")}`;
    out[key] = { ...defaults, ...(overrides[key] || {}) };
  }
  return out;
}

export const publicoPreset = {
  groups: {
    backstage: { on: true, dimmer: 1 },
    stage: { on: false, dimmer: 1 },
    front_stage: { on: false, dimmer: 1 },
    entrance: { on: false, dimmer: 1 },
    cupula: { on: true, dimmer: 1 },
    towers: { on: false, dimmer: 1 },
  },

  lights: {
    // =========================================
    // BACKSTAGE (NO TOCAR)
    // =========================================
    // luces backstage derecha
    bs_left_low:  { color: "#ffcc00", zoomDeg: 42, dimmer: 1, target: [ 200, 315, -158] },
    bs_left_mid:  { color: "#00ff88", zoomDeg: 40, dimmer: 1, target: [-400, 206, -404] },
    bs_left_high: { color: "#ffaa66", zoomDeg: 48, dimmer: 1, target: [ 400, -247, -240] },

    // luces backstage izquierda
    bs_right_low:  { color: "#ffcc00", zoomDeg: 42, dimmer: 1, target: [-200, 315, -158] },
    bs_right_mid:  { color: "#00ff88", zoomDeg: 40, dimmer: 1, target: [ 400, 206, -404] },
    bs_right_high: { color: "#ffaa66", zoomDeg: 48, dimmer: 1, target: [-400, -247, -240] },

    // luces backstage tralicho
    bs_beam_1: { color: "#66aaff", zoomDeg: 40, dimmer: 1.0, target: [ 150, -200, -350] },
    bs_beam_2: { color: "#66ffcc", zoomDeg: 40, dimmer: 1.0, target: [ 150,  200, -350] },
    bs_beam_3: { color: "#ff66cc", zoomDeg: 40, dimmer: 1.0, target: [-150,  200, -350] },
    bs_beam_4: { color: "#ffaa66", zoomDeg: 40, dimmer: 1.0, target: [-150, -200, -350] },

    // =========================================
    // CUPULA (20 luces) — defaults + overrides 1x1
    // =========================================
    ...buildCupulaOverrides({
      count: 10,

      // defaults para todas (puedes ajustar una sola vez aquí)
      defaults: {
        color: "#66aaff",
        zoomDeg: 24,
        dimmer: 0.7,
        // 👇 por defecto al centro de pista (recomendado)
        target: [0, 3, 0],
      },

      // overrides 1x1 (solo las que quieras personalizar)
      overrides: {
        // Ejemplos (borra o edita):
        cupula_01: { color: "#ff0000", dimmer: 1.0, zoomDeg: 18, target: [ 0 , 2 ,0] },
        // cupula_02: { color: "#00ff88", dimmer: 0.6, zoomDeg: 18, target: [-2, 2, 0] },
        // cupula_03: { dimmer: 0.0 }, // apagada individual
        // cupula_04: { zoomDeg: 14, target: [0, 5, 0] },
      },
    }),
  },

  motion: {
    beamsSweep: {
      type: "sweep",
      keys: ["bs_beam_1", "bs_beam_2", "bs_beam_3", "bs_beam_4"],
      center: [0, 8, 0],
      ampX: 10,
      ampZ: 6,
      speed: 0.8,
      phaseStep: 0.9,
      y: 8,
    },

    // (Opcional) Motion para cupula (si quieres barrido en anillo)
    // cupulaRing: {
    //   type: "sweep",
    //   keys: Array.from({ length: 20 }, (_, i) => `cupula_${String(i + 1).padStart(2, "0")}`),
    //   center: [0, 6, 0],
    //   ampX: 12,
    //   ampZ: 12,
    //   speed: 0.35,
    //   phaseStep: 0.35,
    //   y: 6,
    // },
  },
};
