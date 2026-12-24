import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildBearOffice } from './office.js';
import { createBearTeam, updateBearAnimation, INTEREST_SPOTS } from './bears.js';
import { createInitialState, ACTIONS, EXPRESSIONS, AUTO_CHAT_LINES } from './state.js';
import {
  updateClockUI,
  renderInspector,
  renderChatPanel,
  renderCharPicker,
  updateToast
} from './ui.js';

const state = createInitialState();

// ============= RENDERER, SCENE, CAMERA =============
const canvas = document.getElementById('sceneCanvas');
const wrap = document.getElementById('viewportWrap');
const bubblesLayer = document.getElementById('bubblesLayer');

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: !window.boLow,
  alpha: true,
  preserveDrawingBuffer: !window.boLow
});
renderer.setPixelRatio(window.boLow ? 1 : Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.shadowMap.enabled = !window.boLow;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
// Soft mint-aqua backdrop matching screenshots seamlessly
scene.background = new THREE.Color(0xcdeee6);

// Soft studio IBL reflections
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = window.boLow ? null : pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;
scene.environmentIntensity = 0.42;

const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.2, 120);
const DEFAULT_CAM = { pos: new THREE.Vector3(0, 12.2, 15.8), target: new THREE.Vector3(0, 0.5, -0.4) };
camera.position.copy(DEFAULT_CAM.pos);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.copy(DEFAULT_CAM.target);
controls.minDistance = 4.2;
controls.maxDistance = 30;
controls.maxPolarAngle = Math.PI * 0.475;
controls.minPolarAngle = 0.16;

// ============= LIGHTING RIG =============
const hemiLight = new THREE.HemisphereLight(0xfff9f0, 0xd4c2a8, 0.95);
scene.add(hemiLight);

// Diagonal warm sunlight pouring across the room from left-front/side window
const sunLight = new THREE.DirectionalLight(0xfff0cf, 2.05);
sunLight.position.set(11, 14, 7.5);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(window.boLow ? 512 : 2048, window.boLow ? 512 : 2048);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 42;
sunLight.shadow.camera.left = -12;
sunLight.shadow.camera.right = 12;
sunLight.shadow.camera.top = 12;
sunLight.shadow.camera.bottom = -12;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.025;
scene.add(sunLight);

// Soft cool fill light so shadows stay pastel warm & cozy
const fillLight = new THREE.DirectionalLight(0xdff5ff, 0.55);
fillLight.position.set(-10, 8, -8);
scene.add(fillLight);

// Subtle warm pools under hanging pendant lamps
[[-4.85, 3.3, -2.3], [0, 3.6, -2.5], [4.95, 3.3, -2.0]].forEach(([x, y, z]) => {
  const pl = new THREE.PointLight(0xffe1a6, 2.8, 7.5, 2);
  pl.position.set(x, y, z);
  scene.add(pl);
});

// ============= BUILD WORLD & BEARS =============
const { dustPoints, updateDust } = buildBearOffice(scene);
const bears = createBearTeam(scene);

// Create bubble DOM nodes
const bubbleEls = {};
for (const id of Object.keys(bears)) {
  const div = document.createElement('div');
  div.className = 'speech-bubble hidden';
  bubblesLayer.appendChild(div);
  bubbleEls[id] = div;
}

// Camera Presets
const CAM_PRESETS = {
  overview: { pos: [0, 12.2, 15.8], target: [0, 0.5, -0.4] },
  boss: { pos: [-0.8, 4.3, 1.35], target: [0, 1.15, -3.1] },
  seo_it: { pos: [-2.4, 3.9, 6.2], target: [-2.45, 1.15, 1.45] },
  content: { pos: [-1.4, 4.1, 1.8], target: [-4.75, 1.15, -1.6] },
  social: { pos: [1.6, 4.0, 2.6], target: [4.25, 1.15, -0.6] },
  sofa: { pos: [0.4, 4.9, 6.6], target: [3.2, 0.65, 2.2] },
  pantry: { pos: [1.8, 3.7, -0.8], target: [3.25, 1.05, -4.4] },
};

let camGoal = null;
function goToCameraPreset(key) {
  const p = CAM_PRESETS[key] || CAM_PRESETS.overview;
  state.followingBearId = null;
  camGoal = {
    pos: new THREE.Vector3(...p.pos),
    target: new THREE.Vector3(...p.target),
  };
}

