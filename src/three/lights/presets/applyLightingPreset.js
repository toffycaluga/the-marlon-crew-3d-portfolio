import { viewLightingPresets } from "./viewLightingPresets.js";

export function applyLightingPreset(viewName, lightsRig) {
  const preset = viewLightingPresets[viewName];
  if (!preset || !lightsRig) return null;

  // Apaga todo (opcional, pero recomendado)
  lightsRig.allOff();

  // Grupos
  if (preset.groups) {
    Object.entries(preset.groups).forEach(([groupName, opts]) => {
      lightsRig.setGroup(groupName, opts);
    });
  }

  // Individuales (asegúrate que backstage esté on antes)
  if (preset.lights) {
    Object.entries(preset.lights).forEach(([lightKey, opts]) => {
      lightsRig.setLight(lightKey, { on: true, ...opts });
    });
  }

  // Devuelve motion para que el loop lo use
  return preset.motion || null;
}
