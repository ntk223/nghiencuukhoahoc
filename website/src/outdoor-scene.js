import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import { createTreePhotoOrnaments } from './tree-photos.js';

const asset = (name) => `${import.meta.env.BASE_URL}models/${name}`;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAIN_TREE_SCALE = 1.2;
const GIFT_MODELS = ['present-a-cube.glb', 'present-a-rectangle.glb', 'present-a-round.glb', 'present-b-cube.glb', 'present-b-rectangle.glb'];
const SCENERY_MODELS = [
  'tree-decorated-snow.glb', 'tree-snow-b.glb', 'tree.glb',
  'snowman-hat.glb', 'reindeer.glb', 'bench.glb', 'sled.glb', 'lantern.glb',
  'cabin-window-a.glb', 'cabin-door-rotate.glb', 'cabin-wall.glb', 'cabin-wall-roof.glb',
  'cabin-roof-snow.glb', 'cabin-roof-snow-chimney.glb', 'cabin-roof-top.glb',
  'floor-wood-snow.glb', 'wreath-decorated.glb', 'lights-colored.glb',
  'cabin-roof.glb', 'cabin-roof-chimney.glb', 'rocks-large.glb', 'rocks-medium.glb',
  'snow-flat-large.glb', 'snow-pile.glb', 'train-locomotive.glb', 'train-wagon.glb',
  'trainset-rail-bend.glb',
];

function radialTexture(snow = false) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(snow ? 0.45 : 0.16, snow ? 'rgba(255,255,255,.95)' : 'rgba(255,229,166,.9)');
  gradient.addColorStop(0.7, snow ? 'rgba(153,192,210,.3)' : 'rgba(255,210,133,.18)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

function skyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 2;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 128);
  gradient.addColorStop(0, '#91bcd1');
  gradient.addColorStop(0.55, '#b6cfd9');
  gradient.addColorStop(1, '#d5d9d5');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 2, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function fitModel(object, size, axis = 'y') {
  const box = new THREE.Box3().setFromObject(object);
  const center = box.getCenter(new THREE.Vector3());
  object.position.x -= center.x;
  object.position.z -= center.z;
  object.position.y -= box.min.y;
  const group = new THREE.Group();
  group.add(object);
  group.scale.setScalar(size / box.getSize(new THREE.Vector3())[axis]);
  return group;
}

function createSnowLayer({ count, width, front, back, height, size, speed, opacity, texture }) {
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * width;
    positions[i * 3 + 1] = Math.random() * height;
    positions[i * 3 + 2] = back + Math.random() * (front - back);
    speeds[i] = speed * (0.7 + Math.random() * 0.6);
    phases[i] = Math.random() * Math.PI * 2;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const points = new THREE.Points(geometry, new THREE.PointsMaterial({
    color: 0xffffff, size, transparent: true, opacity, map: texture,
    depthWrite: false, alphaTest: 0.015, sizeAttenuation: true,
  }));
  points.name = 'falling-snow';
  points.frustumCulled = false;
  return {
    points,
    update(delta, time) {
      for (let i = 0; i < count; i++) {
        const offset = i * 3;
        positions[offset + 1] -= speeds[i] * delta;
        positions[offset] += (0.12 + Math.sin(time * 0.7 + phases[i]) * 0.13) * delta;
        if (positions[offset + 1] < -0.1) {
          positions[offset + 1] = height;
          positions[offset] = (Math.random() - 0.5) * width;
        }
        if (positions[offset] > width / 2) positions[offset] = -width / 2;
      }
      geometry.attributes.position.needsUpdate = true;
    },
  };
}

