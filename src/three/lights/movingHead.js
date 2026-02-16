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

  // Apuntado
  target = [0, 0, 0],

  // Estado
  on = true,
  dimmer = 1.0,

  // Luz
  color = "#ffffff",
  intensity = 40,
  distance = 80,
  angleDeg = 18,
  penumbra = 0.35,
  decay = 2,

  // Sombras
  castShadow = false,
  shadowMapSize = 1024,

  // Beam visible
  beamVisible = true,
  beamLength = 40,       // largo “máximo”
  beamRadius = 1.2,      // radio en la punta

  // Lente
  lensEmissiveIntensityOn = 3.0,
  lensEmissiveIntensityOff = 0.08,

  // Smooth
  smooth = true,
  smoothSpeed = 8.0,

  addHelper = false,
} = {}) {
  // ==========================================================
  // Grupo raíz
  // ==========================================================
  const group = new THREE.Group();
  group.name = name;
  group.position.set(...position);
  group.rotation.y = rotationY;
  group.scale.setScalar(0.4);

  // ==========================================================
  // Materiales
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
    emissiveIntensity: on
      ? lensEmissiveIntensityOn
      : lensEmissiveIntensityOff,
  });

  const matBeam = new THREE.MeshBasicMaterial({
    color: lensColor.clone(),
    transparent: true,
    opacity: 0.05,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });

  // ==========================================================
  // Geometría física
  // ==========================================================
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.9, 0.55, 18),
    matBody
  );
  base.position.y = 0.275;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const yoke = new THREE.Group();
  yoke.position.y = 0.55;
  group.add(yoke);

  const armL = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.9, 0.12),
    matBody
  );
  armL.position.set(-0.55, 0.45, 0);
  armL.castShadow = true;
  armL.receiveShadow = true;

  const armR = armL.clone();
  armR.position.x = 0.55;

  const bridge = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.12, 0.12),
    matBody
  );
  bridge.position.set(0, 0.9, 0);
  bridge.castShadow = true;
  bridge.receiveShadow = true;

  yoke.add(armL, armR, bridge);

  const headPivot = new THREE.Group();
  headPivot.position.y = 0.5;
  yoke.add(headPivot);

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.6, 0.9),
    matBody
  );
  head.position.set(0, 0.15, 0);
  head.castShadow = true;
  head.receiveShadow = true;
  headPivot.add(head);

  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.1, 18),
    matLens
  );
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, 0.12, 0.5);
  headPivot.add(lens);

  // ==========================================================
  // SpotLight
  // ==========================================================
  const spot = new THREE.SpotLight(
    lensColor.clone(),
    on ? intensity * clamp(dimmer, 0, 1) : 0,
    distance,
    THREE.MathUtils.degToRad(angleDeg),
    penumbra,
    decay
  );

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
  // Beam visible (cónico correcto)
  // ==========================================================
  const beamRadiusNear = 0.03;

  const beamGeom = new THREE.CylinderGeometry(
    beamRadiusNear,
    beamRadius,
    beamLength, // largo base (se escala)
    18,
    1,
    true
  );

  const beam = new THREE.Mesh(beamGeom, matBeam);
  beam.rotation.x = -Math.PI / 2;
  beam.position.set(0, 0.12, 0.55 + beamLength / 2);
  beam.visible = !!beamVisible && on && dimmer > 0.001;
  headPivot.add(beam);

  // ==========================================================
  // Raycast helpers (corte del beam)
  // ==========================================================
  const _raycaster = new THREE.Raycaster();
  const _lensWorld = new THREE.Vector3();
  const _targetWorld = new THREE.Vector3();
  const _dir = new THREE.Vector3();

  // Posición local del “origen” del haz (en headPivot)
  // (coincide con tu spot/lente)
  const LENS_LOCAL = new THREE.Vector3(0, 0.12, 0.55);

  // largo actual (dinámico)
  let _currentBeamLen = beamLength;

  function setBeamLengthVisual(len) {
    const finalLen = clamp(len, 0.6, beamLength); // mínimo para que no se rompa
    _currentBeamLen = finalLen;

    // Escalar el cilindro en "altura" (Y local) → después de rotar, va hacia Z
    const scaleY = finalLen / beamLength;
    beam.scale.set(1, scaleY, 1);

    // Posicionar para que el beam salga desde el lente
    beam.position.set(0, 0.12, 0.55 + finalLen / 2);
  }

  /**
   * Ajusta el beam para que termine en el primer choque.
   * colliders: array de Mesh o Group (Raycaster usa intersectObjects(colliders, true))
   */
  function updateBeamToHit(colliders, opts = {}) {
    if (!beam.visible) return;
    if (!colliders || colliders.length === 0) {
      // si no hay colliders, vuelve al máximo
      setBeamLengthVisual(beamLength);
      return;
    }

    const {
      maxDistance = beamLength,
      minDistance = 0.6,
      ignore = null,
    } = opts;

    // 1) origen del rayo: lente en mundo
    _lensWorld.copy(LENS_LOCAL);
    headPivot.localToWorld(_lensWorld);

    // 2) dirección: hacia el target en mundo
    spotTarget.getWorldPosition(_targetWorld);
    _dir.subVectors(_targetWorld, _lensWorld).normalize();

    // 3) raycast
    _raycaster.set(_lensWorld, _dir);
    _raycaster.far = maxDistance;

    let hits = _raycaster.intersectObjects(colliders, true);

    // 4) filtrar ignores
    if (ignore) {
      const ignoreSet = new Set(Array.isArray(ignore) ? ignore : [ignore]);
      hits = hits.filter((h) => !ignoreSet.has(h.object));
    }

    const hit = hits[0];
    const dist = hit ? hit.distance : maxDistance;

    const finalLen = clamp(dist, minDistance, maxDistance);

    // Ajusta largo visual
    setBeamLengthVisual(finalLen);
  }

  // ==========================================================
  // Estado interno
  // ==========================================================
  const state = {
    on: !!on,
    dimmer: clamp(dimmer, 0, 1),
    intensity,
    color: lensColor.clone(),
    distance,
    angleDeg,
    penumbra,
    target: new THREE.Vector3(...target),
    beamVisible: !!beamVisible,
  };

  const desired = {
    ...state,
    color: state.color.clone(),
    target: state.target.clone(),
  };

  function applyNow() {
    // Lente
    matLens.emissive.copy(state.color);
    matLens.emissiveIntensity = state.on
      ? lensEmissiveIntensityOn * state.dimmer
      : lensEmissiveIntensityOff;

    // Spot
    spot.color.copy(state.color);
    spot.intensity = state.on ? state.intensity * state.dimmer : 0;
    spot.distance = state.distance;
    spot.angle = THREE.MathUtils.degToRad(state.angleDeg);
    spot.penumbra = state.penumbra;

    // Beam
    matBeam.color.copy(state.color);
    beam.visible = state.beamVisible && state.on && state.dimmer > 0.001;

    // Target
    spotTarget.position.copy(state.target);

    // PAN/TILT visual
    const worldTarget = new THREE.Vector3();
    spotTarget.getWorldPosition(worldTarget);
    headPivot.lookAt(worldTarget);

    // Si el beam está encendido, vuelve al largo max por defecto.
    // (luego updateBeamToHit lo recorta)
    if (beam.visible) {
      setBeamLengthVisual(beamLength);
    }
  }

  function update(dt = 0.016) {
    if (!smooth) return;

    const t = 1 - Math.exp(-smoothSpeed * dt);

    state.dimmer = lerp(state.dimmer, desired.dimmer, t);
    state.intensity = lerp(state.intensity, desired.intensity, t);
    state.distance = lerp(state.distance, desired.distance, t);
    state.angleDeg = lerp(state.angleDeg, desired.angleDeg, t);
    state.penumbra = lerp(state.penumbra, desired.penumbra, t);

    state.color.lerp(desired.color, t);
    state.target.lerp(desired.target, t);

    state.on = desired.on;
    state.beamVisible = desired.beamVisible;

    applyNow();
  }

  applyNow();

  return {
    group,

    setOn: (v) => (desired.on = !!v),
    setDimmer: (v) => (desired.dimmer = clamp(v, 0, 1)),
    setColor: (c) => (desired.color = toColor(c)),
    setIntensity: (v) => (desired.intensity = Math.max(0, v)),
    setDistance: (v) => (desired.distance = Math.max(0.1, v)),
    setZoomDeg: (v) => (desired.angleDeg = clamp(v, 1, 60)),
    setPenumbra: (v) => (desired.penumbra = clamp(v, 0, 1)),
    setTarget: (v) => {
      if (Array.isArray(v)) desired.target.set(...v);
      else desired.target.copy(v);
    },
    setBeamVisible: (v) => (desired.beamVisible = !!v),

    update,
    updateBeamToHit, // ✅ NUEVO
  };
}