function focusOnBear(bearId) {
  const b = bears[bearId];
  if (!b) return;
  const bp = b.rig.root.position;
  camGoal = {
    pos: new THREE.Vector3(bp.x + 1.4, bp.y + 3.4, bp.z + 5.1),
    target: new THREE.Vector3(bp.x, bp.y + 1.15, bp.z),
  };
}

// ============= ACTIONS & SPEECH BUBBLES =============
function showBubble(bearId, text, duration = 4.2) {
  const b = bears[bearId];
  if (!b) return;
  b.bubbleText = text;
  b.bubbleTimer = duration;
}

const callbacks = {
  selectBear(id, zoomTo = false) {
    state.selectedBearId = id;
    Object.values(bears).forEach(b => {
      b.rig.ring.visible = b.id === id;
    });
    if (id && zoomTo) focusOnBear(id);
    renderInspector(state, bears, callbacks);
    renderCharPicker(state, bears, callbacks);
  },

  toggleFollow(id) {
    if (state.followingBearId === id) {
      state.followingBearId = null;
    } else {
      state.followingBearId = id;
      focusOnBear(id);
    }
    renderInspector(state, bears, callbacks);
  },

  triggerAction(bearId, actionId) {
    const b = bears[bearId];
    if (!b) return;
    const meta = ACTIONS.find(a => a.id === actionId);
    b.action = actionId;
    b.actionLabel = meta ? meta.label : actionId;
    b.running = actionId === 'run';

    switch (actionId) {
      case 'sit':
      case 'typing':
      case 'mouse':
      case 'screen':
      case 'chin':
      case 'nap':
        b.targetPos = { x: b.deskPos.x, z: b.deskPos.z };
        b.targetRotY = b.deskPos.rotY;
        b.status = 'Ở bàn làm việc';
        break;
      case 'stand':
      case 'wave':
      case 'stretch':
      case 'scratch':
        b.status = 'Đang nghỉ giải lao';
        if (actionId === 'wave') showBubble(b.id, 'Chào sếp nha! 👋', 3.0);
        if (actionId === 'stretch') showBubble(b.id, 'Vươn vai xíu~', 2.8);
        break;
      case 'coffee':
      case 'drink':
        b.targetPos = { x: INTEREST_SPOTS.coffee.x + (Math.random() - 0.5) * 0.5, z: INTEREST_SPOTS.coffee.z };
        b.targetRotY = INTEREST_SPOTS.coffee.rotY;
        b.status = 'Pha cà phê';
        showBubble(b.id, 'Đi pha cà phê xíu ☕', 3.5);
        break;
      case 'sofa_rest':
        b.targetPos = { x: INTEREST_SPOTS.sofa.x, z: INTEREST_SPOTS.sofa.z };
        b.targetRotY = INTEREST_SPOTS.sofa.rotY;
        b.status = 'Đang nghỉ sofa';
        showBubble(b.id, 'Nghỉ tay chút nha 🛋️', 3.2);
        break;
      case 'sofa_sleep':
        b.targetPos = { x: INTEREST_SPOTS.sofaSleep.x, z: INTEREST_SPOTS.sofaSleep.z };
        b.targetRotY = INTEREST_SPOTS.sofaSleep.rotY;
        b.expression = 'sleepy';
        b.expressionLabel = 'Buồn ngủ';
        b.status = 'Đang chợp mắt';
        showBubble(b.id, 'Zzz... 😴', 4.0);
        break;
      case 'run':
        b.targetPos = { x: (Math.random() - 0.5) * 5, z: (Math.random() - 0.5) * 3.5 };
        b.status = 'Đang chạy theo lệnh';
        showBubble(b.id, 'Tới ngay đây sếp! 🏃', 2.6);
        break;
      case 'window': {
        const sp = b.id === 'social' ? INTEREST_SPOTS.windowRight : INTEREST_SPOTS.windowLeft;
        b.targetPos = { x: sp.x, z: sp.z };
        b.targetRotY = sp.rotY;
        b.status = 'Đang ngắm cửa sổ';
        showBubble(b.id, 'Ngoài kia xanh mát quá 🌲', 3.2);
        break;
      }
    }
    renderInspector(state, bears, callbacks);
  },

  triggerExpression(bearId, exprId) {
    const b = bears[bearId];
    if (!b) return;
    const meta = EXPRESSIONS.find(e => e.id === exprId);
    b.expression = exprId;
    b.expressionLabel = meta ? meta.label : exprId;
    renderInspector(state, bears, callbacks);
  },

  async sendMessage(text) {
    const targetId = state.chatTarget || 'boss';
    state.messages.push({ role: 'user', text });
    state.activeThreadTitle = text.length > 30 ? text.slice(0, 30) + '...' : text;

    // Pick smart assignee based on Vietnamese keywords
    const lower = text.toLowerCase();
    let assigneeId = targetId === 'boss' ? 'seo' : targetId;
    let channel = 'Google Chrome · Tự động · Boss duyệt';
    if (lower.includes('social') || lower.includes('fanpage') || lower.includes('tiktok') || lower.includes('reel') || lower.includes('bài đăng')) {
      assigneeId = 'social';
      channel = 'Social Studio · Lên lịch tự động';
    } else if (lower.includes('seo') || lower.includes('từ khóa') || lower.includes('keyword')) {
      assigneeId = 'seo';
      channel = 'Google Search · Nghiên cứu Intent';
    } else if (lower.includes('web') || lower.includes('code') || lower.includes('bug') || lower.includes('server') || lower.includes('api') || lower.includes('it')) {
      assigneeId = 'it';
      channel = 'Tech Ops · Triển khai hệ thống';
    } else if (lower.includes('viết') || lower.includes('content') || lower.includes('blog') || lower.includes('kịch bản')) {
      assigneeId = 'content';
      channel = 'Content Studio · Soạn thảo';
    }

    const assignee = bears[assigneeId];
    const taskId = `T261224-${String(Math.floor(100000 + Math.random() * 899999))}`;
    const taskObj = {
      id: taskId,
      status: 'running',
      cost: 'Demo',
      owner: assignee.name,
      title: text.slice(0, 56),
      channel,
    };
    state.tasks.push(taskObj);
    state.messages.push({ role: 'task', task: taskObj });
    state.toastHidden = false;
    assignee.aiTask = taskId;

    // Animate Boss walking over & assigning the task in 3D!
    if (assigneeId !== 'boss') {
      const spotKey = `${assigneeId}Front`;
      const sp = INTEREST_SPOTS[spotKey] || INTEREST_SPOTS.center;
      bears.boss.targetPos = { x: sp.x, z: sp.z };
      bears.boss.targetRotY = sp.rotY;
      bears.boss.status = `Giao việc cho ${assignee.name}`;
      showBubble('boss', `${assignee.name} xử lý task này nha!`, 3.4);
      setTimeout(() => {
        showBubble(assigneeId, 'Dạ, để em xử lý nha!', 3.2);
        assignee.expression = 'happy';
        assignee.expressionLabel = 'Vui vẻ';
      }, 900);
      setTimeout(() => {
        showBubble(assigneeId, 'Đang mô phỏng xử lý...', 3.4);
        assignee.action = 'typing';
        assignee.actionLabel = 'Gõ phím';
      }, 3600);
    } else {
      showBubble('boss', 'Rõ rồi sếp! Để mình xử lý ngay.', 3.2);
    }

    // Optional live Claude API reply if user configured one, otherwise instant smart local simulation
    const replyText = await simulateWork(text, assignee, state, taskObj);
    state.messages.push({ role: 'ai', sender: 'Boss', html: replyText });
    renderChatPanel(state, bears, callbacks);
    renderInspector(state, bears, callbacks);
    updateToast(state);

    // Complete task after ~6s and send Boss back to desk
    setTimeout(() => {
      taskObj.status = 'done';
      assignee.aiTask = 'Không có';
      assignee.expression = 'cute';
      assignee.expressionLabel = 'Đáng yêu';
      showBubble(assigneeId, `Sếp ơi, xong ${taskId.slice(-4)} rồi ạ! ✅`, 4.0);
      bears.boss.targetPos = { x: bears.boss.deskPos.x, z: bears.boss.deskPos.z };
      bears.boss.targetRotY = bears.boss.deskPos.rotY;
      bears.boss.status = 'Ở bàn làm việc';
      renderChatPanel(state, bears, callbacks);
      renderInspector(state, bears, callbacks);
      updateToast(state);
    }, 6200);
  }
};

