export const publicoPreset = {
  groups: {
    backstage:   { on: true,  dimmer: 1 },
    stage:       { on: false, dimmer: 1 },
    front_stage: { on: false, dimmer: 1 },
    entrance:    { on: false, dimmer: 1 },
    cupula:      { on: false, dimmer: 1 },
    towers:      { on: false, dimmer: 1 },
  },

  lights: {

    bs_left_low:  { color: "#ffcc00", zoomDeg: 22, dimmer: 0.8, target: [500, 315, -158] },
    bs_left_mid:  { color: "#00ff88", zoomDeg: 20, dimmer: 1.0, target: [-2, 6, 4] },
    bs_left_high: { color: "#ffffff", zoomDeg: 18, dimmer: 1.0, target: [ 400, -247, 10] },

    bs_right_low:  { color: "#ffcc00", zoomDeg: 22, dimmer: 0.8, target: [-500, 315, -158] },
    bs_right_mid:  { color: "#ff0066", zoomDeg: 20, dimmer: 1.0, target: [ 2, 6, 4] },
    bs_right_high: { color: "#ffffff", zoomDeg: 18, dimmer: 1.0, target: [-400, -247, 10] },

    bs_beam_1: { color: "#66aaff", zoomDeg: 14, dimmer: 1.0 },
    bs_beam_2: { color: "#66ffcc", zoomDeg: 14, dimmer: 1.0 },
    bs_beam_3: { color: "#ff66cc", zoomDeg: 14, dimmer: 1.0 },
    bs_beam_4: { color: "#ffaa66", zoomDeg: 14, dimmer: 1.0 },
  },

  motion: {
    beamsSweep: {
      type: "sweep",
      keys: ["bs_beam_1","bs_beam_2","bs_beam_3","bs_beam_4"],
      center: [0, 8, 0],
      ampX: 10,
      ampZ: 6,
      speed: 0.8,
      phaseStep: 0.9,
      y: 8,
    },
  },
};
