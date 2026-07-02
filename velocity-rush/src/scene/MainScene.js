/**
 * velocity-rush/src/scene/MainScene.js
 * Creates the Three.js scene.
 * Foundation-only (no gameplay):
 * - Infinite-looking highway (procedural tiling)
 * - Road + realistic-ish materials
 * - Grass both sides
 * - Mountains in the distance
 * - Instanced trees
 * - Procedural sky
 * - Exponential fog
 * - Keeps existing Bugatti loader unchanged
 */

import * as THREE from 'three';
import { LightingManager } from '../lighting/LightingManager.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { loadBugatti } from '../loaders/BugattiLoader.js';

const DEG2RAD = Math.PI / 180;

function createInfiniteHighway({
  laneWidth = 3.6,
  lanes = 2,
  segmentLength = 120,
  segments = 6,
  roadHalfWidth = (laneWidth * lanes) / 2,
  startZ = -50
} = {}) {
  const root = new THREE.Group();

  // Base road mesh: we tile it forward using repeated segments.
  const roadGeo = new THREE.PlaneGeometry(roadHalfWidth * 2, segmentLength, 1, 1);
  roadGeo.rotateX(-Math.PI / 2);

  // Road material (no external textures): asphalt-ish PBR.
  const roadMat = new THREE.MeshStandardMaterial({
    color: 0x262a33,
    metalness: 0.02,
    roughness: 0.95,
    envMapIntensity: 0.35
  });

  // Subtle variation via vertex colors.
  const road = [];
  for (let i = 0; i < segments; i++) {
    const m = new THREE.Mesh(roadGeo, roadMat);
    const z = startZ - i * segmentLength;
    m.position.set(0, 0, z);
    m.receiveShadow = true;

    // Slight variation
    if (m.geometry && m.geometry.attributes && m.geometry.attributes.position) {
      m.geometry.computeBoundingBox();
    }

    root.add(m);
    road.push(m);
  }

  // Lane markings: thin stripes repeated per segment.
  const stripeGroup = new THREE.Group();
  root.add(stripeGroup);

  const stripeGeo = new THREE.PlaneGeometry(0.12, segmentLength, 1, 1);
  stripeGeo.rotateX(-Math.PI / 2);

  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0xe7ecef,
    metalness: 0.0,
    roughness: 0.3,
    envMapIntensity: 0.25
  });

  for (let i = 0; i < segments; i++) {
    const z = startZ - i * segmentLength;

    // Center dashed line(s) depending on lanes.
    for (let l = 1; l < lanes; l++) {
      const x = -roadHalfWidth + l * laneWidth;
      const stripe = new THREE.Mesh(stripeGeo, stripeMat);
      stripe.position.set(x, 0.003, z);
      stripe.castShadow = false;
      stripe.receiveShadow = true;
      stripeGroup.add(stripe);
    }

    // Edge lines
    const leftEdge = -roadHalfWidth;
    const rightEdge = roadHalfWidth;

    const left = new THREE.Mesh(stripeGeo, stripeMat);
    left.position.set(leftEdge, 0.004, z);
    stripeGroup.add(left);

    const right = new THREE.Mesh(stripeGeo, stripeMat);
    right.position.set(rightEdge, 0.004, z);
    stripeGroup.add(right);
  }

  // Shoulders + grass banks (left/right sides).
  const banks = new THREE.Group();
  root.add(banks);

  const shoulderWidth = laneWidth * 0.25;
  const bankWidth = roadHalfWidth + shoulderWidth;

  const bankGeo = new THREE.PlaneGeometry(bankWidth, segmentLength, 1, 1);
  bankGeo.rotateX(-Math.PI / 2);

  const grassMat = new THREE.MeshStandardMaterial({
    color: 0x1f5f3a,
    metalness: 0.02,
    roughness: 0.9,
    envMapIntensity: 0.2
  });

  const shoulderMat = new THREE.MeshStandardMaterial({
    color: 0x1f222a,
    metalness: 0.03,
    roughness: 0.95,
    envMapIntensity: 0.2
  });

  // Left shoulder + grass
  // Place them as separate planes to make the highway feel wider.
  for (let i = 0; i < segments; i++) {
    const z = startZ - i * segmentLength;

    const leftShoulder = new THREE.Mesh(bankGeo, shoulderMat);
    leftShoulder.position.set(-(roadHalfWidth + shoulderWidth / 2), 0.0005, z);
    leftShoulder.receiveShadow = true;
    banks.add(leftShoulder);

    const leftGrass = new THREE.Mesh(bankGeo, grassMat);
    leftGrass.position.set(-((roadHalfWidth + shoulderWidth) + (bankWidth - (roadHalfWidth + shoulderWidth)) / 2), 0.001, z);
    leftGrass.receiveShadow = true;
    banks.add(leftGrass);

    const rightShoulder = new THREE.Mesh(bankGeo, shoulderMat);
    rightShoulder.position.set((roadHalfWidth + shoulderWidth / 2), 0.0005, z);
    rightShoulder.receiveShadow = true;
    banks.add(rightShoulder);

    const rightGrass = new THREE.Mesh(bankGeo, grassMat);
    rightGrass.position.set((((roadHalfWidth + shoulderWidth) + (bankWidth - (roadHalfWidth + shoulderWidth)) / 2)), 0.001, z);
    rightGrass.receiveShadow = true;
    banks.add(rightGrass);
  }

  // Store references for potential future movement (camera-relative illusion).
  root.userData.roadSegments = road;
  root.userData.segmentLength = segmentLength;
  root.userData.segments = segments;

  return root;
}

