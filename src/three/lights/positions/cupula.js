// src/three/lights/positions/cupula.js
import { DOME } from "../../constants.js";

/**
 * 20 cabezas colgadas alrededor de la cúpula.
 * - Usa DOME.diameter si existe, si no asume 10.
 * - Todas apuntan al centro [0,2,0] (puedes cambiar targetY).
 * - mount:"truss" las deja de cabeza.
 * - trussHeadYawFix: si ves que miran “al revés”, pon Math.PI (ver nota abajo).
 */

function generateCupula({
  count = 10,
  y = 9,
  radiusOffset = -1.8,
  target = [0, 2, 0],
  startAngleDeg = 0,
  mount = "truss",
  trussHeadYawFix = 0, // prueba 0 primero; si queda al revés => Math.PI
} = {}) {
  const baseR = DOME?.diameter ? DOME.diameter / 2 : 10;
  const R = baseR + radiusOffset;
  const start = (startAngleDeg * Math.PI) / 180;

  const out = [];
  for (let i = 0; i < count; i++) {
    const a = start + (i / count) * Math.PI * 2;
    const x = Math.cos(a) * R;
    const z = Math.sin(a) * R;

    const idx = String(i + 1).padStart(2, "0");
    out.push({
      key: `cupula_${idx}`,
      name: `mh_cupula_${idx}`,
      position: [Number(x.toFixed(3)), y, Number(z.toFixed(3))],
      target,
      mount,
      trussHeadYawFix,
    });
  }
  return out;
}

export const cupulaPositions = generateCupula({
  count: 10,
  // ✅ te recomiendo esto si tu DOME.height existe:
  // y: (DOME?.height ?? 7) + 1.5,
  y: 14,

  radiusOffset: 0.8,
  target: [0, 2, 0],

  // si quieres que el anillo arranque “frente” del circo:
  startAngleDeg: 0,

  // colgadas
  mount: "truss",

  // 👇 Si al colgar notas que apuntan raro (se invierte el frente),
  // cambia a Math.PI
  trussHeadYawFix: 0,
});
