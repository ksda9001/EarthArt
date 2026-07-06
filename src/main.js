import './styles.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const canvas = document.querySelector('#earth-canvas');
const zoomStatus = document.querySelector('#zoom-status');
const rotationStatus = document.querySelector('#rotation-status');

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x050816, 0.025);

const camera = new THREE.PerspectiveCamera(
  48,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 0.28, 4.9);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 2.35;
controls.maxDistance = 8;
controls.rotateSpeed = 0.58;
controls.zoomSpeed = 0.8;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.45;
controls.touches = {
  ONE: THREE.TOUCH.ROTATE,
  TWO: THREE.TOUCH.DOLLY_ROTATE
};

let autoRotateResumeTimer = 0;
const pauseAutoRotate = () => {
  controls.autoRotate = false;
  rotationStatus.textContent = '手动';
  window.clearTimeout(autoRotateResumeTimer);
  autoRotateResumeTimer = window.setTimeout(() => {
    controls.autoRotate = true;
    rotationStatus.textContent = '自动';
  }, 2400);
};
controls.addEventListener('start', pauseAutoRotate);
controls.addEventListener('change', () => {
  const zoom = THREE.MathUtils.mapLinear(camera.position.length(), 8, 2.35, 0.65, 2.4);
  zoomStatus.textContent = `${THREE.MathUtils.clamp(zoom, 0.65, 2.4).toFixed(2)}x`;
});

const textureLoader = new THREE.TextureLoader();

const earthGroup = new THREE.Group();
scene.add(earthGroup);

const earthGeometry = new THREE.SphereGeometry(1.5, 128, 128);
const earthMaterial = new THREE.MeshStandardMaterial({
  map: createEarthTexture(),
  roughness: 0.9,
  metalness: 0.02,
  bumpMap: createEarthBumpTexture(),
  bumpScale: 0.045
});
const earth = new THREE.Mesh(earthGeometry, earthMaterial);
earth.rotation.z = THREE.MathUtils.degToRad(-23.4);
earthGroup.add(earth);

const cloudMaterial = new THREE.MeshLambertMaterial({
  map: createCloudTexture(),
  transparent: true,
  opacity: 0.38,
  depthWrite: false
});
const clouds = new THREE.Mesh(new THREE.SphereGeometry(1.525, 128, 128), cloudMaterial);
clouds.rotation.z = earth.rotation.z;
earthGroup.add(clouds);