async function simulateWork(text, bear, state, task) {
  const q = String(text).toLowerCase();
  let lines;
  if (/villa/.test(q) && /từ khóa|keyword|seo/.test(q)) {
    lines = ['Thuê villa Đà Nẵng sát biển – tìm chỗ ở', 'Villa Đà Nẵng cho nhóm 10 người – so sánh sức chứa', 'Giá thuê villa Đà Nẵng – tham khảo ngân sách', 'Villa Đà Nẵng có hồ bơi – lọc tiện nghi', 'Villa Đà Nẵng gần sân bay – tìm vị trí', 'Kinh nghiệm thuê villa Đà Nẵng – tìm hướng dẫn', 'Villa Đà Nẵng tổ chức tiệc – tìm địa điểm sự kiện', 'Villa Đà Nẵng cho gia đình có trẻ nhỏ – chọn tiện ích', 'Villa Đà Nẵng cho thuê dài hạn – tìm hợp đồng', 'Villa Đà Nẵng hủy phòng miễn phí – tìm chính sách'];
  } else if (bear.id === 'seo') {
    lines = ['Bản mô phỏng SEO: ' + text, '1. Xác định chủ đề và đối tượng tìm kiếm.', '2. Nhóm từ khóa theo ý định tìm kiếm.', '3. Kiểm tra trùng lặp và đối chiếu dữ liệu thực tế.', 'Chưa truy cập công cụ nghiên cứu từ khóa.'];
  } else if (bear.id === 'social' || bear.id === 'content') {
    lines = ['Bản nháp nội dung cho yêu cầu: ' + text, 'Mở đầu: Bạn đang tìm một trải nghiệm đáng nhớ?', 'Nội dung: Giới thiệu điểm nổi bật, lợi ích và thông tin cần thiết.', 'Kêu gọi hành động: Nhắn tin để được tư vấn thêm.', 'Cần bổ sung thông tin thực tế trước khi đăng.'];
  } else if (bear.id === 'it') {
    lines = ['Kế hoạch xử lý: ' + text, '1. Xác định yêu cầu và tái hiện vấn đề.', '2. Kiểm tra đầu vào, lỗi và các thành phần liên quan.', '3. Đề xuất bản sửa, kiểm thử và xác nhận kết quả.', 'Chưa có mã nguồn hoặc môi trường thực thi để áp dụng bản sửa.'];
  } else {
    lines = ['Đề xuất xử lý: ' + text, '1. Xác định mục tiêu và dữ liệu cần có.', '2. Chia nhỏ công việc và lập danh sách kiểm tra.', '3. Tổng hợp kết quả, rà soát và bàn giao.', 'Cần dữ liệu thực tế để hoàn tất ngoài mô phỏng.'];
  }
  const result = 'KẾT QUẢ MÔ PHỎNG · ' + bear.name + '\n' + lines.map((x,i) => (i+1) + '. ' + x).join('\n') + '\nChỉ là bản mô phỏng cục bộ; chưa tìm kiếm hay thực hiện tác vụ bên ngoài.';
  task.result = result;
  window.bearTaskResults = window.bearTaskResults || {};
  window.bearTaskResults[task.id] = result;
  const safe = result.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>');
  return '<b>' + bear.name + ' · Kết quả mô phỏng</b><br>' + safe;
}

