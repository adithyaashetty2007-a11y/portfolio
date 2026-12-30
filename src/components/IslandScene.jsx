import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createHomeInterior } from './homeInterior3D.js';
import { createFriendHome } from './friendHome3D.js';
import { createSupermarket3D } from './supermarket3D.js';

export const ROOFTOP_VIEWS = {
  home: {
    pos: new THREE.Vector3(-4.2, 5.2, 13.4),
    target: new THREE.Vector3(-0.6, 1.45, -0.2),
  },
  projects: {
    pos: new THREE.Vector3(-4.8, 4.0, 6.2),
    target: new THREE.Vector3(0.3, 1.3, -0.3),
  },
  skills: {
    pos: new THREE.Vector3(-8.8, 4.2, 7.2),
    target: new THREE.Vector3(-1.4, 1.2, -0.3),
  },
  journey: {
    pos: new THREE.Vector3(7.0, 4.4, 8.6),
    target: new THREE.Vector3(0.9, 1.45, -0.3),
  },
  certs: {
    pos: new THREE.Vector3(6.6, 4.8, -5.8),
    target: new THREE.Vector3(1.1, 1.4, 0.4),
  },
  contact: {
    pos: new THREE.Vector3(-4.4, 3.8, 9.6),
    target: new THREE.Vector3(-1.0, 1.25, 2.2),
  },
};

function lambert(color, opts = {}) {
  return new THREE.MeshLambertMaterial({ color, flatShading: true, ...opts });
}

function addShadowBlob(parent, rx, rz, y = 0.03, opacity = 0.28) {
  const geo = new THREE.CircleGeometry(1, 12);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x070a12,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const m = new THREE.Mesh(geo, mat);
  m.scale.set(rx, 1, rz);
  m.position.y = y;
  parent.add(m);
  return m;
}

