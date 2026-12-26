import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export const ISLAND_VIEWS = {
  home: {
    pos: new THREE.Vector3(-4.4, 6.6, 16.5),
    target: new THREE.Vector3(-1.4, 1.3, -0.3),
  },
  skills: {
    pos: new THREE.Vector3(-11.8, 5.4, 9.8),
    target: new THREE.Vector3(-1.8, 1.35, -0.4),
  },
  projects: {
    pos: new THREE.Vector3(-13.2, 7.0, 2.8),
    target: new THREE.Vector3(-2.1, 1.3, -0.5),
  },
  journey: {
    pos: new THREE.Vector3(-10.2, 5.6, -9.8),
    target: new THREE.Vector3(-1.2, 1.4, 0.2),
  },
  certs: {
    pos: new THREE.Vector3(-3.4, 7.8, -12.6),
    target: new THREE.Vector3(-1.0, 1.3, 0.0),
  },
  contact: {
    pos: new THREE.Vector3(8.8, 5.8, 12.6),
    target: new THREE.Vector3(-0.7, 1.3, -0.3),
  },
};

function lambert(color, opts = {}) {
  return new THREE.MeshLambertMaterial({ color, flatShading: true, ...opts });
}

function wobbleGeometry(geo, amountXZ = 0.22, amountY = 0.05, seed = 1) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = Math.sin(x * 1.9 + z * 1.7 + seed) * Math.cos(y * 2.3 + seed * 0.7);
    const n2 = Math.cos(x * 2.7 - z * 2.1 + seed * 1.3);
    pos.setXYZ(i, x + n * amountXZ, y + n2 * amountY, z + n2 * amountXZ);
  }
  geo.computeVertexNormals();
  return geo;
}

function addShadowBlob(parent, rx, rz, y = 0.03, opacity = 0.24) {
  const geo = new THREE.CircleGeometry(1, 14);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x162620,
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

function createSculptedIsland() {
  const group = new THREE.Group();

  // Rock cliff skirt (Erangel weathered slate-brown)
  const rockGeo = wobbleGeometry(new THREE.CylinderGeometry(4.75, 3.65, 2.5, 18, 2), 0.26, 0.08, 3);
  const rock = new THREE.Mesh(rockGeo, lambert(0x6e6454));
  rock.position.y = -0.78;
  group.add(rock);

  // Mid stone shelf
  const shelfGeo = wobbleGeometry(new THREE.CylinderGeometry(4.95, 4.45, 0.62, 18, 1), 0.22, 0.05, 7);
  const shelf = new THREE.Mesh(shelfGeo, lambert(0x887963));
  shelf.position.y = 0.14;
  group.add(shelf);

  // Desaturated coastal sand
  const sandGeo = wobbleGeometry(new THREE.CylinderGeometry(4.58, 4.82, 0.36, 20, 1), 0.18, 0.04, 11);
  const sand = new THREE.Mesh(sandGeo, lambert(0xbda97d));
  sand.position.y = 0.56;
  group.add(sand);

  // Erangel olive-moss grass meadow
  const grassGeo = wobbleGeometry(new THREE.CylinderGeometry(3.45, 3.82, 0.3, 18, 1), 0.16, 0.05, 15);
  const grass = new THREE.Mesh(grassGeo, lambert(0x556b38));
  grass.position.y = 0.8;
  group.add(grass);

  // Soft shoreline foam rings (2 layered rings for lively ripple feel)
  const foamMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.44,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const foam = new THREE.Mesh(new THREE.RingGeometry(4.95, 5.45, 28), foamMat);
  foam.rotation.x = -Math.PI / 2;
  foam.position.y = 0.05;
  group.add(foam);

  // Instanced tactical olive grass tufts
  const tuftGeo = new THREE.ConeGeometry(0.08, 0.28, 4);
  const tuftMat = lambert(0x3f5429);
  const tuftCount = 34;
  const tufts = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < tuftCount; i++) {
    const a = (i / tuftCount) * Math.PI * 2 + Math.sin(i * 4.3) * 0.3;
    const r = 1.65 + (i % 5) * 0.34;
    dummy.position.set(Math.cos(a) * r, 0.99, Math.sin(a) * r);
    dummy.rotation.set((i % 3 - 1) * 0.12, a, (i % 2 - 0.5) * 0.18);
    dummy.scale.setScalar(0.8 + (i % 4) * 0.2);
    dummy.updateMatrix();
    tufts.setMatrixAt(i, dummy.matrix);
  }
  group.add(tufts);

  // Instanced wildflowers (1 draw call, per-instance colors!)
  const flowerGeo = new THREE.DodecahedronGeometry(0.085, 0);
  const flowerMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const flowerColors = [0xff7eb6, 0xffe066, 0xffffff, 0xff9f68];
  const flowerCount = 24;
  const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
  const col = new THREE.Color();
  for (let i = 0; i < flowerCount; i++) {
    const a = i * 2.399 + 0.5;
    const r = 1.85 + (i % 4) * 0.38;
    dummy.position.set(Math.cos(a) * r, 1.04, Math.sin(a) * r);
    dummy.scale.setScalar(0.85 + (i % 3) * 0.22);
    dummy.updateMatrix();
    flowers.setMatrixAt(i, dummy.matrix);
    col.setHex(flowerColors[i % flowerColors.length]);
    flowers.setColorAt(i, col);
  }
  flowers.instanceColor.needsUpdate = true;
  group.add(flowers);

  // Coastal shrubs (muted Erangel olive)
  const bushMat = lambert(0x3e592d);
  [
    [-1.85, 0.72, 1.0],
    [-1.4, -1.65, 0.9],
    [1.25, -1.75, 1.1],
    [2.65, 0.35, 0.85],
  ].forEach(([bx, bz, s]) => {
    const bush = new THREE.Group();
    const m1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42 * s, 0), bushMat);
    const m2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 * s, 0), lambert(0x4b6a35));
    m2.position.set(0.28 * s, -0.06, 0.14 * s);
    bush.add(m1, m2);
    bush.position.set(bx, 1.05, bz);
    bush.scale.y = 0.78;
    group.add(bush);
  });

  // Stepping stone path from cottage to pier
  const stoneMat = lambert(0xd8ccb5);
  [
    [-0.1, 1.35],
    [0.05, 1.9],
    [0.12, 2.48],
    [0.24, 3.08],
    [0.32, 3.65],
  ].forEach(([sx, sz], i) => {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.08, 7), stoneMat);
    st.position.set(sx, i < 3 ? 0.95 : 0.76, sz);
    st.scale.set(1.1, 1, 0.82);
    group.add(st);
  });

  // Shoreline boulders
  const boulderMat = lambert(0x887d6f);
  [
    [-4.6, 1.8, 0.42],
    [-4.9, 1.3, 0.25],
    [4.4, 2.4, 0.38],
    [4.8, -0.5, 0.34],
    [-3.5, -4.1, 0.45],
    [2.1, -4.6, 0.32],
    [-5.2, -1.6, 0.28],
  ].forEach(([rx, rz, r]) => {
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), boulderMat);
    b.position.set(rx, 0.06, rz);
    b.scale.set(1.2, 0.65, 1.0);
    b.rotation.y = rx * 0.7;
    group.add(b);
  });

  return { group, foam, surfaceY: 0.95 };
}