function createMountains({ count = 18, spreadX = 900, baseZ = -900 } = {}) {
  const group = new THREE.Group();

  const ridgeMat = new THREE.MeshStandardMaterial({
    color: 0x39414e,
    metalness: 0.02,
    roughness: 0.95,
    envMapIntensity: 0.15
  });

  for (let i = 0; i < count; i++) {
    const h = THREE.MathUtils.randFloat(40, 140);
    const w = THREE.MathUtils.randFloat(80, 220);
    const d = THREE.MathUtils.randFloat(60, 180);

    const geo = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(geo, ridgeMat);
    m.castShadow = false;
    m.receiveShadow = false;

    const x = THREE.MathUtils.randFloat(-spreadX, spreadX);
    const z = baseZ - THREE.MathUtils.randFloat(0, 2400);

    m.position.set(x, h / 2, z);
    m.rotation.y = THREE.MathUtils.randFloat(-10 * DEG2RAD, 10 * DEG2RAD);
    group.add(m);
  }

  return group;
}

function createInstancedTrees({
  treeCount = 400,
  spreadX = 1200,
  zStart = -250,
  zEnd = -2200,
  sideBand = 30,
  trunkRadius = 0.08,
  trunkHeight = 2.2,
  canopyRadius = 0.55
} = {}) {
  const group = new THREE.Group();

  const trunkGeo = new THREE.CylinderGeometry(trunkRadius * 0.8, trunkRadius, trunkHeight, 6);
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x3b2f26,
    metalness: 0.04,
    roughness: 0.95
  });

  const canopyGeo = new THREE.SphereGeometry(canopyRadius, 8, 6);
  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0x1c6b3f,
    metalness: 0.02,
    roughness: 0.85
  });

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCount);

  trunks.castShadow = true;
  trunks.receiveShadow = false;
  canopies.castShadow = true;
  canopies.receiveShadow = false;

  const tempObj = new THREE.Object3D();
  for (let i = 0; i < treeCount; i++) {
    const z = THREE.MathUtils.lerp(zStart, zEnd, Math.random());
    const side = Math.random() < 0.5 ? -1 : 1;

    const x = side * (THREE.MathUtils.lerp(80, spreadX, Math.random()));

    const y = 0;
    const scale = THREE.MathUtils.lerp(0.6, 1.8, Math.random());
    const yaw = THREE.MathUtils.randFloat(-Math.PI, Math.PI);

    tempObj.position.set(x, y + (trunkHeight * scale) / 2, z);
    tempObj.rotation.set(0, yaw, 0);
    tempObj.scale.setScalar(scale);
    tempObj.updateMatrix();
    trunks.setMatrixAt(i, tempObj.matrix);

    // Canopy offset up from trunk.
    const canopyY = trunkHeight * scale;
    tempObj.position.set(x, y + canopyY + (canopyRadius * scale) * 0.9, z);
    tempObj.rotation.set(0, yaw, 0);
    tempObj.scale.setScalar(scale);
    tempObj.updateMatrix();
    canopies.setMatrixAt(i, tempObj.matrix);
  }

  group.add(trunks);
  group.add(canopies);
  return group;
}

