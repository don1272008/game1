/**
 * velocity-rush/src/loaders/BugattiLoader.js
 * Loads the provided Bugatti OBJ/MTL model and normalizes transforms.
 */

import * as THREE from 'three';

/**
 * Load the Bugatti model from OBJ + MTL.
 *
 * @param {Object} options
 * @param {string} options.objUrl - URL to the OBJ file (Vite-served).
 * @param {string} options.mtlUrl - URL to the MTL file (Vite-served).
 * @returns {Promise<THREE.Object3D>} A positioned Object3D.
 */
export async function loadBugatti({ objUrl, mtlUrl }) {
  // Dynamic imports keep foundation lightweight until needed.
  const { OBJLoader } = await import('three/examples/jsm/loaders/OBJLoader.js');
  const { MTLLoader } = await import('three/examples/jsm/loaders/MTLLoader.js');

  // Load MTL first.
  const materials = await new Promise((resolve, reject) => {
    const mtlLoader = new MTLLoader();
    mtlLoader.load(
      mtlUrl,


      (mtlParseResult) => resolve(mtlParseResult),
      undefined,
      (err) => reject(err)
    );
  });

  // Configure materials for OBJLoader.
  materials.preload();

  // Load OBJ.
  const object = await new Promise((resolve, reject) => {
    const objLoader = new OBJLoader();
    objLoader.setMaterials(materials);
    objLoader.load(
      objUrl,
      (obj3d) => resolve(obj3d),
      undefined,
      (err) => reject(err)
    );
  });

  // Ensure consistent shadow flags on all meshes.
  object.traverse((child) => {
    if (!child || !child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = true;

    // Some OBJ materials may not be MeshStandardMaterial; ensure PBR-friendly shading.
    if (child.material) {
      // Keep existing material while ensuring it supports shadow receiving.
      child.material.needsUpdate = true;
    }
  });

  // Normalize transform:
  // - Center the model
  // - Scale appropriately
  // - Rotate so it faces forward (assume OBJ forward is -Z; common).
  // - Position at (0,0,0)
  const box = new THREE.Box3().setFromObject(object);
  const size = new THREE.Vector3();
  box.getSize(size);

  // Avoid divide-by-zero.
  const maxDim = Math.max(size.x, size.y, size.z) || 1;

  // Target size: roughly fit into a 10-20m scale scene.
  const targetMaxDim = 5;
  const scale = targetMaxDim / maxDim;

  object.scale.setScalar(scale);

  // Recompute box after scaling.
  const box2 = new THREE.Box3().setFromObject(object);
  const center = new THREE.Vector3();
  box2.getCenter(center);

  // Rotate: attempt to make it face forward.
  // We rotate around Y by 180 degrees and also lay a common forward axis.
  // If the asset comes in differently, later Orbit inspection can correct.
  object.rotation.set(0, Math.PI, 0);

  // Center at origin.
  object.position.sub(center);

  // After centering, ensure final position.
  object.position.set(0, 0, 0);

  return object;
}

