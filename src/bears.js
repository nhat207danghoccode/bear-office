import * as THREE from 'three';
import { createBearFaceCanvas } from './textures.js';

export const BEAR_CONFIGS = [
  {
    id: 'boss',
    name: 'Boss',
    role: 'Quản lý · điều phối nhóm',
    emoji: '🕶️',
    furColor: 0x6b4534,
    earColor: 0x563526,
    outfit: 'suit',
    avatarBg: '#6b4534',
    hasGlasses: true,
    deskPos: { x: 0, z: -3.55, rotY: 0 },
    standPos: { x: 0, z: -3.55, rotY: 0 },
  },
  {
    id: 'seo',
    name: 'SEO',
    role: 'SEO Website & Từ khóa',
    emoji: '🐼',
    furColor: 0xf4ece3,
    earColor: 0x5c3e30,
    outfit: 'scarf',
    avatarBg: '#f4e8dc',
    hasGlasses: false,
    deskPos: { x: -3.22, z: 1.12, rotY: 0 },
    standPos: { x: -3.22, z: 1.12, rotY: 0 },
  },
  {
    id: 'it',
    name: 'IT',
    role: 'IT Technical & Hệ thống',
    emoji: '🐻',
    furColor: 0xb98258,
    earColor: 0x996642,
    outfit: 'tee',
    avatarBg: '#d8ae8b',
    hasGlasses: false,
    deskPos: { x: -1.68, z: 1.12, rotY: 0 },
    standPos: { x: -1.68, z: 1.12, rotY: 0 },
  },
  {
    id: 'content',
    name: 'Content',
    role: 'Viết nội dung & Kịch bản',
    emoji: '🐨',
    furColor: 0xc2b2a4,
    earColor: 0xa69485,
    outfit: 'overalls',
    avatarBg: '#d9cbc0',
    hasGlasses: false,
    deskPos: { x: -4.75, z: -2.05, rotY: 0 },
    standPos: { x: -4.75, z: -2.05, rotY: 0 },
  },
  {
    id: 'social',
    name: 'Social',
    role: 'Mạng xã hội & Sáng tạo',
    emoji: '🎀',
    furColor: 0xe3cf8e,
    earColor: 0xd1b973,
    outfit: 'dress',
    avatarBg: '#f5e6b3',
    hasGlasses: false,
    deskPos: { x: 3.98, z: -0.35, rotY: 1.18 },
    standPos: { x: 3.98, z: -0.35, rotY: 1.18 },
  }
];

