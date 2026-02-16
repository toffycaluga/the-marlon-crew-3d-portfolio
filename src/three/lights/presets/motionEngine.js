function add3(a, b) { return [a[0]+b[0], a[1]+b[1], a[2]+b[2]]; }

export function runMotion(dt, timeSec, lightsRig, motion) {
  if (!motion || !lightsRig) return;

  // ejemplo: beamsSweep
  const sweep = motion.beamsSweep;
  if (sweep) {
    const {
      keys, center, ampX = 6, ampZ = 4, speed = 0.6, phaseStep = 0.6
    } = sweep;

    keys.forEach((k, i) => {
      const phase = timeSec * speed + i * phaseStep;
      const target = add3(center, [
        Math.sin(phase) * ampX,
        0,
        Math.cos(phase) * ampZ,
      ]);
      lightsRig.setLight(k, { target });
    });
  }
}
