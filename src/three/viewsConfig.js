// src/three/viewsConfig.js

// Configuración de vistas para la cámara
// [x, y, z] posición de cámara
// [x, y, z] punto al que mira
//
// Opcional:
// lights: { [groupName]: { on, dimmer, color, zoomDeg, intensity, beamVisible, target } }

export const viewsConfig = {
  center: {
    position: [0, 4, -35],
    lookAt: [0, 2, 0],
    lights: {
      stage: { on: true, dimmer: 0.8 },
      front_stage: { on: true, dimmer: 0.9 },
    },
  },

  trapecio: {
    position: [-10, 12, 0],
    lookAt: [20, 7, 0],
    lights: {
      towers: { on: true, dimmer: 1 },
      stage: { on: true, dimmer: 0.7 },
    },
  },

  entrada: {
    position: [0, 4, -35],
    lookAt: [0, 2, 0],
    lights: {
      entrance: { on: true, dimmer: 1 },
      front_stage: { on: true, dimmer: 0.8 },
    },
  },

  // ✅ VISTA PUBLICO: enciende BACKSTAGE (tus 10 moving heads)
  publico: {
    position: [-4.5, 4, -16.6],
    lookAt: [0, 8, 0],
    lights: {
      backstage: {
        on: false,

        dimmer: 1,
        intensity: 250,      // 👈 fuerza
        zoomDeg: 28,         // 👈 abre el haz
        beamVisible: true,   // 👈 ves el beam aunque no ilumine
        color: "#ffffff",
        // target: [0, 6, 6],   // 👈 apunta hacia “adentro” del circo (ajustable)
      },
      entrance: { on: true, dimmer: 0.6 },
    },
  },


  vestidores: {
    position: [-2, 2, 16],
    lookAt: [-19, 2, 0],
    lights: {
      backstage: { on: false, dimmer: 1 },
      entrance: { on: true, dimmer: 0.6 },
    },
  },

  equipos: {
    position: [2, 2, 16],
    lookAt: [21, 2, 0],
    lights: {
      backstage: { on: true, dimmer: 0.8 },
      towers: { on: true, dimmer: 0.6 },
    },
  },

  utileria: {
    position: [-10, 3, -10],
    lookAt: [-7, 1.5, -7],
    lights: {
      backstage: { on: true, dimmer: 1 },
      stage: { on: true, dimmer: 0.5 },
    },
  },

  contacto: {
    position: [0, 7, -10],
    lookAt: [0, 6, 20],
    lights: {
      entrance: { on: true, dimmer: 0.7 },
      front_stage: { on: true, dimmer: 0.7 },
    },
  },

  lenguages: {
    position: [0, 4, -35],
    lookAt: [0, 2, 0],
    lights: {
      stage: { on: true, dimmer: 0.6 },
    },
  },
};
