/*
 * Mashudu 3D 查看器源码（ESM）
 * 构建方式（esbuild，three@0.169.0）：
 *   esbuild Mashudu.app.js --bundle --format=iife --target=es2017 \
 *     --minify --legal-comments=none --outfile=Mashudu.bundle.js
 * HTML 通过 <script defer src="Mashudu.bundle.js"></script> 引入。
 */
window.__mashuduBooted = true;

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const MODEL_URL = 'Mashudu.glb';

// 移动端（手机 / 小屏触摸设备）降低渲染负载
const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
  || ((navigator.maxTouchPoints || 0) > 1 && Math.min(window.screen.width, window.screen.height) < 900);

const canvas = document.getElementById('viewer');
const loadingEl = document.getElementById('loading');
const loadingText = document.getElementById('loadingText');
const progressWrap = document.getElementById('progressWrap');
const progressBar = document.getElementById('progressBar');
const btnRotate = document.getElementById('btnRotate');
const btnWire = document.getElementById('btnWire');
const btnBg = document.getElementById('btnBg');
const btnShot = document.getElementById('btnShot');
const btnDownload = document.getElementById('btnDownload');
const btnOpen = document.getElementById('btnOpen');
const btnReset = document.getElementById('btnReset');
const fileInput = document.getElementById('fileInput');

const LIGHT_BG = '#e7e9ee';
const DARK_BG = '#17181d';

let renderer, scene, camera, controls, model, ground, keyLight, keyLightTarget, pmrem;
let bgDark = false;

function setLoading(text) { loadingText.textContent = text; }

function setProgress(percent) {
  if (percent == null) {
    progressWrap.classList.add('indeterminate');
    progressBar.style.width = '40%';
    return;
  }
  progressWrap.classList.remove('indeterminate');
  progressBar.style.width = Math.max(0, Math.min(100, percent)) + '%';
}

function hideLoading() {
  setProgress(100);
  loadingEl.classList.add('hidden');
}

// 单次下载：流式读取真实进度；30 秒无任何字节则中止（由上层重试）
function fetchOnce(url, onProgress) {
  return new Promise(function (resolve, reject) {
    const controller = ('AbortController' in window) ? new AbortController() : null;
    let stallTimer = null;

    function armStallTimer() {
      if (!controller) return;
      clearTimeout(stallTimer);
      stallTimer = setTimeout(function () { controller.abort(); }, 30000);
    }

    fetch(url, controller ? { signal: controller.signal } : undefined).then(function (resp) {
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const total = Number(resp.headers.get('Content-Length')) || 0;
      // 压缩传输时 Content-Length 是压缩后大小，与 reader 解出的字节不一致，此时用不确定进度
      const determinate = total > 0 && !resp.headers.get('Content-Encoding');
      if (!determinate || !resp.body || !resp.body.getReader) {
        armStallTimer();
        resp.arrayBuffer().then(function (buffer) {
          clearTimeout(stallTimer);
          resolve(buffer);
        }).catch(function (err) {
          clearTimeout(stallTimer);
          reject(err);
        });
        return;
      }
      setProgress(0);
      armStallTimer();
      const reader = resp.body.getReader();
      const chunks = [];
      let received = 0;
      function pump() {
        reader.read().then(function (result) {
          if (result.done) {
            clearTimeout(stallTimer);
            const buffer = new Uint8Array(received);
            let offset = 0;
            chunks.forEach(function (chunk) { buffer.set(chunk, offset); offset += chunk.length; });
            resolve(buffer.buffer);
            return;
          }
          armStallTimer();
          chunks.push(result.value);
          received += result.value.length;
          onProgress(received, total);
          pump();
        }).catch(function (err) {
          clearTimeout(stallTimer);
          reject(err);
        });
      }
      pump();
    }).catch(function (err) {
      clearTimeout(stallTimer);
      reject(err);
    });
  });
}

// 下载外置 GLB：最多 3 次尝试，应对手机网络到 GitHub 的抖动/中断
function fetchModel(url) {
  setProgress(null);
  setLoading('正在下载模型…');
  const MAX_ATTEMPTS = 3;

  function attempt(n) {
    return fetchOnce(url, function (received, total) {
      setProgress(received / total * 100);
      setLoading('正在下载模型 ' + (received / 1048576).toFixed(1) + ' / ' + (total / 1048576).toFixed(1) + ' MB');
    }).catch(function (err) {
      if (n >= MAX_ATTEMPTS) throw err;
      const waitSec = n + 1;
      setProgress(null);
      setLoading('网络波动，' + waitSec + ' 秒后进行第 ' + (n + 1) + ' 次重试…（' + ((err && err.message) || '连接中断') + '）');
      return new Promise(function (resolve) { setTimeout(resolve, waitSec * 1000); })
        .then(function () { return attempt(n + 1); });
    });
  }

  return attempt(1);
}

function loadInitialModel() {
  fetchModel(MODEL_URL).then(function (buffer) {
    loadBuffer(buffer, MODEL_URL);
  }).catch(function (err) {
    console.error('模型下载失败', err);
    setProgress(null);
    setLoading('模型下载失败：' + (err && err.message ? err.message : '未知错误') + '。可点击“打开模型”选择本地 GLB 文件。');
  });
}

