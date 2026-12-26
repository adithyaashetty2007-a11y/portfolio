import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export const ISLAND_VIEWS = {
  home: {
    pos: new THREE.Vector3(-4.2, 5.2, 14.8),
    target: new THREE.Vector3(-0.9, 1.9, -0.4),
  },
  skills: {
    pos: new THREE.Vector3(-10.8, 4.8, 9.2),
    target: new THREE.Vector3(-1.4, 1.8, -0.5),
  },
  projects: {
    pos: new THREE.Vector3(7.6, 4.8, 11.4),
    target: new THREE.Vector3(1.4, 2.0, -0.8),
  },
  journey: {
    pos: new THREE.Vector3(-9.2, 5.2, -8.5),
    target: new THREE.Vector3(-0.6, 1.8, 0.2),
  },
  certs: {
    pos: new THREE.Vector3(-2.6, 6.4, -11.5),
    target: new THREE.Vector3(-0.4, 1.8, 0.0),
  },
  contact: {
    pos: new THREE.Vector3(-3.8, 3.6, 11.6),
    target: new THREE.Vector3(-0.4, 1.5, 4.2),
  },
};

function lambert(color, opts = {}) {
  return new THREE.MeshLambertMaterial({ color, flatShading: true, ...opts });
}

function addShadowBlob(parent, rx, rz, y = 0.03, opacity = 0.2) {
  const geo = new THREE.CircleGeometry(1, 14);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x0f1f30,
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

function createHimalayanPeak(radius, height, color = 0x3b4d63, snowHeight = 0.44) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 7), lambert(color));
  base.position.y = height / 2;
  g.add(base);

  const capH = height * snowHeight;
  const capR = radius * snowHeight * 1.02;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(capR, capH, 7), lambert(0xeef6fc));
  cap.position.y = height - capH / 2 + 0.05;
  g.add(cap);
  return g;
}

function createSnowPine(scale = 1) {
  const tree = new THREE.Group();
  addShadowBlob(tree, 0.9 * scale, 0.9 * scale, 0.02, 0.2);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.95, 6), lambert(0x5b3c25));
  trunk.position.y = 0.45;
  tree.add(trunk);

  const pineMat = lambert(0x1f5934);
  const snowMat = lambert(0xf1f7fc);
  [
    [1.18, 1.35, 1.25],
    [0.92, 1.2, 1.95],
    [0.64, 1.05, 2.6],
  ].forEach(([r, h, y]) => {
    const tier = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), pineMat);
    tier.position.y = y;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.72, h * 0.46, 7), snowMat);
    cap.position.y = y + h * 0.28;
    tree.add(tier, cap);
  });

  tree.scale.setScalar(scale);
  return tree;
}

function createChristmasTree() {
  const tree = new THREE.Group();
  addShadowBlob(tree, 1.75, 1.75, 0.03, 0.28);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.1, 7), lambert(0x5c3820));
  trunk.position.y = 0.52;
  tree.add(trunk);

  // 5 lush snow-dusted evergreen tiers
  const darkPine = lambert(0x17522c);
  const lightPine = lambert(0x226e3d);
  const snowMat = lambert(0xf4f9fd);

  const tiers = [
    [1.92, 1.55, 1.45],
    [1.56, 1.42, 2.28],
    [1.22, 1.28, 3.04],
    [0.9, 1.14, 3.74],
    [0.58, 0.98, 4.38],
  ];
  tiers.forEach(([r, h, y], idx) => {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(r, h, 10),
      idx % 2 === 0 ? darkPine : lightPine
    );
    cone.position.y = y;
    cone.rotation.y = idx * 0.4;
    tree.add(cone);

    // Light snow dusting along top cap of each tier
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.62, h * 0.34, 10), snowMat);
    cap.position.y = y + h * 0.34;
    cap.rotation.y = idx * 0.4;
    tree.add(cap);
  });

  // Glowing golden 3D Star topper!
  const starMat = new THREE.MeshBasicMaterial({ color: 0xffde59 });
  const star1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), starMat);
  star1.position.y = 5.08;
  const star2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  star2.position.y = 5.08;
  const starGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.22, depthWrite: false })
  );
  starGlow.position.y = 5.08;
  tree.add(star1, star2, starGlow);

  // Spiral golden tinsel garland beads + 34 glowing twinkling fairy lights!
  const lightColors = [0xffd166, 0xef4444, 0x38bdf8, 0x22c55e, 0xf472b6, 0xffffff];
  const bulbs = [];
  const garlandMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });

  for (let i = 0; i < 34; i++) {
    const f = i / 33; // 0 (bottom) -> 1 (top)
    const angle = f * Math.PI * 10.5;
    const y = 1.05 + f * 3.52;
    const r = (1 - f * 0.78) * 1.82;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;

    const hex = lightColors[i % lightColors.length];
    const bulbMat = new THREE.MeshBasicMaterial({ color: hex });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 7, 7), bulbMat);
    bulb.position.set(x, y, z);
    tree.add(bulb);
    bulbs.push({ mesh: bulb, mat: bulbMat, baseHex: hex, phase: i * 0.55 });

    // Subtle tiny gold garland bead between lights
    if (i % 2 === 0) {
      const gb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 5, 5), garlandMat);
      gb.position.set(Math.cos(angle + 0.3) * (r * 0.98), y + 0.08, Math.sin(angle + 0.3) * (r * 0.98));
      tree.add(gb);
    }
  }

  // Classic red & gold spherical ornaments
  const ornColors = [0xdc2626, 0xf59e0b, 0x2563eb];
  for (let i = 0; i < 14; i++) {
    const f = 0.08 + (i / 14) * 0.78;
    const a = i * 2.399 + 0.5;
    const r = (1 - f * 0.76) * 1.72;
    const y = 1.0 + f * 3.4;
    const orn = new THREE.Mesh(
      new THREE.SphereGeometry(0.115, 8, 8),
      lambert(ornColors[i % ornColors.length])
    );
    orn.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    tree.add(orn);
  }

  // Warm soft point-light glow radiating onto the snow under the tree!
  const treeGlow = new THREE.PointLight(0xffcf70, 2.2, 11, 1.5);
  treeGlow.position.set(0, 2.8, 0.8);
  tree.add(treeGlow);

  return { tree, star1, starGlow, bulbs, treeGlow };
}

