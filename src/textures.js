import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function createWoodFloorTexture() {
  const c = makeCanvas(1024, 1024);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d9ac7f';
  ctx.fillRect(0, 0, 1024, 1024);

  const rows = 16;
  const rowH = 1024 / rows;
  const cols = 4;
  const colW = 1024 / cols;

  // Deterministic pseudo-random
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW * 0.5) + (rand() - 0.5) * 40;
    for (let k = -1; k <= cols; k++) {
      const x = k * colW + offset;
      const y = r * rowH;
      const shade = Math.floor((rand() - 0.5) * 20);
      const red = Math.min(255, Math.max(0, 217 + shade));
      const grn = Math.min(255, Math.max(0, 171 + shade * 0.85));
      const blu = Math.min(255, Math.max(0, 125 + shade * 0.72));
      ctx.fillStyle = `rgb(${red},${grn},${blu})`;
      ctx.fillRect(x, y, colW - 2, rowH - 2);

      // Subtle wood grain fibers
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, colW - 2, rowH - 2);
      ctx.clip();
      for (let g = 0; g < 18; g++) {
        const gy = y + rand() * rowH;
        ctx.strokeStyle = rand() > 0.5 ? 'rgba(130,82,42,0.09)' : 'rgba(255,232,200,0.12)';
        ctx.lineWidth = 1 + rand() * 1.8;
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.bezierCurveTo(
          x + colW * 0.35, gy + (rand() - 0.5) * 6,
          x + colW * 0.7, gy + (rand() - 0.5) * 6,
          x + colW, gy
        );
        ctx.stroke();
      }
      ctx.restore();

      // Plank seams
      ctx.strokeStyle = 'rgba(128, 86, 48, 0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, colW, rowH);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 2.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createWoodRoughnessTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#b4b4b4';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(0, i * 32, 512, 30);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 2.2);
  return tex;
}