function createArchFrond() {
  // Smooth tapered curved frond (Erangel coastal olive-green)
  const frond = new THREE.Group();
  const leafDark = lambert(0x324d27);
  const leafLight = lambert(0x466832);

  const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.36), leafLight);
  s1.position.set(0.32, 0.05, 0);
  s1.rotation.z = 0.2;
  frond.add(s1);

  const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, 0.3), leafDark);
  s2.position.set(0.92, -0.05, 0);
  s2.rotation.z = -0.3;
  frond.add(s2);

  const s3 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 4), leafDark);
  s3.rotation.z = -Math.PI / 2 - 0.55;
  s3.scale.set(0.25, 1, 1);
  s3.position.set(1.42, -0.36, 0);
  frond.add(s3);

  return frond;
}

function createPalmTree(scale = 1, lean = 0.25) {
  const tree = new THREE.Group();
  addShadowBlob(tree, 0.9, 0.9, 0.03, 0.16);
  const trunkMat = lambert(0x8e613b);

  let y = 0;
  let x = 0;
  for (let i = 0; i < 5; i++) {
    const rT = 0.14 - i * 0.014;
    const rB = 0.19 - i * 0.014;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rT, rB, 0.62, 7), trunkMat);
    seg.position.set(x + lean * i * 0.12, y + 0.28, 0);
    seg.rotation.z = -lean * (0.4 + i * 0.15);
    tree.add(seg);
    y += 0.52;
    x += lean * 0.12;
  }

  const crown = new THREE.Group();
  crown.position.set(x + lean * 0.56, y + 0.08, 0);
  // 2 lush layered tiers (8 drooping fronds total!)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const f = createArchFrond();
    f.rotation.y = a;
    crown.add(f);
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    const f = createArchFrond();
    f.scale.setScalar(0.8);
    f.rotation.y = a;
    f.rotation.z = 0.28;
    f.position.y = 0.08;
    crown.add(f);
  }

  const coconutMat = lambert(0x5b3a22);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), coconutMat);
    c.position.set(Math.cos(a) * 0.15, -0.14, Math.sin(a) * 0.15);
    crown.add(c);
  }

  tree.add(crown);
  tree.scale.setScalar(scale);
  return { tree, crown };
}

function createStorybookCottage() {
  const house = new THREE.Group();
  addShadowBlob(house, 1.75, 1.45, 0.02, 0.26);

  // Foundation plinth
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.22, 2.15), lambert(0xb8ab95));
  base.position.y = 0.11;
  house.add(base);

  // Erangel weathered concrete-olive tactical shack walls
  const walls = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.42, 1.96), lambert(0x7c7f6e));
  walls.position.y = 0.92;
  house.add(walls);

  // Corner steel trim beams
  const trimMat = lambert(0x42484d);
  [
    [-1.19, 0.98],
    [1.19, 0.98],
    [-1.19, -0.98],
    [1.19, -0.98],
  ].forEach(([tx, tz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.44, 0.12), trimMat);
    post.position.set(tx, 0.92, tz);
    house.add(post);
  });

  // Corrugated rust-brown tactical roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.08, 1.24, 4), lambert(0x6e4736));
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.16, 1, 0.98);
  roof.position.y = 2.22;
  house.add(roof);

  const roofRim = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.12, 2.3), lambert(0x493126));
  roofRim.position.y = 1.64;
  house.add(roofRim);

  // Concrete chimney
  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.85, 0.36), lambert(0x5d5e57));
  chim.position.set(0.68, 2.32, -0.35);
  house.add(chim);
  const chimCap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.46), lambert(0x3a3b36));
  chimCap.position.set(0.68, 2.76, -0.35);
  house.add(chimCap);

  // Porch doorstep & arched door
  const step = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 0.38), lambert(0xcfc4b0));
  step.position.set(0, 0.08, 1.18);
  house.add(step);
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.04, 0.08), trimMat);
  doorFrame.position.set(0, 0.64, 0.99);
  house.add(doorFrame);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.92, 0.09), lambert(0x8a5128));
  door.position.set(0, 0.6, 1.0);
  house.add(door);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), lambert(0xfbbf24));
  knob.position.set(0.18, 0.56, 1.06);
  house.add(knob);

  // Windows with mullions & tiny flower boxes!
  const winMat = new THREE.MeshBasicMaterial({ color: 0xeef7fb });
  const boxMat = lambert(0x7c5032);
  [-0.75, 0.75].forEach((wx) => {
    const wf = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.08), trimMat);
    wf.position.set(wx, 1.02, 0.99);
    house.add(wf);
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.09), winMat);
    w.position.set(wx, 1.02, 1.0);
    house.add(w);
    const mH = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.1), trimMat);
    mH.position.set(wx, 1.02, 1.01);
    const mV = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.44, 0.1), trimMat);
    mV.position.set(wx, 1.02, 1.01);
    house.add(mH, mV);

    // Flower box under window
    const fbox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.2), boxMat);
    fbox.position.set(wx, 0.68, 1.08);
    house.add(fbox);
    [-0.14, 0, 0.14].forEach((fx, i) => {
      const fl = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.08, 0),
        lambert(i === 1 ? 0xffe066 : 0xff7eb6)
      );
      fl.position.set(wx + fx, 0.79, 1.1);
      house.add(fl);
    });
  });

  // Side window
  const sf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 0.58), trimMat);
  sf.position.set(1.2, 1.02, 0);
  const sw = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.44, 0.44), winMat);
  sw.position.set(1.21, 1.02, 0);
  house.add(sf, sw);

  return { house, windowMat: winMat, smokeOrigin: new THREE.Vector3(0.68, 2.95, -0.35) };
}

function createAdithyaFaceTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Warm medium-tan skin tone base matching the photo
  ctx.fillStyle = '#b47d54';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle warm cheeks
  const blush = (cx, cy) => {
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 28);
    g.addColorStop(0, 'rgba(220, 118, 92, 0.34)');
    g.addColorStop(1, 'rgba(220, 118, 92, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();
  };
  blush(74, 154);
  blush(182, 154);

  // Soft brow shadow & dark expressive eyebrows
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

  // Bright smiling dark eyes with lively catchlights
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

  // Joyful wide toothy smile matching the photo!
  ctx.fillStyle = '#5c2620';
  ctx.beginPath();
  ctx.moveTo(88, 168);
  ctx.quadraticCurveTo(128, 222, 168, 168);
  ctx.quadraticCurveTo(128, 180, 88, 168);
  ctx.closePath();
  ctx.fill();

  // Crisp white teeth band
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(94, 170);
  ctx.quadraticCurveTo(128, 198, 162, 170);
  ctx.quadraticCurveTo(128, 179, 94, 170);
  ctx.closePath();
  ctx.fill();

  // Subtle smile dimples
  ctx.strokeStyle = 'rgba(72, 34, 22, 0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(84, 170, 8, Math.PI * 0.65, Math.PI * 1.15);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(172, 170, 8, -Math.PI * 0.15, Math.PI * 0.35);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawSpeechBubble(canvas, text) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Rounded cream bubble
  const x = 18;
  const y = 14;
  const bw = w - 36;
  const bh = h - 54;
  const r = 34;

  ctx.shadowColor = 'rgba(12, 34, 40, 0.28)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;

  ctx.fillStyle = '#faf6ec';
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
  ctx.strokeStyle = 'rgba(180, 125, 84, 0.28)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Crisp readable greeting text
  ctx.fillStyle = '#1b2b2c';
  ctx.font = '700 40px "DM Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, y + bh / 2 + 2);
}