function createGiftBox(boxHex, ribbonHex, size = 0.72) {
  const g = new THREE.Group();
  addShadowBlob(g, size * 0.72, size * 0.72, 0.02, 0.25);

  const body = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.78, size), lambert(boxHex));
  body.position.y = size * 0.39;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(size * 1.08, size * 0.18, size * 1.08), lambert(boxHex));
  lid.position.y = size * 0.82;

  const ribbonMat = lambert(ribbonHex);
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(size * 1.1, size * 0.86, size * 0.18), ribbonMat);
  r1.position.y = size * 0.45;
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(size * 0.18, size * 0.86, size * 1.1), ribbonMat);
  r2.position.y = size * 0.45;
  const bowL = new THREE.Mesh(new THREE.BoxGeometry(size * 0.26, size * 0.14, size * 0.16), ribbonMat);
  bowL.position.set(-size * 0.14, size * 0.96, 0);
  bowL.rotation.z = 0.42;
  const bowR = new THREE.Mesh(new THREE.BoxGeometry(size * 0.26, size * 0.14, size * 0.16), ribbonMat);
  bowR.position.set(size * 0.14, size * 0.96, 0);
  bowR.rotation.z = -0.42;

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(size * 0.65, size * 0.8, 16),
    new THREE.MeshBasicMaterial({
      color: ribbonHex,
      transparent: true,
      opacity: 0.56,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;

  g.add(body, lid, r1, r2, bowL, bowR, ring);
  return { group: g, lid, ring };
}

function createHimalayanChristmasHome() {
  const house = new THREE.Group();
  addShadowBlob(house, 2.5, 2.0, 0.02, 0.28);

  // Stone foundation plinth (Himachali timber-stone style!)
  const stone = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.45, 2.65), lambert(0x707780));
  stone.position.y = 0.225;
  house.add(stone);

  // Warm cedar log cabin walls
  const walls = new THREE.Mesh(new THREE.BoxGeometry(3.25, 1.75, 2.45), lambert(0x7a4e2e));
  walls.position.y = 1.3;
  house.add(walls);

  // Pale cream trim beams & dark timber posts
  const trim = lambert(0x4d311c);
  [
    [-1.62, 1.22],
    [1.62, 1.22],
    [-1.62, -1.22],
    [1.62, -1.22],
  ].forEach(([tx, tz]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.82, 0.18), trim);
    p.position.set(tx, 1.32, tz);
    house.add(p);
  });

  // Heavy snow-blanketed pitched roof!
  const roofWood = new THREE.Mesh(new THREE.ConeGeometry(2.72, 1.55, 4), lambert(0x523120));
  roofWood.rotation.y = Math.PI / 4;
  roofWood.scale.set(1.22, 1, 0.94);
  roofWood.position.y = 2.86;
  house.add(roofWood);

  const snowCap = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.48, 4), lambert(0xf6faff));
  snowCap.rotation.y = Math.PI / 4;
  snowCap.scale.set(1.24, 1, 0.96);
  snowCap.position.y = 3.04;
  house.add(snowCap);

  // Snow roof eaves trim + cute fairy lights draped across front eave!
  const eave = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.2, 2.95), lambert(0xeef6fc));
  eave.position.y = 2.22;
  house.add(eave);

  const eaveLightColors = [0xffd166, 0xef4444, 0x22c55e, 0x38bdf8];
  const eaveBulbs = [];
  for (let i = 0; i < 9; i++) {
    const x = -1.6 + i * 0.4;
    const hex = eaveLightColors[i % eaveLightColors.length];
    const bMat = new THREE.MeshBasicMaterial({ color: hex });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 6), bMat);
    b.position.set(x, 2.08 - Math.sin((i / 8) * Math.PI) * 0.14, 1.5);
    house.add(b);
    eaveBulbs.push({ mat: bMat, baseHex: hex, phase: i * 0.6 });
  }

  // Stone chimney with snowy rim
  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.35, 0.48), lambert(0x636870));
  chim.position.set(1.05, 3.05, -0.45);
  const chimSnow = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.58), lambert(0xf6faff));
  chimSnow.position.set(1.05, 3.74, -0.45);
  house.add(chim, chimSnow);

  // Front wooden door + festive Christmas Wreath & red bow!
  const doorStep = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 0.55), lambert(0xdde8f2));
  doorStep.position.set(0, 0.1, 1.48);
  house.add(doorStep);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.18, 0.1), lambert(0x3f2414));
  door.position.set(0, 0.96, 1.24);
  house.add(door);

  const wreath = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.055, 6, 12),
    lambert(0x1f6e3a)
  );
  wreath.position.set(0, 1.18, 1.31);
  const bow = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.06), lambert(0xdc2626));
  bow.position.set(0, 1.0, 1.33);
  house.add(wreath, bow);

  // Warm glowing golden windows + wood mullions!
  const winMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
  const frameMat = lambert(0xf1e8d8);
  [-1.0, 1.0].forEach((wx) => {
    const wf = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.08), frameMat);
    wf.position.set(wx, 1.32, 1.23);
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.09), winMat);
    w.position.set(wx, 1.32, 1.24);
    const mh = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 0.1), trim);
    mh.position.set(wx, 1.32, 1.25);
    const mv = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.1), trim);
    mv.position.set(wx, 1.32, 1.25);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.1, 0.22), lambert(0xf4f9fd));
    sill.position.set(wx, 0.96, 1.3);
    house.add(wf, w, mh, mv, sill);
  });

  // Warm side window
  const swf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.66, 0.66), frameMat);
  swf.position.set(1.63, 1.32, 0.0);
  const sw = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.52, 0.52), winMat);
  sw.position.set(1.64, 1.32, 0.0);
  house.add(swf, sw);

  // Subtle warm porch light spilling onto snow
  const porchLight = new THREE.PointLight(0xffb84d, 1.6, 8, 1.6);
  porchLight.position.set(0, 1.45, 2.0);
  house.add(porchLight);

  return { house, windowMat: winMat, eaveBulbs, porchLight };
}

