// src/three/lights/movingHead.js
import * as THREE from "three";

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function toColor(c) {
  return c instanceof THREE.Color ? c : new THREE.Color(c);
}

export function createMovingHead({
  name = "movingHead",

  // Transform
  position = [0, 0, 0],
  rotationY = 0,
  scale = 0.4,

  // Mounting
  // "floor" (normal) | "truss" (colgada / de cabeza)
  mount = "floor",
  // micro-ajuste por si el modelo queda “al revés” al colgarlo
  // (depende del modelo; normalmente 0 o Math.PI)
  trussHeadYawFix = 0,

  // Aim
  target = [0, 0, 0],

  // Light
  on = true,
  dimmer = 1.0,

  color = "#ffffff",
  intensity = 40,
  distance = 80,
  angleDeg = 18,
  penumbra = 0.35,
  decay = 2,

  // Shadows
  castShadow = false,
  shadowMapSize = 1024,

  // Beam
  beamVisible = true,
  beamLength = 40,
  beamRadius = 1.2,

  // Lens emissive (visual “lamp”)
  lensEmissiveIntensityOn = 3.0,
  lensEmissiveIntensityOff = 0.08,

  // Smooth interpolation
  smooth = true,
  smoothSpeed = 8.0,

  // Optional gobo (SpotLight.map)
  gobo = null,
} = {}) {
  // ==========================================================
  // Root group
  // ==========================================================
  const group = new THREE.Group();
  group.name = name;
  group.position.set(...position);
  group.rotation.y = rotationY;
  group.scale.setScalar(scale);

  // ✅ “colgar” el fixture (de cabeza) si va en cúpula/truss
  if (mount === "truss") {
    group.rotation.x = Math.PI; // queda invertido
  }

  // ==========================================================
  // Materials
  // ==========================================================
  const lensColor = toColor(color);

  const matBody = new THREE.MeshStandardMaterial({
    color: 0x111111,
    roughness: 0.55,
    metalness: 0.3,
  });

  const matLens = new THREE.MeshStandardMaterial({
    color: 0x0b0b0b,
    roughness: 0.25,
    metalness: 0.1,
    emissive: lensColor.clone(),
    emissiveIntensity: on ? lensEmissiveIntensityOn : lensEmissiveIntensityOff,
  });

  // ✅ Beam con transparencia “normal” (no additive por defecto)
  const matBeam = new THREE.MeshBasicMaterial({
    color: lensColor.clone(),
    transparent: true,
    opacity: 0.09,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
  });

  // ==========================================================
  // Physical geometry
  // ==========================================================
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.9, 0.55, 18),
    matBody
  );
  base.position.y = 0.275;
  group.add(base);

  const yoke = new THREE.Group();
  yoke.position.y = 0.55;
  group.add(yoke);

  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.12), matBody);
  armL.position.set(-0.55, 0.45, 0);

  const armR = armL.clone();
  armR.position.x = 0.55;

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.12), matBody);
  bridge.position.set(0, 0.9, 0);

  yoke.add(armL, armR, bridge);

  const headPivot = new THREE.Group();
  headPivot.position.y = 0.5;
  yoke.add(headPivot);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 0.9), matBody);
  head.position.set(0, 0.15, 0);
  headPivot.add(head);

  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.1, 18),
    matLens
  );
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, 0.12, 0.5);
  headPivot.add(lens);

  // ==========================================================
  // SpotLight + target
  // ==========================================================
  const spot = new THREE.SpotLight(
    lensColor.clone(),
    on ? intensity * clamp(dimmer, 0, 1) : 0,
    Math.max(0.1, distance),
    THREE.MathUtils.degToRad(angleDeg),
    penumbra,
    decay
  );

  let baseSpotDistance = Math.max(0.1, distance);
  let effectiveSpotDistance = baseSpotDistance;

  spot.position.set(0, 0.12, 0.55);
  spot.castShadow = !!castShadow;

  if (spot.castShadow) {
    spot.shadow.mapSize.set(shadowMapSize, shadowMapSize);
    spot.shadow.bias = -0.00008;
  }

  const spotTarget = new THREE.Object3D();
  spotTarget.position.set(...target);

  group.add(spot, spotTarget);
  spot.target = spotTarget;

  // ==========================================================
  // Optional GOBO (SpotLight.map)
  // ==========================================================
  const _texLoader = new THREE.TextureLoader();
  function applyGobo(urlOrNull) {
    if (!urlOrNull) {
      spot.map = null;
      return;
    }
    const tex = _texLoader.load(urlOrNull);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    spot.map = tex;
  }
  applyGobo(gobo);

  // ==========================================================
  // Beam mesh
  // ==========================================================
  const beamRadiusNear = 0.03;
  const beamGeom = new THREE.CylinderGeometry(
    beamRadiusNear,
    beamRadius,
    beamLength,
    50,
    1,
    true
  );

  const beam = new THREE.Mesh(beamGeom, matBeam);
  beam.rotation.x = -Math.PI / 2;
  beam.position.set(0, 0.12, 0.55 + beamLength / 2);
  headPivot.add(beam);

  function setBeamLengthVisual(len) {
    const finalLen = clamp(len, 0.6, beamLength);
    const scaleY = finalLen / beamLength;
    beam.scale.set(1, scaleY, 1);
    beam.position.set(0, 0.12, 0.55 + finalLen / 2);
  }

  // ==========================================================
  // Raycast helpers (beam cut)
  // ==========================================================
  const _raycaster = new THREE.Raycaster();
  const _lensWorld = new THREE.Vector3();
  const _targetWorld = new THREE.Vector3();
  const _dir = new THREE.Vector3();

  const LENS_LOCAL = new THREE.Vector3(0, 0.12, 0.55);

  function updateBeamToHit(colliders, opts = {}) {
    if (!beam.visible) return;

    const { maxDistance = beamLength, minDistance = 0.6 } = opts;

    if (!colliders || colliders.length === 0) {
      setBeamLengthVisual(beamLength);
      effectiveSpotDistance = baseSpotDistance;
      return;
    }

    _lensWorld.copy(LENS_LOCAL);
    headPivot.localToWorld(_lensWorld);

    spotTarget.getWorldPosition(_targetWorld);
    _dir.subVectors(_targetWorld, _lensWorld).normalize();

    _raycaster.set(_lensWorld, _dir);
    _raycaster.far = maxDistance;

    const hits = _raycaster.intersectObjects(colliders, true);
    const hit = hits[0];

    const dist = hit ? hit.distance : maxDistance;
    const finalLen = clamp(dist, minDistance, maxDistance);

    setBeamLengthVisual(finalLen);
    effectiveSpotDistance = hit ? clamp(finalLen, 0.1, baseSpotDistance) : baseSpotDistance;
  }

  // ==========================================================
  // Internal state (smooth)
  // ==========================================================
  const state = {
    on: !!on,
    dimmer: clamp(dimmer, 0, 1),
    intensity: Math.max(0, intensity),
    color: lensColor.clone(),
    angleDeg: clamp(angleDeg, 1, 60),
    penumbra: clamp(penumbra, 0, 1),
    target: new THREE.Vector3(...target),
    beamVisible: !!beamVisible,
  };

  const desired = {
    on: state.on,
    dimmer: state.dimmer,
    intensity: state.intensity,
    color: state.color.clone(),
    angleDeg: state.angleDeg,
    penumbra: state.penumbra,
    target: state.target.clone(),
    beamVisible: state.beamVisible,
  };

  function applyNow() {
    // Lens
    matLens.emissive.copy(state.color);
    matLens.emissiveIntensity = state.on
      ? lensEmissiveIntensityOn * state.dimmer
      : lensEmissiveIntensityOff;

    // Spot
    spot.color.copy(state.color);
    spot.intensity = state.on ? state.intensity * state.dimmer : 0;
    spot.angle = THREE.MathUtils.degToRad(state.angleDeg);
    spot.penumbra = state.penumbra;

    // distance usa recorte efectivo
    spot.distance = effectiveSpotDistance;

    // Beam
    beam.visible = state.beamVisible && state.on && state.dimmer > 0.001;
    matBeam.color.copy(state.color);

    // Target
    spotTarget.position.copy(state.target);

    // Aim visual (PAN/TILT)
    const worldTarget = new THREE.Vector3();
    spotTarget.getWorldPosition(worldTarget);
    headPivot.lookAt(worldTarget);

    // ✅ Corrección típica cuando el fixture está colgado
    // (si notas que “mira al revés”, pon trussHeadYawFix = Math.PI)
    if (mount === "truss" && trussHeadYawFix) {
      headPivot.rotateY(trussHeadYawFix);
    }
  }

  function update(dt = 0.016) {
    if (!smooth) {
      if (!beam.visible) effectiveSpotDistance = baseSpotDistance;
      applyNow();
      return;
    }

    const t = 1 - Math.exp(-smoothSpeed * dt);

    state.dimmer = lerp(state.dimmer, desired.dimmer, t);
    state.intensity = lerp(state.intensity, desired.intensity, t);
    state.angleDeg = lerp(state.angleDeg, desired.angleDeg, t);
    state.penumbra = lerp(state.penumbra, desired.penumbra, t);

    state.color.lerp(desired.color, t);
    state.target.lerp(desired.target, t);

    state.on = desired.on;
    state.beamVisible = desired.beamVisible;

    if (!beam.visible) effectiveSpotDistance = baseSpotDistance;

    applyNow();
  }

  applyNow();

  // ==========================================================
  // API
  // ==========================================================
  return {
    group,

    setOn: (v) => (desired.on = !!v),
    setDimmer: (v) => (desired.dimmer = clamp(v, 0, 1)),
    setColor: (c) => (desired.color = toColor(c)),
    setIntensity: (v) => (desired.intensity = Math.max(0, v)),

    setDistance: (v) => {
      baseSpotDistance = Math.max(0.1, v);
      if (!beam.visible) effectiveSpotDistance = baseSpotDistance;
    },

    setZoomDeg: (v) => (desired.angleDeg = clamp(v, 1, 60)),
    setPenumbra: (v) => (desired.penumbra = clamp(v, 0, 1)),

    setTarget: (v) => {
      if (Array.isArray(v)) desired.target.set(...v);
      else desired.target.copy(v);
    },

    setBeamVisible: (v) => (desired.beamVisible = !!v),

    setGobo: (url) => applyGobo(url),
    clearGobo: () => applyGobo(null),

    update,
    updateBeamToHit,
  };
}
