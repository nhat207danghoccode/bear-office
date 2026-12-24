import * as THREE from 'three';
import {
  createWoodFloorTexture,
  createWoodRoughnessTexture,
  createRibbedTexture,
  createForestSkyTexture,
  createNameplateTexture,
  createClockTexture,
  createCorkboardTexture,
  createMonitorTexture,
  createRugTexture
} from './textures.js';

function shadowOn(obj, cast = true, receive = true) {
  obj.traverse(ch => {
    if (ch.isMesh) {
      ch.castShadow = cast;
      ch.receiveShadow = receive;
    }
  });
  return obj;
}

export function createPottedPlant(scale = 1, potColor = 0xf4eee6) {
  const g = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: potColor, roughness: 0.72 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x5d4332, roughness: 0.95 });
  const leafMats = [
    new THREE.MeshStandardMaterial({ color: 0x5ea84d, roughness: 0.65 }),
    new THREE.MeshStandardMaterial({ color: 0x4b913f, roughness: 0.65 }),
    new THREE.MeshStandardMaterial({ color: 0x76bc5e, roughness: 0.62 }),
  ];

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.42, 18), potMat);
  pot.position.y = 0.21;
  g.add(pot);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 10, 20), potMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.41;
  g.add(rim);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 16), soilMat);
  soil.position.y = 0.39;
  g.add(soil);

  // Cluster of plump cartoon leaves
  for (let i = 0; i < 9; i++) {
    const ang = (i / 9) * Math.PI * 2 + (i % 2) * 0.25;
    const tilt = 0.32 + (i % 3) * 0.2;
    const len = 0.38 + (i % 3) * 0.1;
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      leafMats[i % leafMats.length]
    );
    leaf.scale.set(0.75, 1.9, 0.32);
    leaf.position.set(
      Math.cos(ang) * (0.14 + tilt * 0.2),
      0.56 + (len - 0.35) * 0.5,
      Math.sin(ang) * (0.14 + tilt * 0.2)
    );
    leaf.rotation.order = 'YXZ';
    leaf.rotation.y = -ang + Math.PI / 2;
    leaf.rotation.x = tilt;
    g.add(leaf);
  }

  g.scale.setScalar(scale);
  return shadowOn(g);
}

function createSwivelChair(color = 0x9b6645, cushionCol = 0x855336) {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x3b3532, metalness: 0.55, roughness: 0.4 });
  const fab = new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
  const cush = new THREE.MeshStandardMaterial({ color: cushionCol, roughness: 0.88 });

  // 5-star base with wheels
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.04, 0.42), metal);
    leg.position.set(Math.sin(a) * 0.2, 0.1, Math.cos(a) * 0.2);
    leg.rotation.y = a;
    g.add(leg);
    const wheel = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), metal);
    wheel.position.set(Math.sin(a) * 0.38, 0.048, Math.cos(a) * 0.38);
    g.add(wheel);
  }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.38, 12), metal);
  stem.position.y = 0.29;
  g.add(stem);

  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 0.13, 20), cush);
  seat.position.y = 0.5;
  g.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.14), fab);
  back.position.set(0, 0.92, -0.34);
  back.rotation.x = -0.1;
  g.add(back);

  const topRound = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.14, 20), fab);
  topRound.rotation.x = Math.PI / 2;
  topRound.position.set(0, 1.24, -0.37);
  topRound.scale.set(1, 1, 0.55);
  g.add(topRound);

  return shadowOn(g);
}

function createLaptop(bodyCol = 0xd6d2ce, screenCol = 0x263248, screenTex = null) {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: bodyCol, metalness: 0.35, roughness: 0.42 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.032, 0.38), baseMat);
  base.position.y = 0.016;
  g.add(base);

  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.032, -0.18);
  lidGroup.rotation.x = -0.28;

  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.025), baseMat);
  lid.position.set(0, 0.18, 0);
  lidGroup.add(lid);

  const scrMat = screenTex
    ? new THREE.MeshStandardMaterial({ map: screenTex, emissive: 0xffffff, emissiveMap: screenTex, emissiveIntensity: 0.25, roughness: 0.2 })
    : new THREE.MeshStandardMaterial({ color: screenCol, emissive: screenCol, emissiveIntensity: 0.18, roughness: 0.25 });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.49, 0.3), scrMat);
  scr.position.set(0, 0.18, 0.014);
  lidGroup.add(scr);

  g.add(lidGroup);
  return shadowOn(g);
}

function createMushroomLamp(capColor = 0xf49bb0) {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.09, 0.24, 14),
    new THREE.MeshStandardMaterial({ color: 0xfff3e8, roughness: 0.5 })
  );
  stem.position.y = 0.12;
  g.add(stem);

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({
      color: capColor,
      emissive: capColor,
      emissiveIntensity: 0.35,
      roughness: 0.35
    })
  );
  cap.position.y = 0.22;
  g.add(cap);
  return shadowOn(g);
}