function createM416Glacier() {
  const gun = new THREE.Group();
  const iceBody = lambert(0x38bdf8); // Iconic arctic-blue Glacier body
  const frostTop = lambert(0xe0f2fe); // Snow-white frost highlights
  const deepIce = lambert(0x0284c7); // Deep glacier accents
  const glowIce = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });

  // Receiver & frosted upper rail
  const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.09), iceBody);
  const upperRail = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.095), frostTop);
  upperRail.position.y = 0.08;
  gun.add(receiver, upperRail);

  // Extended barrel + frost suppressor tip
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.34, 6), deepIce);
  barrel.rotation.z = Math.PI / 2;
  barrel.position.set(0.38, 0.02, 0);
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.03, 0.12, 6), frostTop);
  muzzle.rotation.z = Math.PI / 2;
  muzzle.position.set(0.56, 0.02, 0);
  gun.add(barrel, muzzle);

  // Tactical buttstock (white + ice trim)
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.075), frostTop);
  stock.position.set(-0.33, 0.01, 0);
  const butt = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.085), deepIce);
  butt.position.set(-0.44, -0.01, 0);
  gun.add(stock, butt);

  // Curved glacier magazine & pistol grip
  const mag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.065), deepIce);
  mag.position.set(0.09, -0.14, 0);
  mag.rotation.z = -0.18;
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.14, 0.06), frostTop);
  grip.position.set(-0.14, -0.11, 0);
  grip.rotation.z = 0.22;
  gun.add(mag, grip);

  // Iconic Red-Dot / Holographic frost scope
  const scope = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.075, 0.07), frostTop);
  scope.position.set(0.0, 0.135, 0);
  const lens = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.055, 0.055), glowIce);
  lens.position.set(0.085, 0.135, 0);
  gun.add(scope, lens);

  // Crystalline frost spikes on top/side (Glacier signature!)
  const spikes = [];
  [
    [0.2, 0.12, 0.03],
    [-0.18, 0.11, -0.03],
    [0.44, 0.09, 0.0],
  ].forEach(([sx, sy, sz], i) => {
    const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), glowIce);
    sp.position.set(sx, sy, sz);
    gun.add(sp);
    spikes.push({ mesh: sp, baseY: sy, phase: i * 2.1 });
  });

  return { gun, spikes };
}

function createAdithyaCharacter() {
  const guy = new THREE.Group();
  guy.name = 'adithya_character';
  addShadowBlob(guy, 0.44, 0.44, 0.02, 0.26);

  const skinMat = lambert(0xb47d54);
  const shirtMat = lambert(0xcde0f5); // Light powder-blue shirt from photo!
  const pantsMat = lambert(0x1b2028); // Dark trousers from photo!
  const sandalMat = lambert(0x8e643c);
  const hairMat = lambert(0x191618);
  const lanyardMat = lambert(0x172235);

  // Legs + brown casual sandals
  [-0.11, 0.11].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.48, 7), pantsMat);
    leg.position.set(lx, 0.29, 0);
    guy.add(leg);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.22), sandalMat);
    foot.position.set(lx, 0.04, 0.04);
    guy.add(foot);
  });

  // Torso — light blue button-down shirt (+ small olive tactical backpack on back!)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.24), shirtMat);
  torso.position.y = 0.76;
  guy.add(torso);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.14), lambert(0x4b5539));
  pack.position.set(0, 0.76, -0.18);
  guy.add(pack);
  const packPocket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.05), lambert(0x3a422b));
  packPocket.position.set(0, 0.69, -0.26);
  guy.add(packPocket);

  // Button placket line
  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.48, 0.02), lambert(0xbad2ec));
  placket.position.set(0, 0.76, 0.125);
  guy.add(placket);

  // Spread white-blue collar wings
  [-0.09, 0.09].forEach((cx, i) => {
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.08), lambert(0xdceaf9));
    collar.position.set(cx, 1.01, 0.09);
    collar.rotation.z = i === 0 ? -0.35 : 0.35;
    guy.add(collar);
  });

  // Navy college lanyard V-strap + miniature ID card!
  [-0.075, 0.075].forEach((sx, i) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.38, 0.02), lanyardMat);
    strap.position.set(sx, 0.85, 0.13);
    strap.rotation.z = i === 0 ? 0.34 : -0.34;
    guy.add(strap);
  });
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.02), lambert(0xffffff));
  badge.position.set(0, 0.62, 0.135);
  guy.add(badge);
  const badgeStripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 0.022), lambert(0x2563eb));
  badgeStripe.position.set(0, 0.67, 0.136);
  guy.add(badgeStripe);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.12, 8), skinMat);
  neck.position.y = 1.06;
  guy.add(neck);

  // Head group (cute stylized proportions!)
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.32;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), skinMat);
  head.scale.set(0.96, 1.05, 0.94);
  headGroup.add(head);

  // Crisp smiling face plane curving cleanly onto front of head
  const faceTex = createAdithyaFaceTexture();
  const facePlate = new THREE.Mesh(
    new THREE.SphereGeometry(0.274, 16, 14, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.2, Math.PI * 0.6),
    new THREE.MeshBasicMaterial({ map: faceTex })
  );
  facePlate.rotation.y = -Math.PI / 2;
  facePlate.scale.set(0.96, 1.05, 0.94);
  headGroup.add(facePlate);

  // Cute ears
  [-0.25, 0.25].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), skinMat);
    ear.position.set(ex, -0.02, -0.01);
    headGroup.add(ear);
  });

  // Subtle sculpted nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 7, 7), lambert(0xa66f48));
  nose.position.set(0, -0.02, 0.255);
  headGroup.add(nose);

  // Thick wavy/curly dark hair puffs matching photo!
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.position.set(0, 0.03, -0.03);
  headGroup.add(hairCap);

  const tufts = [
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
  ];
  tufts.forEach(([x, y, z, r]) => {
    const t = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), hairMat);
    t.position.set(x, y, z);
    headGroup.add(t);
  });

  guy.add(headGroup);

  // Left arm angled gently holding iconic M416 Glacier skin!
  const lSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.36, 6), shirtMat);
  lSleeve.position.set(-0.29, 0.78, 0.09);
  lSleeve.rotation.set(-0.62, 0, 0.25);
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 7, 7), skinMat);
  lHand.position.set(-0.34, 0.65, 0.21);
  guy.add(lSleeve, lHand);

  const m416 = createM416Glacier();
  m416.gun.position.set(-0.36, 0.66, 0.32);
  m416.gun.rotation.set(0.05, -0.35, 0.36);
  m416.gun.scale.setScalar(1.08);
  guy.add(m416.gun);

  // Right arm (enthusiastically waving hello!)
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

  // Floating rounded speech bubble saying Hi!
  const greetings = [
    "Hi! I'm Adithya 👋",
    'Got the M416 Glacier ❄️',
    'Dropped into Erangel!',
    'IDEASPARK ’26 Winner',
    'Still learning AI ✨',
  ];
  const bubbleCanvas = document.createElement('canvas');
  bubbleCanvas.width = 520;
  bubbleCanvas.height = 172;
  drawSpeechBubble(bubbleCanvas, greetings[0]);
  const bubbleTex = new THREE.CanvasTexture(bubbleCanvas);
  bubbleTex.colorSpace = THREE.SRGBColorSpace;
  const bubbleMat = new THREE.SpriteMaterial({ map: bubbleTex, transparent: true, depthTest: false });
  const bubble = new THREE.Sprite(bubbleMat);
  bubble.position.set(0, 2.25, 0.05);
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
  return { guy, armPivot, headGroup, bubble, cycleGreeting, frostSpikes: m416.spikes };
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
  // Bench logs nearby
  const bench = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.95, 6), lambert(0x7c5332));
  bench.rotation.z = Math.PI / 2;
  bench.rotation.y = -0.5;
  bench.position.set(0.6, 0.12, 0.72);
  fire.add(bench);

  const flameOuter = new THREE.Mesh(
    new THREE.ConeGeometry(0.25, 0.68, 6),
    new THREE.MeshBasicMaterial({ color: 0xff6b22 })
  );
  flameOuter.position.y = 0.38;
  const flameInner = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.44, 5),
    new THREE.MeshBasicMaterial({ color: 0xffe066 })
  );
  flameInner.position.y = 0.28;
  fire.add(flameOuter, flameInner);
  return { fire, flameOuter, flameInner };
}