function onResize() {
  const w = canvas.clientWidth || window.innerWidth;
  const h = canvas.clientHeight || window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

function frameModel(obj) {
  const box = new THREE.Box3().setFromObject(obj);
  if (box.isEmpty()) return;
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z) || 1;

  const fov = camera.fov * Math.PI / 180;
  const dist = (maxDim / 2) / Math.tan(fov / 2) * 1.45;

  const dir = new THREE.Vector3(1, 0.42, 1.1).normalize();
  camera.position.copy(center).addScaledVector(dir, dist);
  camera.near = dist / 400;
  camera.far = dist * 80;
  camera.updateProjectionMatrix();

  controls.target.copy(center);
  controls.minDistance = maxDim * 0.05;
  controls.maxDistance = maxDim * 25;
  controls.update();

  // 地面阴影接收面
  const gs = maxDim * 12;
  ground.scale.set(gs, gs, 1);
  ground.position.set(center.x, box.min.y - maxDim * 0.02, center.z);

  // 主光跟随模型
  const sc = maxDim * 4;
  keyLight.position.copy(center).add(new THREE.Vector3(maxDim * 1.3, maxDim * 2.2, maxDim * 1.4));
  keyLightTarget.position.copy(center);
  keyLight.shadow.camera.left = -sc;
  keyLight.shadow.camera.right = sc;
  keyLight.shadow.camera.top = sc;
  keyLight.shadow.camera.bottom = -sc;
  keyLight.shadow.camera.near = 0.1;
  keyLight.shadow.camera.far = maxDim * 30;
  keyLight.shadow.camera.updateProjectionMatrix();
}

function loadBuffer(buffer, name) {
  setProgress(null);
  setLoading('正在解析模型 ' + (name || '') + ' …');
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  loader.parse(buffer, '', function (gltf) {
    if (model) scene.remove(model);
    model = gltf.scene;
    scene.add(model);
    frameModel(model);
    hideLoading();
  }, function (err) {
    console.error(err);
    setProgress(null);
    setLoading('模型加载失败：' + (err && err.message ? err.message : '未知错误'));
  });
}

function applyWireframe(on) {
  if (!model) return;
  model.traverse(function (o) {
    if (o.isMesh && o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach(function (m) { m.wireframe = on; });
    }
  });
}

function applyBackground(dark) {
  const color = dark ? DARK_BG : LIGHT_BG;
  scene.background = new THREE.Color(color);
  ground.material.color = new THREE.Color(color);
}

function screenshot() {
  // preserveDrawingBuffer 已关闭：在同一同步任务内先渲染再截取，避免得到空白图
  renderer.render(scene, camera);
  const a = document.createElement('a');
  a.download = 'suit-man-3d.png';
  a.href = renderer.domElement.toDataURL('image/png');
  a.click();
}

function downloadModel() {
  const a = document.createElement('a');
  a.href = MODEL_URL;
  a.download = 'suit-man-3d.glb';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function readFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function () { loadBuffer(reader.result, file.name); };
  reader.onerror = function () { setLoading('读取文件失败'); };
  reader.readAsArrayBuffer(file);
}

function bindUI() {
  btnRotate.addEventListener('click', function () {
    controls.autoRotate = !controls.autoRotate;
    btnRotate.classList.toggle('active', controls.autoRotate);
  });
  btnReset.addEventListener('click', function () { if (model) frameModel(model); });
  btnWire.addEventListener('click', function () {
    const on = !btnWire.classList.contains('active');
    btnWire.classList.toggle('active', on);
    applyWireframe(on);
  });
  btnBg.addEventListener('click', function () {
    bgDark = !bgDark;
    btnBg.classList.toggle('active', bgDark);
    applyBackground(bgDark);
  });
  btnShot.addEventListener('click', screenshot);
  btnDownload.addEventListener('click', downloadModel);
  btnOpen.addEventListener('click', function () { fileInput.click(); });
  fileInput.addEventListener('change', function (e) {
    if (e.target.files && e.target.files[0]) readFile(e.target.files[0]);
  });

  window.addEventListener('dragover', function (e) { e.preventDefault(); });
  window.addEventListener('drop', function (e) {
    e.preventDefault();
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]);
  });
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

function init() {
  renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: !isMobile,           // 移动端关闭 MSAA，降低 GPU 填充压力
    preserveDrawingBuffer: false,   // 截图时同步渲染即可，无需常驻保留绘图缓冲
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !isMobile;  // 移动端关闭实时阴影
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(LIGHT_BG);

  camera = new THREE.PerspectiveCamera(40, 1, 0.01, 1000);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.3;
  controls.target.set(0, 0, 0);

  pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
  keyLight.castShadow = !isMobile;
  keyLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
  keyLight.shadow.bias = -0.0001;
  keyLight.shadow.normalBias = 0.02;
  keyLightTarget = new THREE.Object3D();
  scene.add(keyLightTarget);
  keyLight.target = keyLightTarget;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xffffff, 1.1);
  fillLight.position.set(-5, 2, -4);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 0.9);
  rimLight.position.set(-3, 5, -8);
  scene.add(rimLight);

  ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshStandardMaterial({ color: LIGHT_BG, roughness: 1, metalness: 0 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = !isMobile;
  scene.add(ground);

  bindUI();
  window.addEventListener('resize', onResize);
  onResize();
  animate();

  loadInitialModel();
}

init();