export function createRibbedTexture(baseHex = '#e698ad', darkHex = '#d17c94') {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 12) {
    const g = ctx.createLinearGradient(x, 0, x + 12, 0);
    g.addColorStop(0, darkHex);
    g.addColorStop(0.45, baseHex);
    g.addColorStop(0.85, baseHex);
    g.addColorStop(1, darkHex);
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 12, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createForestSkyTexture() {
  const c = makeCanvas(1024, 512);
  const ctx = c.getContext('2d');

  // Sunny blue sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, '#5bb5f2');
  sky.addColorStop(0.58, '#9fd9fb');
  sky.addColorStop(1, '#e8f6ff');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1024, 512);

  // Soft fluffy clouds
  const cloud = (cx, cy, s) => {
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    for (const [dx, dy, r] of [[-40, 8, 28], [-12, -10, 38], [22, -4, 34], [52, 10, 24]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  cloud(190, 120, 1.0);
  cloud(530, 95, 0.85);
  cloud(820, 130, 1.1);

  // Distant hills
  ctx.fillStyle = '#89c487';
  ctx.beginPath();
  ctx.moveTo(0, 512);
  ctx.quadraticCurveTo(260, 310, 540, 370);
  ctx.quadraticCurveTo(800, 300, 1024, 360);
  ctx.lineTo(1024, 512);
  ctx.closePath();
  ctx.fill();

  // Layered pine trees matching the cozy forest window look
  const treeColors = ['#4d8c4d', '#3e7c44', '#5ca055', '#346d3b'];
  for (let i = 0; i < 26; i++) {
    const x = i * 42 + (i % 3) * 8 - 10;
    const h = 155 + (i % 4) * 32;
    const w = 36 + (i % 3) * 11;
    ctx.fillStyle = treeColors[i % treeColors.length];
    ctx.beginPath();
    ctx.moveTo(x - w, 512);
    ctx.lineTo(x, 512 - h);
    ctx.lineTo(x + w, 512);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNameplateTexture(label, bg = '#fff7e8', textCol = '#473021') {
  const c = makeCanvas(256, 80);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c8a35a';
  ctx.fillRect(0, 0, 256, 80);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(8, 8, 240, 64, 14);
  ctx.fill();
  ctx.strokeStyle = '#a37b36';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = textCol;
  ctx.font = '800 36px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 42);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createClockTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7e5a42';
  ctx.lineWidth = 14;
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const x1 = 128 + Math.cos(a) * 90;
    const y1 = 128 + Math.sin(a) * 90;
    const x2 = 128 + Math.cos(a) * (i % 3 === 0 ? 74 : 82);
    const y2 = 128 + Math.sin(a) * (i % 3 === 0 ? 74 : 82);
    ctx.strokeStyle = '#5a3d2e';
    ctx.lineWidth = i % 3 === 0 ? 7 : 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Hands at ~09:20
  ctx.strokeStyle = '#3f2a20';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(84, 114);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(176, 152);
  ctx.stroke();

  ctx.fillStyle = '#e58e9f';
  ctx.beginPath();
  ctx.arc(128, 128, 10, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCorkboardTexture() {
  const c = makeCanvas(512, 320);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c49263';
  ctx.fillRect(0, 0, 512, 320);
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(90,52,24,0.14)' : 'rgba(255,220,180,0.14)';
    ctx.fillRect((i * 73) % 512, (i * 41) % 320, 4, 4);
  }
  const notes = [
    { x: 46, y: 38, w: 96, h: 96, col: '#ffe88a', rot: -0.05 },
    { x: 185, y: 46, w: 100, h: 92, col: '#ffb7c8', rot: 0.04 },
    { x: 335, y: 36, w: 112, h: 104, col: '#b8e8c8', rot: -0.03 },
    { x: 96, y: 168, w: 112, h: 92, col: '#d4ecff', rot: 0.05 },
    { x: 256, y: 172, w: 108, h: 96, col: '#ffe3a8', rot: -0.06 },
  ];
  for (const n of notes) {
    ctx.save();
    ctx.translate(n.x + n.w / 2, n.y + n.h / 2);
    ctx.rotate(n.rot);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(-n.w / 2 + 4, -n.h / 2 + 6, n.w, n.h);
    ctx.fillStyle = n.col;
    ctx.fillRect(-n.w / 2, -n.h / 2, n.w, n.h);
    // Tiny doodle lines
    ctx.strokeStyle = 'rgba(90,60,40,0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-n.w * 0.32, -10); ctx.lineTo(n.w * 0.3, -10);
    ctx.moveTo(-n.w * 0.32, 10); ctx.lineTo(n.w * 0.16, 10);
    ctx.stroke();
    // Pushpin
    ctx.fillStyle = '#e06678';
    ctx.beginPath();
    ctx.arc(0, -n.h / 2 + 12, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMonitorTexture(kind = 'seo') {
  const c = makeCanvas(256, 160);
  const ctx = c.getContext('2d');
  ctx.fillStyle = kind === 'it' ? '#1c2436' : '#f8fbff';
  ctx.fillRect(0, 0, 256, 160);

  if (kind === 'seo') {
    // Bar chart ascending
    ctx.fillStyle = '#e8f4ea';
    ctx.fillRect(14, 14, 228, 22);
    const bars = [42, 68, 56, 92, 108, 120];
    bars.forEach((h, i) => {
      ctx.fillStyle = i % 2 === 0 ? '#68b672' : '#96d49c';
      ctx.fillRect(28 + i * 34, 142 - h * 0.72, 22, h * 0.72);
    });
  } else {
    // Code editor lines
    const cols = ['#7dd3fc', '#f9a8d4', '#86efac', '#fde68a', '#c4b5fd'];
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = cols[i % cols.length];
      ctx.fillRect(20 + (i % 3) * 18, 20 + i * 16, 85 + ((i * 37) % 100), 8);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRugTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#b6d2b0';
  ctx.fillRect(0, 0, 512, 512);
  const rg = ctx.createRadialGradient(256, 256, 30, 256, 256, 260);
  rg.addColorStop(0, 'rgba(255,255,255,0.12)');
  rg.addColorStop(0.85, 'rgba(130,170,120,0.08)');
  rg.addColorStop(1, 'rgba(95,135,88,0.22)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven concentric texture
  for (let r = 20; r < 252; r += 12) {
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Create a live-updatable facial decal texture for a chibi bear!
 * Transparent background so it overlays cleanly on the rounded plush face.
 */
export function createBearFaceCanvas() {
  const c = makeCanvas(256, 192);
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const draw = ({ expression = 'calm', blink = false, cheekCol = '#f49cb2', hasGlasses = false }) => {
    ctx.clearRect(0, 0, 256, 192);

    // Rosy cheeks
    ctx.fillStyle = cheekCol;
    ctx.globalAlpha = expression === 'happy' || expression === 'cute' ? 0.68 : 0.48;
    ctx.beginPath();
    ctx.ellipse(58, 118, 28, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(198, 118, 28, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Eyes (unless hidden by Boss sunglasses)
    if (!hasGlasses) {
      ctx.strokeStyle = '#2d1c15';
      ctx.fillStyle = '#2d1c15';
      ctx.lineCap = 'round';
      ctx.lineWidth = 8;

      const drawSingleEye = (ex, ey) => {
        if (blink || expression === 'sleepy') {
          ctx.beginPath();
          ctx.arc(ex, ey + 2, 13, 0.2, Math.PI - 0.2);
          ctx.stroke();
        } else if (expression === 'happy' || expression === 'excited') {
          ctx.beginPath();
          ctx.arc(ex, ey + 8, 14, Math.PI + 0.3, -0.3);
          ctx.stroke();
        } else if (expression === 'surprised') {
          ctx.beginPath();
          ctx.arc(ex, ey, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(ex + 4, ey - 4, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#2d1c15';
        } else if (expression === 'focused') {
          ctx.beginPath();
          ctx.arc(ex, ey + 2, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(ex - 14, ey - 14);
          ctx.lineTo(ex + 12, ey - 10);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.ellipse(ex, ey, 11, 13, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ex + 3.5, ey - 4, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#2d1c15';
        }
      };

      drawSingleEye(86, 84);
      drawSingleEye(170, 84);
    }

    // Little dark nose
    ctx.fillStyle = '#3d271f';
    ctx.beginPath();
    ctx.ellipse(128, 108, 11, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mouth based on expression
    ctx.strokeStyle = '#3d271f';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    if (expression === 'happy' || expression === 'excited' || expression === 'cute') {
      ctx.fillStyle = '#b94158';
      ctx.beginPath();
      ctx.arc(128, 128, 17, 0.08, Math.PI - 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ff8ca2';
      ctx.beginPath();
      ctx.ellipse(128, 139, 10, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(111, 128);
      ctx.quadraticCurveTo(120, 134, 128, 122);
      ctx.quadraticCurveTo(136, 134, 145, 128);
      ctx.stroke();
    } else if (expression === 'surprised') {
      ctx.fillStyle = '#70343a';
      ctx.beginPath();
      ctx.ellipse(128, 134, 10, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (expression === 'sleepy') {
      ctx.beginPath();
      ctx.arc(128, 134, 7, 0, Math.PI * 2);
      ctx.stroke();
    } else if (expression === 'confused') {
      ctx.beginPath();
      ctx.moveTo(112, 132);
      ctx.bezierCurveTo(122, 122, 134, 142, 144, 130);
      ctx.stroke();
    } else {
      // Cute 'w' smile
      ctx.beginPath();
      ctx.moveTo(113, 124);
      ctx.quadraticCurveTo(120, 134, 128, 122);
      ctx.quadraticCurveTo(136, 134, 143, 124);
      ctx.stroke();
    }

    tex.needsUpdate = true;
  };

  draw({});
  return { texture: tex, draw };
}