function createDock(length = 4.9) {
  const dock = new THREE.Group();
  const woodMat = lambert(0xb9966f);
  const darkWood = lambert(0x8c6d4c);

  const count = Math.floor(length / 0.46);
  for (let i = 0; i < count; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.1, 0.39), woodMat);
    plank.position.set(0, 0.44, i * 0.46);
    dock.add(plank);
  }
  for (let i = 0; i < count; i += 3) {
    [-0.82, 0.82].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 1.38, 6), darkWood);
      post.position.set(px, 0.28, i * 0.46);
      dock.add(post);
    });
  }
  // Tiny dock lantern
  const tipLanternMat = new THREE.MeshBasicMaterial({ color: 0xffe49c });
  const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), tipLanternMat);
  bulb.position.set(0.82, 1.05, (count - 2) * 0.46);
  dock.add(bulb);
  return { dock, tipLanternMat };
}

function createLighthouse() {
  const lh = new THREE.Group();
  const rockGeo = wobbleGeometry(new THREE.CylinderGeometry(1.25, 1.55, 1.15, 10), 0.18, 0.06, 21);
  const rock = new THREE.Mesh(rockGeo, lambert(0x8d8375));
  lh.add(rock);

  const foam = new THREE.Mesh(
    new THREE.RingGeometry(1.42, 1.72, 18),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false })
  );
  foam.rotation.x = -Math.PI / 2;
  foam.position.y = 0.05;
  lh.add(foam);

  [0x262a2e, 0xf59e0b, 0x262a2e, 0xf59e0b, 0x262a2e].forEach((col, i) => {
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62 - i * 0.055, 0.69 - i * 0.055, 0.72, 12),
      lambert(col)
    );
    ring.position.y = 0.85 + i * 0.7;
    lh.add(ring);
  });

  const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.54, 0.14, 10), lambert(0x27313b));
  deck.position.y = 4.08;
  lh.add(deck);

  const lanternMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.5, 8), lanternMat);
  lantern.position.y = 4.38;
  lh.add(lantern);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.6, 8), lambert(0xf59e0b));
  cap.position.y = 4.9;
  lh.add(cap);

  // Soft rotating translucent light beam
  const beamGroup = new THREE.Group();
  beamGroup.position.y = 4.38;
  const beamGeo = new THREE.ConeGeometry(1.25, 6.2, 8, 1, true);
  beamGeo.rotateZ(-Math.PI / 2);
  beamGeo.translate(3.1, 0, 0);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfff3b0,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beamGroup.add(beam);
  lh.add(beamGroup);

  return { lh, lanternMat, beamGroup, beamMat, foam };
}

function createBoat(withSail = true, sailColor = 0xfaf6ec) {
  const boat = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.34, 2.05), lambert(0x9b683e));
  hull.position.y = 0.16;
  boat.add(hull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.72, 4), lambert(0x9b683e));
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.scale.set(1.38, 1, 0.62);
  bow.position.set(0, 0.16, 1.25);
  boat.add(bow);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 1.72), lambert(0xd4b185));
  deck.position.y = 0.34;
  boat.add(deck);

  if (withSail) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.0, 5), lambert(0x6e4a2c));
    mast.position.set(0, 1.28, -0.05);
    boat.add(mast);
    const sail = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.62, 3), lambert(sailColor));
    sail.scale.set(0.14, 1, 1);
    sail.position.set(0, 1.4, 0.28);
    sail.rotation.x = -0.18;
    boat.add(sail);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.38), lambert(0xef4444));
    flag.position.set(0, 2.24, -0.22);
    boat.add(flag);
  }
  return boat;
}

function createCloud() {
  const c = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 });
  [
    [0, 0, 0, 1.15],
    [0.95, -0.1, 0.12, 0.82],
    [-0.95, -0.12, -0.05, 0.86],
    [0.35, 0.35, 0.12, 0.8],
  ].forEach(([x, y, z, r]) => {
    const p = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mat);
    p.position.set(x, y, z);
    p.scale.y = 0.54;
    c.add(p);
  });
  return c;
}

function createSeagull() {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const lw = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 0.15), mat);
  lw.position.x = -0.24;
  const rw = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 0.15), mat);
  rw.position.x = 0.24;
  g.add(lw, rw);
  return { g, lw, rw };
}

function createAirDropCrate() {
  const drop = new THREE.Group();
  addShadowBlob(drop, 0.9, 0.9, 0.02, 0.3);
  // Iconic red body + blue tarp top + white cross straps
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.92, 1.1), lambert(0xc0392b));
  body.position.y = 0.46;
  const tarp = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.24, 1.16), lambert(0x1d4ed8));
  tarp.position.y = 1.02;
  const strapMat = lambert(0xf1f5f9);
  const s1 = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.96, 0.12), strapMat);
  s1.position.y = 0.52;
  const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.96, 1.18), strapMat);
  s2.position.y = 0.52;
  drop.add(body, tarp, s1, s2);
  return drop;
}

function createLootCrate(bodyHex, accentHex, size = 0.72) {
  const g = new THREE.Group();
  addShadowBlob(g, size * 0.78, size * 0.65, 0.02, 0.28);

  const body = new THREE.Mesh(new THREE.BoxGeometry(size * 1.15, size * 0.68, size * 0.85), lambert(bodyHex));
  body.position.y = size * 0.34;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(size * 1.2, size * 0.18, size * 0.9), lambert(accentHex));
  lid.position.y = size * 0.74;
  const latch = new THREE.Mesh(new THREE.BoxGeometry(size * 0.2, size * 0.18, size * 0.94), lambert(0xf8fafc));
  latch.position.y = size * 0.56;

  // Soft vertical loot-glow ring on ground
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(size * 0.62, size * 0.76, 16),
    new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;

  g.add(body, lid, latch, ring);
  return { group: g, ring, lid };
}