function createSnowman() {
  const sm = new THREE.Group();
  addShadowBlob(sm, 0.62, 0.62, 0.02, 0.2);
  const snow = lambert(0xf4f8fc);
  const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8), snow);
  b1.position.y = 0.42;
  const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), snow);
  b2.position.y = 1.0;
  const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), snow);
  b3.position.y = 1.44;
  sm.add(b1, b2, b3);

  // Red scarf + carrot nose + eyes + top hat
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.06, 6, 12), lambert(0xdc2626));
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.24;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.28, 6), lambert(0xf97316));
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.44, 0.28);
  const coal = lambert(0x1e293b);
  [-0.08, 0.08].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), coal);
    eye.position.set(ex, 1.5, 0.21);
    sm.add(eye);
  });
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 10), coal);
  brim.position.y = 1.66;
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.28, 10), coal);
  hat.position.y = 1.8;
  sm.add(scarf, nose, brim, hat);
  return sm;
}

function createCampfire() {
  const fire = new THREE.Group();
  const stoneMat = lambert(0x6f7378);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12, 0), stoneMat);
    s.position.set(Math.cos(a) * 0.36, 0.07, Math.sin(a) * 0.36);
    fire.add(s);
  }
  const logMat = lambert(0x5a3a22);
  for (let i = 0; i < 2; i++) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.62, 5), logMat);
    l.rotation.z = Math.PI / 2;
    l.rotation.y = i * 1.15;
    l.position.y = 0.09;
    fire.add(l);
  }
  const flameOuter = new THREE.Mesh(
    new THREE.ConeGeometry(0.26, 0.72, 6),
    new THREE.MeshBasicMaterial({ color: 0xff6b22 })
  );
  flameOuter.position.y = 0.38;
  const flameInner = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.45, 5),
    new THREE.MeshBasicMaterial({ color: 0xffe066 })
  );
  flameInner.position.y = 0.28;
  const fireLight = new THREE.PointLight(0xff8c3a, 1.4, 7, 1.6);
  fireLight.position.y = 0.65;
  fire.add(flameOuter, flameInner, fireLight);
  return { fire, flameOuter, flameInner, fireLight };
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