function createMug(color = 0xf2a1b3) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.4 });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.14, 14), mat);
  cup.position.y = 0.07;
  g.add(cup);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 8, 12, Math.PI), mat);
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.068, 0.07, 0);
  g.add(handle);
  const coffee = new THREE.Mesh(
    new THREE.CircleGeometry(0.06, 12),
    new THREE.MeshStandardMaterial({ color: 0x4b2f20, roughness: 0.3 })
  );
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.135;
  g.add(coffee);
  return shadowOn(g);
}

function createArchedWindow(forestTex, w = 3.2, h = 2.45) {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xb98250, roughness: 0.6 });

  // Outer arch backing showing sunny forest
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0);
  shape.lineTo(-w / 2, h * 0.42);
  shape.absarc(0, h * 0.42, w / 2, Math.PI, 0, true);
  shape.lineTo(w / 2, 0);
  shape.closePath();

  const viewGeo = new THREE.ShapeGeometry(shape, 28);
  // Normalize UVs cleanly onto 0..1
  const pos = viewGeo.attributes.position;
  const uvs = [];
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    uvs.push((px + w / 2) / w, py / (h * 0.42 + w / 2));
  }
  viewGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));

  const viewMat = new THREE.MeshBasicMaterial({ map: forestTex });
  const glass = new THREE.Mesh(viewGeo, viewMat);
  glass.position.z = 0.04;
  g.add(glass);

  // Subtle sunlit glass sheen
  const sheen = new THREE.Mesh(
    viewGeo,
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.12,
      roughness: 0.08
    })
  );
  sheen.position.z = 0.08;
  g.add(sheen);

  // Sill ledge
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.34, 0.14, 0.36), frameMat);
  sill.position.set(0, 0.02, 0.14);
  g.add(sill);

  // Outer arched frame rim
  const archPts = shape.getPoints(36);
  for (let i = 0; i < archPts.length - 1; i++) {
    const a = archPts[i];
    const b = archPts[i + 1];
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    const seg = new THREE.Mesh(new THREE.BoxGeometry(len + 0.08, 0.12, 0.2), frameMat);
    seg.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, 0.08);
    seg.rotation.z = Math.atan2(dy, dx);
    g.add(seg);
  }

  // Mullions
  for (const mx of [-w * 0.18, w * 0.18]) {
    const mulH = Math.sqrt(Math.max(0.1, (w / 2) ** 2 - mx ** 2)) + h * 0.42;
    const mul = new THREE.Mesh(new THREE.BoxGeometry(0.065, mulH, 0.12), frameMat);
    mul.position.set(mx, mulH / 2, 0.07);
    g.add(mul);
  }
  const hbar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.065, 0.12), frameMat);
  hbar.position.set(0, h * 0.42, 0.07);
  g.add(hbar);

  return g;
}

function createHangingLamp() {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 2.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x3b312a, roughness: 0.7 })
  );
  cord.position.y = 1.1;
  g.add(cord);

  const shade = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    new THREE.MeshStandardMaterial({
      color: 0xf7e19c,
      emissive: 0xffe4a0,
      emissiveIntensity: 0.38,
      roughness: 0.4,
      side: THREE.DoubleSide
    })
  );
  shade.position.y = 0;
  g.add(shade);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xfff8dc })
  );
  bulb.position.y = -0.1;
  g.add(bulb);
  return g;
}