// ============= RAYCASTING CLICK-TO-SELECT =============
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

canvas.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
  camGoal = null; // user takes control smoothly
});
canvas.addEventListener('pointerup', (e) => {
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const roots = Object.values(bears).map(b => b.rig.root);
  const hits = raycaster.intersectObjects(roots, true);
  if (hits.length > 0) {
    const id = hits[0].object.userData.bearId;
    if (id) callbacks.selectBear(id, false);
  }
});

// ============= AUTONOMOUS AUTO LIFE =============
function stepAutoLife(dt) {
  if (!state.autoLife || state.paused) return;
  for (const b of Object.values(bears)) {
    if (b.aiTask !== 'Không có') continue; // stay focused on active mission
    b.idleTimer -= dt;
    if (b.idleTimer <= 0) {
      b.idleTimer = 7 + Math.random() * 9;
      const roll = Math.random();
      if (roll < 0.34) {
        b.targetPos = { x: b.deskPos.x, z: b.deskPos.z };
        b.targetRotY = b.deskPos.rotY;
        b.action = Math.random() > 0.4 ? 'typing' : 'screen';
        b.actionLabel = b.action === 'typing' ? 'Gõ phím' : 'Nhìn màn hình';
        b.status = 'Ở bàn làm việc';
      } else if (roll < 0.52) {
        callbacks.triggerAction(b.id, 'coffee');
      } else if (roll < 0.68) {
        callbacks.triggerAction(b.id, 'stretch');
      } else if (roll < 0.8 && state.settings.autoChat) {
        const pool = AUTO_CHAT_LINES[b.id] || ['Chăm chỉ thôi nào!'];
        showBubble(b.id, pool[Math.floor(Math.random() * pool.length)], 3.8);
      } else if (roll < 0.9 && b.id !== 'boss') {
        callbacks.triggerAction(b.id, 'sofa_rest');
      } else {
        callbacks.triggerAction(b.id, 'window');
      }
    }
  }
}