function makeSignTexture(text, bg, fg, glowColor, width = 512, height = 160, fontSize = 84) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = glowColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, width - 20, height - 20);

  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 22;
  ctx.fillStyle = fg;
  ctx.font = `700 ${fontSize}px "Space Grotesk", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, width / 2, height / 2 + 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCodeScreenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0c1424';
  ctx.fillRect(0, 0, 256, 160);
  [
    [16, 24, 92, '#38bdf8'],
    [28, 44, 150, '#a78bfa'],
    [28, 62, 118, '#34d399'],
    [40, 80, 164, '#fbbf24'],
    [40, 98, 128, '#f472b6'],
    [28, 116, 86, '#38bdf8'],
    [16, 134, 62, '#94a3b8'],
  ].forEach(([x, y, w, c]) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, 7);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAdithyaFaceTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#b47d54';
  ctx.fillRect(0, 0, 256, 256);

  const blush = (cx, cy) => {
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 28);
    g.addColorStop(0, 'rgba(220, 118, 92, 0.36)');
    g.addColorStop(1, 'rgba(220, 118, 92, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();
  };
  blush(74, 154);
  blush(182, 154);

  ctx.strokeStyle = '#1b1615';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(68, 108);
  ctx.quadraticCurveTo(90, 96, 110, 106);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(146, 106);
  ctx.quadraticCurveTo(166, 96, 188, 108);
  ctx.stroke();

  [90, 166].forEach((ex) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ex, 130, 16, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1512';
    ctx.beginPath();
    ctx.arc(ex, 130, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 4, 126, 3.6, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#5c2620';
  ctx.beginPath();
  ctx.moveTo(88, 168);
  ctx.quadraticCurveTo(128, 222, 168, 168);
  ctx.quadraticCurveTo(128, 180, 88, 168);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(94, 170);
  ctx.quadraticCurveTo(128, 198, 162, 170);
  ctx.quadraticCurveTo(128, 179, 94, 170);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawSpeechBubble(canvas, text, strokeHex = 'rgba(56, 189, 248, 0.6)') {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const x = 18;
  const y = 14;
  const bw = w - 36;
  const bh = h - 54;
  const r = 34;

  ctx.shadowColor = 'rgba(8, 12, 24, 0.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + bw - r, y);
  ctx.quadraticCurveTo(x + bw, y, x + bw, y + r);
  ctx.lineTo(x + bw, y + bh - r);
  ctx.quadraticCurveTo(x + bw, y + bh, x + bw - r, y + bh);
  ctx.lineTo(w / 2 + 20, y + bh);
  ctx.lineTo(w / 2, y + bh + 28);
  ctx.lineTo(w / 2 - 18, y + bh);
  ctx.lineTo(x + r, y + bh);
  ctx.quadraticCurveTo(x, y + bh, x, y + bh - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = strokeHex;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 36px "DM Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, y + bh / 2 + 2);
}

function createCodingCat() {
  const cat = new THREE.Group();
  addShadowBlob(cat, 0.42, 0.36, 0.02, 0.28);

  const fur = lambert(0x9f7f60);
  const stripe = lambert(0x523c2a);
  const cream = lambert(0xe7d6be);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.6), fur);
  body.position.y = 0.2;
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.08), cream);
  chest.position.set(0, 0.2, 0.3);
  cat.add(body, chest);

  [-0.14, 0.04].forEach((sz) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.09), stripe);
    s.position.set(0, 0.36, sz);
    cat.add(s);
  });

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.34), fur);
  head.position.set(0, 0.48, 0.24);
  cat.add(head);

  [-0.12, 0.12].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.18, 4), fur);
    ear.position.set(ex, 0.7, 0.22);
    ear.rotation.y = Math.PI / 4;
    const innerEar = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 4), lambert(0xf4a9a8));
    innerEar.position.set(ex, 0.68, 0.26);
    innerEar.rotation.y = Math.PI / 4;
    cat.add(ear, innerEar);
  });

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  [-0.095, 0.095].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 0.03), eyeMat);
    eye.position.set(ex, 0.5, 0.415);
    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.055, 0.035), lambert(0x0f172a));
    pupil.position.set(ex, 0.5, 0.418);
    cat.add(eye, pupil);
  });
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.03), lambert(0xf472b6));
  nose.position.set(0, 0.43, 0.415);
  cat.add(nose);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.25, -0.3);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.48, 6), fur);
  tail.position.set(0, 0.2, -0.06);
  tail.rotation.x = -0.35;
  tailPivot.add(tail);
  cat.add(tailPivot);

  const bCanvas = document.createElement('canvas');
  bCanvas.width = 440;
  bCanvas.height = 148;
  drawSpeechBubble(bCanvas, 'Meow! Ship it 🐾', 'rgba(244, 114, 182, 0.65)');
  const bTex = new THREE.CanvasTexture(bCanvas);
  bTex.colorSpace = THREE.SRGBColorSpace;
  const bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: bTex, transparent: true, depthTest: false }));
  bubble.position.set(0, 1.25, 0.15);
  bubble.scale.set(1.75, 0.58, 1);
  bubble.visible = false;
  bubble.renderOrder = 11;
  cat.add(bubble);

  return { cat, tailPivot, head, bubble };
}

function createAdithyaCharacter() {
  const guy = new THREE.Group();
  addShadowBlob(guy, 0.44, 0.44, 0.02, 0.3);

  const skinMat = lambert(0xb47d54);
  const shirtMat = lambert(0xcde0f5); // Iconic light powder-blue shirt
  const pantsMat = lambert(0x1b2028);
  const shoeMat = lambert(0x6b4423);
  const hairMat = lambert(0x191618);
  const lanyardMat = lambert(0x172235);

  // Pivoted legs for lively walking stride!
  const legPivots = [];
  [-0.11, 0.11].forEach((lx) => {
    const lp = new THREE.Group();
    lp.position.set(lx, 0.52, 0);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.48, 7), pantsMat);
    leg.position.y = -0.23;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.22), shoeMat);
    foot.position.set(0, -0.47, 0.04);
    lp.add(leg, foot);
    guy.add(lp);
    legPivots.push(lp);
  });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.24), shirtMat);
  torso.position.y = 0.76;
  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.48, 0.02), lambert(0xbad2ec));
  placket.position.set(0, 0.76, 0.125);
  guy.add(torso, placket);

  [-0.09, 0.09].forEach((cx, i) => {
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.08), lambert(0xdceaf9));
    collar.position.set(cx, 1.01, 0.09);
    collar.rotation.z = i === 0 ? -0.35 : 0.35;
    guy.add(collar);
  });

  // Navy lanyard + ID card
  [-0.075, 0.075].forEach((sx, i) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.36, 0.02), lanyardMat);
    strap.position.set(sx, 0.84, 0.13);
    strap.rotation.z = i === 0 ? 0.34 : -0.34;
    guy.add(strap);
  });
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.02), lambert(0xffffff));
  badge.position.set(0, 0.62, 0.135);
  guy.add(badge);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.12, 8), skinMat);
  neck.position.y = 1.06;
  guy.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 1.32;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), skinMat);
  head.scale.set(0.96, 1.05, 0.94);
  headGroup.add(head);

  const faceTex = createAdithyaFaceTexture();
  const facePlate = new THREE.Mesh(
    new THREE.SphereGeometry(0.274, 16, 14, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.2, Math.PI * 0.6),
    new THREE.MeshBasicMaterial({ map: faceTex })
  );
  facePlate.rotation.y = -Math.PI / 2;
  facePlate.scale.set(0.96, 1.05, 0.94);
  headGroup.add(facePlate);

  [-0.25, 0.25].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), skinMat);
    ear.position.set(ex, -0.02, -0.01);
    headGroup.add(ear);
  });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 7, 7), lambert(0xa66f48));
  nose.position.set(0, -0.02, 0.255);
  headGroup.add(nose);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.position.set(0, 0.03, -0.03);
  headGroup.add(hairCap);
  [
    [0.0, 0.26, 0.06, 0.14],
    [-0.12, 0.24, 0.1, 0.13],
    [0.12, 0.24, 0.1, 0.13],
    [-0.19, 0.19, 0.14, 0.1],
    [0.18, 0.19, 0.13, 0.105],
    [-0.06, 0.27, 0.17, 0.1],
    [0.07, 0.27, 0.17, 0.1],
    [-0.22, 0.12, 0.0, 0.11],
    [0.22, 0.12, 0.0, 0.11],
    [-0.14, 0.16, -0.18, 0.14],
    [0.14, 0.16, -0.18, 0.14],
    [0.0, 0.22, -0.16, 0.15],
  ].forEach(([x, y, z, r]) => {
    const t = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), hairMat);
    t.position.set(x, y, z);
    headGroup.add(t);
  });
  guy.add(headGroup);

  // Left arm holding steaming mug (pivoted)
  const lArmPivot = new THREE.Group();
  lArmPivot.position.set(-0.26, 0.94, 0.02);
  const lSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.36, 6), shirtMat);
  lSleeve.position.set(-0.03, -0.16, 0.06);
  lSleeve.rotation.set(-0.55, 0, 0.22);
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 7, 7), skinMat);
  lHand.position.set(-0.08, -0.29, 0.18);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.18, 8), lambert(0xfaf6ec));
  mug.position.set(-0.08, -0.26, 0.23);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.075, 8), lambert(0x4b2e19));
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.set(-0.08, -0.168, 0.23);
  lArmPivot.add(lSleeve, lHand, mug, coffee);
  guy.add(lArmPivot);

  // Right waving arm
  const armPivot = new THREE.Group();
  armPivot.position.set(0.24, 0.94, 0.02);
  const rSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.068, 0.38, 7), shirtMat);
  rSleeve.position.y = 0.16;
  const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.05), skinMat);
  rHand.position.set(0, 0.39, 0);
  const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.065, 0.04), skinMat);
  thumb.position.set(-0.065, 0.37, 0);
  thumb.rotation.z = 0.55;
  armPivot.add(rSleeve, rHand, thumb);
  guy.add(armPivot);

  const greetings = [
    'Hi! Welcome to my home! 👋',
    'Use WASD to walk! 🎮',
    'Collect all 6 gems!',
    'Press E near props!',
  ];
  const bubbleCanvas = document.createElement('canvas');
  bubbleCanvas.width = 560;
  bubbleCanvas.height = 172;
  drawSpeechBubble(bubbleCanvas, greetings[0]);
  const bubbleTex = new THREE.CanvasTexture(bubbleCanvas);
  bubbleTex.colorSpace = THREE.SRGBColorSpace;
  const bubble = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: bubbleTex, transparent: true, depthTest: false })
  );
  bubble.position.set(0, 2.52, 0.05);
  bubble.scale.set(2.05, 0.64, 1);
  bubble.visible = false;
  bubble.renderOrder = 10;
  guy.add(bubble);

  let greetIdx = 0;
  const setGreeting = (text) => {
    drawSpeechBubble(bubbleCanvas, text);
    bubbleTex.needsUpdate = true;
  };
  const cycleGreeting = () => {
    greetIdx = (greetIdx + 1) % greetings.length;
    setGreeting(greetings[greetIdx]);
  };

  guy.scale.setScalar(1.24);
  return { guy, armPivot, lArmPivot, legPivots, headGroup, bubble, cycleGreeting, setGreeting };
}

function createNeighborHouse({
  x,
  y,
  z,
  rotY = 0,
  w = 3.2,
  h = 2.6,
  d = 2.7,
  wallHex = 0xe9d8c6,
  roofHex = 0xb4533c,
  doorHex = 0x5c3b28,
  hasTree = false,
  hasLamp = true,
  twoStory = false,
}) {
  const g = new THREE.Group();
  const baseW = w + 2.8;
  const baseD = d + 2.6;

  // Floating neighborhood terrace island
  const terrace = new THREE.Mesh(
    new THREE.BoxGeometry(baseW, 0.65, baseD),
    lambert(0x47526b)
  );
  terrace.position.y = -0.32;
  const under = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(baseW, baseD) * 0.56, 2.5, 6),
    lambert(0x283047)
  );
  under.rotation.x = Math.PI;
  under.position.y = -1.85;
  g.add(terrace, under);

  const lawn = new THREE.Mesh(
    new THREE.BoxGeometry(baseW - 0.35, 0.08, baseD - 0.35),
    lambert(0x526078)
  );
  lawn.position.y = 0.02;
  g.add(lawn);

  // House body
  const wallH = twoStory ? h * 1.48 : h;
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), lambert(wallHex));
  body.position.set(0, wallH / 2 + 0.05, -0.35);
  g.add(body);

  // Sloped pitched roof (4-sided pyramid stretched cleanly)
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(w, d) * 0.78, 1.35, 4),
    lambert(roofHex)
  );
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(w / Math.max(w, d) * 1.08, 1, d / Math.max(w, d) * 1.08);
  roof.position.set(0, wallH + 0.7, -0.35);
  g.add(roof);

  // Chimney
  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.9, 0.42), lambert(0x5b5563));
  chim.position.set(w * 0.25, wallH + 0.85, -d * 0.25 - 0.35);
  g.add(chim);

  // Glowing front door
  const doorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 1.32, 0.08),
    lambert(0x27202a)
  );
  doorFrame.position.set(-w * 0.18, 0.7, d / 2 - 0.31);
  const doorPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 1.18, 0.06),
    lambert(doorHex)
  );
  doorPanel.position.set(-w * 0.18, 0.66, d / 2 - 0.28);
  const porchStep = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.1, 0.62),
    lambert(0x64748b)
  );
  porchStep.position.set(-w * 0.18, 0.09, d / 2 - 0.02);
  g.add(doorFrame, doorPanel, porchStep);

  // Warm glowing windows (zero extra PointLights!)
  const winMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
  const winBlueMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
  const frontWin = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.66, 0.06), winMat);
  frontWin.position.set(w * 0.22, 1.32, d / 2 - 0.31);
  g.add(frontWin);

  if (twoStory) {
    [-w * 0.24, w * 0.24].forEach((wx, idx) => {
      const upWin = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.62, 0.06),
        idx === 0 ? winMat : winBlueMat
      );
      upWin.position.set(wx, wallH * 0.74, d / 2 - 0.31);
      g.add(upWin);
    });
  }

  // Side windows
  [-w / 2 - 0.02, w / 2 + 0.02].forEach((sx) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.7), winMat);
    sw.position.set(sx, 1.32, -0.35);
    g.add(sw);
  });

  if (hasTree) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.8, 6), lambert(0x6b4423));
    trunk.position.set(baseW * 0.34, 0.45, baseD * 0.24);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.56, 0), lambert(0x2f7a58));
    crown.position.set(baseW * 0.34, 1.12, baseD * 0.24);
    crown.scale.y = 1.2;
    g.add(trunk, crown);
  }

  if (hasLamp) {
    const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 1.55, 6), lambert(0x334155));
    lp.position.set(-baseW * 0.34, 0.82, baseD * 0.28);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 7, 7),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    bulb.position.set(-baseW * 0.34, 1.64, baseD * 0.28);
    g.add(lp, bulb);
  }

  g.position.set(x, y, z);
  g.rotation.y = rotY;
  return g;
}

function createVisitor({ shirtHex, hairHex = 0x1f191d, skinHex = 0xc69068, msg = 'Nice setup! ☕', prop = 'cup' }) {
  const v = new THREE.Group();
  addShadowBlob(v, 0.34, 0.34, 0.02, 0.24);

  const skinMat = lambert(skinHex);
  const shirtMat = lambert(shirtHex);
  const pantsMat = lambert(0x242c3b);

  const legL = new THREE.Group();
  legL.position.set(-0.085, 0.4, 0);
  const ll = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.4, 0.12), pantsMat);
  ll.position.y = -0.2;
  legL.add(ll);
  const legR = legL.clone();
  legR.position.x = 0.085;
  v.add(legL, legR);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.2), shirtMat);
  body.position.y = 0.62;
  v.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), skinMat);
  head.position.y = 1.03;
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 9, 7, 0, Math.PI * 2, 0, Math.PI * 0.56),
    lambert(hairHex)
  );
  hair.position.set(0, 1.06, -0.02);
  v.add(head, hair);

  if (prop === 'cup') {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.12, 6), lambert(0xfaf6ec));
    cup.position.set(0.22, 0.58, 0.12);
    v.add(cup);
  } else if (prop === 'bag') {
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.08), lambert(0xf59e0b));
    bag.position.set(-0.24, 0.46, 0.04);
    v.add(bag);
  }

  const bCanvas = document.createElement('canvas');
  bCanvas.width = 420;
  bCanvas.height = 138;
  drawSpeechBubble(bCanvas, msg, 'rgba(253, 230, 138, 0.72)');
  const bTex = new THREE.CanvasTexture(bCanvas);
  bTex.colorSpace = THREE.SRGBColorSpace;
  const bubble = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: bTex, transparent: true, depthTest: false })
  );
  bubble.position.set(0, 1.72, 0);
  bubble.scale.set(1.55, 0.5, 1);
  bubble.visible = false;
  bubble.renderOrder = 10;
  v.add(bubble);

  v.scale.setScalar(1.06);
  return { group: v, legL, legR, bubble, hopY: 0, hopVel: 0, bubbleTimer: 0 };
}

function addGlowRing(parent, radius, colorHex, y = 0.04) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius, radius + 0.14, 20),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = y;
  parent.add(ring);
  return ring;
}

export default function IslandScene({
  section,
  playMode,
  completedModules,
  fireworksActive,
  theme,
  rainOn,
  lowPower,
  modalOpen,
  onFallback,
  onPropClick,
  onWorldInteract,
  onZoneChange,
  onNearChange,
  onGemCollect,
  onAllGems,
  onCatPet,
  onCustomerClick,
  onJump,
  onFirework,
  onAvatarClick,
  onIndoorAction,
  indoorRoom = null,
  isSleeping = false,
  sleepyReady = false,
  sleepyTrigger = 0,
  wakeTrigger = 0,
  interactTrigger,
  knockTrigger,
  teleportTarget,
  touchMoveRef,
  touchJumpTrigger,
  resetGemsKey,
  initialCollectedGems = [],
}) {
  const mountRef = useRef(null);
  const stateRef = useRef({
    section,
    playMode,
    completedModules,
    fireworksActive,
    theme,
    rainOn,
    lowPower,
    modalOpen,
    indoorRoom,
    isSleeping,
    sleepyReady,
    onPropClick,
    onWorldInteract,
    onZoneChange,
    onNearChange,
    onGemCollect,
    onAllGems,
    onCatPet,
    onCustomerClick,
    onJump,
    onFirework,
    onAvatarClick,
    onIndoorAction,
  });
  stateRef.current = {
    section,
    playMode,
    completedModules,
    fireworksActive,
    theme,
    rainOn,
    lowPower,
    modalOpen,
    indoorRoom,
    isSleeping,
    sleepyReady,
    onPropClick,
    onWorldInteract,
    onZoneChange,
    onNearChange,
    onGemCollect,
    onAllGems,
    onCatPet,
    onCustomerClick,
    onJump,
    onFirework,
    onAvatarClick,
    onIndoorAction,
  };
  const interactRef = useRef(0);
  const knockRef = useRef(0);
  const sleepyRef = useRef(0);
  const wakeRef = useRef(0);
  const teleportRef = useRef(null);
  const jumpRef = useRef(0);
  const resetGemsRef = useRef(0);

  useEffect(() => {
    if (resetGemsKey > 0) resetGemsRef.current = 1;
  }, [resetGemsKey]);

  useEffect(() => {
    if (interactTrigger > 0) interactRef.current = 1;
  }, [interactTrigger]);

  useEffect(() => {
    if (knockTrigger > 0) knockRef.current = 1;
  }, [knockTrigger]);

  useEffect(() => {
    if (sleepyTrigger > 0) sleepyRef.current = 1;
  }, [sleepyTrigger]);

  useEffect(() => {
    if (wakeTrigger > 0) wakeRef.current = 1;
  }, [wakeTrigger]);

  useEffect(() => {
    if (teleportTarget?.seq > 0) teleportRef.current = teleportTarget.target;
  }, [teleportTarget]);

  useEffect(() => {
    if (touchJumpTrigger > 0) jumpRef.current = 1;
  }, [touchJumpTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'default',
        stencil: false,
        preserveDrawingBuffer: false,
      });
    } catch {
      onFallback?.();
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmall = window.innerWidth < 768;
    let adaptiveCap = stateRef.current.lowPower ? 0.85 : isSmall ? 1.0 : 1.25;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, adaptiveCap));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e) => {
      e.preventDefault();
      onFallback?.();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const skyMorning = new THREE.Color(0x9fd3f5);
    const skyDay = new THREE.Color(0x4dc3f7);
    const skyNight = new THREE.Color(0x11172b);
    const skyDusk = new THREE.Color(0x5c5066);
    const initSky =
      stateRef.current.theme === 'morning'
        ? skyMorning
        : stateRef.current.theme === 'day'
        ? skyDay
        : stateRef.current.theme === 'dusk'
        ? skyDusk
        : skyNight;
    scene.background = initSky.clone();
    scene.fog = new THREE.FogExp2(
      initSky.getHex(),
      stateRef.current.theme === 'day' ? 0.008 : stateRef.current.theme === 'morning' ? 0.011 : 0.017
    );

    const camera = new THREE.PerspectiveCamera(
      43,
      container.clientWidth / container.clientHeight,
      0.5,
      190
    );
    camera.position.copy(ROOFTOP_VIEWS.home.pos);
    const currentLook = ROOFTOP_VIEWS.home.target.clone();
    camera.lookAt(currentLook);

    const hemi = new THREE.HemisphereLight(0xc7d2fe, 0x303652, 1.15);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xfef08a, 1.05);
    keyLight.position.set(16, 22, 16);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
    rimLight.position.set(-16, 10, -14);
    scene.add(rimLight);

    // ─── FLOATING ROOFTOP BASE (brightened so it pops crisply!) ───
    const rooftop = new THREE.Group();
    const slab = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.0, 9.2), lambert(0x4a536b));
    slab.position.y = -0.5;
    rooftop.add(slab);

    // Glowing neon cyan perimeter trim around rooftop edge!
    const trimEdge = new THREE.Mesh(
      new THREE.BoxGeometry(11.56, 0.1, 9.36),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
    );
    trimEdge.position.y = -0.02;
    rooftop.add(trimEdge);

    const under = new THREE.Mesh(new THREE.ConeGeometry(7.1, 3.9, 8), lambert(0x2d354c));
    under.rotation.x = Math.PI;
    under.rotation.y = Math.PI / 8;
    under.scale.set(1.05, 1, 0.85);
    under.position.y = -2.9;
    rooftop.add(under);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.08, 8.6), lambert(0x55607a));
    deck.position.y = 0.02;
    rooftop.add(deck);

    // Parapet walls
    const wallMat = lambert(0x3c455c);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.75, 0.42), wallMat);
    backWall.position.set(0, 0.38, -4.4);
    // Split left & right parapet walls leaving clean walkway gates to the bridges (z: 1.0..3.0)
    const leftWallBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.75, 5.45), wallMat);
    leftWallBack.position.set(-5.5, 0.38, -1.7);
    const leftWallFront = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.75, 1.55), wallMat);
    leftWallFront.position.set(-5.5, 0.38, 3.82);
    const rightWallBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.75, 5.45), wallMat);
    rightWallBack.position.set(5.5, 0.38, -1.7);
    const rightWallFront = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.75, 1.55), wallMat);
    rightWallFront.position.set(5.5, 0.38, 3.82);
    rooftop.add(backWall, leftWallBack, leftWallFront, rightWallBack, rightWallFront);

    // Glowing bridge gate lanterns on east & west exits
    [
      [-5.5, 1.02, 0xfbbf24],
      [-5.5, 3.0, 0xfbbf24],
      [5.5, 1.02, 0x38bdf8],
      [5.5, 3.0, 0x38bdf8],
    ].forEach(([gx, gz, hex]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.25, 6), lambert(0x334155));
      post.position.set(gx, 0.65, gz);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 7), new THREE.MeshBasicMaterial({ color: hex }));
      orb.position.set(gx, 1.35, gz);
      rooftop.add(post, orb);
    });

    // Helper for cozy lit wooden sky-bridges
    const addBridge = (cx, accentHex) => {
      const b = new THREE.Group();
      const plankDeck = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.16, 1.96), lambert(0x8c5f3d));
      plankDeck.position.set(cx, -0.02, 2.0);
      b.add(plankDeck);
      for (let i = -2; i <= 2; i++) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 1.88), lambert(0x6e472b));
        strip.position.set(cx + i * 0.62, 0.06, 2.0);
        b.add(strip);
      }
      [1.06, 2.94].forEach((rz) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 0.08), lambert(0x475569));
        rail.position.set(cx, 0.52, rz);
        const stripGlow = new THREE.Mesh(
          new THREE.BoxGeometry(3.0, 0.04, 0.04),
          new THREE.MeshBasicMaterial({ color: accentHex })
        );
        stripGlow.position.set(cx, 0.08, rz);
        b.add(rail, stripGlow);
      });
      rooftop.add(b);
    };
    addBridge(-7.0, 0xfbbf24);
    addBridge(7.0, 0x38bdf8);

    // ─── WEST TERRACE: FRIEND'S HOME (Knock Door, PlayStation, TV, Meals!) ───
    const westTerrace = new THREE.Group();
    const wSlab = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.0, 5.9), lambert(0x4a536b));
    wSlab.position.set(-11.5, -0.5, 2.0);
    const wDeck = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.08, 5.6), lambert(0x55627b));
    wDeck.position.set(-11.5, 0.02, 2.0);
    const wTrim = new THREE.Mesh(
      new THREE.BoxGeometry(6.32, 0.09, 6.02),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.68 })
    );
    wTrim.position.set(-11.5, -0.02, 2.0);
    const wUnder = new THREE.Mesh(new THREE.ConeGeometry(4.0, 2.8, 6), lambert(0x283047));
    wUnder.rotation.x = Math.PI;
    wUnder.position.set(-11.5, -2.3, 2.0);
    westTerrace.add(wSlab, wDeck, wTrim, wUnder);

    const neighborHomeGroup = new THREE.Group();
    const nhBody = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.85, 4.1), lambert(0xf2e2cf));
    nhBody.position.set(-12.85, 1.48, 2.0);
    const nhRoof = new THREE.Mesh(new THREE.ConeGeometry(2.95, 1.45, 4), lambert(0xb4533c));
    nhRoof.rotation.y = Math.PI / 4;
    nhRoof.scale.set(0.95, 1, 1.38);
    nhRoof.position.set(-12.85, 3.6, 2.0);
    const nhChim = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.0, 0.45), lambert(0x57534e));
    nhChim.position.set(-13.3, 3.8, 0.8);
    const nhWinFront = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.82, 1.05),
      new THREE.MeshBasicMaterial({ color: 0xfde68a })
    );
    nhWinFront.position.set(-11.49, 1.55, 0.88);
    const nhWinSide = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.78, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xbae6fd })
    );
    nhWinSide.position.set(-12.85, 1.58, 4.06);
    const nhDoorIn = new THREE.Mesh(
      new THREE.PlaneGeometry(0.96, 1.72),
      new THREE.MeshBasicMaterial({ color: 0xffedd5 })
    );
    nhDoorIn.rotation.y = Math.PI / 2;
    nhDoorIn.position.set(-11.49, 0.94, 2.25);

    const nhDoorPivot = new THREE.Group();
    nhDoorPivot.position.set(-11.46, 0.94, 1.78);
    const nhDoorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.72, 0.95), lambert(0x7c3f24));
    nhDoorLeaf.position.z = 0.475;
    const nhKnob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), lambert(0xfbbf24));
    nhKnob.position.set(0.07, -0.05, 0.82);
    nhDoorPivot.add(nhDoorLeaf, nhKnob);

    const nhMat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 1.15), lambert(0x16a34a));
    nhMat.position.set(-11.05, 0.08, 2.25);
    // Single elevated FRIEND'S HOME signboard mounted cleanly above roof peak (zero clipping/overlap!)
    const nhSignTex = makeSignTexture("FRIEND'S HOME", '#1e1b2e', '#fde68a', '#fbbf24', 560, 140, 48);
    const nhSignGroup = new THREE.Group();
    const nhSignBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.65, 0.62, 0.14),
      new THREE.MeshBasicMaterial({ map: nhSignTex })
    );
    nhSignBoard.position.y = 4.68;
    const nhPostL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 0.08), lambert(0x334155));
    nhPostL.position.set(-0.92, 3.92, 0);
    const nhPostR = nhPostL.clone();
    nhPostR.position.x = 0.92;
    nhSignGroup.add(nhSignBoard, nhPostL, nhPostR);
    nhSignGroup.position.set(-12.85, 0, 2.0);
    nhSignGroup.rotation.y = 0.48;
    const nhRing = addGlowRing(westTerrace, 0.92, 0xfbbf24, 0.08);
    nhRing.position.set(-10.55, 0.08, 2.25);
    neighborHomeGroup.add(nhBody, nhRoof, nhChim, nhWinFront, nhWinSide, nhDoorIn, nhDoorPivot, nhMat, nhSignGroup);
    westTerrace.add(neighborHomeGroup);
    // Plant on west terrace
    const wPot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.36, 7), lambert(0xb45309));
    wPot.position.set(-9.4, 0.24, 0.05);
    const wTree = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), lambert(0x2f7a58));
    wTree.position.set(-9.4, 0.72, 0.05);
    westTerrace.add(wPot, wTree);
    rooftop.add(westTerrace);

    // ─── EAST TERRACE: 24/7 MINI SUPERMARKET + FETCH BOX JUICE STATION ───
    const eastTerrace = new THREE.Group();
    const eSlab = new THREE.Mesh(new THREE.BoxGeometry(6.3, 1.0, 5.9), lambert(0x4a536b));
    eSlab.position.set(11.55, -0.5, 2.0);
    const eDeck = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.08, 5.6), lambert(0x55627b));
    eDeck.position.set(11.55, 0.02, 2.0);
    const eTrim = new THREE.Mesh(
      new THREE.BoxGeometry(6.42, 0.09, 6.02),
      new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.68 })
    );
    eTrim.position.set(11.55, -0.02, 2.0);
    const eUnder = new THREE.Mesh(new THREE.ConeGeometry(4.1, 2.8, 6), lambert(0x283047));
    eUnder.rotation.x = Math.PI;
    eUnder.position.set(11.55, -2.3, 2.0);
    eastTerrace.add(eSlab, eDeck, eTrim, eUnder);

    const marketGroup = new THREE.Group();
    const mBody = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.85, 4.15), lambert(0xe2e8f0));
    mBody.position.set(13.0, 1.48, 2.15);
    const mRoof = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.24, 4.55), lambert(0x1e293b));
    mRoof.position.set(12.95, 2.98, 2.15);
    // Glowing storefront glass showing snack shelf stripes (Lays yellow/blue + chocolates!)
    const mGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.65, 3.25),
      new THREE.MeshBasicMaterial({ color: 0xfff7ed })
    );
    mGlass.position.set(11.64, 1.15, 2.15);
    const shelfColors = [0xfacc15, 0x38bdf8, 0xa855f7, 0x92400e];
    shelfColors.forEach((hex, idx) => {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.26, 0.62),
        new THREE.MeshBasicMaterial({ color: hex })
      );
      strip.position.set(11.62, idx % 2 === 0 ? 1.45 : 0.92, 1.0 + idx * 0.72);
      marketGroup.add(strip);
    });
    // Striped orange & white supermarket awning
    for (let i = 0; i < 6; i++) {
      const awn = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.14, 0.72),
        lambert(i % 2 === 0 ? 0xf97316 : 0xffffff)
      );
      awn.position.set(11.35, 2.26, 0.35 + i * 0.72);
      awn.rotation.z = 0.28;
      marketGroup.add(awn);
    }
    const martTex = makeSignTexture('24/7 MART', '#0f172a', '#fed7aa', '#fb923c', 512, 140, 74);
    const martSignSide = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.68, 2.55),
      new THREE.MeshBasicMaterial({ map: martTex })
    );
    martSignSide.position.set(11.55, 3.45, 2.15);
    const martSignFront = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 0.62, 0.14),
      new THREE.MeshBasicMaterial({ map: martTex })
    );
    martSignFront.position.set(12.85, 3.42, 4.35);
    const marketRing = addGlowRing(eastTerrace, 0.92, 0xfb923c, 0.08);
    marketRing.position.set(10.8, 0.08, 2.2);
    marketGroup.add(mBody, mRoof, mGlass, martSignSide, martSignFront);
    eastTerrace.add(marketGroup);

    // ─── FETCH BOX: Glowing Juice Vending / Pickup Locker! ───
    const fetchBoxGroup = new THREE.Group();
    const fbBody = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.02, 0.82), lambert(0x0f172a));
    fbBody.position.y = 1.05;
    const fbTrim = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 0.1, 0.88),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    fbTrim.position.y = 2.08;
    const fbGlass = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 0.98, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x1e293b })
    );
    fbGlass.position.set(0, 1.32, 0.42);
    // 4 glowing chilled juice bottles inside window
    [0xfbbf24, 0xfb923c, 0xf472b6, 0xb45309].forEach((hex, idx) => {
      const bottle = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.42, 0.08),
        new THREE.MeshBasicMaterial({ color: hex })
      );
      bottle.position.set(-0.34 + idx * 0.225, 1.32, 0.44);
      fetchBoxGroup.add(bottle);
    });
    const fbSlot = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.24, 0.08),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    fbSlot.position.set(0, 0.45, 0.42);
    const fbTex = makeSignTexture('FETCH BOX', '#0c192c', '#e0f2fe', '#38bdf8', 420, 120, 62);
    const fbSign = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.4, 0.12),
      new THREE.MeshBasicMaterial({ map: fbTex })
    );
    fbSign.position.set(0, 2.32, 0.36);
    fetchBoxGroup.add(fbBody, fbTrim, fbGlass, fbSlot, fbSign);
    fetchBoxGroup.position.set(9.75, 0.06, -0.05);
    const fetchRing = addGlowRing(eastTerrace, 0.85, 0x38bdf8, 0.08);
    fetchRing.position.set(9.75, 0.08, 0.72);
    eastTerrace.add(fetchBoxGroup);

    rooftop.add(eastTerrace);

    // Cozy rug
    const rug = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.04, 2.9), lambert(0x6d3b47));
    rug.position.set(0.3, 0.07, 0.25);
    rooftop.add(rug);

    // ─── COZY ROOFTOP HOME + STUDIO KIOSK WITH SWINGING FRONT DOOR ───
    const shack = new THREE.Group();
    const sWall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.75, 2.6), lambert(0x3a2a2d));
    sWall.position.y = 1.4;
    // Cafe/studio window shifted right so the front door sits cleanly on the left
    const winGlow = new THREE.Mesh(
      new THREE.BoxGeometry(3.15, 1.32, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xfcd34d, transparent: true, opacity: 0.78 })
    );
    winGlow.position.set(0.85, 1.54, 1.32);

    // Home doorway recess (warm interior glow visible when door swings open!)
    const doorInterior = new THREE.Mesh(
      new THREE.PlaneGeometry(1.02, 1.8),
      new THREE.MeshBasicMaterial({ color: 0xffedd5 })
    );
    doorInterior.position.set(-1.72, 0.96, 1.315);
    const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.14, 0.14), lambert(0x1f1924));
    doorFrameTop.position.set(-1.72, 1.9, 1.34);
    const doorFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.86, 0.14), lambert(0x1f1924));
    doorFrameL.position.set(-2.27, 0.98, 1.34);
    const doorFrameR = doorFrameL.clone();
    doorFrameR.position.x = -1.17;

    // Hinged swinging wooden front door (pivots outward from left hinge!)
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-2.21, 0.96, 1.35);
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.78, 0.08), lambert(0x9a5c38));
    doorLeaf.position.x = 0.5;
    const doorGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.48, 0.095),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    doorGlass.position.set(0.5, 0.34, 0);
    const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 7, 7), lambert(0xfbbf24));
    doorKnob.position.set(0.86, -0.04, 0.07);
    doorPivot.add(doorLeaf, doorGlass, doorKnob);

    // Welcome mat right outside the door + glowing home entry ring
    const matMesh = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.04, 0.64), lambert(0xb45309));
    matMesh.position.set(-1.72, 0.04, 1.72);
    const myHomeRing = addGlowRing(rooftop, 0.72, 0xc084fc, 0.08);
    myHomeRing.position.set(-1.52, 0.08, -0.58);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.24, 3.4), lambert(0x23293a));
    roof.position.set(0, 2.95, 0.2);
    roof.rotation.x = 0.14;
    shack.add(sWall, winGlow, doorInterior, doorFrameTop, doorFrameL, doorFrameR, doorPivot, matMesh, roof);

    for (let i = 0; i < 6; i++) {
      const a = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.16, 1.1),
        lambert(i % 2 === 0 ? 0xd97706 : 0xfef3c7)
      );
      a.position.set(-2.38 + i * 0.95, 2.28, 1.72);
      a.rotation.x = 0.34;
      shack.add(a);
    }

    // Clean centered roof sign: "MY HOME"
    const myHomeTex = makeSignTexture('MY HOME', '#1e1b2e', '#fde68a', '#c084fc', 480, 140, 68);
    const myHomeSign = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 0.68, 0.14),
      new THREE.MeshBasicMaterial({ map: myHomeTex })
    );
    myHomeSign.position.set(0.0, 3.58, 0.35);
    const mhPoleL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), lambert(0x475569));
    mhPoleL.position.set(-0.85, 3.16, 0.35);
    const mhPoleR = mhPoleL.clone();
    mhPoleR.position.x = 0.85;
    shack.add(myHomeSign, mhPoleL, mhPoleR);

    const shackLight = new THREE.PointLight(0xffb86b, 2.2, 12, 1.5);
    shackLight.position.set(0, 2.1, 2.2);
    shack.add(shackLight);
    shack.position.set(0.2, 0.05, -2.35);
    rooftop.add(shack);

    // Fairy lights across balcony
    const poleL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.9, 6), lambert(0x475569));
    poleL.position.set(-4.9, 1.45, 3.5);
    const poleR = poleL.clone();
    poleR.position.set(4.9, 1.45, 3.5);
    rooftop.add(poleL, poleR);

    const fairyColors = [0xfde68a, 0xf472b6, 0x38bdf8, 0xfb923c];
    const fairyBulbs = [];
    for (let i = 0; i < 11; i++) {
      const f = i / 10;
      const mat = new THREE.MeshBasicMaterial({ color: fairyColors[i % fairyColors.length] });
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), mat);
      b.position.set(-4.6 + f * 9.2, 2.75 - Math.sin(f * Math.PI) * 0.42, 3.5);
      rooftop.add(b);
      fairyBulbs.push({ mat, baseHex: fairyColors[i % fairyColors.length], phase: i * 0.65 });
    }

    // Plant
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.5, 8), lambert(0xb45309));
    pot.position.set(-4.2, 0.3, 1.9);
    const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), lambert(0x2d6a4f));
    leaf.position.set(-4.2, 0.78, 1.9);
    leaf.scale.y = 1.3;
    rooftop.add(pot, leaf);

    // ─── INTERACTIVE STATIONS ───
    const deskGroup = new THREE.Group();
    addShadowBlob(deskGroup, 1.35, 0.75, 0.02, 0.32);
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.12, 1.05), lambert(0x7c5332));
    deskTop.position.y = 0.88;
    deskGroup.add(deskTop);
    [[-1.0, 0.4], [1.0, 0.4], [-1.0, -0.4], [1.0, -0.4]].forEach(([lx, lz]) => {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.86, 0.1), lambert(0x272c38));
      l.position.set(lx, 0.44, lz);
      deskGroup.add(l);
    });
    const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.05, 0.56), lambert(0x64748b));
    lapBase.position.set(-0.22, 0.96, 0.05);
    const lapScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.56, 0.04),
      new THREE.MeshBasicMaterial({ map: makeCodeScreenTexture() })
    );
    lapScreen.position.set(-0.22, 1.24, -0.2);
    lapScreen.rotation.x = -0.18;
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.13, 0.22, 10), lambert(0xdc2626));
    bowl.position.set(0.68, 1.04, 0.08);
    deskGroup.add(lapBase, lapScreen, bowl);
    const projRing = addGlowRing(deskGroup, 1.35, 0x38bdf8, 0.05);
    deskGroup.position.set(0.2, 0.06, -0.1);
    rooftop.add(deskGroup);

    const kitty = createCodingCat();
    kitty.cat.position.set(0.75, 0.94, -0.12);
    kitty.cat.rotation.y = -0.45;
    kitty.cat.scale.setScalar(0.88);
    deskGroup.add(kitty.cat);

    const skillsObj = new THREE.Group();
    const sBox = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.85), lambert(0x15803d));
    sBox.position.y = 0.36;
    const sTop = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.18, 0.9), lambert(0x22c55e));
    sTop.position.y = 0.78;
    skillsObj.add(sBox, sTop);
    const skillsRing = addGlowRing(skillsObj, 0.9, 0x22c55e, 0.05);
    skillsObj.position.set(-3.75, 0.06, 0.25);
    skillsObj.rotation.y = 0.35;
    rooftop.add(skillsObj);

    const journeyObj = new THREE.Group();
    const jPed = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.95), lambert(0x1e293b));
    jPed.position.y = 0.36;
    const jCup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.12, 0.56, 8), lambert(0xf59e0b));
    jCup.position.y = 1.0;
    journeyObj.add(jPed, jCup);
    const journeyRing = addGlowRing(journeyObj, 0.85, 0xf59e0b, 0.05);
    journeyObj.position.set(3.4, 0.06, -0.35);
    rooftop.add(journeyObj);

    const certsObj = new THREE.Group();
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 0.55), lambert(0x475569));
    shelf.position.y = 0.68;
    [0.4, 0.78, 1.12].forEach((by, i) => {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.84, 0.2, 0.42),
        lambert([0x38bdf8, 0xf472b6, 0xfbbf24][i])
      );
      book.position.set(0, by, 0.08);
      certsObj.add(book);
    });
    certsObj.add(shelf);
    const certsRing = addGlowRing(certsObj, 0.86, 0x38bdf8, 0.05);
    certsObj.position.set(3.55, 0.06, 2.05);
    certsObj.rotation.y = -0.5;
    rooftop.add(certsObj);

    const contactObj = new THREE.Group();
    const mbPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.9, 6), lambert(0x334155));
    mbPost.position.y = 0.45;
    const mbBox = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.4, 0.68), lambert(0xe11d48));
    mbBox.position.y = 1.05;
    contactObj.add(mbPost, mbBox);
    const contactRing = addGlowRing(contactObj, 0.72, 0xfb7185, 0.05);
    contactObj.position.set(-2.75, 0.06, 2.75);
    contactObj.rotation.y = 0.42;
    rooftop.add(contactObj);

    const interactiveProps = [
      { obj: deskGroup, ring: projRing, target: 'projects', prompt: 'OPEN LAPTOP · PROJECTS', color: 0x38bdf8, radius: 2.05, kind: 'section' },
      { obj: skillsObj, ring: skillsRing, target: 'skills', prompt: 'OPEN CRATE · SKILLS', color: 0x22c55e, radius: 1.9, kind: 'section' },
      { obj: journeyObj, ring: journeyRing, target: 'journey', prompt: 'INSPECT TROPHY · JOURNEY', color: 0xf59e0b, radius: 1.9, kind: 'section' },
      { obj: certsObj, ring: certsRing, target: 'certs', prompt: 'READ SHELF · CERTS', color: 0x38bdf8, radius: 1.9, kind: 'section' },
      { obj: contactObj, ring: contactRing, target: 'contact', prompt: 'CHECK MAILBOX · CONTACT', color: 0xfb7185, radius: 1.85, kind: 'section' },
      { obj: doorPivot, ring: myHomeRing, target: 'myhome', prompt: 'OPEN DOOR · GO INSIDE HOME', color: 0xc084fc, radius: 1.35, kind: 'world', px: -1.52, pz: -0.58 },
      { obj: neighborHomeGroup, ring: nhRing, target: 'neighbor', prompt: "KNOCK DOOR · FRIEND'S HOME", color: 0xfbbf24, radius: 1.85, kind: 'world', px: -10.55, pz: 2.25 },
      { obj: marketGroup, ring: marketRing, target: 'market', prompt: 'SHOP · 24/7 SUPERMARKET', color: 0xfb923c, radius: 1.75, kind: 'world', px: 10.8, pz: 2.2 },
      { obj: fetchBoxGroup, ring: fetchRing, target: 'fetchbox', prompt: 'BUY JUICES · FETCH BOX', color: 0x38bdf8, radius: 1.55, kind: 'world', px: 9.75, pz: 0.72 },
    ];

    // ─── 6 COLLECTIBLE SPINNING DEV GEMS (all inside walkable zone!) ───
    const gemCoords = [
      [-4.2, 0.75, 3.0],
      [-4.3, 0.75, -0.75],
      [4.3, 0.75, -0.75],
      [4.3, 0.75, 3.2],
      [0.2, 0.75, 3.3],
      [1.8, 0.75, 1.5],
    ];
    const savedGemSet = new Set(initialCollectedGems);
    const gems = gemCoords.map(([gx, gy, gz], i) => {
      const mat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfde047 : 0x38bdf8 });
      const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mat);
      mesh.position.set(gx, gy, gz);
      const alreadyCollected = savedGemSet.has(i);
      if (alreadyCollected) mesh.visible = false;
      rooftop.add(mesh);
      return { mesh, collected: alreadyCollected, baseY: gy, phase: i * 1.1 };
    });
    let collectedCount = gems.filter((g) => g.collected).length;

    // ─── PLAYABLE MINI-ADITHYAA (starts inside doorway for welcome exit!) ───
    const adithya = createAdithyaCharacter();
    const DOOR_WORLD_X = -1.52;
    const DOOR_START_Z = -1.55;
    if (prefersReduced) {
      adithya.guy.position.set(-1.45, 0.06, 2.05);
      adithya.bubble.visible = true;
      adithya.setGreeting('Hi! Welcome to my home! 👋');
    } else {
      adithya.guy.position.set(DOOR_WORLD_X, 0.06, DOOR_START_Z);
      adithya.guy.rotation.y = 0.0;
      adithya.guy.visible = false;
    }
    rooftop.add(adithya.guy);

    // ─── ROOFTOP CUSTOMERS (2 cozy visitors browsing the kiosk/patio) ───
    const rooftopCustomers = [
      {
        actor: createVisitor({ shirtHex: 0xf472b6, hairHex: 0x2a1f24, msg: 'Cool rooftop setup! ☕', prop: 'cup' }),
        a: [2.15, 2.85],
        b: [1.95, 1.05],
        speed: 0.24,
        phase: 0.2,
      },
      {
        actor: createVisitor({ shirtHex: 0x34d399, hairHex: 0x1c1821, msg: 'Love this rooftop! ✨', prop: 'bag' }),
        a: [-3.7, 2.95],
        b: [-2.75, 1.5],
        speed: 0.2,
        phase: 1.7,
      },
    ];
    rooftopCustomers.forEach((c) => {
      c.actor.group.position.set(c.a[0], 0.06, c.a[1]);
      rooftop.add(c.actor.group);
    });

    // Steam wisps
    const steamPuffs = [];
    for (let i = 0; i < 3; i++) {
      const sp = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.08, 0),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.45 })
      );
      rooftop.add(sp);
      steamPuffs.push({ mesh: sp, offset: i * 0.4 });
    }

    scene.add(rooftop);

    // ─── REAL 3D CUTAWAY HOME INTERIOR (Kitchen + Big Bed + Small Cat Mat) ───
    const indoorCat = createCodingCat();
    const indoor = createHomeInterior(indoorCat);
    const indoorAdithya = createAdithyaCharacter();
    indoorAdithya.guy.position.set(-0.35, 0.06, 1.85);
    indoorAdithya.guy.rotation.y = Math.PI;
    indoorAdithya.bubble.visible = false;
    indoor.root.add(indoorAdithya.guy);
    scene.add(indoor.root);

    const indoorProps = [
      { obj: indoor.bedGroup, ring: indoor.bedRing, target: 'bed', prompt: 'SLEEP IN BIG BED', px: 2.25, pz: 0.35, radius: 1.75 },
      { obj: indoor.catMatGroup, ring: indoor.catMatRing, target: 'catmat', prompt: 'PET CAT ON SMALL MAT', px: 1.02, pz: 1.38, radius: 1.45 },
      { obj: indoor.fridgeGroup, ring: indoor.fridgeRing, target: 'fridge', prompt: 'OPEN FRIDGE · SNACKS & JUICES', px: -3.95, pz: -1.25, radius: 1.45 },
      { obj: indoor.stoveGroup, ring: indoor.stoveRing, target: 'stove', prompt: 'BREW WARM CHAI', px: -1.35, pz: -1.35, radius: 1.45 },
      { obj: indoor.exitGroup, ring: indoor.exitRing, target: 'exit', prompt: 'EXIT TO ROOFTOP', px: -0.35, pz: 2.65, radius: 1.4 },
    ];
    // ─── REAL 3D CUTAWAY FRIEND'S HOME (Big TV, PlayStation, Couch, Dining Table) ───
    const friendHost = createVisitor({
      shirtHex: 0xa78bfa,
      hairHex: 0x1c1721,
      msg: 'Welcome! Play PS or eat! 🎮',
      prop: 'cup',
    });
    const friendHome = createFriendHome(friendHost);
    const friendAdithya = createAdithyaCharacter();
    friendAdithya.guy.position.set(-0.2, 0.06, 1.85);
    friendAdithya.guy.rotation.y = Math.PI;
    friendAdithya.bubble.visible = false;
    friendHome.root.add(friendAdithya.guy);
    scene.add(friendHome.root);

    const friendProps = [
      { obj: friendHome.tvGroup, ring: friendHome.tvRing, target: 'tv', prompt: 'WATCH TV · SWITCH CHANNEL', px: -2.95, pz: -1.4, radius: 1.65 },
      { obj: friendHome.psGroup, ring: friendHome.psRing, target: 'ps', prompt: 'PLAY PLAYSTATION (+15 COINS)', px: -0.95, pz: -1.4, radius: 1.55 },
      { obj: friendHome.dineGroup, ring: friendHome.dineRing, target: 'dining', prompt: 'EAT LUNCH / DINNER (100%)', px: 2.45, pz: 0.58, radius: 1.75 },
      { obj: friendHome.exitGroup, ring: friendHome.exitRing, target: 'friend_exit', prompt: 'EXIT TO WEST TERRACE', px: -0.2, pz: 2.65, radius: 1.4 },
    ];
    let friendHeading = Math.PI;
    let friendWalkPhase = 0;
    let prevIndoorRoom = stateRef.current.indoorRoom;
    let mealFlip = 0;

    // ─── REAL 3D CUTAWAY 24/7 MART (Snack Aisles, Lays, Chocolates, Cashier) ───
    const martCashier = createVisitor({
      shirtHex: 0xf97316,
      hairHex: 0x1e1818,
      msg: 'Welcome to 24/7 Mart! 🛍️',
      prop: 'cup',
    });
    const mart3D = createSupermarket3D(martCashier);
    const martAdithya = createAdithyaCharacter();
    martAdithya.guy.position.set(-0.2, 0.06, 1.85);
    martAdithya.guy.rotation.y = Math.PI;
    martAdithya.bubble.visible = false;
    mart3D.root.add(martAdithya.guy);
    scene.add(mart3D.root);

    const martProps = [
      { obj: mart3D.laysClassicGroup, ring: mart3D.classicRing, target: 'buy_lays_classic', prompt: 'BUY LAYS CLASSIC (20 COINS)', px: -1.25, pz: 0.02, radius: 1.25 },
      { obj: mart3D.laysMasalaGroup, ring: mart3D.masalaRing, target: 'buy_lays_masala', prompt: 'BUY LAYS MASALA (25 COINS)', px: -1.25, pz: -1.42, radius: 1.25 },
      { obj: mart3D.chocoDairyGroup, ring: mart3D.dairyRing, target: 'buy_choco_dairy', prompt: 'BUY MILK CHOCO (30 COINS)', px: 1.65, pz: -0.02, radius: 1.25 },
      { obj: mart3D.chocoDarkGroup, ring: mart3D.darkRing, target: 'buy_choco_dark', prompt: 'BUY DARK CHOCO (35 COINS)', px: 1.65, pz: -1.42, radius: 1.25 },
      { obj: mart3D.checkoutGroup, ring: mart3D.checkoutRing, target: 'checkout', prompt: 'CHECKOUT / OPEN BAG', px: 2.1, pz: -0.65, radius: 1.3 },
      { obj: mart3D.exitGroup, ring: mart3D.exitRing, target: 'mart_exit', prompt: 'EXIT TO EAST TERRACE', px: -0.2, pz: 2.65, radius: 1.4 },
    ];
    let martHeading = Math.PI;
    let martWalkPhase = 0;

    // ─── COZY NEIGHBORHOOD HOUSES AROUND THE ROOFTOP (5 scenic background islands) ───
    const neighborSpecs = [
      { x: -10.8, y: -0.7, z: -5.8, rotY: 0.55, w: 3.1, h: 2.5, d: 2.6, wallHex: 0xeed9c4, roofHex: 0xb4533c, hasTree: true, hasLamp: true },
      { x: -5.6, y: -0.4, z: -10.6, rotY: 0.18, w: 3.5, h: 2.4, d: 2.8, wallHex: 0xcbd5e1, roofHex: 0x7c3f4c, twoStory: true, hasTree: true },
      { x: 6.1, y: -0.3, z: -10.4, rotY: -0.22, w: 3.4, h: 2.4, d: 2.7, wallHex: 0xd8cce6, roofHex: 0x2d3748, twoStory: true, hasLamp: true },
      { x: 10.9, y: -0.75, z: -5.6, rotY: -0.58, w: 3.2, h: 2.5, d: 2.6, wallHex: 0xf3ddb3, roofHex: 0x9f4a3a, hasTree: true, hasLamp: true },
      { x: 0.3, y: -1.1, z: -13.2, rotY: 0.0, w: 4.1, h: 2.6, d: 2.8, wallHex: 0xd9c2b2, roofHex: 0x374151, twoStory: true, hasLamp: false },
    ];
    const neighborHouses = neighborSpecs.map((spec) => {
      const h = createNeighborHouse(spec);
      scene.add(h);
      return h;
    });

    // ─── NEIGHBOR & SHOPPER VISITORS walking on terraces ───
    const neighborVisitors = [
      {
        host: neighborHouses[0],
        actor: createVisitor({ shirtHex: 0x60a5fa, hairHex: 0x1e1818, msg: 'Hey neighbor! 👋', prop: 'cup' }),
        a: [-0.9, 1.85],
        b: [1.0, 1.85],
        speed: 0.25,
        phase: 0.6,
      },
      {
        host: neighborHouses[3],
        actor: createVisitor({ shirtHex: 0xfbbf24, hairHex: 0x2d1f18, msg: 'Cozy lights! ✨', prop: 'bag' }),
        a: [-0.95, 1.9],
        b: [0.95, 1.9],
        speed: 0.22,
        phase: 2.1,
      },
      {
        host: westTerrace,
        actor: createVisitor({ shirtHex: 0xa78bfa, hairHex: 0x1c1721, msg: 'Knock to play PS! 🎮', prop: 'cup' }),
        a: [-10.1, 3.65],
        b: [-9.2, 1.25],
        speed: 0.2,
        phase: 3.1,
      },
      {
        host: eastTerrace,
        actor: createVisitor({ shirtHex: 0xfb7185, hairHex: 0x231a20, msg: 'Grabbing Lays! 🛍️', prop: 'bag' }),
        a: [9.35, 3.6],
        b: [10.65, 3.35],
        speed: 0.23,
        phase: 1.2,
      },
    ];
    neighborVisitors.forEach((nv) => {
      nv.actor.group.position.set(nv.a[0], 0.06, nv.a[1]);
      nv.host.add(nv.actor.group);
    });
    const allVisitors = [...rooftopCustomers, ...neighborVisitors];

    // ─── DISTANT CITY SKYLINE (1 InstancedMesh draw call!) ───
    const bldgCount = 34;
    const skylineMat = lambert(0x182036);
    const skyline = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), skylineMat, bldgCount);
    const winLightsMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
    const winLights = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.45, 0.35, 0.08),
      winLightsMat,
      bldgCount * 3
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < bldgCount; i++) {
      const a = (i / bldgCount) * Math.PI * 2;
      const dist = 24 + (i % 4) * 5;
      const h = 8 + ((i * 7) % 16);
      const w = 2.4 + (i % 3) * 1.1;
      const bx = Math.cos(a) * dist;
      const bz = Math.sin(a) * dist;
      dummy.position.set(bx, -6 + h / 2, bz);
      dummy.rotation.set(0, -a, 0);
      dummy.scale.set(w, h, w);
      dummy.updateMatrix();
      skyline.setMatrixAt(i, dummy.matrix);
      for (let j = 0; j < 3; j++) {
        dummy.position.set(bx * 0.96, -2 + ((i + j * 3) % Math.max(4, Math.floor(h - 2))), bz * 0.96);
        dummy.rotation.set(0, -a + Math.PI / 2, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        winLights.setMatrixAt(i * 3 + j, dummy.matrix);
      }
    }
    scene.add(skyline, winLights);

    // Moon (Night/Dusk) & Sun + drifting low-poly clouds (Sunny Day!)
    const moon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 14, 14), new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
    moon.position.set(14, 15, -30);
    scene.add(moon);

    const sunGroup = new THREE.Group();
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(2.7, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    const sunHalo = new THREE.Mesh(
      new THREE.CircleGeometry(4.4, 24),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.32, side: THREE.DoubleSide })
    );
    sunHalo.position.z = -0.3;
    sunGroup.add(sunCore, sunHalo);
    sunGroup.position.set(16, 16, -32);
    scene.add(sunGroup);

    const clouds = [];
    const cloudMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc, flatShading: true });
    [
      [-18, 12.5, -24, 1.3],
      [-4, 14.5, -28, 1.5],
      [10, 12.0, -22, 1.15],
      [22, 13.5, -18, 1.25],
      [-24, 11.0, -10, 1.05],
      [4, 13.0, -18, 0.95],
    ].forEach(([cx, cy, cz, sc], idx) => {
      const cl = new THREE.Group();
      [
        [0, 0, 0, 1.25],
        [-1.05, -0.22, 0.1, 0.95],
        [1.1, -0.18, -0.1, 1.0],
        [0.35, 0.48, 0, 0.85],
      ].forEach(([px, py, pz, r]) => {
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), cloudMat);
        puff.position.set(px, py, pz);
        cl.add(puff);
      });
      cl.scale.setScalar(sc);
      cl.position.set(cx, cy, cz);
      scene.add(cl);
      clouds.push({ group: cl, baseX: cx, baseY: cy, speed: 0.16 + idx * 0.03, phase: idx * 1.4 });
    });

    const starCount = 110;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = 30 + Math.random() * 24;
      starPos[i * 3] = Math.cos(a) * d;
      starPos[i * 3 + 1] = 8 + Math.random() * 20;
      starPos[i * 3 + 2] = Math.sin(a) * d;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.3, transparent: true, opacity: 0.85 });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Rain (1 draw call)
    const rainCount = 160;
    const rainPos = new Float32Array(rainCount * 3);
    const rainVel = new Float32Array(rainCount);
    for (let i = 0; i < rainCount; i++) {
      rainPos[i * 3] = (Math.random() - 0.5) * 28;
      rainPos[i * 3 + 1] = Math.random() * 14;
      rainPos[i * 3 + 2] = (Math.random() - 0.5) * 28;
      rainVel[i] = 7.5 + Math.random() * 4.0;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.12, transparent: true, opacity: 0.55, depthWrite: false });
    const rain = new THREE.Points(rainGeo, rainMat);
    scene.add(rain);

    // Floating checkmark beacon orbs above the 5 portfolio modules only
    const statusBeacons = {};
    interactiveProps.forEach((p) => {
      if (p.kind !== 'section') return;
      const bm = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.16, 0),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e })
      );
      bm.position.set(0, 1.95, 0);
      p.obj.add(bm);
      statusBeacons[p.target] = bm;
    });

    // Fireworks pool launched when Build hits 100%!
    const fwPool = [];
    const fwColors = [0xfde047, 0x38bdf8, 0xf472b6, 0x4ade80, 0xfb923c];
    for (let i = 0; i < 36; i++) {
      const fp = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.13, 0),
        new THREE.MeshBasicMaterial({ color: fwColors[i % fwColors.length] })
      );
      fp.visible = false;
      scene.add(fp);
      fwPool.push({ mesh: fp, vel: new THREE.Vector3(), life: 0 });
    }
    let fwCooldown = 0;
    const launchFirework = () => {
      stateRef.current.onFirework?.();
      const fx = (Math.random() - 0.5) * 11;
      const fy = 5.5 + Math.random() * 3.8;
      const fz = -2.5 - Math.random() * 4.5;
      const colHex = fwColors[Math.floor(Math.random() * fwColors.length)];
      fwPool.forEach((p, i) => {
        const a = (i / fwPool.length) * Math.PI * 2;
        const elev = ((i % 5) - 2) * 0.05;
        p.mesh.material.color.setHex(i % 3 === 0 ? 0xffffff : colHex);
        p.mesh.position.set(fx, fy, fz);
        p.mesh.visible = true;
        p.vel.set(Math.cos(a) * (0.09 + Math.random() * 0.06), elev + 0.04, Math.sin(a) * (0.09 + Math.random() * 0.06));
        p.life = 1.0 + Math.random() * 0.4;
      });
    };

    // Burst particles
    const burst = [];
    for (let i = 0; i < 14; i++) {
      const bp = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.085, 0),
        new THREE.MeshBasicMaterial({ color: 0xfde68a })
      );
      bp.visible = false;
      rooftop.add(bp);
      burst.push({ mesh: bp, vel: new THREE.Vector3(), life: 0 });
    }
    const triggerBurst = (x, y, z, hex) => {
      burst.forEach((b, i) => {
        const a = (i / burst.length) * Math.PI * 2;
        b.mesh.material.color.setHex(i % 2 === 0 ? hex : 0xffffff);
        b.mesh.position.set(x, y, z);
        b.mesh.visible = true;
        b.vel.set(Math.cos(a) * 0.09, 0.13 + (i % 3) * 0.03, Math.sin(a) * 0.09);
        b.life = 1.0;
      });
    };

    // ─── INPUTS (WASD / Arrows / Space Jump / E Interact / Drag / Zoom) ───
    const keys = {};
    let hopVel = 0;
    let hopY = 0;
    let catHopVel = 0;
    let catHopY = 0;
    let catBubbleTimer = 0;
    let activeNearTarget = null;
    let lastNearSent = null;
    let neighborDoorTimer = 0;
    let myHomeDoorTimer = 0;
    let lastZoneSent = 'home';

    const activateProp = (match) => {
      const tx = match.px ?? match.obj.position.x;
      const tz = match.pz ?? match.obj.position.z;
      triggerBurst(tx, 1.0, tz, match.color);
      if (match.kind === 'world') {
        if (match.target === 'neighbor') neighborDoorTimer = 2.8;
        if (match.target === 'myhome') myHomeDoorTimer = 2.2;
        stateRef.current.onWorldInteract?.(match.target, match.prompt);
      } else {
        stateRef.current.onPropClick?.(match.target, match.prompt);
      }
    };

    let indoorCatHopY = 0;
    let indoorCatHopVel = 0;
    let indoorCatBubbleTimer = 0;
    let indoorHeading = Math.PI;
    let indoorWalkPhase = 0;

    const triggerInteract = () => {
      if (!activeNearTarget) return;
      if (stateRef.current.indoorRoom === 'myhome') {
        if (activeNearTarget === 'catmat') {
          indoorCatHopVel = 0.12;
          indoorCat.bubble.visible = true;
          indoorCatBubbleTimer = 2.6;
        }
        stateRef.current.onIndoorAction?.(activeNearTarget);
        return;
      }
      if (stateRef.current.indoorRoom === 'friend') {
        if (activeNearTarget === 'tv') {
          const ch = friendHome.cycleTv();
          stateRef.current.onIndoorAction?.('tv', ch);
          return;
        }
        if (activeNearTarget === 'ps') {
          const score = 12 + Math.floor(Math.random() * 19);
          friendHome.showPsMatchOnTv(score);
          friendHost.hopVel = 0.12;
          friendHost.bubble.visible = true;
          friendHost.bubbleTimer = 2.8;
          stateRef.current.onIndoorAction?.('ps', score);
          return;
        }
        if (activeNearTarget === 'dining') {
          const mealName = mealFlip % 2 === 0 ? 'Lunch' : 'Dinner';
          mealFlip += 1;
          stateRef.current.onIndoorAction?.('dining', mealName);
          return;
        }
        stateRef.current.onIndoorAction?.(activeNearTarget);
        return;
      }
      if (stateRef.current.indoorRoom === 'market') {
        if (activeNearTarget.startsWith('buy_')) {
          martCashier.hopVel = 0.11;
          martCashier.bubble.visible = true;
          martCashier.bubbleTimer = 2.4;
        }
        stateRef.current.onIndoorAction?.(activeNearTarget);
        return;
      }
      if (activeNearTarget === 'cat') {
        catHopVel = 0.12;
        kitty.bubble.visible = true;
        catBubbleTimer = 2.6;
        triggerBurst(0.95, 1.3, -0.1, 0xf472b6);
        stateRef.current.onCatPet?.();
        return;
      }
      const match = interactiveProps.find((p) => p.target === activeNearTarget);
      if (match) activateProp(match);
    };

    const triggerIntroReplay = () => {
      introTime = 0;
      introDone = false;
      greetHintSwapped = false;
      adithya.guy.position.set(DOOR_WORLD_X, 0.06, DOOR_START_Z);
      adithya.guy.rotation.y = 0;
      adithya.guy.visible = false;
      adithya.bubble.visible = false;
      adithya.setGreeting('Hi! Welcome to my home! 👋');
      playerHeading = 0;
    };

    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
      if (stateRef.current.modalOpen) return;
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
      // Let visitor skip straight into movement during the doorway entrance cutscene
      if (!introDone && ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        introDone = true;
        adithya.guy.visible = true;
        adithya.guy.position.set(-1.45, 0.06, 2.05);
        adithya.bubble.visible = true;
        doorPivot.rotation.y = 0;
      }
      keys[k] = true;
      if (k === ' ' && hopY === 0) {
        hopVel = 0.18;
        stateRef.current.onJump?.();
      }
      if (k === 'e' || k === 'enter') triggerInteract();
    };
    const onKeyUp = (e) => {
      keys[e.key.toLowerCase()] = false;
    };

    let dragAngle = 0;
    let targetDragAngle = 0;
    let zoomFactor = 1.0;
    let targetZoom = 1.0;
    let isDragging = false;
    let lastX = 0;
    let downX = 0;
    let downY = 0;

    const raycaster = new THREE.Raycaster();
    const clickNdc = new THREE.Vector2();

    const onPointerMove = (e) => {
      if (isDragging) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        targetDragAngle = Math.max(-1.6, Math.min(1.6, targetDragAngle - dx * 0.0055));
      }
    };
    const onPointerDown = (e) => {
      if (e.target !== renderer.domElement) return;
      isDragging = true;
      lastX = e.clientX;
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e) => {
      if (isDragging && Math.hypot(e.clientX - downX, e.clientY - downY) < 8) {
        const rect = renderer.domElement.getBoundingClientRect();
        clickNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        clickNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(clickNdc, camera);
        if (stateRef.current.indoorRoom === 'myhome') {
          for (const p of indoorProps) {
            if (raycaster.intersectObject(p.obj, true).length > 0) {
              if (p.target === 'catmat') {
                indoorCatHopVel = 0.12;
                indoorCat.bubble.visible = true;
                indoorCatBubbleTimer = 2.6;
              }
              stateRef.current.onIndoorAction?.(p.target);
              break;
            }
          }
          isDragging = false;
          return;
        }
        if (stateRef.current.indoorRoom === 'friend') {
          if (raycaster.intersectObject(friendHost.group, true).length > 0) {
            friendHost.hopVel = 0.12;
            friendHost.bubble.visible = true;
            friendHost.bubbleTimer = 2.8;
            stateRef.current.onCustomerClick?.();
          } else {
            for (const p of friendProps) {
              if (raycaster.intersectObject(p.obj, true).length > 0) {
                if (p.target === 'tv') {
                  const ch = friendHome.cycleTv();
                  stateRef.current.onIndoorAction?.('tv', ch);
                } else if (p.target === 'ps') {
                  const score = 12 + Math.floor(Math.random() * 19);
                  friendHome.showPsMatchOnTv(score);
                  friendHost.hopVel = 0.12;
                  friendHost.bubble.visible = true;
                  friendHost.bubbleTimer = 2.8;
                  stateRef.current.onIndoorAction?.('ps', score);
                } else if (p.target === 'dining') {
                  const mealName = mealFlip % 2 === 0 ? 'Lunch' : 'Dinner';
                  mealFlip += 1;
                  stateRef.current.onIndoorAction?.('dining', mealName);
                } else {
                  stateRef.current.onIndoorAction?.(p.target);
                }
                break;
              }
            }
          }
          isDragging = false;
          return;
        }
        if (stateRef.current.indoorRoom === 'market') {
          if (raycaster.intersectObject(martCashier.group, true).length > 0) {
            martCashier.hopVel = 0.12;
            martCashier.bubble.visible = true;
            martCashier.bubbleTimer = 2.8;
            stateRef.current.onCustomerClick?.();
          } else {
            for (const p of martProps) {
              if (raycaster.intersectObject(p.obj, true).length > 0) {
                if (p.target.startsWith('buy_')) {
                  martCashier.hopVel = 0.11;
                  martCashier.bubble.visible = true;
                  martCashier.bubbleTimer = 2.4;
                }
                stateRef.current.onIndoorAction?.(p.target);
                break;
              }
            }
          }
          isDragging = false;
          return;
        }
        if (raycaster.intersectObject(kitty.cat, true).length > 0) {
          catHopVel = 0.12;
          kitty.bubble.visible = true;
          catBubbleTimer = 2.6;
          triggerBurst(0.95, 1.3, -0.1, 0xf472b6);
          stateRef.current.onCatPet?.();
        } else if (raycaster.intersectObject(doorPivot, true).length > 0) {
          myHomeDoorTimer = 2.2;
          triggerBurst(-1.52, 1.0, -0.58, 0xc084fc);
          stateRef.current.onWorldInteract?.('myhome', 'OPEN DOOR · GO INSIDE HOME');
        } else if (raycaster.intersectObject(adithya.guy, true).length > 0) {
          adithya.cycleGreeting();
          adithya.bubble.visible = true;
          stateRef.current.onAvatarClick?.();
          if (hopY === 0) hopVel = 0.15;
        } else {
          let hitVisitor = false;
          for (const v of allVisitors) {
            if (raycaster.intersectObject(v.actor.group, true).length > 0) {
              v.actor.hopVel = 0.11;
              v.actor.bubble.visible = true;
              v.actor.bubbleTimer = 2.8;
              stateRef.current.onCustomerClick?.();
              hitVisitor = true;
              break;
            }
          }
          if (!hitVisitor) {
            for (const p of interactiveProps) {
              if (raycaster.intersectObject(p.obj, true).length > 0) {
                activateProp(p);
                break;
              }
            }
          }
        }
      }
      isDragging = false;
    };
    const onWheel = (e) => {
      if (e.target !== renderer.domElement) return;
      targetZoom = Math.max(0.7, Math.min(1.45, targetZoom + e.deltaY * 0.0007));
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('wheel', onWheel, { passive: true });

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let hidden = document.hidden;
    const onVis = () => {
      hidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVis);

    const clock = new THREE.Clock();
    const posGoal = new THREE.Vector3();
    const lookGoal = new THREE.Vector3();
    const offset = new THREE.Vector3();
    const tmpCol = new THREE.Color();

    let rafId;
    let slowAccum = 0;
    let frameCount = 0;
    let prevSection = stateRef.current.section;
    let walkPhase = 0;
    let playerHeading = 0;
    let introTime = prefersReduced ? 10 : 0;
    let introDone = prefersReduced;
    let greetHintSwapped = prefersReduced;
    let hintSwapTimer = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (hidden) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const {
        section: curSec,
        theme: curTheme,
        rainOn: isRain,
        lowPower: isLow,
        indoorRoom: roomNow,
        isSleeping: sleepingNow,
      } = stateRef.current;
      const isInside = Boolean(roomNow);

      // Toggle outdoor rooftop vs real 3D cutaway My Home or Friend's Home!
      if (roomNow !== prevIndoorRoom) {
        const leftRoom = prevIndoorRoom;
        prevIndoorRoom = roomNow;
        targetDragAngle = 0;
        targetZoom = 1.0;
        lastNearSent = null;
        if (roomNow === 'myhome') {
          indoorAdithya.guy.position.set(-0.35, 0.06, 1.85);
          indoorAdithya.guy.rotation.y = Math.PI;
          indoorHeading = Math.PI;
          indoorAdithya.bubble.visible = Boolean(stateRef.current.sleepyReady);
          if (stateRef.current.sleepyReady) {
            indoorAdithya.setGreeting('Big bed on the right! 🛏️');
          }
        } else if (roomNow === 'friend') {
          friendAdithya.guy.position.set(-0.2, 0.06, 1.85);
          friendAdithya.guy.rotation.y = Math.PI;
          friendHeading = Math.PI;
          friendHost.bubble.visible = true;
          friendHost.bubbleTimer = 3.2;
        } else if (roomNow === 'market') {
          martAdithya.guy.position.set(-0.2, 0.06, 1.85);
          martAdithya.guy.rotation.y = Math.PI;
          martHeading = Math.PI;
          martCashier.bubble.visible = true;
          martCashier.bubbleTimer = 3.2;
        } else if (leftRoom === 'friend') {
          adithya.guy.position.set(-10.15, 0.06, 2.25);
          adithya.guy.rotation.y = Math.PI / 2;
          playerHeading = Math.PI / 2;
        } else if (leftRoom === 'market') {
          adithya.guy.position.set(10.55, 0.06, 2.2);
          adithya.guy.rotation.y = -Math.PI / 2;
          playerHeading = -Math.PI / 2;
        } else {
          adithya.guy.position.set(-1.52, 0.06, -0.25);
          adithya.guy.rotation.y = 0;
          playerHeading = 0;
        }
      }

      rooftop.visible = !isInside;
      neighborHouses.forEach((h) => { h.visible = !isInside; });
      skyline.visible = !isInside;
      const isLightSky = curTheme === 'day' || curTheme === 'morning';
      winLights.visible = !isInside && !isLightSky;
      moon.visible = !isInside && !isLightSky;
      sunGroup.visible = !isInside && isLightSky;
      clouds.forEach((cl) => { cl.group.visible = !isInside && (isLightSky || curTheme === 'dusk'); });
      stars.visible = !isInside;
      indoor.root.visible = roomNow === 'myhome';
      friendHome.root.visible = roomNow === 'friend';
      mart3D.root.visible = roomNow === 'market';

      if (roomNow === 'market') {
        rain.visible = false;
        scene.background.lerp(new THREE.Color(0x1e293b), 0.08);
        scene.fog.density += (0.004 - scene.fog.density) * 0.08;
        hemi.intensity += (1.35 - hemi.intensity) * 0.08;
        keyLight.intensity += (1.05 - keyLight.intensity) * 0.08;

        let mmx = 0;
        let mmz = 0;
        if (!stateRef.current.modalOpen) {
          if (keys['w'] || keys['arrowup']) mmz -= 1;
          if (keys['s'] || keys['arrowdown']) mmz += 1;
          if (keys['a'] || keys['arrowleft']) mmx -= 1;
          if (keys['d'] || keys['arrowright']) mmx += 1;
          if (touchMoveRef?.current) {
            mmx += touchMoveRef.current.x;
            mmz += touchMoveRef.current.z;
          }
        }
        const mMoving = Math.hypot(mmx, mmz) > 0.05;
        if (mMoving) {
          const len = Math.hypot(mmx, mmz);
          const spd = (keys['shift'] ? 4.8 : 3.4) * dt;
          const cx = martAdithya.guy.position.x;
          const cz = martAdithya.guy.position.z;
          const nx = cx + (mmx / len) * spd;
          const nz = cz + (mmz / len) * spd;
          if (mart3D.isMartWalkable(nx, nz)) {
            martAdithya.guy.position.x = nx;
            martAdithya.guy.position.z = nz;
          } else if (mart3D.isMartWalkable(nx, cz)) {
            martAdithya.guy.position.x = nx;
          } else if (mart3D.isMartWalkable(cx, nz)) {
            martAdithya.guy.position.z = nz;
          }
          const tAng = Math.atan2(mmx, mmz);
          let diff = tAng - martHeading;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          martHeading += diff * 0.18;
          martAdithya.guy.rotation.y = martHeading;
          martWalkPhase += dt * 10;
          martAdithya.legPivots[0].rotation.x = Math.sin(martWalkPhase) * 0.5;
          martAdithya.legPivots[1].rotation.x = -Math.sin(martWalkPhase) * 0.5;
          martAdithya.guy.position.y = 0.06 + Math.abs(Math.sin(martWalkPhase)) * 0.07;
        } else {
          martAdithya.legPivots[0].rotation.x *= 0.8;
          martAdithya.legPivots[1].rotation.x *= 0.8;
          martAdithya.guy.position.y = 0.06;
        }

        if (!prefersReduced) {
          if (martCashier.hopY > 0 || martCashier.hopVel !== 0) {
            martCashier.hopY += martCashier.hopVel;
            martCashier.hopVel -= 0.012;
            if (martCashier.hopY <= 0) {
              martCashier.hopY = 0;
              martCashier.hopVel = 0;
            }
          }
          martCashier.group.position.y = 0.06 + martCashier.hopY;
          if (martCashier.bubbleTimer > 0) {
            martCashier.bubbleTimer -= dt;
            if (martCashier.bubbleTimer <= 0) martCashier.bubble.visible = false;
          }
        }

        if (interactRef.current > 0) {
          interactRef.current = 0;
          triggerInteract();
        }

        let near = null;
        let best = Infinity;
        for (const p of martProps) {
          const d = Math.hypot(
            martAdithya.guy.position.x - p.px,
            martAdithya.guy.position.z - p.pz
          );
          if (d < p.radius && d < best) {
            best = d;
            near = { target: p.target, prompt: p.prompt };
          }
        }
        activeNearTarget = near ? near.target : null;
        const keyStr = near ? `m:${near.target}` : '';
        if (keyStr !== lastNearSent) {
          lastNearSent = keyStr;
          stateRef.current.onNearChange?.(near);
        }
        martProps.forEach((p, i) => {
          const active = activeNearTarget === p.target;
          p.ring.material.opacity = active ? 0.95 : 0.45;
          if (!prefersReduced) {
            const s = (active ? 1.1 : 1.0) + Math.sin(t * 3 + i) * 0.05;
            p.ring.scale.set(s, s, 1);
          }
        });

        dragAngle += (targetDragAngle - dragAngle) * 0.08;
        zoomFactor += (targetZoom - zoomFactor) * 0.08;
        lookGoal.set(0.0, 1.05, -144.2);
        offset.set(0, 6.4, 10.8).multiplyScalar(zoomFactor);
        offset.applyAxisAngle(THREE.Object3D.DEFAULT_UP, dragAngle * 0.55);
        posGoal.copy(lookGoal).add(offset);
        camera.position.lerp(posGoal, prefersReduced ? 1 : 0.085);
        currentLook.lerp(lookGoal, prefersReduced ? 1 : 0.085);
        camera.lookAt(currentLook);
        renderer.render(scene, camera);
        return;
      }

      if (roomNow === 'friend') {
        rain.visible = false;
        scene.background.lerp(new THREE.Color(curTheme === 'day' || curTheme === 'morning' ? 0x2c3b52 : 0x12182b), 0.08);
        scene.fog.density += (0.004 - scene.fog.density) * 0.08;
        hemi.intensity += (1.15 - hemi.intensity) * 0.08;
        keyLight.intensity += (0.95 - keyLight.intensity) * 0.08;

        let fmx = 0;
        let fmz = 0;
        if (!stateRef.current.modalOpen) {
          if (keys['w'] || keys['arrowup']) fmz -= 1;
          if (keys['s'] || keys['arrowdown']) fmz += 1;
          if (keys['a'] || keys['arrowleft']) fmx -= 1;
          if (keys['d'] || keys['arrowright']) fmx += 1;
          if (touchMoveRef?.current) {
            fmx += touchMoveRef.current.x;
            fmz += touchMoveRef.current.z;
          }
        }
        const fMoving = Math.hypot(fmx, fmz) > 0.05;
        if (fMoving) {
          const len = Math.hypot(fmx, fmz);
          const spd = (keys['shift'] ? 4.8 : 3.4) * dt;
          const cx = friendAdithya.guy.position.x;
          const cz = friendAdithya.guy.position.z;
          const nx = cx + (fmx / len) * spd;
          const nz = cz + (fmz / len) * spd;
          if (friendHome.isFriendWalkable(nx, nz)) {
            friendAdithya.guy.position.x = nx;
            friendAdithya.guy.position.z = nz;
          } else if (friendHome.isFriendWalkable(nx, cz)) {
            friendAdithya.guy.position.x = nx;
          } else if (friendHome.isFriendWalkable(cx, nz)) {
            friendAdithya.guy.position.z = nz;
          }
          const tAng = Math.atan2(fmx, fmz);
          let diff = tAng - friendHeading;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          friendHeading += diff * 0.18;
          friendAdithya.guy.rotation.y = friendHeading;
          friendWalkPhase += dt * 10;
          friendAdithya.legPivots[0].rotation.x = Math.sin(friendWalkPhase) * 0.5;
          friendAdithya.legPivots[1].rotation.x = -Math.sin(friendWalkPhase) * 0.5;
          friendAdithya.guy.position.y = 0.06 + Math.abs(Math.sin(friendWalkPhase)) * 0.07;
        } else {
          friendAdithya.legPivots[0].rotation.x *= 0.8;
          friendAdithya.legPivots[1].rotation.x *= 0.8;
          friendAdithya.guy.position.y = 0.06;
        }

        if (!prefersReduced) {
          friendHome.foodSteam.forEach((sp) => {
            const p = (t * 0.55 + sp.offset) % 1;
            sp.mesh.position.set(1.85 + Math.sin(t * 2.2 + sp.offset * 4) * 0.06, 1.15 + p * 0.65, -0.85);
            sp.mesh.scale.setScalar(0.45 + p * 0.72);
            sp.mesh.material.opacity = (1 - p) * 0.42;
          });
          if (friendHost.hopY > 0 || friendHost.hopVel !== 0) {
            friendHost.hopY += friendHost.hopVel;
            friendHost.hopVel -= 0.012;
            if (friendHost.hopY <= 0) {
              friendHost.hopY = 0;
              friendHost.hopVel = 0;
            }
          }
          friendHost.group.position.y = 0.06 + friendHost.hopY;
          if (friendHost.bubbleTimer > 0) {
            friendHost.bubbleTimer -= dt;
            if (friendHost.bubbleTimer <= 0) friendHost.bubble.visible = false;
          }
        }

        if (interactRef.current > 0) {
          interactRef.current = 0;
          triggerInteract();
        }

        let near = null;
        let best = Infinity;
        for (const p of friendProps) {
          const d = Math.hypot(
            friendAdithya.guy.position.x - p.px,
            friendAdithya.guy.position.z - p.pz
          );
          if (d < p.radius && d < best) {
            best = d;
            near = { target: p.target, prompt: p.prompt };
          }
        }
        activeNearTarget = near ? near.target : null;
        const keyStr = near ? `f:${near.target}` : '';
        if (keyStr !== lastNearSent) {
          lastNearSent = keyStr;
          stateRef.current.onNearChange?.(near);
        }
        friendProps.forEach((p, i) => {
          const active = activeNearTarget === p.target;
          p.ring.material.opacity = active ? 0.95 : 0.45;
          if (!prefersReduced) {
            const s = (active ? 1.1 : 1.0) + Math.sin(t * 3 + i) * 0.05;
            p.ring.scale.set(s, s, 1);
          }
        });

        dragAngle += (targetDragAngle - dragAngle) * 0.08;
        zoomFactor += (targetZoom - zoomFactor) * 0.08;
        lookGoal.set(0.0, 1.05, -96.2);
        offset.set(0, 6.2, 10.6).multiplyScalar(zoomFactor);
        offset.applyAxisAngle(THREE.Object3D.DEFAULT_UP, dragAngle * 0.55);
        posGoal.copy(lookGoal).add(offset);
        camera.position.lerp(posGoal, prefersReduced ? 1 : 0.085);
        currentLook.lerp(lookGoal, prefersReduced ? 1 : 0.085);
        camera.lookAt(currentLook);
        renderer.render(scene, camera);
        return;
      }

      if (roomNow === 'myhome') {
        rain.visible = false;
        const inBright = curTheme === 'day' || curTheme === 'morning';
        const inBg = sleepingNow ? 0x070b18 : inBright ? 0x334155 : curTheme === 'dusk' ? 0x241f31 : 0x13182a;
        scene.background.lerp(new THREE.Color(inBg), 0.08);
        scene.fog.density += (0.004 - scene.fog.density) * 0.08;
        hemi.intensity += ((sleepingNow ? 0.52 : inBright ? 1.2 : 0.95) - hemi.intensity) * 0.08;
        keyLight.intensity += ((sleepingNow ? 0.35 : inBright ? 1.0 : 0.8) - keyLight.intensity) * 0.08;
        indoor.winGlassMat.color.setHex(
          inBright && !sleepingNow ? (curTheme === 'morning' ? 0xbae6fd : 0x7dd3fc) : curTheme === 'dusk' && !sleepingNow ? 0x4b4059 : 0x0f172a
        );
        indoor.winOrbMat.color.setHex(inBright && !sleepingNow ? 0xfde047 : 0xfef3c7);
        indoor.setSleepingVisual(Boolean(sleepingNow));
        indoorAdithya.guy.visible = !sleepingNow;

        // Movement inside the real 3D Home!
        let imx = 0;
        let imz = 0;
        if (!stateRef.current.modalOpen && !sleepingNow) {
          if (keys['w'] || keys['arrowup']) imz -= 1;
          if (keys['s'] || keys['arrowdown']) imz += 1;
          if (keys['a'] || keys['arrowleft']) imx -= 1;
          if (keys['d'] || keys['arrowright']) imx += 1;
          if (touchMoveRef?.current) {
            imx += touchMoveRef.current.x;
            imz += touchMoveRef.current.z;
          }
        }
        const iMoving = Math.hypot(imx, imz) > 0.05;
        if (iMoving) {
          const len = Math.hypot(imx, imz);
          const spd = (keys['shift'] ? 4.8 : 3.4) * dt;
          const cx = indoorAdithya.guy.position.x;
          const cz = indoorAdithya.guy.position.z;
          const nx = cx + (imx / len) * spd;
          const nz = cz + (imz / len) * spd;
          if (indoor.isInsideWalkable(nx, nz)) {
            indoorAdithya.guy.position.x = nx;
            indoorAdithya.guy.position.z = nz;
          } else if (indoor.isInsideWalkable(nx, cz)) {
            indoorAdithya.guy.position.x = nx;
          } else if (indoor.isInsideWalkable(cx, nz)) {
            indoorAdithya.guy.position.z = nz;
          }
          const tAng = Math.atan2(imx, imz);
          let diff = tAng - indoorHeading;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          indoorHeading += diff * 0.18;
          indoorAdithya.guy.rotation.y = indoorHeading;
          indoorWalkPhase += dt * 10;
          indoorAdithya.legPivots[0].rotation.x = Math.sin(indoorWalkPhase) * 0.5;
          indoorAdithya.legPivots[1].rotation.x = -Math.sin(indoorWalkPhase) * 0.5;
          indoorAdithya.guy.position.y = 0.06 + Math.abs(Math.sin(indoorWalkPhase)) * 0.07;
        } else {
          indoorAdithya.legPivots[0].rotation.x *= 0.8;
          indoorAdithya.legPivots[1].rotation.x *= 0.8;
          indoorAdithya.guy.position.y = 0.06;
        }

        // Steam rising off kettle & cat wagging/curling on small mat!
        if (!prefersReduced) {
          indoor.kettleSteam.forEach((sp) => {
            const p = (t * 0.55 + sp.offset) % 1;
            sp.mesh.position.set(-1.08 + Math.sin(t * 2.2 + sp.offset * 4) * 0.05, 1.38 + p * 0.65, -2.38);
            sp.mesh.scale.setScalar(0.45 + p * 0.75);
            sp.mesh.material.opacity = (1 - p) * 0.42;
          });
          if (indoorCatHopY > 0 || indoorCatHopVel !== 0) {
            indoorCatHopY += indoorCatHopVel;
            indoorCatHopVel -= 0.012;
            if (indoorCatHopY <= 0) {
              indoorCatHopY = 0;
              indoorCatHopVel = 0;
            }
          }
          if (indoorCatBubbleTimer > 0) {
            indoorCatBubbleTimer -= dt;
            if (indoorCatBubbleTimer <= 0) indoorCat.bubble.visible = false;
          }
          indoorCat.cat.position.y = (sleepingNow ? 0.05 : 0.09) + indoorCatHopY;
          indoorCat.cat.scale.set(0.95, sleepingNow ? 0.72 : 0.95, 0.95);
          indoorCat.tailPivot.rotation.z = Math.sin(t * (sleepingNow ? 1.5 : 3.8)) * (sleepingNow ? 0.1 : 0.28);
          if (sleepingNow) {
            indoor.zzzSprite.position.y = 1.85 + Math.sin(t * 2.2) * 0.14;
          }
        }

        if (interactRef.current > 0) {
          interactRef.current = 0;
          triggerInteract();
        }

        // Indoor proximity detector -> [E] prompt!
        let near = null;
        let best = Infinity;
        for (const p of indoorProps) {
          const d = Math.hypot(
            indoorAdithya.guy.position.x - p.px,
            indoorAdithya.guy.position.z - p.pz
          );
          if (d < p.radius && d < best) {
            best = d;
            near = {
              target: p.target,
              prompt:
                p.target === 'bed' && sleepingNow
                  ? 'WAKE UP · SUNNY DAY'
                  : p.prompt,
            };
          }
        }
        activeNearTarget = sleepingNow ? 'bed' : near ? near.target : null;
        const nearPayload = sleepingNow
          ? { target: 'bed', prompt: 'WAKE UP · SUNNY DAY' }
          : near;
        const keyStr = nearPayload ? `${nearPayload.target}:${sleepingNow}` : '';
        if (keyStr !== lastNearSent) {
          lastNearSent = keyStr;
          stateRef.current.onNearChange?.(nearPayload);
        }

        indoorProps.forEach((p, i) => {
          const active = activeNearTarget === p.target;
          p.ring.material.opacity = active ? 0.95 : 0.45;
          if (!prefersReduced) {
            const s = (active ? 1.1 : 1.0) + Math.sin(t * 3 + i) * 0.05;
            p.ring.scale.set(s, s, 1);
          }
        });

        dragAngle += (targetDragAngle - dragAngle) * 0.08;
        zoomFactor += (targetZoom - zoomFactor) * 0.08;
        lookGoal.set(0.0, 1.05, -48.2);
        offset.set(0, 6.2, 10.6).multiplyScalar(zoomFactor);
        offset.applyAxisAngle(THREE.Object3D.DEFAULT_UP, dragAngle * 0.55);
        posGoal.copy(lookGoal).add(offset);
        camera.position.lerp(posGoal, prefersReduced ? 1 : 0.085);
        currentLook.lerp(lookGoal, prefersReduced ? 1 : 0.085);
        camera.lookAt(currentLook);
        renderer.render(scene, camera);
        return;
      }

      if (curSec !== prevSection) {
        prevSection = curSec;
        targetDragAngle = 0;
        targetZoom = 1.0;
      }

      if (interactRef.current > 0) {
        interactRef.current = 0;
        triggerInteract();
      }
      if (knockRef.current > 0) {
        knockRef.current = 0;
        neighborDoorTimer = 2.8;
        triggerBurst(-10.55, 1.1, 2.25, 0xfbbf24);
      }
      if (sleepyRef.current > 0) {
        sleepyRef.current = 0;
        adithya.setGreeting('Getting sleepy... bed time! 😴');
        adithya.bubble.visible = true;
        myHomeDoorTimer = 1.6;
        triggerBurst(-1.52, 1.15, -0.58, 0xc084fc);
      }
      if (wakeRef.current > 0) {
        wakeRef.current = 0;
        adithya.setGreeting('Good morning! Sunny day! ☀️');
        adithya.bubble.visible = true;
        if (hopY === 0) hopVel = 0.16;
        triggerBurst(adithya.guy.position.x, 1.35, adithya.guy.position.z, 0xfde047);
      }
      if (teleportRef.current) {
        const dest = teleportRef.current;
        teleportRef.current = null;
        introDone = true;
        adithya.guy.visible = true;
        if (dest === 'neighbor') {
          adithya.guy.position.set(-10.15, 0.06, 2.25);
          adithya.guy.rotation.y = -Math.PI / 2;
          neighborDoorTimer = 2.8;
        } else if (dest === 'market') {
          adithya.guy.position.set(10.55, 0.06, 2.2);
          adithya.guy.rotation.y = Math.PI / 2;
        } else if (dest === 'fetchbox') {
          adithya.guy.position.set(9.75, 0.06, 0.92);
          adithya.guy.rotation.y = Math.PI;
        } else if (dest === 'myhome') {
          adithya.guy.position.set(-1.52, 0.06, -0.35);
          adithya.guy.rotation.y = Math.PI;
          myHomeDoorTimer = 2.2;
        } else {
          adithya.guy.position.set(-1.45, 0.06, 2.05);
          adithya.guy.rotation.y = 0;
        }
        playerHeading = adithya.guy.rotation.y;
      }
      if (resetGemsRef.current > 0) {
        resetGemsRef.current = 0;
        collectedCount = 0;
        gems.forEach((g) => {
          g.collected = false;
          g.mesh.visible = true;
        });
        adithya.setGreeting('Use WASD to walk! 🎮');
      }

      if (jumpRef.current > 0) {
        jumpRef.current = 0;
        if (hopY === 0) {
          hopVel = 0.18;
          stateRef.current.onJump?.();
        }
      }

      // Adaptive FPS governor
      if (!isLow && dt > 0.036) {
        slowAccum += dt;
        frameCount++;
        if (frameCount > 30 && slowAccum / frameCount > 0.042 && adaptiveCap > 0.9) {
          adaptiveCap = 0.9;
          renderer.setPixelRatio(0.9);
        }
      } else if (isLow && renderer.getPixelRatio() !== 0.85) {
        renderer.setPixelRatio(0.85);
      } else if (!isLow && renderer.getPixelRatio() !== Math.min(window.devicePixelRatio || 1, adaptiveCap)) {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, adaptiveCap));
      }

      // 4-part natural lighting: Morning / Afternoon Sunshine / Dull Evening / Late Night
      const isMorning = curTheme === 'morning';
      const isDay = curTheme === 'day';
      const isDusk = curTheme === 'dusk';
      const targetSky = isMorning ? skyMorning : isDay ? skyDay : isDusk ? skyDusk : skyNight;
      scene.background.lerp(targetSky, 0.06);
      scene.fog.color.lerp(targetSky, 0.06);
      scene.fog.density += ((isDay ? 0.008 : isMorning ? 0.011 : isDusk ? 0.019 : 0.016) - scene.fog.density) * 0.06;

      hemi.color.lerp(new THREE.Color(isDay ? 0xffffff : isMorning ? 0xfff3d6 : isDusk ? 0xd8ccd6 : 0xc7d2fe), 0.06);
      hemi.groundColor.lerp(new THREE.Color(isDay ? 0xdbeafe : isMorning ? 0xcbd5e1 : 0x303652), 0.06);
      hemi.intensity += ((isDay ? 1.68 : isMorning ? 1.38 : isDusk ? 0.92 : 1.15) - hemi.intensity) * 0.06;
      keyLight.color.lerp(new THREE.Color(isDay ? 0xfffdf2 : isMorning ? 0xffe4b5 : isDusk ? 0xd9b5a3 : 0xfef08a), 0.06);
      keyLight.intensity += ((isDay ? 1.65 : isMorning ? 1.28 : isDusk ? 0.82 : 1.05) - keyLight.intensity) * 0.06;
      starMat.opacity += ((isDay || isMorning ? 0.0 : isDusk ? 0.2 : 0.88) - starMat.opacity) * 0.06;

      skylineMat.color.lerp(new THREE.Color(isDay ? 0x73859d : isMorning ? 0x6b7c93 : isDusk ? 0x453d4f : 0x182036), 0.06);
      const showSun = isMorning || isDay;
      winLights.visible = !showSun;
      moon.visible = !showSun;
      sunGroup.visible = showSun;
      if (showSun) {
        const sunTargetY = isDay ? 18.5 : 10.2;
        const sunTargetX = isDay ? 11.5 : 18.0;
        sunGroup.position.y += (sunTargetY - sunGroup.position.y) * 0.05;
        sunGroup.position.x += (sunTargetX - sunGroup.position.x) * 0.05;
        sunCore.material.color.setHex(isDay ? 0xfef08a : 0xfdba74);
        sunHalo.material.opacity = isDay ? 0.44 : 0.26;
        sunHalo.lookAt(camera.position);
      }
      clouds.forEach((cl) => {
        cl.group.visible = showSun || isDusk;
        if (!prefersReduced && cl.group.visible) {
          cl.group.position.x = cl.baseX + Math.sin(t * cl.speed + cl.phase) * 2.4;
          cl.group.position.y = cl.baseY + Math.cos(t * 0.35 + cl.phase) * 0.25;
        }
      });

      // Rain
      rain.visible = isRain && !prefersReduced;
      if (rain.visible) {
        const arr = rainGeo.attributes.position.array;
        const limit = isLow ? 80 : rainCount;
        for (let i = 0; i < limit; i++) {
          const i3 = i * 3;
          arr[i3 + 1] -= rainVel[i] * dt;
          if (arr[i3 + 1] < 0) arr[i3 + 1] = 13.5;
        }
        rainGeo.attributes.position.needsUpdate = true;
        rainGeo.setDrawRange(0, limit);
      }

      // ─── ENTRANCE CUTSCENE: open front door, walk out & say Hi! ───
      let moveX = 0;
      let moveZ = 0;
      if (!introDone) {
        introTime += dt;
        const doorTarget = introTime < 0.42 ? 0 : introTime < 2.35 ? -1.18 : 0;
        doorPivot.rotation.y += (doorTarget - doorPivot.rotation.y) * Math.min(1, dt * 6.5);
        adithya.guy.visible = introTime >= 0.48;

        if (introTime >= 0.65 && introTime < 2.15) {
          const prog = (introTime - 0.65) / 1.5;
          const ease = 1 - Math.pow(1 - prog, 2);
          adithya.guy.position.x = DOOR_WORLD_X + (0.07 * ease);
          adithya.guy.position.z = DOOR_START_Z + (3.6 * ease);
          adithya.guy.rotation.y = 0.08 * (1 - prog);
          walkPhase += dt * 11;
          adithya.legPivots[0].rotation.x = Math.sin(walkPhase) * 0.55;
          adithya.legPivots[1].rotation.x = -Math.sin(walkPhase) * 0.55;
          adithya.guy.position.y = 0.06 + Math.abs(Math.sin(walkPhase)) * 0.09;
        } else if (introTime >= 2.15) {
          adithya.legPivots[0].rotation.x *= 0.8;
          adithya.legPivots[1].rotation.x *= 0.8;
          adithya.guy.rotation.y *= 0.82;
          adithya.armPivot.rotation.z = -0.3 + Math.sin(t * 10.5) * 0.62;
          if (!adithya.bubble.visible) {
            adithya.setGreeting('Hi! Welcome to my home! 👋');
            adithya.bubble.visible = true;
            if (hopY === 0) hopVel = 0.16;
            triggerBurst(adithya.guy.position.x, 1.5, adithya.guy.position.z, 0xfde047);
            stateRef.current.onAvatarClick?.();
          }
          if (introTime >= 3.35) {
            introDone = true;
            hintSwapTimer = 3.2;
          }
        }
      } else {
        const homeDoorTarget = myHomeDoorTimer > 0 ? -1.18 : 0;
        if (myHomeDoorTimer > 0) myHomeDoorTimer -= dt;
        doorPivot.rotation.y += (homeDoorTarget - doorPivot.rotation.y) * Math.min(1, dt * 6.0);
        if (!greetHintSwapped) {
          hintSwapTimer -= dt;
          if (hintSwapTimer <= 0) {
            greetHintSwapped = true;
            adithya.setGreeting('Use WASD to walk! 🎮');
          }
        }
        if (!stateRef.current.modalOpen) {
          if (keys['w'] || keys['arrowup']) moveZ -= 1;
          if (keys['s'] || keys['arrowdown']) moveZ += 1;
          if (keys['a'] || keys['arrowleft']) moveX -= 1;
          if (keys['d'] || keys['arrowright']) moveX += 1;
          if (touchMoveRef?.current) {
            moveX += touchMoveRef.current.x;
            moveZ += touchMoveRef.current.z;
          }
        }
      }

      // Walkable rectangles across Main Rooftop + both bridges + Friend's Home + 24/7 Mart & Fetch Box
      const isWalkable = (px, pz) =>
        (px >= -4.8 && px <= 4.8 && pz >= -0.82 && pz <= 3.85) ||
        (px >= -8.6 && px <= -4.75 && pz >= 1.28 && pz <= 2.72) ||
        (px >= -10.95 && px <= -8.45 && pz >= -0.3 && pz <= 4.25) ||
        (px >= 4.75 && px <= 8.6 && pz >= 1.28 && pz <= 2.72) ||
        (px >= 8.45 && px <= 11.15 && pz >= 0.45 && pz <= 4.25);

      const moving = introDone && Math.hypot(moveX, moveZ) > 0.05;
      if (moving) {
        const len = Math.hypot(moveX, moveZ);
        const speed = (keys['shift'] ? 5.6 : 3.85) * dt;
        const curX = adithya.guy.position.x;
        const curZ = adithya.guy.position.z;
        const nx = curX + (moveX / len) * speed;
        const nz = curZ + (moveZ / len) * speed;
        if (isWalkable(nx, nz)) {
          adithya.guy.position.x = nx;
          adithya.guy.position.z = nz;
        } else if (isWalkable(nx, curZ)) {
          adithya.guy.position.x = nx;
        } else if (isWalkable(curX, nz)) {
          adithya.guy.position.z = nz;
        }

        const targetAngle = Math.atan2(moveX, moveZ);
        let diff = targetAngle - playerHeading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        playerHeading += diff * 0.16;
        adithya.guy.rotation.y = playerHeading;

        walkPhase += dt * (keys['shift'] ? 14 : 10);
        adithya.legPivots[0].rotation.x = Math.sin(walkPhase) * 0.55;
        adithya.legPivots[1].rotation.x = -Math.sin(walkPhase) * 0.55;
        adithya.armPivot.rotation.z = -0.35 + Math.cos(walkPhase) * 0.25;
      } else if (introDone) {
        adithya.legPivots[0].rotation.x *= 0.82;
        adithya.legPivots[1].rotation.x *= 0.82;
        if (!prefersReduced) adithya.armPivot.rotation.z = -0.35 + Math.sin(t * 6.0) * 0.44;
      }

      // Gravity jump physics
      if (hopY > 0 || hopVel !== 0) {
        hopY += hopVel;
        hopVel -= 0.011;
        if (hopY <= 0) {
          hopY = 0;
          hopVel = 0;
        }
      }
      if (introDone || introTime >= 2.15 || introTime < 0.65) {
        adithya.guy.position.y = 0.06 + hopY + (moving && hopY === 0 ? Math.abs(Math.sin(walkPhase)) * 0.08 : 0);
      }

      // Animate customers & neighbor visitors gently!
      allVisitors.forEach((v) => {
        if (!prefersReduced) {
          const u = 0.5 + 0.5 * Math.sin(t * v.speed + v.phase);
          const vx = v.a[0] + (v.b[0] - v.a[0]) * u;
          const vz = v.a[1] + (v.b[1] - v.a[1]) * u;
          const dir = Math.cos(t * v.speed + v.phase) >= 0 ? 1 : -1;
          v.actor.group.position.x = vx;
          v.actor.group.position.z = vz;
          v.actor.group.rotation.y = Math.atan2((v.b[0] - v.a[0]) * dir, (v.b[1] - v.a[1]) * dir);
          const sp = t * 5.2 + v.phase;
          v.actor.legL.rotation.x = Math.sin(sp) * 0.35;
          v.actor.legR.rotation.x = -Math.sin(sp) * 0.35;
        }
        if (v.actor.hopY > 0 || v.actor.hopVel !== 0) {
          v.actor.hopY += v.actor.hopVel;
          v.actor.hopVel -= 0.011;
          if (v.actor.hopY <= 0) {
            v.actor.hopY = 0;
            v.actor.hopVel = 0;
          }
        }
        v.actor.group.position.y = 0.06 + v.actor.hopY;
        if (v.actor.bubbleTimer > 0) {
          v.actor.bubbleTimer -= dt;
          if (v.actor.bubbleTimer <= 0) v.actor.bubble.visible = false;
        }
      });

      // Collectible Gem Check!
      gems.forEach((g, idx) => {
        if (g.collected) return;
        g.mesh.rotation.y = t * 2.4 + g.phase;
        g.mesh.position.y = g.baseY + Math.sin(t * 3.0 + g.phase) * 0.12;
        const d = Math.hypot(
          adithya.guy.position.x - g.mesh.position.x,
          adithya.guy.position.z - g.mesh.position.z
        );
        if (d < 0.92) {
          g.collected = true;
          g.mesh.visible = false;
          collectedCount += 1;
          triggerBurst(g.mesh.position.x, g.mesh.position.y, g.mesh.position.z, 0xfde047);
          stateRef.current.onGemCollect?.(collectedCount, gems.length, idx);
          if (collectedCount === gems.length) {
            adithya.setGreeting('All 6 gems found! GG 🏆');
            catHopVel = 0.14;
            kitty.bubble.visible = true;
            catBubbleTimer = 4.0;
            stateRef.current.onAllGems?.();
          }
        }
      });

      // Report current island zone so App triggers automatic Night Shift on returning home!
      const pxNow = adithya.guy.position.x;
      const curZone = pxNow < -5.2 ? 'west' : pxNow > 5.2 ? 'east' : 'home';
      if (curZone !== lastZoneSent) {
        lastZoneSent = curZone;
        stateRef.current.onZoneChange?.(curZone);
      }

      // Proximity station detector -> [E] Interact prompt!
      let nearest = null;
      let bestDist = Infinity;
      for (const p of interactiveProps) {
        const tx = p.px ?? p.obj.position.x;
        const tz = p.pz ?? p.obj.position.z;
        const d = Math.hypot(adithya.guy.position.x - tx, adithya.guy.position.z - tz);
        if (d < p.radius && d < bestDist) {
          bestDist = d;
          nearest = {
            target: p.target,
            prompt:
              p.target === 'myhome' && stateRef.current.sleepyReady
                ? '😴 OPEN DOOR · GO TO SLEEP INSIDE'
                : p.prompt,
          };
        }
      }
      if (stateRef.current.sleepyReady) {
        myHomeRing.material.opacity = 0.72 + Math.sin(t * 5.0) * 0.25;
        myHomeRing.material.color.setHex(0xfde047);
      } else {
        myHomeRing.material.color.setHex(0xc084fc);
      }
      // Smoothly swing Neighbor's Front Door on knock!
      if (neighborDoorTimer > 0) {
        neighborDoorTimer -= dt;
        nhDoorPivot.rotation.y += (1.15 - nhDoorPivot.rotation.y) * Math.min(1, dt * 7);
      } else {
        nhDoorPivot.rotation.y += (0 - nhDoorPivot.rotation.y) * Math.min(1, dt * 5);
      }
      activeNearTarget = nearest ? nearest.target : null;
      const nearKey = nearest ? nearest.target : '';
      if (nearKey !== lastNearSent) {
        lastNearSent = nearKey;
        stateRef.current.onNearChange?.(nearest);
      }

      // Always reflect red -> green module status even with reduced motion
      const doneList = stateRef.current.completedModules || [];
      interactiveProps.forEach((p, i) => {
        const isNear = activeNearTarget === p.target;
        const isDone = doneList.includes(p.target);
        const bm = statusBeacons[p.target];
        if (bm) {
          bm.material.color.setHex(isDone ? 0x4ade80 : 0xf43f5e);
          if (!prefersReduced) {
            bm.rotation.y = t * 2.2 + i;
            bm.position.y = 1.9 + Math.sin(t * 3 + i) * 0.1;
          }
        }
        p.ring.material.opacity = isNear || curSec === p.target ? 0.95 : isDone ? 0.72 : 0.42;
      });

      if (!prefersReduced) {
        rooftop.position.y = Math.sin(t * 0.8) * 0.06;
        fairyBulbs.forEach((b) => {
          const pulse = 0.5 + 0.5 * Math.sin(t * 3.1 + b.phase);
          tmpCol.setHex(b.baseHex).multiplyScalar(0.58 + pulse * 0.6);
          b.mat.color.copy(tmpCol);
        });
        steamPuffs.forEach((sp) => {
          const p = (t * 0.5 + sp.offset) % 1;
          sp.mesh.position.set(0.88 + Math.sin(t * 2 + sp.offset * 4) * 0.06, 1.18 + p * 0.72, 0.0);
          sp.mesh.scale.setScalar(0.5 + p * 0.85);
          sp.mesh.material.opacity = (1 - p) * 0.44;
        });
        adithya.headGroup.rotation.z = Math.sin(t * 2.0) * 0.05;
        adithya.bubble.position.y = 2.52 + Math.sin(t * 2.8) * 0.05;

        if (catHopY > 0 || catHopVel !== 0) {
          catHopY += catHopVel;
          catHopVel -= 0.012;
          if (catHopY <= 0) {
            catHopY = 0;
            catHopVel = 0;
          }
        }
        if (catBubbleTimer > 0) {
          catBubbleTimer -= dt;
          if (catBubbleTimer <= 0) kitty.bubble.visible = false;
        }
        kitty.cat.position.y = 0.94 + catHopY;
        kitty.tailPivot.rotation.z = Math.sin(t * 3.8) * 0.28;

        interactiveProps.forEach((p, i) => {
          const isNear = activeNearTarget === p.target;
          const s = (isNear ? 1.14 : 1.0) + Math.sin(t * (isNear ? 5 : 2.6) + i * 1.1) * 0.07;
          p.ring.scale.set(s, s, 1);
        });

        // Launch celebratory rooftop fireworks when Build = 100%!
        if (stateRef.current.fireworksActive) {
          fwCooldown -= dt;
          if (fwCooldown <= 0) {
            fwCooldown = 1.15;
            launchFirework();
          }
        }
        fwPool.forEach((fp) => {
          if (fp.life > 0) {
            fp.mesh.position.add(fp.vel);
            fp.vel.y -= 0.004;
            fp.life -= dt * 0.75;
            fp.mesh.scale.setScalar(Math.max(0.01, fp.life));
            if (fp.life <= 0) fp.mesh.visible = false;
          }
        });

        burst.forEach((b) => {
          if (b.life > 0) {
            b.mesh.position.add(b.vel);
            b.vel.y -= 0.008;
            b.life -= dt * 1.4;
            b.mesh.scale.setScalar(Math.max(0.01, b.life));
            if (b.life <= 0) b.mesh.visible = false;
          }
        });
      }

      // Subtle gentle floating on neighbor houses for living sky-village vibe
      if (!prefersReduced) {
        neighborHouses.forEach((h, idx) => {
          h.position.y = neighborSpecs[idx].y + Math.sin(t * 0.55 + idx * 1.1) * 0.1;
        });
      }

      // Play Mode zooms closer and centers the rooftop full-screen!
      const isPlaying = Boolean(stateRef.current.playMode);
      const view = ROOFTOP_VIEWS[curSec] || ROOFTOP_VIEWS.home;
      dragAngle += (targetDragAngle - dragAngle) * 0.08;
      zoomFactor += (targetZoom - zoomFactor) * 0.08;

      if (curSec === 'home') {
        const onSideIsland = Math.abs(adithya.guy.position.x) > 5.0;
        lookGoal.set(
          adithya.guy.position.x * (onSideIsland ? 0.96 : isPlaying ? 0.68 : 0.4) + (onSideIsland || isPlaying ? 0.0 : -0.6),
          1.45,
          adithya.guy.position.z * (onSideIsland ? 0.72 : isPlaying ? 0.55 : 0.3) + (onSideIsland ? 0.2 : -0.1)
        );
      } else {
        lookGoal.copy(view.target);
      }
      // Pull home camera slightly back on landing so neighborhood houses & bridges shine!
      const homeZoom = curSec === 'home' ? (Math.abs(adithya.guy.position.x) > 5.0 ? 0.88 : isPlaying ? 0.92 : 1.18) : 1.0;
      offset.copy(view.pos).sub(view.target).multiplyScalar(zoomFactor * homeZoom);
      offset.applyAxisAngle(THREE.Object3D.DEFAULT_UP, dragAngle);
      posGoal.copy(lookGoal).add(offset);

      const alpha = prefersReduced ? 1 : 0.065;
      camera.position.lerp(posGoal, alpha);
      currentLook.lerp(lookGoal, alpha);
      camera.lookAt(currentLook);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [onFallback, touchMoveRef]);

  return <div ref={mountRef} className="scene-canvas" aria-hidden="true" />;
}