export function buildBearOffice(scene) {
  const office = new THREE.Group();

  const woodTex = createWoodFloorTexture();
  const woodRough = createWoodRoughnessTexture();
  const forestTex = createForestSkyTexture();
  const pinkRibTex = createRibbedTexture('#e899ae', '#cf7c93');
  const sageRibTex = createRibbedTexture('#8cb082', '#709466');
  const walnutRibTex = createRibbedTexture('#6a3e27', '#4e2b18');

  // ============= 1. OCTAGONAL/HEXAGONAL FLOOR =============
  const floorShape = new THREE.Shape();
  // Cozy clipped-corner isometric office floor matching screenshots
  floorShape.moveTo(-6.8, 3.6);
  floorShape.lineTo(-4.8, 5.2);
  floorShape.lineTo(4.8, 5.2);
  floorShape.lineTo(6.8, 3.6);
  floorShape.lineTo(7.4, -3.6);
  floorShape.lineTo(4.6, -5.8);
  floorShape.lineTo(-4.6, -5.8);
  floorShape.lineTo(-7.4, -3.6);
  floorShape.closePath();

  const floorGeo = new THREE.ExtrudeGeometry(floorShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.05,
    bevelSegments: 2
  });
  floorGeo.rotateX(Math.PI / 2);
  // Normalize UVs in world space for crisp wood planks
  const fpos = floorGeo.attributes.position;
  const fuv = [];
  for (let i = 0; i < fpos.count; i++) {
    fuv.push(fpos.getX(i) * 0.085, fpos.getZ(i) * 0.085);
  }
  floorGeo.setAttribute('uv', new THREE.Float32BufferAttribute(fuv, 2));

  const floorMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughnessMap: woodRough,
    roughness: 0.62,
    metalness: 0.02
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.position.y = 0;
  floorMesh.receiveShadow = true;
  office.add(floorMesh);

  // Darker edge skirt beneath wood floor
  const rimEdge = new THREE.Mesh(
    new THREE.ExtrudeGeometry(floorShape, { depth: 0.14, bevelEnabled: false }),
    new THREE.MeshStandardMaterial({ color: 0x9c724d, roughness: 0.78 })
  );
  rimEdge.rotation.x = Math.PI / 2;
  rimEdge.position.y = -0.26;
  office.add(rimEdge);

  // ============= 2. WALLS (Cream plaster + sage green top trim) =============
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe6d2bd, roughness: 0.88 });
  const trimGreenMat = new THREE.MeshStandardMaterial({ color: 0x8bb082, roughness: 0.7 });
  const baseboardMat = new THREE.MeshStandardMaterial({ color: 0xc2986e, roughness: 0.72 });

  const addWall = (x1, z1, x2, z2, h = 3.9, hasTrim = true) => {
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const wg = new THREE.Group();
    wg.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    wg.rotation.y = Math.atan2(-dz, dx);

    const wall = new THREE.Mesh(new THREE.BoxGeometry(len + 0.18, h, 0.24), wallMat);
    wall.position.y = h / 2;
    wall.receiveShadow = true;
    wall.castShadow = true;
    wg.add(wall);

    if (hasTrim) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(len + 0.24, 0.16, 0.3), trimGreenMat);
      cap.position.y = h + 0.08;
      wg.add(cap);
    }
    const base = new THREE.Mesh(new THREE.BoxGeometry(len + 0.2, 0.22, 0.28), baseboardMat);
    base.position.y = 0.11;
    wg.add(base);

    office.add(wg);
    void angle;
    return wg;
  };

  // Back center wall + left angled wall + right angled wall
  addWall(-4.8, -5.2, 4.8, -5.2, 4.0);
  const leftWallGroup = addWall(-6.8, -3.6, -4.8, -5.2, 4.0);
  const rightWallGroup = addWall(4.8, -5.2, 6.8, -3.6, 4.0);

  // Side stub walls to hold arched panoramic windows beautifully (matching screenshot!)
  const winLeftWall = addWall(-7.25, 1.35, -6.8, -3.6, 4.0);
  const winRightWall = addWall(6.8, -3.6, 7.25, 1.35, 4.0);
  void leftWallGroup; void rightWallGroup;

  // Arched Panoramic Windows mounted inside side walls facing inward
  const leftWin = createArchedWindow(forestTex, 3.85, 2.55);
  leftWin.position.set(0, 0.85, 0.14);
  winLeftWall.add(leftWin);

  const rightWin = createArchedWindow(forestTex, 3.85, 2.55);
  rightWin.position.set(0, 0.85, 0.14);
  winRightWall.add(rightWin);

  // ============= 3. BACK WALL PROPS (Door, Bookshelf, Clock, Corkboard, Shelf, Pantry) =============
  // Front door (back left)
  const doorGroup = new THREE.Group();
  doorGroup.position.set(-3.35, 0, -5.06);
  const doorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 2.55, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xa46c3e, roughness: 0.68 })
  );
  doorFrame.position.y = 1.27;
  doorGroup.add(doorFrame);
  const doorArch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.71, 0.71, 0.14, 24, 1, false, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xa46c3e, roughness: 0.68 })
  );
  doorArch.rotation.z = Math.PI / 2;
  doorArch.rotation.y = Math.PI / 2;
  doorArch.position.y = 2.5;
  doorGroup.add(doorArch);
  // 4 little frosted door panes
  for (const [px, py] of [[-0.24, 1.95], [0.24, 1.95], [-0.24, 1.52], [0.24, 1.52]]) {
    const pane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.34),
      new THREE.MeshStandardMaterial({ color: 0xfff6e5, emissive: 0xffe8ba, emissiveIntensity: 0.25 })
    );
    pane.position.set(px, py, 0.08);
    doorGroup.add(pane);
  }
  // Brass doorknob
  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xe3b859, metalness: 0.75, roughness: 0.25 })
  );
  knob.position.set(0.45, 1.18, 0.11);
  doorGroup.add(knob);
  // Green doormat
  const matMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.04, 0.85),
    new THREE.MeshStandardMaterial({ color: 0x7ca676, roughness: 0.92 })
  );
  matMesh.position.set(0, 0.02, 0.68);
  matMesh.receiveShadow = true;
  doorGroup.add(matMesh);
  office.add(shadowOn(doorGroup));

  // Tall Bookshelf (back left-center)
  const shelfG = new THREE.Group();
  shelfG.position.set(-1.35, 0, -4.82);
  const shelfWood = new THREE.MeshStandardMaterial({ color: 0xf4e3cf, roughness: 0.75 });
  const shelfBack = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.55, 0.08), shelfWood);
  shelfBack.position.set(0, 1.275, -0.2);
  shelfG.add(shelfBack);
  for (const sx of [-0.66, 0.66]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.55, 0.44), shelfWood);
    side.position.set(sx, 1.275, 0);
    shelfG.add(side);
  }
  const bookCols = [0xf29cb0, 0x93c5fd, 0xfde08d, 0x86efac, 0xc4b5fd, 0xfdba74, 0xe8d5c4];
  for (let row = 0; row < 4; row++) {
    const sy = 0.25 + row * 0.6;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.06, 0.42), shelfWood);
    plank.position.set(0, sy, 0);
    shelfG.add(plank);
    // Row of pastel books
    for (let b = 0; b < 9; b++) {
      const bh = 0.34 + ((b * 13 + row * 7) % 14) * 0.012;
      const bw = 0.095 + ((b * 5) % 4) * 0.012;
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(bw, bh, 0.26),
        new THREE.MeshStandardMaterial({ color: bookCols[(b + row * 2) % bookCols.length], roughness: 0.75 })
      );
      book.position.set(-0.5 + b * 0.125, sy + 0.03 + bh / 2, 0.02);
      book.rotation.z = (b === 7 && row % 2 === 0) ? -0.14 : 0;
      shelfG.add(book);
    }
  }
  office.add(shadowOn(shelfG));

  // Wall Clock
  const clockMesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.36, 28),
    new THREE.MeshStandardMaterial({ map: createClockTexture(), roughness: 0.4 })
  );
  clockMesh.position.set(-0.18, 3.05, -5.06);
  office.add(clockMesh);

  // Cork Bulletin Board
  const corkFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.96, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x8b5d3e, roughness: 0.7 })
  );
  corkFrame.position.set(1.25, 2.86, -5.06);
  office.add(corkFrame);
  const corkFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.34, 0.82),
    new THREE.MeshStandardMaterial({ map: createCorkboardTexture(), roughness: 0.85 })
  );
  corkFace.position.set(1.25, 2.86, -5.01);
  office.add(corkFace);

  // Floating decorative shelf (back right)
  const fShelf = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.08, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xf4e4d0, roughness: 0.7 })
  );
  fShelf.position.set(3.2, 2.55, -4.92);
  office.add(shadowOn(fShelf));
  const fShelf2 = fShelf.clone();
  fShelf2.position.y = 3.05;
  office.add(shadowOn(fShelf2));
  // Cute mini mugs on hanging shelf
  for (let i = 0; i < 3; i++) {
    const mm = createMug([0xf49cb2, 0x99d0ec, 0xffe08a][i]);
    mm.scale.setScalar(0.85);
    mm.position.set(2.75 + i * 0.42, 2.59, -4.9);
    office.add(mm);
  }

  // Sage-Green Coffee / Pantry Cabinet (back right)
  const pantry = new THREE.Group();
  pantry.position.set(3.25, 0, -4.55);
  const panBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.95, 0.96, 0.78),
    new THREE.MeshStandardMaterial({ map: sageRibTex, roughness: 0.65 })
  );
  panBody.position.y = 0.48;
  pantry.add(panBody);
  const panTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.04, 0.08, 0.86),
    new THREE.MeshStandardMaterial({ color: 0xc28f60, roughness: 0.55 })
  );
  panTop.position.y = 1.0;
  pantry.add(panTop);
  // Gold cabinet knobs
  for (const kx of [-0.45, 0.45]) {
    const kn = new THREE.Mesh(
      new THREE.SphereGeometry(0.038, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xe3b859, metalness: 0.75, roughness: 0.25 })
    );
    kn.position.set(kx, 0.62, 0.41);
    pantry.add(kn);
  }
  // Coffee maker machine
  const cmBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.64, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xf6efe6, roughness: 0.4 })
  );
  cmBase.position.set(-0.36, 1.36, -0.06);
  pantry.add(cmBase);
  const cmSpout = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.14, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x615752, metalness: 0.5, roughness: 0.4 })
  );
  cmSpout.position.set(-0.36, 1.48, 0.2);
  pantry.add(cmSpout);
  // Colorful cups on pantry
  for (let i = 0; i < 3; i++) {
    const cup = createMug([0xf2a1b3, 0x99d0ec, 0xffe08a][i]);
    cup.scale.setScalar(0.8);
    cup.position.set(0.2 + i * 0.24, 1.04, 0.08);
    pantry.add(cup);
  }
  const jar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.28, 12),
    new THREE.MeshStandardMaterial({ color: 0xbc8a5f, roughness: 0.5 })
  );
  jar.position.set(0.7, 1.18, -0.1);
  pantry.add(jar);
  office.add(shadowOn(pantry));

  // ============= 4. BOSS EXECUTIVE DESK (Center Back) =============
  const bossDesk = new THREE.Group();
  bossDesk.position.set(0, 0, -2.55);
  const bdBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 0.92, 1.08),
    new THREE.MeshStandardMaterial({ map: walnutRibTex, roughness: 0.58 })
  );
  bdBody.position.y = 0.46;
  bossDesk.add(bdBody);
  const bdTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.1, 1.2),
    new THREE.MeshStandardMaterial({ color: 0x6e4128, roughness: 0.42 })
  );
  bdTop.position.y = 0.97;
  bossDesk.add(bdTop);

  // Brass BOSS nameplate facing viewer (+Z)
  const bossPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.22),
    new THREE.MeshStandardMaterial({ map: createNameplateTexture('BOSS'), roughness: 0.35 })
  );
  bossPlate.position.set(0, 0.48, 0.55);
  bossDesk.add(bossPlate);

  // Boss desk props
  const bossLaptop = createLaptop(0x282321, 0x3b82f6);
  bossLaptop.position.set(-0.08, 1.02, 0.04);
  bossLaptop.rotation.y = Math.PI; // facing Boss (-Z)
  bossDesk.add(bossLaptop);

  // Brass banker desk lamp
  const blStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.03, 0.48, 10),
    new THREE.MeshStandardMaterial({ color: 0xd4a644, metalness: 0.8, roughness: 0.25 })
  );
  blStem.position.set(-0.85, 1.24, -0.05);
  blStem.rotation.z = -0.2;
  bossDesk.add(blStem);
  const blShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.22, 14),
    new THREE.MeshStandardMaterial({ color: 0xc99a32, emissive: 0xffd27a, emissiveIntensity: 0.35, metalness: 0.6, roughness: 0.3 })
  );
  blShade.position.set(-0.72, 1.42, -0.05);
  blShade.rotation.z = 0.6;
  bossDesk.add(blShade);

  // Notepad, tablet, mug & mini succulent
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.03, 0.4),
    new THREE.MeshStandardMaterial({ color: 0xfff8e6, roughness: 0.8 })
  );
  pad.position.set(-0.58, 1.035, 0.22);
  pad.rotation.y = 0.15;
  bossDesk.add(pad);

  const tablet = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.025, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x262930, emissive: 0x99d0ff, emissiveIntensity: 0.2 })
  );
  tablet.position.set(0.62, 1.035, 0.05);
  tablet.rotation.y = -0.25;
  bossDesk.add(tablet);

  const bossMug = createMug(0xfff5ec);
  bossMug.position.set(0.34, 1.02, 0.32);
  bossDesk.add(bossMug);

  const bossPlant = createPottedPlant(0.48);
  bossPlant.position.set(0.95, 1.02, 0.26);
  bossDesk.add(bossPlant);

  const bossChair = createSwivelChair(0x9a603f, 0x804e32);
  bossChair.position.set(0, 0, -3.55);
  office.add(bossChair);
  office.add(shadowOn(bossDesk));

  // ============= 5. DUAL SEO & IT DESK (Front Left) =============
  const dualDesk = new THREE.Group();
  dualDesk.position.set(-2.45, 0, 2.05);

  const ddMat = new THREE.MeshStandardMaterial({ map: sageRibTex, roughness: 0.65 });
  const ddTopMat = new THREE.MeshStandardMaterial({ color: 0xf7eee3, roughness: 0.45 });

  // Rounded pill-shaped body
  const ddShape = new THREE.Shape();
  ddShape.absarc(-1.18, 0, 0.62, Math.PI / 2, Math.PI * 1.5, false);
  ddShape.absarc(1.18, 0, 0.62, -Math.PI / 2, Math.PI / 2, false);
  ddShape.closePath();

  const ddGeo = new THREE.ExtrudeGeometry(ddShape, { depth: 0.9, bevelEnabled: false });
  ddGeo.rotateX(Math.PI / 2);
  const ddBody = new THREE.Mesh(ddGeo, ddMat);
  ddBody.position.y = 0.9;
  dualDesk.add(ddBody);

  const ddTopGeo = new THREE.ExtrudeGeometry(ddShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.03,
    bevelSegments: 2
  });
  ddTopGeo.rotateX(Math.PI / 2);
  const ddTop = new THREE.Mesh(ddTopGeo, ddTopMat);
  ddTop.position.y = 0.98;
  ddTop.scale.set(1.03, 1, 1.05);
  dualDesk.add(ddTop);

  // Brass SEO & IT nameplates facing front viewer (+Z)
  const seoPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.19),
    new THREE.MeshStandardMaterial({ map: createNameplateTexture('SEO'), roughness: 0.35 })
  );
  seoPlate.position.set(-0.78, 0.45, 0.63);
  dualDesk.add(seoPlate);

  const itPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.19),
    new THREE.MeshStandardMaterial({ map: createNameplateTexture('IT'), roughness: 0.35 })
  );
  itPlate.position.set(0.78, 0.45, 0.63);
  dualDesk.add(itPlate);

  // Laptops, keyboards, mushroom lamps, monitors & center plant
  const seoLaptop = createLaptop(0xd6d2ce, 0x38bdf8, createMonitorTexture('seo'));
  seoLaptop.position.set(-0.78, 1.0, 0.1);
  seoLaptop.rotation.y = Math.PI;
  dualDesk.add(seoLaptop);

  const itLaptop = createLaptop(0xd6d2ce, 0x1e293b, createMonitorTexture('it'));
  itLaptop.position.set(0.78, 1.0, 0.1);
  itLaptop.rotation.y = Math.PI;
  dualDesk.add(itLaptop);

  // Side monitors
  const createSideMon = (kind) => {
    const mg = new THREE.Group();
    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.08, 0.25, 10),
      new THREE.MeshStandardMaterial({ color: 0xe6e2dd })
    );
    stand.position.y = 0.125;
    mg.add(stand);
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.4, 0.035),
      new THREE.MeshStandardMaterial({ color: kind === 'seo' ? 0xf2f0ed : 0x262930 })
    );
    panel.position.y = 0.38;
    mg.add(panel);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.52, 0.33),
      new THREE.MeshStandardMaterial({ map: createMonitorTexture(kind), emissive: 0xffffff, emissiveMap: createMonitorTexture(kind), emissiveIntensity: 0.2 })
    );
    screen.position.set(0, 0.38, 0.02);
    mg.add(screen);
    return mg;
  };
  const seoMon = createSideMon('seo');
  seoMon.position.set(-1.38, 1.0, 0.0);
  seoMon.rotation.y = Math.PI - 0.35;
  dualDesk.add(seoMon);

  const itMon = createSideMon('it');
  itMon.position.set(1.38, 1.0, 0.0);
  itMon.rotation.y = Math.PI + 0.35;
  dualDesk.add(itMon);

  // Mushroom lamps matching screenshot!
  const pinkLamp = createMushroomLamp(0xf49eb5);
  pinkLamp.position.set(-0.34, 1.0, 0.24);
  dualDesk.add(pinkLamp);

  const yelLamp = createMushroomLamp(0xf7d86b);
  yelLamp.position.set(0.34, 1.0, 0.24);
  dualDesk.add(yelLamp);

  const centerPlant = createPottedPlant(0.46, 0xfff5ec);
  centerPlant.position.set(0, 1.0, 0.05);
  dualDesk.add(centerPlant);

  const seoMug = createMug(0xf49eb3);
  seoMug.position.set(-1.12, 1.0, -0.22);
  dualDesk.add(seoMug);
  const itMug = createMug(0xf4cf5d);
  itMug.position.set(1.12, 1.0, -0.22);
  dualDesk.add(itMug);

  office.add(shadowOn(dualDesk));

  // Chairs behind dual desk
  const seoChair = createSwivelChair(0x9a8f88, 0x847a74);
  seoChair.position.set(-3.22, 0, 1.12);
  office.add(seoChair);

  const itChair = createSwivelChair(0x9a8f88, 0x847a74);
  itChair.position.set(-1.68, 0, 1.12);
  office.add(itChair);

  // ============= 6. CONTENT DESK (Mid Left by Window) =============
  const ctDesk = new THREE.Group();
  ctDesk.position.set(-4.75, 0, -1.25);
  const ctWood = new THREE.MeshStandardMaterial({ color: 0xdfb282, roughness: 0.58 });
  const ctTop = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.96), ctWood);
  ctTop.position.y = 0.88;
  ctDesk.add(ctTop);
  for (const [lx, lz] of [[-0.76, -0.38], [0.76, -0.38], [-0.76, 0.38], [0.76, 0.38]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.032, 0.88, 10), ctWood);
    leg.position.set(lx, 0.44, lz);
    ctDesk.add(leg);
  }
  const ctLap = createLaptop(0xd6d2ce, 0x3b4d63);
  ctLap.position.set(0, 0.92, 0.06);
  ctLap.rotation.y = Math.PI;
  ctDesk.add(ctLap);

  // Stacked pastel books
  [0xf6c94c, 0x99d08e, 0xf49eb5].forEach((col, i) => {
    const bk = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.07, 0.24),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.72 })
    );
    bk.position.set(-0.56, 0.955 + i * 0.072, 0.14);
    bk.rotation.y = (i - 1) * 0.08;
    ctDesk.add(bk);
  });
  const ctPlant = createPottedPlant(0.42);
  ctPlant.position.set(0.62, 0.92, -0.15);
  ctDesk.add(ctPlant);

  // Little cream file box on floor beside desk
  const fbox = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.56, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xf4ece2, roughness: 0.75 })
  );
  fbox.position.set(1.16, 0.28, 0.05);
  ctDesk.add(fbox);

  office.add(shadowOn(ctDesk));

  const ctChair = createSwivelChair(0xd4dce6, 0xb9c5d4);
  ctChair.position.set(-4.75, 0, -2.05);
  office.add(ctChair);

  // ============= 7. SOCIAL PINK CREATOR DESK (Mid Right by Window) =============
  const socDesk = new THREE.Group();
  socDesk.position.set(4.65, 0, -0.85);
  socDesk.rotation.y = -0.35;

  const socMat = new THREE.MeshStandardMaterial({ map: pinkRibTex, roughness: 0.58 });
  const sShape = new THREE.Shape();
  sShape.absarc(-0.55, 0, 0.46, Math.PI / 2, Math.PI * 1.5, false);
  sShape.absarc(0.55, 0, 0.46, -Math.PI / 2, Math.PI / 2, false);
  sShape.closePath();
  const sBodyGeo = new THREE.ExtrudeGeometry(sShape, { depth: 0.88, bevelEnabled: false });
  sBodyGeo.rotateX(Math.PI / 2);
  const sBody = new THREE.Mesh(sBodyGeo, socMat);
  sBody.position.y = 0.88;
  socDesk.add(sBody);
  const sTopGeo = new THREE.ExtrudeGeometry(sShape, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.03, bevelSegments: 2 });
  sTopGeo.rotateX(Math.PI / 2);
  const sTop = new THREE.Mesh(sTopGeo, ddTopMat);
  sTop.position.y = 0.96;
  socDesk.add(sTop);

  const socPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.2),
    new THREE.MeshStandardMaterial({ map: createNameplateTexture('SOCIAL', '#fff1f5', '#8e3b56'), roughness: 0.35 })
  );
  socPlate.position.set(0, 0.44, 0.47);
  socDesk.add(socPlate);

  const socLap = createLaptop(0xf4a9bc, 0xfce7f3);
  socLap.position.set(-0.1, 0.98, 0.05);
  socLap.rotation.y = Math.PI + 0.1;
  socDesk.add(socLap);

  // Glowing Ring Light!
  const rlStand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.028, 0.65, 10),
    new THREE.MeshStandardMaterial({ color: 0xf4eee6 })
  );
  rlStand.position.set(-0.46, 1.3, 0.16);
  socDesk.add(rlStand);
  const ringLight = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.032, 12, 28),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3d8, emissiveIntensity: 0.9, roughness: 0.2 })
  );
  ringLight.position.set(-0.46, 1.72, 0.16);
  ringLight.rotation.y = 0.4;
  socDesk.add(ringLight);

  // Cute pink flowers
  const vase = createPottedPlant(0.42, 0xfff0f4);
  vase.position.set(0.46, 0.98, 0.06);
  socDesk.add(vase);

  // Pink handbag on floor next to Social's chair
  const bag = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.26, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xf19cb2, roughness: 0.5 })
  );
  bag.position.set(-0.92, 0.13, -0.55);
  bag.rotation.y = 0.45;
  socDesk.add(bag);

  office.add(shadowOn(socDesk));

  const socChair = createSwivelChair(0xf2a9bc, 0xe793aa);
  socChair.position.set(3.98, 0, -0.35);
  socChair.rotation.y = 1.9;
  office.add(socChair);

  // ============= 8. CURVED CREAM SOFA & SAGE RUG (Front Right) =============
  const lounge = new THREE.Group();
  lounge.position.set(3.45, 0, 2.35);

  const rug = new THREE.Mesh(
    new THREE.CylinderGeometry(2.15, 2.15, 0.035, 42),
    new THREE.MeshStandardMaterial({ map: createRugTexture(), roughness: 0.95 })
  );
  rug.position.y = 0.018;
  rug.receiveShadow = true;
  lounge.add(rug);

  // Curved cream sectional sofa segments
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0xf3eadf, roughness: 0.88 });
  const arcCount = 12;
  const arcR = 1.48;
  for (let i = 0; i < arcCount; i++) {
    const a = -0.3 + (i / (arcCount - 1)) * 2.15;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.72), sofaMat);
    seat.position.set(Math.cos(a) * arcR, 0.25, -Math.sin(a) * arcR * 0.88);
    seat.rotation.y = a - Math.PI / 2;
    lounge.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.68, 0.24), sofaMat);
    back.position.set(Math.cos(a) * (arcR + 0.26), 0.56, -Math.sin(a) * (arcR + 0.26) * 0.88);
    back.rotation.y = a - Math.PI / 2;
    lounge.add(back);
  }
  // Pastel throw pillows
  const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.14), new THREE.MeshStandardMaterial({ color: 0xf5a6b8, roughness: 0.85 }));
  p1.position.set(-0.75, 0.58, -1.08);
  p1.rotation.set(0.25, 0.45, 0.1);
  lounge.add(p1);
  const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.14), new THREE.MeshStandardMaterial({ color: 0xf7d86b, roughness: 0.85 }));
  p2.position.set(1.25, 0.58, 0.16);
  p2.rotation.set(0.2, -0.5, -0.1);
  lounge.add(p2);

  // Round low coffee table
  const ctBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.38, 0.36, 20),
    new THREE.MeshStandardMaterial({ color: 0xc29368, roughness: 0.62 })
  );
  ctBase.position.set(-0.05, 0.2, 0.05);
  lounge.add(ctBase);
  const ctPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 0.07, 26),
    new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.42 })
  );
  ctPlate.position.set(-0.05, 0.4, 0.05);
  lounge.add(ctPlate);
  const tMug = createMug(0xf4a4b8);
  tMug.scale.setScalar(0.8);
  tMug.position.set(0.14, 0.435, 0.12);
  lounge.add(tMug);

  // Fluffy cloud floor cushion
  const cushion = new THREE.Group();
  cushion.position.set(-2.05, 0.12, 1.35);
  cushion.rotation.y = 0.55;
  const cMat = new THREE.MeshStandardMaterial({ color: 0xfff6ed, roughness: 0.96 });
  for (const [cx, cz, rx] of [[-0.4, 0, 0.45], [0, 0.08, 0.5], [0.42, 0, 0.45], [-0.22, -0.22, 0.36], [0.22, -0.22, 0.36]]) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(rx, 14, 12), cMat);
    puff.scale.set(1, 0.32, 0.85);
    puff.position.set(cx, 0, cz);
    cushion.add(puff);
  }
  const tinyPillow = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshStandardMaterial({ color: 0xfad3dc, roughness: 0.9 }));
  tinyPillow.scale.set(1.2, 0.45, 0.9);
  tinyPillow.position.set(-0.42, 0.15, -0.05);
  cushion.add(tinyPillow);
  lounge.add(cushion);

  office.add(shadowOn(lounge));

  // ============= 9. CORNER POTTED PLANTS & HANGING LAMPS =============
  const plantCoords = [
    [-6.1, -0.2, 1.05],
    [-6.2, 2.7, 1.1],
    [-2.4, -4.45, 0.78],
    [4.65, -4.35, 0.8],
    [5.85, 0.55, 1.05],
    [6.1, 2.8, 1.12]
  ];
  for (const [px, pz, sc] of plantCoords) {
    const pl = createPottedPlant(sc);
    pl.position.set(px, 0, pz);
    office.add(pl);
  }

  // 3 warm hanging pendant lamps matching screenshot
  const lampCoords = [[-4.85, 3.65, -2.3], [0, 3.95, -2.5], [4.95, 3.65, -2.0]];
  for (const [lx, ly, lz] of lampCoords) {
    const l = createHangingLamp();
    l.position.set(lx, ly, lz);
    office.add(l);
  }

  // ============= 10. SUNLIGHT DUST MOTES =============
  const dustCount = 120;
  const dustPos = new Float32Array(dustCount * 3);
  const dustSeeds = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 12;
    dustPos[i * 3 + 1] = 0.5 + Math.random() * 3.8;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 9;
    dustSeeds[i] = Math.random() * Math.PI * 2;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xfff6d6,
    size: 0.085,
    transparent: true,
    opacity: 0.55,
    depthWrite: false
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  office.add(dustPoints);

  scene.add(office);

  const updateDust = (t) => {
    const arr = dustGeo.attributes.position.array;
    for (let i = 0; i < dustCount; i++) {
      arr[i * 3 + 1] += Math.sin(t * 0.6 + dustSeeds[i]) * 0.0012;
      arr[i * 3] += Math.cos(t * 0.4 + dustSeeds[i]) * 0.0008;
    }
    dustGeo.attributes.position.needsUpdate = true;
  };

  return { office, dustPoints, updateDust };
}
