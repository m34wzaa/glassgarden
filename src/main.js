import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(0, 80, 120);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const light = new THREE.DirectionalLight(0xffffff, 1.2);
light.position.set(50, 100, 50);
light.castShadow = true;
scene.add(light);
scene.add(new THREE.AmbientLight(0x606060));

// Orbit camera (drag to rotate, scroll to zoom)
let isDragging = false, prevX = 0, prevY = 0;
let theta = 0.8, phi = 0.6, radius = 160;
function updateCamera() {
  camera.position.x = radius * Math.sin(phi) * Math.cos(theta);
  camera.position.y = radius * Math.cos(phi);
  camera.position.z = radius * Math.sin(phi) * Math.sin(theta);
  camera.lookAt(0, 0, 0);
}
updateCamera();
renderer.domElement.addEventListener('mousedown', (e) => { isDragging = true; prevX = e.clientX; prevY = e.clientY; });
renderer.domElement.addEventListener('mouseup', () => { isDragging = false; });
renderer.domElement.addEventListener('mousemove', (e) => {
  if (!isDragging) return;
  theta -= (e.clientX - prevX) * 0.005;
  phi = Math.max(0.1, Math.min(Math.PI / 2 - 0.05, phi + (e.clientY - prevY) * 0.005));
  prevX = e.clientX; prevY = e.clientY;
  updateCamera();
});
renderer.domElement.addEventListener('wheel', (e) => {
  radius = Math.max(30, Math.min(400, radius + e.deltaY * 0.1));
  updateCamera();
});

// Terrain
const MAP_SIZE = 220;
const SEGMENTS = 219;
const geometry = new THREE.PlaneGeometry(MAP_SIZE, MAP_SIZE, SEGMENTS, SEGMENTS);
geometry.rotateX(-Math.PI / 2);

// Dig site marker positions (original 824x824 coords)
const MARKERS = [
  [376, 128], [612, 108], [656, 112], [696, 124], [716, 104],
  [488, 184], [452, 296], [464, 308], [472, 344], [474, 346],
  [304, 396], [332, 540], [532, 652], [668, 492],
];

function worldX(px) { return (px / 824) * MAP_SIZE - MAP_SIZE / 2; }
function worldZ(py) { return (py / 824) * MAP_SIZE - MAP_SIZE / 2; }

const loader = new THREE.TextureLoader();
loader.load(import.meta.env.BASE_URL + 'map.jpg', (texture) => {
  // Build heightmap from image luminance
  const img = texture.image;
  const canvas = document.createElement('canvas');
  canvas.width = MAP_SIZE; canvas.height = MAP_SIZE;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, MAP_SIZE, MAP_SIZE);
  const data = ctx.getImageData(0, 0, MAP_SIZE, MAP_SIZE).data;

  const pos = geometry.attributes.position;
  const H_SCALE = 12;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    // map world x,z back to image u,v
    const u = Math.floor(((x + MAP_SIZE / 2) / MAP_SIZE) * (MAP_SIZE - 1));
    const v = Math.floor(((z + MAP_SIZE / 2) / MAP_SIZE) * (MAP_SIZE - 1));
    const idx = (v * MAP_SIZE + u) * 4;
    const r = data[idx], g = data[idx + 1], b = data[idx + 2];
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    let h = lum * H_SCALE;
    // dig sites: depress terrain (holes)
    for (const [py, px] of MARKERS) {
      const wx = worldX(px), wz = worldZ(py);
      const d = Math.hypot(x - wx, z - wz);
      if (d < 4) {
        h -= (4 - d) * 1.5;
      }
    }
    pos.setY(i, h);
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals();

  const material = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.9 });
  const terrain = new THREE.Mesh(geometry, material);
  terrain.receiveShadow = true;
  scene.add(terrain);

  // Dig site holes (dark cylinders) for clarity
  const holeMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 1 });
  for (const [py, px] of MARKERS) {
    const wx = worldX(px), wz = worldZ(py);
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 2, 24), holeMat);
    hole.position.set(wx, 0.5, wz);
    scene.add(hole);
  }

  // Pathways: raised flat strips along a few main routes (approximate)
  const pathMat = new THREE.MeshStandardMaterial({ color: 0x8a7a5a, roughness: 0.95 });
  // A few horizontal/vertical paths across the map
  const paths = [
    { x: 0, z: 0, w: MAP_SIZE, d: 2, rot: 0 },
    { x: 0, z: 30, w: MAP_SIZE, d: 2, rot: 0 },
    { x: 0, z: -40, w: MAP_SIZE, d: 2, rot: 0 },
    { x: 40, z: 0, w: 2, d: MAP_SIZE, rot: 0 },
    { x: -50, z: 0, w: 2, d: MAP_SIZE, rot: 0 },
  ];
  for (const p of paths) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(p.w, 0.3, p.d), pathMat);
    mesh.position.set(p.x, 0.6, p.z);
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();