function drawSpeechBubble(canvas, text) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const x = 18;
  const y = 14;
  const bw = w - 36;
  const bh = h - 54;
  const r = 34;

  ctx.shadowColor = 'rgba(10, 22, 38, 0.35)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#fffaf0';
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
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.38)';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#14212e';
  ctx.font = '700 40px "DM Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, y + bh / 2 + 2);
}

function createAdithyaCharacter() {
  const guy = new THREE.Group();
  addShadowBlob(guy, 0.44, 0.44, 0.02, 0.25);

  const skinMat = lambert(0xb47d54);
  const shirtMat = lambert(0xcde0f5); // Light powder-blue shirt from photo!
  const pantsMat = lambert(0x1b2028);
  const bootMat = lambert(0x6b4423);
  const hairMat = lambert(0x191618);
  const scarfMat = lambert(0xdc2626); // Cozy festive red scarf!
  const lanyardMat = lambert(0x172235);

  [-0.11, 0.11].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.48, 7), pantsMat);
    leg.position.set(lx, 0.29, 0);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.22), bootMat);
    foot.position.set(lx, 0.05, 0.04);
    guy.add(leg, foot);
  });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.24), shirtMat);
  torso.position.y = 0.76;
  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.48, 0.02), lambert(0xbad2ec));
  placket.position.set(0, 0.76, 0.125);
  guy.add(torso, placket);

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

  // Cozy festive red scarf around neck + hanging tail!
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.052, 6, 12), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.03;
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.3, 0.04), scarfMat);
  scarfTail.position.set(0.12, 0.86, 0.14);
  scarfTail.rotation.z = -0.18;
  guy.add(scarf, scarfTail);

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

  // Curly dark hair puffs matching photo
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

  // Left hand holding a warm glowing Christmas lantern!
  const lSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.36, 6), shirtMat);
  lSleeve.position.set(-0.29, 0.78, 0.08);
  lSleeve.rotation.set(-0.52, 0, 0.26);
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 7, 7), skinMat);
  lHand.position.set(-0.34, 0.65, 0.2);
  guy.add(lSleeve, lHand);

  const lantern = new THREE.Group();
  lantern.position.set(-0.34, 0.45, 0.22);
  const lCap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.05, 6), lambert(0x334155));
  lCap.position.y = 0.14;
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.05, 6), lambert(0x334155));
  lBase.position.y = -0.06;
  const lGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.18, 6),
    new THREE.MeshBasicMaterial({ color: 0xffd166 })
  );
  lGlass.position.y = 0.04;
  const lGlow = new THREE.PointLight(0xffcb5c, 1.0, 4.5, 1.6);
  lGlow.position.y = 0.05;
  lantern.add(lCap, lBase, lGlass, lGlow);
  guy.add(lantern);

  // Right arm waving warmly!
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
    "Hi! I'm Adithya 👋",
    'Merry Christmas! 🎄',
    'Open the gift boxes 🎁',
    'Still learning AI ✨',
  ];
  const bubbleCanvas = document.createElement('canvas');
  bubbleCanvas.width = 520;
  bubbleCanvas.height = 172;
  drawSpeechBubble(bubbleCanvas, greetings[0]);
  const bubbleTex = new THREE.CanvasTexture(bubbleCanvas);
  bubbleTex.colorSpace = THREE.SRGBColorSpace;
  const bubble = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: bubbleTex, transparent: true, depthTest: false })
  );
  bubble.position.set(0, 2.26, 0.05);
  bubble.scale.set(2.35, 0.78, 1);
  bubble.renderOrder = 10;
  guy.add(bubble);

  let greetIdx = 0;
  const cycleGreeting = () => {
    greetIdx = (greetIdx + 1) % greetings.length;
    drawSpeechBubble(bubbleCanvas, greetings[greetIdx]);
    bubbleTex.needsUpdate = true;
  };

  guy.scale.setScalar(1.38);
  return { guy, armPivot, headGroup, bubble, lantern, cycleGreeting };
}