function createMilitaryUAZ() {
  const jeep = new THREE.Group();
  addShadowBlob(jeep, 1.05, 0.62, 0.02, 0.3);

  const olive = lambert(0x4a5738);
  const darkOlive = lambert(0x364029);
  const glass = lambert(0x9bd2e0);
  const wheelMat = lambert(0x1f2326);
  const hubMat = lambert(0x7c8288);

  // Lower body chassis
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.42, 0.9), olive);
  body.position.y = 0.42;
  jeep.add(body);

  // Cab roof & frame
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.4, 0.84), darkOlive);
  cab.position.set(-0.14, 0.82, 0);
  jeep.add(cab);

  // Windshield & rear windows
  const ws = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.74), glass);
  ws.position.set(0.4, 0.8, 0);
  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.22, 0.86), glass);
  sideWin.position.set(-0.14, 0.82, 0);
  jeep.add(ws, sideWin);

  // 4 chunky wheels + hubs
  [
    [-0.55, 0.46],
    [-0.55, -0.46],
    [0.55, 0.46],
    [0.55, -0.46],
  ].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 10), wheelMat);
    w.rotation.x = Math.PI / 2;
    w.position.set(wx, 0.22, wz);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 6), hubMat);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(wx, 0.22, wz);
    jeep.add(w, hub);
  });

  // Spare tire on rear
  const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 8), wheelMat);
  spare.rotation.z = Math.PI / 2;
  spare.position.set(-0.9, 0.56, 0);
  jeep.add(spare);

  // Headlights (warm amber glow at dusk!)
  const headMat = new THREE.MeshBasicMaterial({ color: 0xffe8a3 });
  [-0.28, 0.28].forEach((hz) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.14), headMat);
    hl.position.set(0.87, 0.46, hz);
    jeep.add(hl);
  });

  return { jeep, headMat };
}

function createParachute() {
  const chute = new THREE.Group();
  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(1.35, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.46),
    lambert(0xfaf6ec)
  );
  canopy.position.y = 2.6;
  const stripe = new THREE.Mesh(
    new THREE.SphereGeometry(1.36, 10, 6, 0, Math.PI * 0.65, 0, Math.PI * 0.46),
    lambert(0xd94338)
  );
  stripe.position.y = 2.6;
  chute.add(canopy, stripe);

  const lineMat = new THREE.MeshBasicMaterial({ color: 0xdbe2e8 });
  [
    [-0.95, -0.55],
    [0.95, -0.55],
    [-0.95, 0.55],
    [0.95, 0.55],
  ].forEach(([lx, lz]) => {
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 2.5, 4), lineMat);
    line.position.set(lx * 0.52, 1.55, lz * 0.52);
    line.rotation.z = lx > 0 ? 0.34 : -0.34;
    line.rotation.x = lz > 0 ? -0.2 : 0.2;
    chute.add(line);
  });
  return chute;
}

function createSupplyPlane() {
  const plane = new THREE.Group();
  const bodyMat = lambert(0x4b5563);
  const wingMat = lambert(0x374151);
  const fuse = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.72, 3.6), bodyMat);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.95, 6), bodyMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.z = 2.25;
  const wing = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 0.95), wingMat);
  wing.position.set(0, 0.28, 0.2);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 0.55), wingMat);
  tail.position.set(0, 0.28, -1.6);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.65), lambert(0xf59e0b));
  fin.position.set(0, 0.65, -1.55);

  // Twin spinning propellers on the wings!
  const props = [];
  [-1.35, 1.35].forEach((px) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.06), lambert(0xf59e0b));
    p.position.set(px, 0.22, 0.74);
    plane.add(p);
    props.push(p);
  });

  plane.add(fuse, nose, wing, tail, fin);
  return { plane, props };
}

function createOceanMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uShallow: { value: new THREE.Color(0x3c7d87) },
      uDeep: { value: new THREE.Color(0x163340) },
      uFoam: { value: new THREE.Color(0xcde6eb) },
      uFogColor: { value: new THREE.Color(0x95adb5) },
      uFogDensity: { value: 0.0155 },
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying float vWave;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        float w = sin(worldPos.x * 0.16 + uTime * 1.1) * 0.11
                + cos(worldPos.z * 0.15 + uTime * 0.85) * 0.09
                + sin((worldPos.x + worldPos.z) * 0.24 + uTime * 1.4) * 0.045;
        worldPos.y += w;
        vWave = w;
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uShallow;
      uniform vec3 uDeep;
      uniform vec3 uFoam;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      varying vec3 vWorldPos;
      varying float vWave;
      void main() {
        float distMain = length(vWorldPos.xz);
        float distLH = length(vWorldPos.xz - vec2(6.2, -1.5));
        float shallowMask = smoothstep(14.5, 4.4, distMain) + smoothstep(4.2, 1.1, distLH) * 0.85;
        shallowMask = clamp(shallowMask, 0.0, 1.0);
        vec3 col = mix(uDeep, uShallow, shallowMask);

        float shimmer = sin(vWorldPos.x * 0.9 + uTime * 1.4) * cos(vWorldPos.z * 0.85 - uTime * 1.1);
        col = mix(col, uFoam, smoothstep(0.68, 0.96, shimmer + vWave * 2.1) * 0.24);

        float fogDist = length(vWorldPos - cameraPosition);
        float fogFactor = 1.0 - exp(-pow(fogDist * uFogDensity, 2.0));
        col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export default function IslandScene({ section, theme, lowPower, onFallback, onAirDropClick, onCrateClick, dropReplayKey }) {
  const mountRef = useRef(null);
  const stateRef = useRef({ section, theme, lowPower, onAirDropClick, onCrateClick });
  stateRef.current = { section, theme, lowPower, onAirDropClick, onCrateClick };
  const dropStartRef = useRef(0);

  useEffect(() => {
    if (dropReplayKey > 0) dropStartRef.current = -1;
  }, [dropReplayKey]);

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
    const skyDay = new THREE.Color(0x95adb5);
    const skySunset = new THREE.Color(0xb86842);
    scene.background = skyDay.clone();
    scene.fog = new THREE.FogExp2(0x95adb5, 0.0155);

    const camera = new THREE.PerspectiveCamera(
      43,
      container.clientWidth / container.clientHeight,
      0.5,
      190
    );
    camera.position.copy(ISLAND_VIEWS.home.pos);
    const currentLook = ISLAND_VIEWS.home.target.clone();
    camera.lookAt(currentLook);

    // Warm crisp lighting (zero heavy shadow maps!)
    const hemi = new THREE.HemisphereLight(0xf6fdff, 0x6ea7a2, 1.08);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff5df, 1.38);
    sun.position.set(22, 26, 18);
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0x88d4e8, 0.42);
    rim.position.set(-18, 10, -20);
    scene.add(rim);

    // GPU Shader Ocean (silky smooth on Iris Xe / Vega!)
    const oceanGeo = new THREE.PlaneGeometry(175, 175, 42, 42);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = createOceanMaterial();
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.position.y = -0.02;
    scene.add(ocean);

    // Single lush handcrafted island
    const island = createSculptedIsland();
    const cottage = createStorybookCottage();
    cottage.house.position.set(-0.25, island.surfaceY, -0.35);
    cottage.house.rotation.y = 0.22;
    island.group.add(cottage.house);

    const p1 = createPalmTree(1.22, 0.3);
    p1.tree.position.set(-2.35, island.surfaceY, -0.95);
    p1.tree.rotation.y = 0.55;
    island.group.add(p1.tree);

    const p2 = createPalmTree(1.14, -0.26);
    p2.tree.position.set(2.15, island.surfaceY, -0.75);
    p2.tree.rotation.y = -0.45;
    island.group.add(p2.tree);

    // Tactical crates, iconic red barrel & sandbag cover beside shack
    const crate1 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.44, 0.48), lambert(0x4b5d3b));
    crate1.position.set(-1.55, island.surfaceY + 0.22, 0.65);
    crate1.rotation.y = 0.28;
    const redBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.56, 8), lambert(0xb91c1c));
    redBarrel.position.set(-1.05, island.surfaceY + 0.28, 0.85);
    island.group.add(crate1, redBarrel);

    // Sandbag cover stack
    const sandbagMat = lambert(0xa89268);
    for (let i = 0; i < 3; i++) {
      const sb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.2, 0.28), sandbagMat);
      sb.position.set(-0.95 + i * 0.46, island.surfaceY + 0.1, 2.05);
      sb.rotation.y = (i - 1) * 0.12;
      island.group.add(sb);
    }

    // Iconic BGMI Military UAZ Jeep parked beside the shack!
    const uaz = createMilitaryUAZ();
    uaz.jeep.position.set(-2.35, island.surfaceY, 0.72);
    uaz.jeep.rotation.y = 0.68;
    island.group.add(uaz.jeep);

    // Comms antenna + blinking red aviation beacon on shack roof
    const antPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 1.3, 5), lambert(0x374151));
    antPole.position.set(-0.95, island.surfaceY + 2.9, -0.75);
    const antLightMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const antLight = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), antLightMat);
    antLight.position.set(-0.95, island.surfaceY + 3.58, -0.75);
    island.group.add(antPole, antLight);

    // Iconic BGMI Supply Air Drop Crate + Parachute Drop-In + rising RED smoke flare!
    const airdrop = createAirDropCrate();
    const airdropLandY = island.surfaceY;
    airdrop.position.set(1.85, prefersReduced ? airdropLandY : airdropLandY + 12.0, -1.65);
    airdrop.rotation.y = -0.45;
    const chute = createParachute();
    chute.visible = !prefersReduced;
    airdrop.add(chute);
    island.group.add(airdrop);

    // Golden loot burst particles when clicking the Supply Air Drop!
    const burst = [];
    for (let i = 0; i < 10; i++) {
      const bp = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.085, 0),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfbbf24 : 0xf8fafc })
      );
      bp.visible = false;
      island.group.add(bp);
      burst.push({
        mesh: bp,
        vel: new THREE.Vector3(),
        life: 0,
      });
    }

    const redSmokePuffs = [];
    for (let i = 0; i < 6; i++) {
      const rsp = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.22, 0),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.72 })
      );
      island.group.add(rsp);
      redSmokePuffs.push({ mesh: rsp, offset: i * 0.55 });
    }

    // 4 Extra Interactive BGMI Loot Crates mapped to each portfolio section!
    const crateSkills = createLootCrate(0x4b5d3b, 0x22c55e, 0.68); // Green military crate -> Skills
    crateSkills.group.position.set(-2.55, island.surfaceY, -1.6);
    crateSkills.group.rotation.y = 0.4;
    island.group.add(crateSkills.group);

    const crateJourney = createLootCrate(0x1f2429, 0xf59e0b, 0.72); // Black & Gold IDEASPARK crate -> Journey
    crateJourney.group.position.set(2.35, island.surfaceY, 0.35);
    crateJourney.group.rotation.y = -0.35;
    island.group.add(crateJourney.group);

    const crateCerts = createLootCrate(0x1e3a5f, 0x38bdf8, 0.68); // Rare Blue crate -> Certs
    crateCerts.group.position.set(0.3, island.surfaceY, -2.25);
    crateCerts.group.rotation.y = 0.15;
    island.group.add(crateCerts.group);

    const crateContact = createLootCrate(0x5c4632, 0xfbbf24, 0.56); // Pier Ammo / Comms box -> Contact
    crateContact.group.position.set(-0.28, 0.49, 6.1);
    crateContact.group.rotation.y = 0.22;
    island.group.add(crateContact.group);

    const interactiveCrates = [
      { obj: crateSkills, target: 'skills', label: 'SKILLS CRATE OPENED', color: 0x22c55e },
      { obj: crateJourney, target: 'journey', label: 'GOLD JOURNEY CRATE OPENED', color: 0xf59e0b },
      { obj: crateCerts, target: 'certs', label: 'RARE CERTS CRATE OPENED', color: 0x38bdf8 },
      { obj: crateContact, target: 'contact', label: 'COMMS CRATE OPENED', color: 0xfbbf24 },
    ];

    // Distant translucent Blue Zone wall ring!
    const zoneRing = new THREE.Mesh(
      new THREE.CylinderGeometry(42, 42, 16, 36, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    zoneRing.position.y = 7.5;
    scene.add(zoneRing);

    // Overhead supply plane cruising across Erangel sky!
    const planeObj = createSupplyPlane();
    const supplyPlane = planeObj.plane;
    supplyPlane.position.set(-34, 15.2, -16);
    scene.add(supplyPlane);

    // Subtle GDG-colored bunting pennants between porch & palm tree!
    const buntingColors = [0x4285f4, 0xea4335, 0xfbbc04, 0x34a853, 0x4285f4];
    buntingColors.forEach((col, i) => {
      const t = (i + 1) / (buntingColors.length + 1);
      const bx = 0.85 + t * 1.3;
      const bz = 0.35 - t * 1.0;
      const by = island.surfaceY + 1.95 - Math.sin(t * Math.PI) * 0.28;
      const flag = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 3), lambert(col));
      flag.rotation.x = Math.PI;
      flag.position.set(bx, by, bz);
      island.group.add(flag);
    });

    // Little Adithyaa avatar waving hello right at the pier entrance!
    const adithya = createAdithyaCharacter();
    adithya.guy.position.set(0.65, 0.49, 6.2);
    adithya.guy.rotation.y = -0.22;
    island.group.add(adithya.guy);

    // Campfire + rising ember sparks
    const homeFire = createCampfire();
    homeFire.fire.position.set(1.9, island.surfaceY, 1.3);
    island.group.add(homeFire.fire);

    const embers = [];
    for (let i = 0; i < 6; i++) {
      const em = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.055, 0),
        new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffd166 : 0xff7b29 })
      );
      island.group.add(em);
      embers.push({ mesh: em, offset: i * 0.48 });
    }

    // Rising white chimney smoke puffs
    const smokePuffs = [];
    for (let i = 0; i < 5; i++) {
      const sp = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.18, 0),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.65 })
      );
      island.group.add(sp);
      smokePuffs.push({ mesh: sp, offset: i * 0.62 });
    }

    // Wooden pier + glowing lantern + rowboat
    const dockObj = createDock(4.9);
    dockObj.dock.position.set(0.35, 0.0, 3.85);
    dockObj.dock.rotation.y = 0.08;
    island.group.add(dockObj.dock);

    const rowboat = createBoat(false);
    rowboat.position.set(-2.55, 0.02, 5.25);
    rowboat.rotation.y = 0.92;
    island.group.add(rowboat);

    // Street lamp beside stone path
    const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.45, 6), lambert(0x303945));
    lampPost.position.set(0.88, island.surfaceY + 0.72, 1.45);
    island.group.add(lampPost);
    const lampBulbMat = new THREE.MeshBasicMaterial({ color: 0xffe49c });
    const lampBulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), lampBulbMat);
    lampBulb.position.set(0.88, island.surfaceY + 1.5, 1.45);
    island.group.add(lampBulb);

    // Red-and-white striped lighthouse with rotating light beam
    const lighthouse = createLighthouse();
    lighthouse.lh.position.set(6.2, 0.0, -1.5);
    island.group.add(lighthouse.lh);

    // Circling shark fin & expanding water ripple!
    const finGroup = new THREE.Group();
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 4), lambert(0x526470));
    fin.scale.set(0.4, 1, 1.25);
    fin.rotation.x = -0.35;
    fin.position.y = 0.14;
    const finRipple = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.44, 16),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })
    );
    finRipple.rotation.x = -Math.PI / 2;
    finRipple.position.y = 0.05;
    finGroup.add(fin, finRipple);
    scene.add(finGroup);

    scene.add(island.group);

    // Circling red/white sailboat in distance
    const sailboat = createBoat(true, 0xfaf6ec);
    scene.add(sailboat);

    // Drifting clouds
    const clouds = [];
    [
      [-14, 11.2, -22],
      [17, 12.0, -20],
      [2, 12.6, -34],
      [-24, 11.4, 4],
      [24, 10.8, 3],
    ].forEach(([x, y, z], i) => {
      const cl = createCloud();
      cl.position.set(x, y, z);
      cl.scale.setScalar(0.92 + (i % 3) * 0.25);
      scene.add(cl);
      clouds.push(cl);
    });

    // Flapping seagulls
    const birds = [];
    for (let i = 0; i < 4; i++) {
      const b = createSeagull();
      scene.add(b.g);
      birds.push({ ...b, radius: 9 + i * 2.8, height: 5.4 + (i % 2) * 1.4, phase: i * 1.65 });
    }

    // Interactive orbit + scroll zoom + subtle parallax
    let pointerX = 0;
    let pointerY = 0;
    let dragAngle = 0;
    let targetDragAngle = 0;
    let zoomFactor = 1.0;
    let targetZoom = 1.0;
    let isDragging = false;
    let lastX = 0;

    const onPointerMove = (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
      if (isDragging) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        targetDragAngle = Math.max(-1.4, Math.min(1.4, targetDragAngle - dx * 0.0055));
      }
    };
    // Raycaster so clicking mini-Adithyaa triggers a happy hop + greeting change!
    const raycaster = new THREE.Raycaster();
    const clickNdc = new THREE.Vector2();
    let hopVel = 0;
    let hopY = 0;
    let downX = 0;
    let downY = 0;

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
        const hits = raycaster.intersectObject(adithya.guy, true);
        if (hits.length > 0) {
          adithya.cycleGreeting();
          hopVel = 0.14;
        } else {
          const dropHits = raycaster.intersectObject(airdrop, true);
          if (dropHits.length > 0) {
            burst.forEach((b, i) => {
              const a = (i / burst.length) * Math.PI * 2;
              b.mesh.material.color.setHex(i % 2 === 0 ? 0xfbbf24 : 0xef4444);
              b.mesh.position.set(airdrop.position.x, airdrop.position.y + 1.0, airdrop.position.z);
              b.mesh.visible = true;
              b.vel.set(Math.cos(a) * 0.09, 0.14 + (i % 3) * 0.03, Math.sin(a) * 0.09);
              b.life = 1.0;
            });
            stateRef.current.onAirDropClick?.();
          } else {
            for (const c of interactiveCrates) {
              if (raycaster.intersectObject(c.obj.group, true).length > 0) {
                burst.forEach((b, i) => {
                  const a = (i / burst.length) * Math.PI * 2;
                  b.mesh.material.color.setHex(i % 2 === 0 ? c.color : 0xf8fafc);
                  b.mesh.position.set(c.obj.group.position.x, c.obj.group.position.y + 0.65, c.obj.group.position.z);
                  b.mesh.visible = true;
                  b.vel.set(Math.cos(a) * 0.08, 0.12 + (i % 3) * 0.025, Math.sin(a) * 0.08);
                  b.life = 1.0;
                });
                stateRef.current.onCrateClick?.(c.target, c.label);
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
      targetZoom = Math.max(0.72, Math.min(1.42, targetZoom + e.deltaY * 0.0007));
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

    const dayShallow = new THREE.Color(0x3c7d87);
    const dayDeep = new THREE.Color(0x163340);
    const sunShallow = new THREE.Color(0x524e59);
    const sunDeep = new THREE.Color(0x192533);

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

      // Auto FPS governor keeps integrated laptops silky & cool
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

      // Day vs Golden Sunset transition
      const isSunset = curTheme === 'sunset';
      const targetSky = isSunset ? skySunset : skyDay;
      scene.background.lerp(targetSky, 0.06);
      scene.fog.color.lerp(targetSky, 0.06);
      oceanMat.uniforms.uFogColor.value.copy(scene.fog.color);
      oceanMat.uniforms.uShallow.value.lerp(isSunset ? sunShallow : dayShallow, 0.06);
      oceanMat.uniforms.uDeep.value.lerp(isSunset ? sunDeep : dayDeep, 0.06);
      if (!prefersReduced) oceanMat.uniforms.uTime.value = isLow ? Math.floor(t * 10) / 10 : t;

      sun.color.lerp(new THREE.Color(isSunset ? 0xffb370 : 0xfff5df), 0.06);
      sun.intensity += ((isSunset ? 0.95 : 1.38) - sun.intensity) * 0.06;
      hemi.intensity += ((isSunset ? 0.72 : 1.08) - hemi.intensity) * 0.06;

      cottage.windowMat.color.lerp(new THREE.Color(isSunset ? 0xffd166 : 0xeef7fb), 0.08);
      lighthouse.beamMat.opacity += ((isSunset ? 0.28 : 0.1) - lighthouse.beamMat.opacity) * 0.06;
      dockObj.tipLanternMat.color.lerp(new THREE.Color(isSunset ? 0xffd166 : 0xffe49c), 0.08);

      if (!prefersReduced) {
        const fs = 1 + Math.sin(t * 1.65) * 0.04;
        island.foam.scale.set(fs, fs, 1);
        lighthouse.foam.scale.set(1 + Math.cos(t * 1.9) * 0.05, 1 + Math.cos(t * 1.9) * 0.05, 1);
        p1.crown.rotation.z = Math.sin(t * 0.9) * 0.045;
        p2.crown.rotation.z = Math.cos(t * 0.85) * 0.045;

        // Mini-Adithyaa waving warmly + happy hop physics + floating speech bubble!
        if (hopY > 0 || hopVel > 0) {
          hopY += hopVel;
          hopVel -= 0.012;
          if (hopY <= 0) {
            hopY = 0;
            hopVel = 0;
          }
        }
        adithya.guy.position.y = 0.49 + hopY + Math.abs(Math.sin(t * 2.2)) * 0.03;
        adithya.armPivot.rotation.z = -0.35 + Math.sin(t * 6.5) * 0.45;
        adithya.headGroup.rotation.z = Math.sin(t * 2.2) * 0.06;
        adithya.headGroup.rotation.y = Math.sin(t * 1.1) * 0.12;
        adithya.bubble.position.y = 2.28 + Math.sin(t * 2.8) * 0.055;
        adithya.frostSpikes.forEach((sp) => {
          sp.mesh.position.y = sp.baseY + Math.sin(t * 3.8 + sp.phase) * 0.025;
          sp.mesh.rotation.y = t * 2.2 + sp.phase;
        });

        // Campfire flicker & rising ember sparks
        homeFire.flameOuter.scale.set(1, 1 + Math.sin(t * 9.0) * 0.16, 1);
        homeFire.flameInner.scale.set(1, 1 + Math.cos(t * 12.0) * 0.18, 1);
        embers.forEach((em) => {
          const p = (t * 0.7 + em.offset) % 1;
          em.mesh.position.set(
            1.9 + Math.sin(t * 3 + em.offset * 5) * 0.16,
            island.surfaceY + 0.55 + p * 1.6,
            1.3 + Math.cos(t * 2.5 + em.offset * 4) * 0.16
          );
          em.mesh.scale.setScalar((1 - p) * 0.95);
        });

        // Chimney smoke puffs rising gracefully!
        smokePuffs.forEach((sp) => {
          const p = (t * 0.32 + sp.offset) % 1;
          sp.mesh.position.set(
            cottage.house.position.x + 0.55 + p * 0.95 + Math.sin(t + sp.offset * 3) * 0.12,
            island.surfaceY + 2.9 + p * 2.2,
            cottage.house.position.z - 0.55 - p * 0.3
          );
          sp.mesh.scale.setScalar(0.55 + p * 1.55);
          sp.mesh.material.opacity = (1 - p) * 0.56;
        });

        // Trigger replay parachute drop when requested
        if (dropStartRef.current === -1) {
          dropStartRef.current = t;
          airdrop.position.y = airdropLandY + 12.0;
          chute.visible = true;
        }
        const dropElapsed = t - dropStartRef.current;
        if (dropElapsed < 3.4) {
          const p = Math.min(1, dropElapsed / 3.4);
          const eased = 1 - Math.pow(1 - p, 2);
          airdrop.position.y = airdropLandY + (1 - eased) * 12.0;
          chute.rotation.z = Math.sin(t * 2.8) * 0.12 * (1 - p);
          chute.visible = p < 0.99;
        } else {
          airdrop.position.y = airdropLandY;
          chute.visible = false;
        }

        // Pulse glowing rings under all 4 interactive loot crates
        interactiveCrates.forEach((c, i) => {
          const s = 1 + Math.sin(t * 2.8 + i * 1.4) * 0.12;
          c.obj.ring.scale.set(s, s, 1);
          c.obj.ring.material.opacity = stateRef.current.section === c.target ? 0.9 : 0.48;
          c.obj.lid.position.y =
            (i === 3 ? 0.56 * 0.74 : i === 1 ? 0.72 * 0.74 : 0.68 * 0.74) +
            (stateRef.current.section === c.target ? 0.08 + Math.sin(t * 4) * 0.02 : 0);
        });

        // Update golden loot burst particles
        burst.forEach((b) => {
          if (b.life > 0) {
            b.mesh.position.add(b.vel);
            b.vel.y -= 0.008;
            b.life -= dt * 1.4;
            b.mesh.scale.setScalar(Math.max(0.01, b.life));
            if (b.life <= 0) b.mesh.visible = false;
          }
        });

        // Blinking red antenna beacon & dusk headlights
        antLightMat.color.setHex(Math.sin(t * 5.0) > 0.2 ? 0xff4d4d : 0x551818);
        uaz.headMat.color.lerp(new THREE.Color(isSunset ? 0xfff3b0 : 0xffe8a3), 0.1);

        // Red smoke flare rising from BGMI Air Drop crate!
        redSmokePuffs.forEach((rsp) => {
          const p = (t * 0.42 + rsp.offset) % 1;
          rsp.mesh.position.set(
            airdrop.position.x + Math.sin(t * 2 + rsp.offset * 4) * 0.14 + p * 0.65,
            airdrop.position.y + 1.2 + p * 3.6,
            airdrop.position.z - p * 0.3
          );
          rsp.mesh.scale.setScalar(0.55 + p * 1.65);
          rsp.mesh.material.opacity = (1 - p) * 0.68;
        });

        // Supply plane cruising across the sky with spinning propellers!
        supplyPlane.position.x += dt * 4.2;
        supplyPlane.rotation.y = Math.PI / 2;
        planeObj.props.forEach((p) => {
          p.rotation.z = t * 18.0;
        });
        if (supplyPlane.position.x > 46) supplyPlane.position.x = -46;

        // Rotating lighthouse beam
        lighthouse.beamGroup.rotation.y = t * 0.65;

        // Rowboat bobbing + distant sailboat loop + shark fin circle
        rowboat.position.y = 0.02 + Math.sin(t * 1.6) * 0.07;
        rowboat.rotation.z = Math.sin(t * 1.3) * 0.04;

        const sa = t * 0.1;
        sailboat.position.set(Math.cos(sa) * 11.2, 0.02 + Math.sin(t * 2.1) * 0.06, Math.sin(sa) * 8.6 - 2);
        sailboat.rotation.y = -sa + Math.PI;

        const fa = -t * 0.42;
        finGroup.position.set(3.2 + Math.cos(fa) * 3.1, 0.0, 4.4 + Math.sin(fa) * 2.4);
        finGroup.rotation.y = -fa;
        const rs = 0.9 + ((t * 1.2) % 1) * 0.65;
        finRipple.scale.set(rs, rs, 1);
        finRipple.material.opacity = (1 - ((t * 1.2) % 1)) * 0.5;

        clouds.forEach((cl, i) => {
          cl.position.x += dt * (0.28 + (i % 3) * 0.08);
          if (cl.position.x > 38) cl.position.x = -38;
        });

        birds.forEach((b) => {
          const a = t * 0.3 + b.phase;
          b.g.position.set(Math.cos(a) * b.radius, b.height + Math.sin(t * 2 + b.phase) * 0.35, Math.sin(a) * b.radius - 2);
          b.g.rotation.y = -a;
          const flap = Math.sin(t * 6.8 + b.phase) * 0.42;
          b.lw.rotation.z = flap;
          b.rw.rotation.z = -flap;
        });
      }

      // Smooth camera transition + orbit drag + wheel zoom + subtle parallax
      const view = ISLAND_VIEWS[curSec] || ISLAND_VIEWS.home;
      dragAngle += (targetDragAngle - dragAngle) * 0.08;
      zoomFactor += (targetZoom - zoomFactor) * 0.08;
      offset.copy(view.pos).sub(view.target).multiplyScalar(zoomFactor);
      offset.applyAxisAngle(THREE.Object3D.DEFAULT_UP, dragAngle);
      posGoal.copy(view.target).add(offset);
      posGoal.x += pointerX * 0.45;
      posGoal.y -= pointerY * 0.22;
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