// ============= WIRE UP UI CONTROLS =============
document.getElementById('btnAutoLife').onclick = (e) => {
  state.autoLife = !state.autoLife;
  e.currentTarget.classList.toggle('active', state.autoLife);
};
document.getElementById('btnPause').onclick = (e) => {
  state.paused = !state.paused;
  e.currentTarget.classList.toggle('paused', state.paused);
  e.currentTarget.textContent = state.paused ? '▶ Tiếp tục' : '⏸ Tạm dừng';
};
document.querySelectorAll('.spd-btn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.spd-btn').forEach(x => x.classList.remove('active'));
    btn.classList.add('active');
    state.speed = Number(btn.dataset.speed);
  };
});
document.getElementById('btnScreenshot').onclick = () => {
  renderer.render(scene, camera);
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = `bear-office-${Date.now()}.png`;
  a.click();
};
document.getElementById('btnCamDefault').onclick = () => goToCameraPreset('overview');
document.getElementById('camPresetSelect').onchange = (e) => {
  goToCameraPreset(e.target.value);
  e.target.blur();
};
const toggleFull = () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
  else document.exitFullscreen?.();
};
document.getElementById('btnFullscreen').onclick = toggleFull;
document.getElementById('btnTopFullscreen').onclick = toggleFull;

document.getElementById('btnToggleToolbar').onclick = () => {
  document.getElementById('floatToolbar').classList.add('hidden');
  document.getElementById('btnReopenToolbar').classList.remove('hidden');
};
document.getElementById('btnReopenToolbar').onclick = () => {
  document.getElementById('floatToolbar').classList.remove('hidden');
  document.getElementById('btnReopenToolbar').classList.add('hidden');
};

document.getElementById('btnModeOffice').onclick = () => {
  state.mode = 'office';
  document.getElementById('btnModeOffice').classList.add('active');
  document.getElementById('btnModeChars').classList.remove('active');
  renderCharPicker(state, bears, callbacks);
  goToCameraPreset('overview');
};
document.getElementById('btnModeChars').onclick = () => {
  state.mode = 'chars';
  document.getElementById('btnModeChars').classList.add('active');
  document.getElementById('btnModeOffice').classList.remove('active');
  if (!state.selectedBearId) callbacks.selectBear('boss', true);
  else renderCharPicker(state, bears, callbacks);
};

document.getElementById('btnBossChat').onclick = () => {
  state.chatOpen = !state.chatOpen;
  state.chatTarget = 'boss';
  renderChatPanel(state, bears, callbacks);
};
document.getElementById('btnResetRoom').onclick = () => {
  Object.values(bears).forEach(b => callbacks.triggerAction(b.id, 'sit'));
  goToCameraPreset('overview');
};
document.getElementById('btnCloseToast').onclick = (e) => {
  e.stopPropagation();
  state.toastHidden = true;
  updateToast(state);
};
document.getElementById('taskToast').onclick = () => {
  state.chatOpen = true;
  state.chatTab = 'tasks';
  renderChatPanel(state, bears, callbacks);
};