function createBearMesh(cfg) {
  const root = new THREE.Group();
  root.userData.bearId = cfg.id;

  const furMat = new THREE.MeshStandardMaterial({ color: cfg.furColor, roughness: 0.85, metalness: 0.02 });
  const earMat = new THREE.MeshStandardMaterial({ color: cfg.earColor, roughness: 0.88 });
  const innerEarMat = new THREE.MeshStandardMaterial({ color: 0xe8a5b2, roughness: 0.9 });

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Chubby round torso
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), furMat);
  torso.scale.set(1.06, 1.05, 0.92);
  torso.position.y = 0.68;
  bodyGroup.add(torso);

  // Outfits
  if (cfg.outfit === 'suit') {
    const suitMat = new THREE.MeshStandardMaterial({ color: 0x3b3d42, roughness: 0.72 });
    const jacket = new THREE.Mesh(new THREE.SphereGeometry(0.44, 20, 16), suitMat);
    jacket.scale.set(1.06, 0.95, 0.94);
    jacket.position.y = 0.66;
    bodyGroup.add(jacket);

    // White shirt V + dark tie
    const shirt = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.36, 4),
      new THREE.MeshStandardMaterial({ color: 0xfbf8f4 })
    );
    shirt.rotation.x = Math.PI;
    shirt.rotation.y = Math.PI / 4;
    shirt.position.set(0, 0.78, 0.35);
    bodyGroup.add(shirt);

    const tie = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.24, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x222328 })
    );
    tie.position.set(0, 0.72, 0.41);
    bodyGroup.add(tie);
  } else if (cfg.outfit === 'scarf') {
    const scarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.085, 10, 22),
      new THREE.MeshStandardMaterial({ color: 0x8f5b3e, roughness: 0.85 })
    );
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 0.96;
    bodyGroup.add(scarf);
  } else if (cfg.outfit === 'tee') {
    const tee = new THREE.Mesh(
      new THREE.SphereGeometry(0.435, 18, 14),
      new THREE.MeshStandardMaterial({ color: 0x3e3b3a, roughness: 0.82 })
    );
    tee.scale.set(1.05, 0.88, 0.94);
    tee.position.y = 0.66;
    bodyGroup.add(tee);
  } else if (cfg.outfit === 'overalls') {
    const denim = new THREE.Mesh(
      new THREE.SphereGeometry(0.435, 18, 14, 0, Math.PI * 2, Math.PI * 0.36, Math.PI * 0.64),
      new THREE.MeshStandardMaterial({ color: 0x2f5f9e, roughness: 0.8 })
    );
    denim.scale.set(1.07, 0.98, 0.95);
    denim.position.y = 0.62;
    bodyGroup.add(denim);
    // Gold belt buckle
    const buckle = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.08, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xf4c84c, metalness: 0.6, roughness: 0.3 })
    );
    buckle.position.set(0, 0.66, 0.42);
    bodyGroup.add(buckle);
  } else if (cfg.outfit === 'dress') {
    const pinkDress = new THREE.MeshStandardMaterial({ color: 0xf3a0b6, roughness: 0.78 });
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.5, 22), pinkDress);
    skirt.position.y = 0.52;
    bodyGroup.add(skirt);
    // Frilly hem scallops
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), pinkDress);
      puff.position.set(Math.cos(a) * 0.48, 0.29, Math.sin(a) * 0.48);
      bodyGroup.add(puff);
    }
    const bodice = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), pinkDress);
    bodice.scale.set(1.02, 0.75, 0.92);
    bodice.position.y = 0.76;
    bodyGroup.add(bodice);
  }

  // Arms
  const makeArm = (side) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.4, 0.82, 0.05);
    const armMat = cfg.outfit === 'suit'
      ? new THREE.MeshStandardMaterial({ color: 0x3b3d42, roughness: 0.72 })
      : furMat;
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.24, 6, 10), armMat);
    arm.position.set(side * 0.06, -0.14, 0.08);
    arm.rotation.z = side * 0.35;
    armPivot.add(arm);
    // Tiny paw tip
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), furMat);
    paw.position.set(side * 0.12, -0.27, 0.11);
    armPivot.add(paw);
    return armPivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  bodyGroup.add(leftArm, rightArm);

  // Legs
  const makeLeg = (side) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.18, 0.32, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.18, 6, 10), furMat);
    leg.position.y = -0.12;
    legPivot.add(leg);
    return legPivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  bodyGroup.add(leftLeg, rightLeg);

  // Head Group (Big adorable chibi head!)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.38, 0.03);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.56, 26, 22), furMat);
  head.scale.set(1.08, 0.94, 0.96);
  headGroup.add(head);

  // Cute round ears
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), earMat);
    ear.position.set(side * 0.44, 0.42, -0.02);
    ear.scale.set(1, 0.95, 0.65);
    headGroup.add(ear);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), innerEarMat);
    inner.position.set(side * 0.44, 0.42, 0.06);
    inner.scale.set(1, 0.95, 0.4);
    headGroup.add(inner);
  }

  // Pink Hair Bow for Social!
  if (cfg.outfit === 'dress') {
    const bowMat = new THREE.MeshStandardMaterial({ color: 0xec6f93, roughness: 0.55 });
    const bowG = new THREE.Group();
    bowG.position.set(0.24, 0.49, 0.16);
    bowG.rotation.z = -0.28;
    for (const bs of [-1, 1]) {
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), bowMat);
      lobe.scale.set(1.3, 0.85, 0.55);
      lobe.position.x = bs * 0.1;
      bowG.add(lobe);
    }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), bowMat);
    bowG.add(knot);
    headGroup.add(bowG);
  }

  // Curved dynamic facial decal plane wrapping tightly on front of head
  const faceCanvas = createBearFaceCanvas();
  faceCanvas.draw({ expression: 'calm', blink: false, hasGlasses: cfg.hasGlasses });
  const faceGeo = new THREE.SphereGeometry(0.568, 22, 16, Math.PI * 0.5 - 0.62, 1.24, Math.PI * 0.5 - 0.42, 0.92);
  faceGeo.scale(1.08, 0.94, 0.96);
  const faceMat = new THREE.MeshBasicMaterial({
    map: faceCanvas.texture,
    transparent: true,
    depthWrite: false
  });
  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.rotation.y = 0; // faces +Z!
  headGroup.add(faceMesh);

  // Boss Cool Black Sunglasses!
  if (cfg.hasGlasses) {
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0e0f14,
      roughness: 0.08,
      metalness: 0.35,
      clearcoat: 1.0
    });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e1e24, metalness: 0.6, roughness: 0.3 });

    for (const side of [-1, 1]) {
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.055), glassMat);
      lens.position.set(side * 0.2, 0.04, 0.555);
      lens.rotation.y = side * -0.18;
      headGroup.add(lens);
      // Temple arm wrapping side of head
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.52), frameMat);
      arm.position.set(side * 0.52, 0.08, 0.3);
      arm.rotation.y = side * 0.32;
      headGroup.add(arm);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.05), frameMat);
    bridge.position.set(0, 0.08, 0.56);
    headGroup.add(bridge);
  }

  // Little coffee cup prop held when drinking/coffee
  const heldCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.07, 0.14, 12),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
  );
  heldCup.position.set(0.12, -0.26, 0.2);
  heldCup.visible = false;
  rightArm.add(heldCup);

  // Mark shadows & raycasting bearId on every mesh
  root.traverse(obj => {
    obj.userData.bearId = cfg.id;
    if (obj.isMesh && obj !== faceMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  // Ground contact selection ring
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.62, 0.74, 32),
    new THREE.MeshBasicMaterial({ color: 0xf48da6, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.025;
  ring.visible = false;
  root.add(ring);

  return {
    root,
    bodyGroup,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    heldCup,
    ring,
    faceCanvas
  };
}

export const INTEREST_SPOTS = {
  coffee: { x: 3.1, z: -3.45, rotY: Math.PI },
  sofa: { x: 3.45, z: 1.55, rotY: -0.4 },
  sofaSleep: { x: 1.45, z: 3.55, rotY: 0.6 },
  windowLeft: { x: -5.65, z: -0.5, rotY: -Math.PI / 2 },
  windowRight: { x: 5.5, z: -1.8, rotY: Math.PI / 2 },
  bossFront: { x: -0.95, z: -1.55, rotY: Math.PI - 0.55 },
  seoFront: { x: -3.15, z: 0.15, rotY: 0 },
  contentFront: { x: -3.65, z: -1.05, rotY: -Math.PI / 2 },
  socialFront: { x: 3.15, z: -1.05, rotY: Math.PI / 2 },
  center: { x: 0, z: 0.15, rotY: 0 },
};

export function createBearTeam(scene) {
  const bears = {};

  for (const cfg of BEAR_CONFIGS) {
    const rig = createBearMesh(cfg);
    rig.root.position.set(cfg.deskPos.x, 0, cfg.deskPos.z);
    rig.root.rotation.y = cfg.deskPos.rotY;
    scene.add(rig.root);

    bears[cfg.id] = {
      ...cfg,
      rig,
      status: 'Ở bàn làm việc',
      schedule: 'Giờ làm việc',
      action: cfg.id === 'boss' ? 'screen' : 'typing',
      actionLabel: cfg.id === 'boss' ? 'Xem máy tính bảng' : 'Gõ phím',
      overtime: 'Không tăng ca',
      expression: 'calm',
      expressionLabel: 'Bình thản',
      aiTask: 'Không có',
      targetPos: null,
      targetRotY: cfg.deskPos.rotY,
      walking: false,
      running: false,
      bubbleText: '',
      bubbleTimer: 0,
      blinkTimer: 1.5 + Math.random() * 3,
      blinking: false,
      idleTimer: 4 + Math.random() * 6,
      lastFaceKey: '',
    };
  }

  return bears;
}

export function updateBearAnimation(bear, dt, t) {
  const { rig } = bear;

  // Move toward targetPos if navigating!
  if (bear.targetPos) {
    const dx = bear.targetPos.x - rig.root.position.x;
    const dz = bear.targetPos.z - rig.root.position.z;
    const dist = Math.hypot(dx, dz);
    const speed = bear.running ? 4.2 : 2.15;

    if (dist > 0.12) {
      bear.walking = true;
      const step = Math.min(dist, speed * dt);
      rig.root.position.x += (dx / dist) * step;
      rig.root.position.z += (dz / dist) * step;
      const moveAngle = Math.atan2(dx, dz);
      rig.root.rotation.y = lerpAngle(rig.root.rotation.y, moveAngle, Math.min(1, dt * 8));
    } else {
      bear.walking = false;
      rig.root.position.x = bear.targetPos.x;
      rig.root.position.z = bear.targetPos.z;
      bear.targetPos = null;
      rig.root.rotation.y = bear.targetRotY ?? rig.root.rotation.y;
    }
  } else {
    bear.walking = false;
    rig.root.rotation.y = lerpAngle(rig.root.rotation.y, bear.targetRotY ?? rig.root.rotation.y, Math.min(1, dt * 5));
  }

  // Natural blinking
  bear.blinkTimer -= dt;
  if (bear.blinkTimer <= 0) {
    if (bear.blinking) {
      bear.blinking = false;
      bear.blinkTimer = 2.4 + Math.random() * 3.4;
    } else {
      bear.blinking = true;
      bear.blinkTimer = 0.14;
    }
  }

  const faceKey = `${bear.expression}_${bear.blinking ? 1 : 0}`;
  if (faceKey !== bear.lastFaceKey) {
    bear.lastFaceKey = faceKey;
    rig.faceCanvas.draw({
      expression: bear.expression,
      blink: bear.blinking,
      hasGlasses: bear.hasGlasses
    });
  }

  // Reset base transforms smoothly
  rig.heldCup.visible = false;
  rig.bodyGroup.rotation.set(0, 0, 0);
  rig.bodyGroup.position.set(0, 0, 0);
  rig.headGroup.rotation.set(0, 0, 0);
  rig.leftArm.rotation.set(0, 0, 0);
  rig.rightArm.rotation.set(0, 0, 0);
  rig.leftLeg.rotation.set(0, 0, 0);
  rig.rightLeg.rotation.set(0, 0, 0);

  const breathe = Math.sin(t * 2.5 + bear.deskPos.x) * 0.025;
  rig.bodyGroup.position.y = breathe;

  if (bear.walking) {
    const f = bear.running ? 14 : 9;
    const bounce = Math.abs(Math.sin(t * f)) * (bear.running ? 0.18 : 0.09);
    const swing = Math.sin(t * f) * (bear.running ? 0.78 : 0.5);
    rig.bodyGroup.position.y = bounce;
    rig.bodyGroup.rotation.x = bear.running ? 0.18 : 0.06;
    rig.leftArm.rotation.x = -swing;
    rig.rightArm.rotation.x = swing;
    rig.leftLeg.rotation.x = swing;
    rig.rightLeg.rotation.x = -swing;
    rig.headGroup.rotation.z = Math.sin(t * f) * 0.05;
  } else {
    switch (bear.action) {
      case 'typing':
      case 'mouse':
        rig.bodyGroup.position.y = 0.08 + breathe * 0.4;
        rig.leftArm.rotation.x = -0.78 + Math.sin(t * 16) * 0.14;
        rig.rightArm.rotation.x = bear.action === 'mouse'
          ? -0.72 + Math.sin(t * 4) * 0.05
          : -0.78 + Math.cos(t * 18) * 0.14;
        rig.headGroup.rotation.x = 0.12 + Math.sin(t * 3) * 0.04;
        break;
      case 'screen':
      case 'sit':
        rig.bodyGroup.position.y = 0.08 + breathe * 0.4;
        rig.headGroup.rotation.x = 0.06;
        rig.headGroup.rotation.y = Math.sin(t * 1.1) * 0.16;
        break;
      case 'chin':
        rig.bodyGroup.position.y = 0.08;
        rig.rightArm.rotation.set(-1.15, 0, -0.35);
        rig.headGroup.rotation.set(0.14, 0, -0.1);
        break;
      case 'drink':
      case 'coffee':
        rig.heldCup.visible = true;
        rig.rightArm.rotation.x = -1.25 + Math.sin(t * 3.5) * 0.25;
        rig.headGroup.rotation.x = -0.12 + Math.sin(t * 3.5) * 0.1;
        break;
      case 'stretch':
        rig.leftArm.rotation.z = -2.45 + Math.sin(t * 3) * 0.1;
        rig.rightArm.rotation.z = 2.45 - Math.sin(t * 3) * 0.1;
        rig.bodyGroup.position.y = 0.1 + Math.sin(t * 2) * 0.04;
        rig.headGroup.rotation.x = -0.18;
        break;
      case 'scratch':
        rig.rightArm.rotation.set(-2.0, 0, 0.25 + Math.sin(t * 10) * 0.12);
        rig.headGroup.rotation.z = 0.12;
        break;
      case 'nap':
        rig.headGroup.rotation.x = 0.34 + Math.sin(t * 1.8) * 0.08;
        rig.bodyGroup.position.y = breathe * 0.8;
        break;
      case 'wave':
        rig.rightArm.rotation.set(-0.2, 0, 2.25 + Math.sin(t * 11) * 0.32);
        rig.headGroup.rotation.z = Math.sin(t * 3.5) * 0.08;
        break;
      case 'sofa_rest':
        rig.bodyGroup.position.y = -0.06;
        rig.bodyGroup.rotation.x = -0.16;
        rig.headGroup.rotation.y = Math.sin(t * 0.8) * 0.22;
        break;
      case 'sofa_sleep':
        rig.bodyGroup.position.y = 0.24;
        rig.bodyGroup.rotation.z = Math.PI / 2 - 0.1;
        rig.headGroup.rotation.x = 0.08;
        break;
      default:
        rig.headGroup.rotation.y = Math.sin(t * 1.2 + bear.deskPos.x) * 0.1;
        break;
    }
  }

  // Speech bubble countdown
  if (bear.bubbleTimer > 0) {
    bear.bubbleTimer -= dt;
    if (bear.bubbleTimer <= 0) {
      bear.bubbleText = '';
    }
  }
}

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return a + diff * t;
}