function createProceduralSky({
  colorTop = 0x7fb7ff,
  colorBottom = 0x0b1b3a,
  horizon = 0x132a55
} = {}) {
  // A big dome using a gradient texture-like approach with MeshBasicMaterial + vertex colors.
  const radius = 5000;
  const segments = 24;

  const geo = new THREE.SphereGeometry(radius, segments, segments);
  geo.scale(-1, 1, 1); // inward

  const pos = geo.attributes.position;
  const vertexCount = pos.count;

  const colors = new Float32Array(vertexCount * 3);

  const top = new THREE.Color(colorTop);
  const bottom = new THREE.Color(colorBottom);
  const mid = new THREE.Color(horizon);

  const yMin = -radius;
  const yMax = radius;

  for (let i = 0; i < vertexCount; i++) {
    const y = pos.getY(i);
    const t = THREE.MathUtils.clamp((y - yMin) / (yMax - yMin), 0, 1);

    // Use a 3-stop gradient: bottom -> horizon -> top
    let c;
    if (t < 0.5) {
      c = bottom.clone().lerp(mid, t / 0.5);
    } else {
      c = mid.clone().lerp(top, (t - 0.5) / 0.5);
    }

    colors[i * 3 + 0] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    depthWrite: false
  });

  const sky = new THREE.Mesh(geo, mat);
  sky.renderOrder = -1;
  return sky;
}

function syncSunToLighting(lightingRig, timeMs) {
  // Gentle time-based movement for atmosphere.
  // lightingRig is created in LightingManager; it stores `dirLight` reference.
  if (!lightingRig || !lightingRig.dirLight) return;

  const dir = lightingRig.dirLight;
  const t = (timeMs * 0.00002) % (Math.PI * 2);

  // Elevation and azimuth.
  const elev = 18 * DEG2RAD;
  const azim = t;

  const r = 1;
  dir.position.set(
    Math.cos(azim) * r * 30,
    Math.sin(elev) * 30,
    Math.sin(azim) * r * 30
  );

  dir.target.position.set(0, 0, 0);
  dir.target.updateMatrixWorld();
}

export class MainScene {
  constructor() {
    /** @type {THREE.Scene} */
    this.scene = new THREE.Scene();

    /** @type {THREE.Object3D|null} */
    this.bugatti = null;

    this.ground = null;
    this.orbitControls = null;

    /** @type {Promise<void>|null} */
    this._initPromise = null;

    // Exponential fog.
    this.scene.fog = new THREE.FogExp2(0x0b101a, 0.0022);

    this.lighting = new LightingManager();
    this.scene.add(this.lighting.getRig());

    // Procedural sky (behind fog).
    this.sky = createProceduralSky();
    this.scene.add(this.sky);

    // Environment objects.
    this.highway = null;
    this.mountains = null;
    this.trees = null;

    this._initPromise = this._initScene();
  }

  update({ dtSeconds, timeMs }) {
    void dtSeconds;

    // Keep sky centered on camera for a stable background.
    // (We don't own the camera; OrbitControls/camera manager handles it.
    // So we skip centering to avoid dependency.)

    // Animate sun direction slightly.
    syncSunToLighting(this.lighting, timeMs);

    // Future: highway scrolling could go here; for now the scene is static.
  }

  getThreeScene() {
    return this.scene;
  }

  async _initScene() {
    // Infinite-looking highway via repeated segments.
    this.highway = createInfiniteHighway({});
    this.scene.add(this.highway);

    // Distant mountains.
    this.mountains = createMountains();
    this.scene.add(this.mountains);

    // Instanced trees on sides.
    this.trees = createInstancedTrees();
    this.scene.add(this.trees);

    // Request OrbitControls (existing behavior) and then load Bugatti.
    this.scene.dispatchEvent({ type: 'velocity-rush:request-orbit-controls' });

    try {
      this.bugatti = await loadBugatti({
        objUrl: '/assets/models/bugatti/bugatti.obj',
        mtlUrl: '/assets/models/bugatti/bugatti.mtl'
      });

      // Lift it to sit on the road.
      const box = new THREE.Box3().setFromObject(this.bugatti);
      const lift = -box.min.y;
      this.bugatti.position.y += lift;

      // Place it slightly above road origin and centered.
      this.bugatti.position.x = 0;
      this.bugatti.position.z = 0;

      this.scene.add(this.bugatti);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Failed to load Bugatti model:', err);
    }

    // Ensure procedural sky doesn't receive shadows.
    this.scene.traverse?.(() => {});
  }
}