// Settings Modal
const modal = document.getElementById('settingsModal');
const openSettings = () => modal.classList.remove('hidden');
const closeSettings = () => modal.classList.add('hidden');
document.getElementById('btnAISettings').onclick = openSettings;
document.getElementById('btnQuickSettings').onclick = openSettings;
document.getElementById('btnCloseSettings').onclick = closeSettings;
document.getElementById('btnCancelSettings').onclick = closeSettings;
document.querySelectorAll('input[name="aiMode"]').forEach(r => {
  r.onchange = () => {
    document.getElementById('apiKeyGroup').classList.toggle('hidden', r.value !== 'claude' || !r.checked);
  };
});
document.getElementById('btnSaveSettings').onclick = () => {
  const mode = document.querySelector('input[name="aiMode"]:checked').value;
  state.settings.aiMode = mode;
  state.settings.model = document.getElementById('cfgModel').value;
  state.settings.apiKey = document.getElementById('cfgApiKey').value;
  state.settings.dust = document.getElementById('cfgDust').checked;
  state.settings.shadows = document.getElementById('cfgShadows').checked;
  state.settings.autoChat = document.getElementById('cfgAutoChat').checked;

  dustPoints.visible = state.settings.dust;
  sunLight.castShadow = state.settings.shadows;
  document.getElementById('apiBadgeText').innerHTML = mode === 'claude' ? `AI: Claude<br />API` : `AI: Demo<br />Mode`;
  closeSettings();
  renderChatPanel(state, bears, callbacks);
};

// Initial bubble greeting matching screenshot vibe!
setTimeout(() => showBubble('seo', 'Dạ, để em xử lý nha!', 4.2), 1200);
setTimeout(() => showBubble('social', 'Đang mô phỏng xử lý...', 4.5), 3200);

// Clock & resize handling
updateClockUI();
setInterval(updateClockUI, 15000);

function resize() {
  const w = wrap.clientWidth;
  const h = wrap.clientHeight;
  if (w === 0 || h === 0) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
new ResizeObserver(resize).observe(wrap);
resize();

// ============= MAIN LOOP =============
const tmpVec = new THREE.Vector3();
let lastTime = performance.now();
let simTime = 0;
let fpsAcc = 0, fpsFrames = 0, fpsTimer = 0;
const fpsEl = document.getElementById('fpsCounter');

function animate(now) {
  requestAnimationFrame(animate);
  const rawDt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  // Live FPS counter
  fpsFrames++;
  fpsAcc += rawDt;
  fpsTimer += rawDt;
  if (fpsTimer >= 0.45) {
    const fps = Math.round(fpsFrames / Math.max(0.001, fpsAcc));
    fpsEl.textContent = `${fps} FPS`;
    fpsFrames = 0; fpsAcc = 0; fpsTimer = 0;
  }

  const dt = state.paused ? 0 : rawDt * state.speed;
  simTime += dt;

  stepAutoLife(dt);
  for (const b of Object.values(bears)) {
    updateBearAnimation(b, dt, simTime);
  }
  if (state.settings.dust && !state.paused) updateDust(simTime);

  // Smooth camera transition or follow bear
  if (camGoal) {
    camera.position.lerp(camGoal.pos, Math.min(1, rawDt * 4.8));
    controls.target.lerp(camGoal.target, Math.min(1, rawDt * 5.2));
    if (camera.position.distanceTo(camGoal.pos) < 0.08 && controls.target.distanceTo(camGoal.target) < 0.08) {
      camGoal = null;
    }
  } else if (state.followingBearId && bears[state.followingBearId]) {
    const bp = bears[state.followingBearId].rig.root.position;
    tmpVec.set(bp.x, bp.y + 1.15, bp.z);
    controls.target.lerp(tmpVec, Math.min(1, rawDt * 4.5));
  }

  controls.update();
  renderer.render(scene, camera);

  // Update screen-projected speech bubbles anchored over each bear's head!
  const vw = wrap.clientWidth;
  const vh = wrap.clientHeight;
  for (const [id, b] of Object.entries(bears)) {
    const el = bubbleEls[id];
    if (!b.bubbleText || b.bubbleTimer <= 0) {
      el.classList.add('hidden');
      continue;
    }
    tmpVec.set(b.rig.root.position.x, b.rig.root.position.y + 2.38, b.rig.root.position.z);
    tmpVec.project(camera);
    if (tmpVec.z > 1) {
      el.classList.add('hidden');
      continue;
    }
    const sx = (tmpVec.x * 0.5 + 0.5) * vw;
    const sy = (-tmpVec.y * 0.5 + 0.5) * vh;
    el.style.left = `${sx}px`;
    el.style.top = `${sy}px`;
    if (el.textContent !== b.bubbleText) el.textContent = b.bubbleText;
    el.classList.remove('hidden');
  }
}

requestAnimationFrame(animate);

window.boReady = true;