export default function IslandScene({
  section,
  theme,
  lowPower,
  onFallback,
  onGiftClick,
  sparkleKey,
}) {
  const mountRef = useRef(null);
  const stateRef = useRef({ section, theme, lowPower, onGiftClick });
  stateRef.current = { section, theme, lowPower, onGiftClick };
  const sparkleRef = useRef(0);

  useEffect(() => {
    if (sparkleKey > 0) sparkleRef.current = 1.0;
  }, [sparkleKey]);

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
    const skyTwilight = new THREE.Color(0x162b47);
    const skyMorning = new THREE.Color(0xaed3ec);
    scene.background = skyTwilight.clone();
    scene.fog = new THREE.FogExp2(0x162b47, 0.017);

    const camera = new THREE.PerspectiveCamera(
      44,
      container.clientWidth / container.clientHeight,
      0.5,
      190
    );
    camera.position.copy(ISLAND_VIEWS.home.pos);
    const currentLook = ISLAND_VIEWS.home.target.clone();
    camera.lookAt(currentLook);

    // Cozy alpine lighting (zero heavy shadow maps!)
    const hemi = new THREE.HemisphereLight(0xcde6ff, 0x3b4d63, 0.72);
    scene.add(hemi);
    const moonSun = new THREE.DirectionalLight(0xffe7c2, 0.85);
    moonSun.position.set(18, 22, 16);
    scene.add(moonSun);

    // Snow-blanketed ground plateau
    const snowGround = new THREE.Mesh(
      new THREE.CylinderGeometry(24, 28, 1.2, 28),
      lambert(0xe8f1f8)
    );
    snowGround.position.y = -0.6;
    scene.add(snowGround);

    // Outer icy snowy valley floor extending into fog
    const valleyFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 180),
      lambert(0xd5e5f2)
    );
    valleyFloor.rotation.x = -Math.PI / 2;
    valleyFloor.position.y = -0.18;
    scene.add(valleyFloor);

    // Subtle frozen alpine pond gleaming in foreground right!
    const pond = new THREE.Mesh(
      new THREE.CircleGeometry(3.4, 24),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.34 })
    );
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(-4.6, 0.03, 5.2);
    pond.scale.set(1.3, 0.75, 1);
    scene.add(pond);

    // Majestic snow-capped Himalayan mountain ring encircling the valley!
    [
      [-22, -26, 13, 21, 0x374a63],
      [-6, -34, 15, 27, 0x2f4159],
      [12, -30, 14, 23, 0x394d66],
      [28, -20, 13, 19, 0x32455c],
      [-32, -8, 12, 18, 0x34475e],
      [32, 2, 12, 17, 0x2d3f54],
      [-24, 24, 11, 15, 0x3b4e66],
      [16, 26, 12, 16, 0x354860],
    ].forEach(([px, pz, r, h, col]) => {
      const peak = createHimalayanPeak(r, h, col);
      peak.position.set(px, -0.2, pz);
      peak.rotation.y = px * 0.2;
      scene.add(peak);
    });

    // Subtle glowing moon & twinkling stars in Himalayan twilight sky!
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
    );
    moon.position.set(-14, 19, -38);
    scene.add(moon);

    const starCount = 120;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = 32 + Math.random() * 28;
      starPositions[i * 3] = Math.cos(a) * d;
      starPositions[i * 3 + 1] = 10 + Math.random() * 22;
      starPositions[i * 3 + 2] = Math.sin(a) * d;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.34, transparent: true, opacity: 0.9 });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Stepping stone walkway leading from cottage door to mini-Adithyaa
    const pathMat = lambert(0x94a3b8);
    [
      [-1.0, 1.3],
      [-0.85, 2.05],
      [-0.65, 2.8],
      [-0.4, 3.55],
      [-0.1, 4.3],
    ].forEach(([sx, sz]) => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.08, 7), pathMat);
      st.position.set(sx, 0.03, sz);
      st.scale.set(1.15, 1, 0.85);
      scene.add(st);
    });

    // Snow-laden Himalayan Christmas Home (left-center)
    const home = createHimalayanChristmasHome();
    home.house.position.set(-1.3, 0, -0.8);
    home.house.rotation.y = 0.24;
    scene.add(home.house);

    // Rising cozy white chimney smoke puffs
    const smokePuffs = [];
    for (let i = 0; i < 5; i++) {
      const sp = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.2, 0),
        new THREE.MeshBasicMaterial({ color: 0xeef6fc, transparent: true, opacity: 0.58 })
      );
      scene.add(sp);
      smokePuffs.push({ mesh: sp, offset: i * 0.6 });
    }

    // GIANT FULLY-LIT HIMALAYAN CHRISTMAS TREE (hero right-center!)
    const xmas = createChristmasTree();
    xmas.tree.position.set(2.85, 0, -0.2);
    scene.add(xmas.tree);

    // Snowman beside cottage path
    const snowman = createSnowman();
    snowman.position.set(-3.45, 0, 1.55);
    snowman.rotation.y = 0.55;
    scene.add(snowman);

    // Warm crackling campfire & ember sparks
    const fire = createCampfire();
    fire.fire.position.set(0.95, 0, 2.65);
    scene.add(fire.fire);

    const embers = [];
    for (let i = 0; i < 6; i++) {
      const em = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.055, 0),
        new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffd166 : 0xff7b29 })
      );
      scene.add(em);
      embers.push({ mesh: em, offset: i * 0.48 });
    }

    // Surrounding snow-dusted Himalayan deodar/pine forest!
    [
      [-6.8, -3.5, 1.3],
      [-5.6, -6.2, 1.15],
      [-2.2, -7.2, 1.38],
      [2.6, -6.8, 1.25],
      [6.4, -4.6, 1.4],
      [7.8, -1.2, 1.12],
      [6.8, 2.6, 1.05],
      [-7.2, 1.4, 1.1],
      [-5.4, -0.6, 0.92],
      [0.4, -6.0, 1.0],
    ].forEach(([tx, tz, s]) => {
      const pine = createSnowPine(s);
      pine.position.set(tx, 0, tz);
      pine.rotation.y = tx * 0.5;
      scene.add(pine);
    });

    // Mini-Adithyaa waving hello in his light-blue shirt + cozy red scarf + glowing lantern!
    const adithya = createAdithyaCharacter();
    adithya.guy.position.set(-0.2, 0, 5.1);
    adithya.guy.rotation.y = -0.25;
    scene.add(adithya.guy);

    // 5 Interactive Clickable Christmas Gift Boxes mapped to portfolio sections!
    const gProjects = createGiftBox(0xdc2626, 0xfbbf24, 0.88); // Big Red & Gold -> Projects
    gProjects.group.position.set(1.85, 0, 1.35);
    gProjects.group.rotation.y = 0.25;

    const gSkills = createGiftBox(0x16a34a, 0xfde047, 0.72); // Green & Gold -> Skills
    gSkills.group.position.set(3.95, 0, 1.2);
    gSkills.group.rotation.y = -0.35;

    const gJourney = createGiftBox(0xf59e0b, 0xffffff, 0.72); // Gold & White -> Journey
    gJourney.group.position.set(2.9, 0, 1.9);
    gJourney.group.rotation.y = 0.12;

    const gCerts = createGiftBox(0x0284c7, 0xe0f2fe, 0.7); // Frosty Blue -> Certs
    gCerts.group.position.set(4.15, 0, 0.05);
    gCerts.group.rotation.y = 0.48;

    const gContact = createGiftBox(0x991b1b, 0xfef3c7, 0.6); // Cozy Maroon beside Adithyaa -> Contact
    gContact.group.position.set(-1.3, 0, 4.95);
    gContact.group.rotation.y = 0.3;

    const gifts = [
      { obj: gProjects, target: 'projects', label: 'PROJECTS GIFT OPENED', color: 0xef4444 },
      { obj: gSkills, target: 'skills', label: 'SKILLS GIFT OPENED', color: 0x22c55e },
      { obj: gJourney, target: 'journey', label: 'JOURNEY GIFT OPENED', color: 0xfbbf24 },
      { obj: gCerts, target: 'certs', label: 'CERTS GIFT OPENED', color: 0x38bdf8 },
      { obj: gContact, target: 'contact', label: 'CONTACT GIFT OPENED', color: 0xfde68a },
    ];
    gifts.forEach((g) => scene.add(g.obj.group));

    // Sparkle burst pool when clicking any gift or replay sparkle button!
    const burst = [];
    for (let i = 0; i < 12; i++) {
      const bp = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.085, 0),
        new THREE.MeshBasicMaterial({ color: 0xffd166 })
      );
      bp.visible = false;
      scene.add(bp);
      burst.push({ mesh: bp, vel: new THREE.Vector3(), life: 0 });
    }

    const triggerBurst = (x, y, z, color) => {
      burst.forEach((b, i) => {
        const a = (i / burst.length) * Math.PI * 2;
        b.mesh.material.color.setHex(i % 2 === 0 ? color : 0xffffff);
        b.mesh.position.set(x, y, z);
        b.mesh.visible = true;
        b.vel.set(Math.cos(a) * 0.085, 0.14 + (i % 3) * 0.025, Math.sin(a) * 0.085);
        b.life = 1.0;
      });
    };

    // Soft falling Himalayan snowflakes (1 single draw call!)
    const snowCount = 180;
    const snowPos = new Float32Array(snowCount * 3);
    const snowSpeed = new Float32Array(snowCount);
    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 40;
      snowPos[i * 3 + 1] = Math.random() * 18;
      snowPos[i * 3 + 2] = (Math.random() - 0.5) * 40;
      snowSpeed[i] = 0.9 + Math.random() * 1.1;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snowMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.18,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const snowfall = new THREE.Points(snowGeo, snowMat);
    scene.add(snowfall);

    // Interactive orbit, zoom & click raycaster
    let pointerX = 0;
    let pointerY = 0;
    let dragAngle = 0;
    let targetDragAngle = 0;
    let zoomFactor = 1.0;
    let targetZoom = 1.0;
    let isDragging = false;
    let lastX = 0;
    let downX = 0;
    let downY = 0;
    let hopVel = 0;
    let hopY = 0;

    const raycaster = new THREE.Raycaster();
    const clickNdc = new THREE.Vector2();

    const onPointerMove = (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
      if (isDragging) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        targetDragAngle = Math.max(-1.4, Math.min(1.4, targetDragAngle - dx * 0.0055));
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
        if (raycaster.intersectObject(adithya.guy, true).length > 0) {
          adithya.cycleGreeting();
          hopVel = 0.14;
        } else {
          for (const g of gifts) {
            if (raycaster.intersectObject(g.obj.group, true).length > 0) {
              triggerBurst(g.obj.group.position.x, 0.85, g.obj.group.position.z, g.color);
              stateRef.current.onGiftClick?.(g.target, g.label);
              break;
            }
          }
        }
      }
      isDragging = false;
    };
    const onWheel = (e) => {
      if (e.target !== renderer.domElement) return;
      targetZoom = Math.max(0.72, Math.min(1.4, targetZoom + e.deltaY * 0.0007));
    };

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

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (hidden) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const { section: curSec, theme: curTheme, lowPower: isLow } = stateRef.current;

      if (curSec !== prevSection) {
        prevSection = curSec;
        targetDragAngle = 0;
        targetZoom = 1.0;
      }

      if (sparkleRef.current > 0) {
        sparkleRef.current = 0;
        triggerBurst(xmas.tree.position.x, 4.9, xmas.tree.position.z, 0xffd166);
      }

      // Adaptive FPS governor keeps ₹40k–₹60k laptops silky & cool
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

      // Twilight vs Alpine Morning mood
      const isMorning = curTheme === 'morning';
      const targetSky = isMorning ? skyMorning : skyTwilight;
      scene.background.lerp(targetSky, 0.06);
      scene.fog.color.lerp(targetSky, 0.06);
      hemi.intensity += ((isMorning ? 1.15 : 0.72) - hemi.intensity) * 0.06;
      moonSun.intensity += ((isMorning ? 1.3 : 0.85) - moonSun.intensity) * 0.06;
      starMat.opacity += ((isMorning ? 0.0 : 0.9) - starMat.opacity) * 0.06;
      moon.visible = !isMorning;
      xmas.treeGlow.intensity += ((isMorning ? 0.7 : 2.3 + Math.sin(t * 2.5) * 0.3) - xmas.treeGlow.intensity) * 0.08;
      home.porchLight.intensity += ((isMorning ? 0.5 : 1.7) - home.porchLight.intensity) * 0.08;

      if (!prefersReduced) {
        // Twinkling multi-color Christmas tree fairy lights!
        xmas.bulbs.forEach((b) => {
          const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.8 + b.phase));
          tmpCol.setHex(b.baseHex).multiplyScalar(isMorning ? 0.88 : 0.55 + pulse * 0.75);
          b.mat.color.copy(tmpCol);
        });
        home.eaveBulbs.forEach((b) => {
          const pulse = 0.5 + 0.5 * Math.sin(t * 3.2 + b.phase);
          tmpCol.setHex(b.baseHex).multiplyScalar(0.55 + pulse * 0.65);
          b.mat.color.copy(tmpCol);
        });
        xmas.star1.rotation.y = t * 1.1;
        const sg = 1 + Math.sin(t * 3.0) * 0.14;
        xmas.starGlow.scale.setScalar(sg);

        // Chimney smoke rising into cold Himalayan air
        smokePuffs.forEach((sp) => {
          const p = (t * 0.3 + sp.offset) % 1;
          sp.mesh.position.set(
            home.house.position.x + 1.05 + p * 0.9 + Math.sin(t + sp.offset * 3) * 0.1,
            3.85 + p * 2.4,
            home.house.position.z - 0.65 - p * 0.35
          );
          sp.mesh.scale.setScalar(0.55 + p * 1.55);
          sp.mesh.material.opacity = (1 - p) * 0.55;
        });

        // Campfire flicker & embers
        fire.flameOuter.scale.set(1, 1 + Math.sin(t * 9.0) * 0.15, 1);
        fire.flameInner.scale.set(1, 1 + Math.cos(t * 11.5) * 0.18, 1);
        embers.forEach((em) => {
          const p = (t * 0.7 + em.offset) % 1;
          em.mesh.position.set(
            0.95 + Math.sin(t * 3 + em.offset * 5) * 0.16,
            0.55 + p * 1.6,
            2.65 + Math.cos(t * 2.4 + em.offset * 4) * 0.16
          );
          em.mesh.scale.setScalar((1 - p) * 0.92);
        });

        // Falling snow (lightweight single BufferAttribute loop)
        const sArr = snowGeo.attributes.position.array;
        const activeLimit = isLow ? 90 : snowCount;
        for (let i = 0; i < activeLimit; i++) {
          const i3 = i * 3;
          sArr[i3 + 1] -= snowSpeed[i] * dt;
          sArr[i3] += Math.sin(t * 0.6 + i) * 0.008;
          if (sArr[i3 + 1] < 0) sArr[i3 + 1] = 17.5;
        }
        snowGeo.attributes.position.needsUpdate = true;
        snowGeo.setDrawRange(0, activeLimit);

        // Mini-Adithyaa waving warmly + lantern swing + happy hop!
        if (hopY > 0 || hopVel > 0) {
          hopY += hopVel;
          hopVel -= 0.012;
          if (hopY <= 0) {
            hopY = 0;
            hopVel = 0;
          }
        }
        adithya.guy.position.y = hopY + Math.abs(Math.sin(t * 2.2)) * 0.025;
        adithya.armPivot.rotation.z = -0.35 + Math.sin(t * 6.0) * 0.44;
        adithya.headGroup.rotation.z = Math.sin(t * 2.2) * 0.055;
        adithya.lantern.rotation.z = Math.sin(t * 2.6) * 0.12;
        adithya.bubble.position.y = 2.28 + Math.sin(t * 2.8) * 0.055;

        // Pulsing glow rings under all 5 Christmas gift boxes
        gifts.forEach((g, i) => {
          const s = 1 + Math.sin(t * 2.7 + i * 1.3) * 0.1;
          g.obj.ring.scale.set(s, s, 1);
          g.obj.ring.material.opacity = curSec === g.target ? 0.92 : 0.45;
          g.obj.lid.position.y =
            (i === 0 ? 0.88 * 0.82 : i === 4 ? 0.6 * 0.82 : i === 3 ? 0.7 * 0.82 : 0.72 * 0.82) +
            (curSec === g.target ? 0.08 + Math.sin(t * 4) * 0.02 : 0);
        });

        // Sparkle burst particles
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

      const view = ISLAND_VIEWS[curSec] || ISLAND_VIEWS.home;
      dragAngle += (targetDragAngle - dragAngle) * 0.08;
      zoomFactor += (targetZoom - zoomFactor) * 0.08;
      offset.copy(view.pos).sub(view.target).multiplyScalar(zoomFactor);
      offset.applyAxisAngle(THREE.Object3D.DEFAULT_UP, dragAngle);
      posGoal.copy(view.target).add(offset);
      posGoal.x += pointerX * 0.45;
      posGoal.y -= pointerY * 0.2;
      lookGoal.copy(view.target);

      const alpha = prefersReduced ? 1 : 0.06;
      camera.position.lerp(posGoal, alpha);
      currentLook.lerp(lookGoal, alpha);
      camera.lookAt(currentLook);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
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
  }, [onFallback]);

  return <div ref={mountRef} className="scene-canvas" aria-hidden="true" />;
}