const atmosphere = new THREE.Mesh(
  new THREE.SphereGeometry(1.58, 128, 128),
  new THREE.ShaderMaterial({
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    uniforms: {
      glowColor: { value: new THREE.Color(0x5ec8ff) }
    },
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 glowColor;
      varying vec3 vNormal;
      void main() {
        float intensity = pow(0.75 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.4);
        gl_FragColor = vec4(glowColor, intensity * 0.52);
      }
    `
  })
);
earthGroup.add(atmosphere);

const starField = createStarField();
scene.add(starField);

const ambientLight = new THREE.AmbientLight(0x8fb7ff, 0.55);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xffffff, 3.4);
sunLight.position.set(-3.4, 1.6, 4.5);
scene.add(sunLight);

const rimLight = new THREE.DirectionalLight(0x57c7ff, 1.4);
rimLight.position.set(3, 1.2, -2);
scene.add(rimLight);

const clock = new THREE.Clock();

function animate() {
  const delta = clock.getDelta();
  earth.rotation.y += delta * 0.045;
  clouds.rotation.y += delta * 0.082;
  starField.rotation.y -= delta * 0.006;
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

function resize() {
  const { innerWidth, innerHeight } = window;
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}

window.addEventListener('resize', resize);
animate();

function createEarthTexture() {
  const size = 2048;
  const canvasTexture = document.createElement('canvas');
  canvasTexture.width = size;
  canvasTexture.height = size / 2;
  const context = canvasTexture.getContext('2d');

  const ocean = context.createLinearGradient(0, 0, 0, canvasTexture.height);
  ocean.addColorStop(0, '#103c75');
  ocean.addColorStop(0.46, '#0c5d8f');
  ocean.addColorStop(1, '#082951');
  context.fillStyle = ocean;
  context.fillRect(0, 0, canvasTexture.width, canvasTexture.height);

  const landColor = '#518f5b';
  const dryLandColor = '#c7a15b';
  const iceColor = '#e9f4f8';

  drawLandmass(context, [
    [0.09, 0.24], [0.18, 0.18], [0.28, 0.22], [0.32, 0.34], [0.28, 0.44],
    [0.21, 0.47], [0.16, 0.57], [0.18, 0.72], [0.13, 0.86], [0.08, 0.69],
    [0.05, 0.48]
  ], landColor);
  drawLandmass(context, [
    [0.28, 0.30], [0.39, 0.23], [0.50, 0.24], [0.58, 0.33], [0.62, 0.48],
    [0.56, 0.62], [0.44, 0.60], [0.35, 0.50]
  ], dryLandColor);
  drawLandmass(context, [
    [0.59, 0.21], [0.73, 0.16], [0.88, 0.23], [0.94, 0.38], [0.86, 0.54],
    [0.74, 0.52], [0.71, 0.65], [0.62, 0.60], [0.65, 0.44]
  ], landColor);
  drawLandmass(context, [
    [0.72, 0.58], [0.78, 0.61], [0.83, 0.72], [0.80, 0.86], [0.73, 0.82],
    [0.69, 0.70]
  ], dryLandColor);
  drawLandmass(context, [
    [0.0, 0.05], [1.0, 0.05], [1.0, 0.0], [0.0, 0.0]
  ], iceColor);
  drawLandmass(context, [
    [0.0, 0.95], [1.0, 0.95], [1.0, 1.0], [0.0, 1.0]
  ], iceColor);

  addTerrainNoise(context, canvasTexture.width, canvasTexture.height);
  addLatitudeGlow(context, canvasTexture.width, canvasTexture.height);

  const texture = new THREE.CanvasTexture(canvasTexture);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

function createEarthBumpTexture() {
  const size = 1024;
  const canvasTexture = document.createElement('canvas');
  canvasTexture.width = size;
  canvasTexture.height = size / 2;
  const context = canvasTexture.getContext('2d');
  context.fillStyle = '#747474';
  context.fillRect(0, 0, canvasTexture.width, canvasTexture.height);
  context.globalAlpha = 0.42;

  for (let i = 0; i < 6000; i += 1) {
    const x = Math.random() * canvasTexture.width;
    const y = Math.random() * canvasTexture.height;
    const radius = Math.random() * 2.8 + 0.6;
    context.fillStyle = Math.random() > 0.52 ? '#a0a0a0' : '#4f4f4f';
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  const texture = new THREE.CanvasTexture(canvasTexture);
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

function createCloudTexture() {
  const size = 2048;
  const canvasTexture = document.createElement('canvas');
  canvasTexture.width = size;
  canvasTexture.height = size / 2;
  const context = canvasTexture.getContext('2d');
  context.clearRect(0, 0, canvasTexture.width, canvasTexture.height);

  for (let band = 0; band < 11; band += 1) {
    const y = (canvasTexture.height / 12) * (band + 1) + (Math.random() - 0.5) * 42;
    const height = Math.random() * 32 + 22;
    context.globalAlpha = Math.random() * 0.16 + 0.12;
    context.fillStyle = '#ffffff';
    for (let x = -100; x < canvasTexture.width + 100; x += Math.random() * 75 + 42) {
      context.beginPath();
      context.ellipse(
        x,
        y + Math.sin(x * 0.012 + band) * 34,
        Math.random() * 84 + 50,
        height,
        Math.random() * Math.PI,
        0,
        Math.PI * 2
      );
      context.fill();
    }
  }

  context.globalAlpha = 0.28;
  for (let i = 0; i < 1300; i += 1) {
    context.fillStyle = '#ffffff';
    context.beginPath();
    context.arc(
      Math.random() * canvasTexture.width,
      Math.random() * canvasTexture.height,
      Math.random() * 3 + 0.5,
      0,
      Math.PI * 2
    );
    context.fill();
  }

  const texture = new THREE.CanvasTexture(canvasTexture);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

function drawLandmass(context, points, color) {
  const width = context.canvas.width;
  const height = context.canvas.height;
  context.save();
  context.fillStyle = color;
  context.beginPath();
  points.forEach(([x, y], index) => {
    const px = x * width;
    const py = y * height;
    if (index === 0) {
      context.moveTo(px, py);
    } else {
      const previous = points[index - 1];
      const controlX = ((previous[0] + x) / 2) * width + Math.sin(index * 1.7) * 18;
      const controlY = ((previous[1] + y) / 2) * height + Math.cos(index * 1.3) * 12;
      context.quadraticCurveTo(controlX, controlY, px, py);
    }
  });
  context.closePath();
  context.fill();
  context.restore();
}

function addTerrainNoise(context, width, height) {
  context.save();
  context.globalCompositeOperation = 'overlay';
  context.globalAlpha = 0.21;

  for (let i = 0; i < 11000; i += 1) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const nearPoles = Math.abs(y / height - 0.5) * 2;
    const radius = Math.random() * 1.8 + nearPoles * 1.8;
    context.fillStyle = Math.random() > 0.5 ? '#ffffff' : '#000000';
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  context.restore();
}

function addLatitudeGlow(context, width, height) {
  context.save();
  context.globalCompositeOperation = 'soft-light';
  for (let y = 0; y < height; y += 1) {
    const latitude = Math.abs(y / height - 0.5) * 2;
    context.globalAlpha = latitude * 0.12;
    context.fillStyle = latitude > 0.72 ? '#ffffff' : '#65d7ff';
    context.fillRect(0, y, width, 1);
  }
  context.restore();
}

function createStarField() {
  const starCount = 2200;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);
  const color = new THREE.Color();

  for (let i = 0; i < starCount; i += 1) {
    const radius = THREE.MathUtils.randFloat(16, 34);
    const theta = THREE.MathUtils.randFloat(0, Math.PI * 2);
    const phi = Math.acos(THREE.MathUtils.randFloatSpread(2));
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);

    color.setHSL(THREE.MathUtils.randFloat(0.55, 0.67), 0.6, THREE.MathUtils.randFloat(0.62, 1));
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      size: 0.035,
      vertexColors: true,
      transparent: true,
      opacity: 0.85
    })
  );
}