export async function createChristmasScene({ container, onGiftPositions, onLoading }) {
  const renderer = new THREE.WebGLRenderer({ alpha: false, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 650 ? 1.25 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  const sky = skyTexture();
  scene.background = sky;
  // Keep fog behind the main objects so white roof/branch details retain contrast.
  scene.fog = new THREE.Fog(0xadc5d2, 45, 85);
  const camera = new THREE.OrthographicCamera(-11, 11, 7, -7, 0.1, 110);
  const root = new THREE.Group();
  root.rotation.y = Math.atan2(11, 20);
  scene.add(root);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = new RoomEnvironment();
  const environmentTarget = pmrem.fromScene(environment, 0.04);
  scene.environment = environmentTarget.texture;
  environment.dispose();
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xdcecff, 0x9eabc1, 1.3));
  const sun = new THREE.DirectionalLight(0xffe5c4, 2.7);
  sun.position.set(-7, 9, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = sun.shadow.camera.bottom = -12;
  sun.shadow.camera.right = sun.shadow.camera.top = 12;
  sun.shadow.camera.far = 40;
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.00015;
  sun.shadow.radius = 4;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xc2dcf2, 0.45);
  fill.position.set(5, 6, -6);
  scene.add(fill);

  const manager = new THREE.LoadingManager();
  manager.onProgress = (_url, loaded, total) => onLoading?.(Math.round((loaded / total) * 100));
  const loader = new GLTFLoader(manager);
  const names = [...new Set([...SCENERY_MODELS, ...GIFT_MODELS])];
  const models = new Map(await Promise.all(names.map(async (name) => {
    const gltf = await loader.loadAsync(asset(name));
    gltf.scene.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;
      const tune = (material) => { material.roughness = 0.82; material.metalness = 0.02; material.envMapIntensity = 0.14; };
      if (Array.isArray(child.material)) child.material.forEach(tune);
      else tune(child.material);
    });
    return [name, gltf.scene];
  })));
  const raw = (name) => models.get(name).clone(true);
  const model = (name, height) => fitModel(raw(name), height);
  const wideModel = (name, width) => fitModel(raw(name), width, 'x');

  // A subtle repeated surface gives the open ground detail without more meshes.
  const groundTexture = new THREE.DataTexture(new Uint8Array([
    255, 255, 255, 255, 243, 247, 250, 255,
    243, 247, 250, 255, 255, 255, 255, 255,
  ]), 2, 2, THREE.RGBAFormat);
  groundTexture.wrapS = groundTexture.wrapT = THREE.RepeatWrapping;
  groundTexture.repeat.set(90, 90);
  groundTexture.magFilter = THREE.LinearFilter;
  groundTexture.minFilter = THREE.LinearMipmapLinearFilter;
  groundTexture.generateMipmaps = true;
  groundTexture.needsUpdate = true;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), new THREE.MeshStandardMaterial({ color: 0x8799a4, map: groundTexture, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.035;
  ground.receiveShadow = true;
  scene.add(ground);
  const centerpiece = new THREE.Group();
  centerpiece.position.set(0.35, 0, 1.7);
  root.add(centerpiece);
  const tree = model('tree-decorated-snow.glb', 5.25 * MAIN_TREE_SCALE);
  tree.position.set(0, 0, -0.3);
  tree.rotation.y = 0.18;
  centerpiece.add(tree);
  const treePhotos = createTreePhotoOrnaments({ container, scene, camera, tree });

  const glow = radialTexture();
  const snowTexture = radialTexture(true);
  // Foreground flakes remain visible against the white ground. This layer
  // supplements the three depth-tested 3D layers without covering controls.
  const snowfallCanvas = document.createElement('canvas');
  snowfallCanvas.className = 'snow-overlay';
  snowfallCanvas.setAttribute('aria-hidden', 'true');
  snowfallCanvas.dataset.snowfall = 'on';
  container.append(snowfallCanvas);
  const snowfallContext = snowfallCanvas.getContext('2d');
  const foregroundFlakes = Array.from({ length: innerWidth < 650 ? 85 : 135 }, () => {
    const depth = Math.random();
    return { x: Math.random(), y: Math.random(), size: 0.9 + depth * 3.6, speed: 20 + depth * 45, phase: Math.random() * Math.PI * 2, opacity: 0.45 + depth * 0.45 };
  });
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.029, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffc774 }), 52);
  const dummy = new THREE.Object3D();
  const auras = [];
  for (let i = 0; i < 52; i++) {
    const baseHeight = 0.8 + (i / 52) * 4.08;
    const h = baseHeight * MAIN_TREE_SCALE;
    const angle = (i / 52) * Math.PI * 10;
    const radius = 1.75 * (1 - baseHeight / 5.6) * MAIN_TREE_SCALE;
    dummy.position.set(Math.cos(angle) * radius, h, Math.sin(angle) * radius - 0.3);
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);
    if (i % 4 === 0) {
      const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, opacity: 0.5, depthWrite: false }));
      aura.position.copy(dummy.position);
      aura.scale.setScalar(0.19 * MAIN_TREE_SCALE);
      aura.userData.phase = i * 0.8;
      auras.push(aura);
      centerpiece.add(aura);
    }
  }
  centerpiece.add(bulbs);
  const starGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, opacity: 0.46, depthWrite: false }));
  starGlow.position.set(0, 5.11 * MAIN_TREE_SCALE, -0.3);
  starGlow.scale.setScalar(0.9);
  centerpiece.add(starGlow);

  // Two different-sized cabins frame a courtyard, matching the supplied layout.
  function makeCabin(snowy, scale, x, z, rotation) {
    const house = new THREE.Group();
    function part(name, px, py, pz, angle = 0, mirror = false) {
      const item = raw(name);
      item.position.set(px, py, pz);
      item.rotation.y = angle;
      if (mirror) item.scale.x = -1;
      house.add(item);
    }
    for (const px of [-0.5, 0.5]) {
      part(px < 0 ? 'cabin-window-a.glb' : 'cabin-door-rotate.glb', px, 0, 0.5);
      part('cabin-wall.glb', px, 0, -0.5, Math.PI);
      part('cabin-wall-roof.glb', px, 1, 0.5, 0, px < 0);
      part('cabin-wall-roof.glb', px, 1, -0.5, Math.PI, px > 0);
    }
    for (const pz of [-0.5, 0.5]) {
      part('cabin-window-a.glb', 0.5, 0, pz, Math.PI / 2);
      part('cabin-wall.glb', -0.5, 0, pz, -Math.PI / 2);
      const roof = snowy ? 'cabin-roof-snow.glb' : 'cabin-roof.glb';
      const chimney = snowy ? 'cabin-roof-snow-chimney.glb' : 'cabin-roof-chimney.glb';
      part(pz < 0 ? chimney : roof, 0.5, 1, pz);
      part(roof, -0.5, 1, pz, Math.PI);
      part('cabin-roof-top.glb', 0, 2.02, pz);
    }
    for (const px of [-0.5, 0.5]) {
      for (const pz of [0, 1]) part('floor-wood-snow.glb', px, -0.07, pz);
    }
    const wreath = model('wreath-decorated.glb', 0.36);
    wreath.position.set(0.5, 0.63, 1.25);
    house.add(wreath);
    house.scale.setScalar(scale);
    house.position.set(x, 0, z);
    house.rotation.y = rotation;
    root.add(house);
    return house;
  }
  makeCabin(true, 1.55, -5.2, -3.5, -0.32);
  const cabin = makeCabin(false, 2.2, 4.4, -4.1, -0.38);
  const porchLights = raw('lights-colored.glb');
  porchLights.scale.setScalar(1.95);
  porchLights.position.set(0, 0.94, 1.12);
  cabin.add(porchLights);
  const windowGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, opacity: 0.42, depthWrite: false }));
  windowGlow.position.set(-0.5, 0.55, 1.15);
  windowGlow.scale.setScalar(0.7);
  cabin.add(windowGlow);
  const smoke = [];
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: snowTexture, transparent: true, opacity: 0.18, depthWrite: false }));
    puff.userData.phase = i / 6;
    cabin.add(puff);
    smoke.push(puff);
  }

  const snowman = model('snowman-hat.glb', 1.65);
  snowman.position.set(-3.5, 0.08, 1.5);
  snowman.rotation.y = 0.3;
  root.add(snowman);
  const deer = model('reindeer.glb', 1.35);
  deer.position.set(-6, 0, 2.4);
  deer.rotation.y = -0.7;
  root.add(deer);
  const sled = model('sled.glb', 0.5);
  sled.position.set(4.7, 0, 3.7);
  sled.rotation.y = -0.8;
  root.add(sled);
  const bench = model('bench.glb', 1.25);
  bench.position.set(5.25, 0, -0.1);
  bench.rotation.y = 0.25;
  root.add(bench);
  const lantern = model('lantern.glb', 2.6);
  lantern.position.set(-1.5, 0, -2.3);
  root.add(lantern);

  // Retain only two auxiliary pines; rocks and props fill the other corners.
  const backgroundTrees = [
    [-2.3, -6.1, 4.6, 'tree.glb'], [6.9, -1.3, 3.2, 'tree-snow-b.glb'],
  ];
  backgroundTrees.forEach(([x, z, height, name], index) => {
    const pine = model(name, height);
    pine.position.set(x, 0, z);
    pine.rotation.y = index * 0.7;
    pine.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = false;
      child.receiveShadow = false;
    });
    root.add(pine);
  });

  for (const [x, z] of [[-6.9, 1.8], [6.4, 3.4], [-0.1, -3.4]]) {
    const post = model('lantern.glb', 2.15);
    post.position.set(x, 0, z);
    root.add(post);
  }
  const festiveLights = raw('lights-colored.glb');
  festiveLights.scale.setScalar(3.1);
  festiveLights.position.set(-0.8, 1.67, -3.35);
  root.add(festiveLights);

  for (const [name, x, z, width] of [
    ['snow-flat-large.glb', -3.5, 1.5, 3.5], ['snow-flat-large.glb', 5.8, 2.1, 2.7],
    ['snow-flat-large.glb', -5.2, -3.6, 4.8], ['snow-flat-large.glb', 0, -4.1, 3.6],
    ['snow-pile.glb', -0.8, 5.9, 2], ['snow-pile.glb', 4.1, 6.1, 2.6],
  ]) {
    const patch = wideModel(name, width);
    patch.position.set(x, 0.015, z);
    root.add(patch);
  }
  for (const [x, z, height] of [[-6.9, -2.8, 1.7], [0, -6, 1.7], [6.5, -3.4, 1.5], [6.5, 1.8, 1.1]]) {
    const rocks = model('rocks-large.glb', height);
    rocks.position.set(x, 0, z);
    root.add(rocks);
  }

  // Ground dressing is outside the camera-fit cluster: it fills the edges
  // without zooming the main tree back out. Geometry/materials are reused.
  const groundDetails = new THREE.Group();
  groundDetails.rotation.y = root.rotation.y;
  scene.add(groundDetails);
  const pathTiles = [
    [-5.3, -0.7, 0.08], [-4.35, -0.55, 0.12], [-3.4, -0.45, 0.02], [-2.45, -0.55, -0.08],
    [3.9, -0.45, -0.15], [2.95, -0.65, 0.03], [2, -0.8, 0.12], [1.05, -0.85, 0.02],
    [-4.5, 0.65, 0.08], [-4.6, 1.6, 0.15], [-4.55, 2.55, -0.02], [-4.35, 3.5, -0.12],
    [-4.35, 4.45, 0.05], [-4.65, 5.4, 0.15], [-5.05, 6.35, 0.22], [-5.55, 7.25, 0.2],
  ];
  const pathSource = models.get('floor-wood-snow.glb');
  pathSource.updateMatrixWorld(true);
  pathSource.traverse((source) => {
    if (!source.isMesh) return;
    const tiles = new THREE.InstancedMesh(source.geometry, source.material, pathTiles.length);
    const transform = new THREE.Object3D();
    const matrix = new THREE.Matrix4();
    pathTiles.forEach(([x, z, angle], index) => {
      transform.position.set(x, -0.025, z);
      transform.rotation.y = angle;
      transform.scale.set(0.88, 0.6, 0.88);
      transform.updateMatrix();
      matrix.multiplyMatrices(transform.matrix, source.matrixWorld);
      tiles.setMatrixAt(index, matrix);
    });
    tiles.receiveShadow = true;
    tiles.castShadow = false;
    groundDetails.add(tiles);
  });
  for (const [x, z, width] of [
    [-9, -0.8, 2.5], [9.5, 1.2, 3], [-7.3, 5.2, 2.2], [7.8, 6.3, 2.8],
    [-3.4, 8.2, 2.5], [2.5, 8.6, 2.5], [0, -8.2, 3.3],
  ]) {
    const drift = wideModel('snow-pile.glb', width);
    drift.position.set(x, 0, z);
    drift.rotation.y = x * 0.3;
    drift.traverse((child) => { if (child.isMesh) child.castShadow = false; });
    groundDetails.add(drift);
  }
  for (const [x, z, height] of [[-8.5, 4.7, 0.45], [8.7, 5.6, 0.5], [-1, 8, 0.35], [4.8, 7.3, 0.42]]) {
    const rocks = model('rocks-medium.glb', height);
    rocks.position.set(x, 0, z);
    rocks.traverse((child) => { if (child.isMesh) child.castShadow = false; });
    groundDetails.add(rocks);
  }

  // Four authored quarter-turn segments make the small train circle.
  const railway = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const quarter = new THREE.Group();
    const rail = raw('trainset-rail-bend.glb');
    rail.position.set(0.42425549, 0.005, 0.42425549);
    quarter.add(rail);
    quarter.rotation.y = i * Math.PI / 2;
    railway.add(quarter);
  }
  railway.scale.setScalar(2.35);
  railway.position.set(0.35, 0.01, 1.7);
  root.add(railway);
  const locomotive = model('train-locomotive.glb', 0.5);
  locomotive.position.set(0.35, 0.055, 3.46);
  root.add(locomotive);
  for (const [x, z, rotation] of [[-0.5, 3.26, -0.48], [-1.06, 2.75, -0.93]]) {
    const wagon = model('train-wagon.glb', 0.36);
    wagon.position.set(x, 0.055, z);
    wagon.rotation.y = rotation;
    root.add(wagon);
  }

  const giftPlacements = [
    [-1.9, 0, 1.2, 0.87, -0.16], [-2.15, 0, 3.0, 0.72, 0.12],
    [-0.8, 0, 4.4, 0.81, -0.1], [1.0, 0, 4.35, 0.87, -0.22], [2.5, 0, 3.1, 0.71, 0.16],
  ];
  const gifts = GIFT_MODELS.map((name, index) => {
    const [x, y, z, h, rotation] = giftPlacements[index];
    const item = model(name, h * 1.12);
    item.position.set(x, y, z);
    item.rotation.y = rotation;
    root.add(item);
    const lid = item.getObjectByName('lid');
    return { id: `gift-${index + 1}`, model: item, lid, initialLidPosition: lid.position.clone(), baseY: y, opened: false, desktopX: x, desktopZ: z };
  });
  const density = innerWidth < 650 ? 0.58 : 1;
  const snowLayers = [
    { count: 650, width: 56, front: -5, back: -35, height: 18, size: 0.07, speed: 0.68, opacity: 0.62 },
    { count: 340, width: 27, front: 8, back: -8, height: 13, size: 0.09, speed: 0.91, opacity: 0.85 },
    { count: 85, width: 16, front: 12, back: 6, height: 13, size: 0.13, speed: 0.8, opacity: 0.9 },
  ].map((options) => createSnowLayer({ ...options, count: Math.round(options.count * density), texture: snowTexture }));
  snowLayers.forEach((layer) => scene.add(layer.points));

  let width = 1;
  let height = 1;
  let photosRevealed = false;
  function resize() {
    width = container.clientWidth;
    height = container.clientHeight;
    const portrait = width / height < 0.75;
    camera.position.set(11, 16, 20);
    camera.lookAt(0, 1.5, 0);
    const mobileGifts = [[-4.4, 3.6], [-2.2, 4.5], [0, 5.2], [2.2, 4.5], [4.4, 3.6]];
    gifts.forEach((gift, index) => {
      gift.model.position.x = portrait ? mobileGifts[index][0] : gift.desktopX;
      gift.model.position.z = portrait ? mobileGifts[index][1] : gift.desktopZ;
    });
    root.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
    const projectedBounds = new THREE.Box2();
    const vertex = new THREE.Vector3();
    root.traverse((object) => {
      if (!object.isMesh) return;
      if (object.isInstancedMesh) object.computeBoundingBox();
      else if (!object.geometry.boundingBox) object.geometry.computeBoundingBox();
      const bounds = object.isInstancedMesh ? object.boundingBox : object.geometry.boundingBox;
      for (const x of [bounds.min.x, bounds.max.x]) {
        for (const y of [bounds.min.y, bounds.max.y]) {
          for (const z of [bounds.min.z, bounds.max.z]) {
            vertex.set(x, y, z).applyMatrix4(object.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
            projectedBounds.expandByPoint(new THREE.Vector2(vertex.x, vertex.y));
          }
        }
      }
    });
    const size = projectedBounds.getSize(new THREE.Vector2());
    const center = projectedBounds.getCenter(new THREE.Vector2());
    if (portrait && photosRevealed) {
      const focus = tree.getWorldPosition(new THREE.Vector3());
      focus.y += 5.25 * MAIN_TREE_SCALE * 0.45;
      focus.applyMatrix4(camera.matrixWorldInverse);
      center.set(focus.x, focus.y);
      size.set(9, 10);
    }
    const topInset = 78;
    const bottomInset = portrait ? 145 : 118;
    const scale = Math.min((width - (portrait ? 32 : 80)) / size.x, (height - topInset - bottomInset) / size.y);
    const halfWidth = width / scale / 2;
    const halfHeight = height / scale / 2;
    const centerY = center.y + (topInset - bottomInset) / scale / 2;
    camera.left = center.x - halfWidth;
    camera.right = center.x + halfWidth;
    camera.top = centerY + halfHeight;
    camera.bottom = centerY - halfHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, width < 650 ? 1.25 : 1.5));
    renderer.setSize(width, height);
    const ratio = Math.min(devicePixelRatio, 1.5);
    snowfallCanvas.width = Math.round(width * ratio);
    snowfallCanvas.height = Math.round(height * ratio);
    snowfallContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    renderer.shadowMap.needsUpdate = true;
    treePhotos.layout();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();
  const point = new THREE.Vector3();
  let running = true;
  let visible = !document.hidden;
  let sceneDimmed = false;
  let snowEnabled = true;
  let elapsed = 0;
  let frame;
  let lastRender = performance.now();
  let shadowsUntil = 0;
  const onVisibility = () => { visible = !document.hidden; lastRender = performance.now(); };
  document.addEventListener('visibilitychange', onVisibility);

  function animate(now) {
    if (!running) return;
    frame = requestAnimationFrame(animate);
    if (!visible || now - lastRender < (sceneDimmed || treePhotos.isOpen() ? 100 : 30)) return;
    const delta = Math.min((now - lastRender) / 1000, 0.08);
    lastRender = now;
    elapsed += delta;
    if (!reducedMotion) {
      if (snowEnabled) snowLayers.forEach((layer) => layer.update(delta, elapsed));
      auras.forEach((aura) => { aura.material.opacity = 0.35 + Math.sin(elapsed * 1.3 + aura.userData.phase) * 0.16; });
      smoke.forEach((puff) => {
        const progress = (elapsed * 0.12 + puff.userData.phase) % 1;
        puff.position.set(0.55 + progress * 0.5, 1.95 + progress * 1.5, -0.5);
        puff.scale.setScalar(0.15 + progress * 0.6);
        puff.material.opacity = Math.sin(progress * Math.PI) * 0.17;
      });
    }
    snowfallContext.clearRect(0, 0, width, height);
    if (snowEnabled) {
      for (const flake of foregroundFlakes) {
        if (!reducedMotion) {
          flake.y += flake.speed * delta / height;
          flake.x += (7 + Math.sin(elapsed * 0.7 + flake.phase) * 10) * delta / width;
          if (flake.y > 1.025) { flake.y = -0.025; flake.x = Math.random(); }
          if (flake.x > 1.025) flake.x = -0.025;
        }
        snowfallContext.globalAlpha = flake.opacity;
        snowfallContext.drawImage(snowTexture.image, flake.x * width - flake.size, flake.y * height - flake.size, flake.size * 2, flake.size * 2);
      }
      snowfallContext.globalAlpha = 1;
    }
    if (now < shadowsUntil) renderer.shadowMap.needsUpdate = true;
    root.updateMatrixWorld(true);
    onGiftPositions(gifts.map((gift) => {
      gift.model.localToWorld(point.set(0, 0.45 / gift.model.scale.y, 0));
      point.project(camera);
      return { id: gift.id, x: (point.x * 0.5 + 0.5) * width, y: (-point.y * 0.5 + 0.5) * height };
    }));
    renderer.render(scene, camera);
  }
  frame = requestAnimationFrame(animate);
  return {
    unlock() { renderer.shadowMap.needsUpdate = true; },
    revealPhotos(photos, options) {
      photosRevealed = true;
      resize();
      return treePhotos.reveal(photos, options);
    },
    dim(value) { sceneDimmed = value; },
    setSnowEnabled(value) {
      snowEnabled = Boolean(value);
      snowLayers.forEach((layer) => { layer.points.visible = snowEnabled; });
      snowfallCanvas.dataset.snowfall = snowEnabled ? 'on' : 'off';
    },
    hoverGift(id, hovering) {
      const gift = gifts.find((item) => item.id === id);
      if (!gift || gift.opened || reducedMotion) return;
      shadowsUntil = performance.now() + 450;
      gsap.to(gift.model.position, { y: gift.baseY + (hovering ? 0.12 : 0), duration: 0.3, overwrite: true });
    },
    async openGift(id, won) {
      const gift = gifts.find((item) => item.id === id);
      if (!gift || gift.opened) return;
      gift.opened = true;
      gsap.killTweensOf(gift.model.position);
      shadowsUntil = performance.now() + 1600;
      const amount = (won ? 1.15 : 0.62) / gift.model.scale.y;
      await new Promise((resolve) => {
        gsap.timeline({ onComplete: resolve, defaults: { duration: reducedMotion ? 0.01 : 0.85, ease: 'power3.out' } })
          .to(gift.lid.position, { y: gift.initialLidPosition.y + amount, z: gift.initialLidPosition.z - 0.12 }, 0)
          .to(gift.lid.rotation, { x: -0.22, z: won ? -0.12 : 0.12 }, 0)
          .to(gift.model.position, { y: gift.baseY }, 0);
      });
      if (won) {
        const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, opacity: 0.75, depthWrite: false }));
        aura.position.copy(gift.model.position).add(new THREE.Vector3(0, 0.8, 0));
        aura.scale.setScalar(1.8);
        root.add(aura);
      }
    },
    destroy() {
      running = false;
      treePhotos.destroy();
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', onVisibility);
      resizeObserver.disconnect();
      const textures = new Set([glow, snowTexture, sky]);
      const geometries = new Set();
      const materials = new Set();
      scene.traverse((object) => {
        if (object.geometry) geometries.add(object.geometry);
        const list = Array.isArray(object.material) ? object.material : object.material ? [object.material] : [];
        list.forEach((material) => { materials.add(material); if (material.map) textures.add(material.map); });
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      textures.forEach((texture) => texture.dispose());
      environmentTarget.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      snowfallCanvas.remove();
    },
  };
}
