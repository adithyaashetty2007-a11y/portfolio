import * as THREE from 'three';

function lambert(color, opts = {}) {
  return new THREE.MeshLambertMaterial({ color, flatShading: true, ...opts });
}

function makeFloorSign(text, bg, fg, borderHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 244, 84);
  ctx.fillStyle = fg;
  ctx.font = '700 34px "Space Grotesk", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRing(parent, radius, hex, x, z) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius, radius + 0.12, 22),
    new THREE.MeshBasicMaterial({
      color: hex,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, 0.055, z);
  parent.add(ring);
  return ring;
}

const TV_SCENES = [
  { bg1: '#1e1b4b', bg2: '#0f172a', accent: '#38bdf8', title: 'CH 01 · LO-FI RAIN', sub: 'Chill beats over the skyline' },
  { bg1: '#065f46', bg2: '#064e3b', accent: '#fde047', title: 'CH 02 · CRICKET LIVE', sub: 'Final over thriller!' },
  { bg1: '#1e3a8a', bg2: '#4c1d95', accent: '#f472b6', title: 'CH 03 · NIGHT SKY', sub: 'Deep space & stars' },
  { bg1: '#0c4a6e', bg2: '#1e1b4b', accent: '#4ade80', title: 'PLAYSTATION LIVE', sub: 'Match Complete! +15 Coins' },
];

function paintTvCanvas(canvas, modeIdx, score = 0) {
  const ctx = canvas.getContext('2d');
  const s = TV_SCENES[modeIdx % TV_SCENES.length];
  const g = ctx.createLinearGradient(0, 0, 512, 288);
  g.addColorStop(0, s.bg1);
  g.addColorStop(1, s.bg2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 288);

  // Subtle decorative stripes / stars
  ctx.strokeStyle = s.accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 268);

  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(64 + i * 76, 62 + (i % 2) * 18, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 40px "Space Grotesk", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(modeIdx === 3 ? `PS MATCH! SCORE ${score}` : s.title, 256, 132);

  ctx.fillStyle = s.accent;
  ctx.font = '600 24px "DM Sans", system-ui, sans-serif';
  ctx.fillText(modeIdx === 3 ? '+15 Coins earned · Tap PS to play again!' : s.sub, 256, 192);
}

export function createFriendHome(hostVisitor) {
  const root = new THREE.Group();
  root.position.set(0, 0, -96);
  root.visible = false;

  // Base platform slab
  const base = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.45, 7.0), lambert(0x272d40));
  base.position.y = -0.22;
  root.add(base);

  // Cozy oak plank floor across living + dining room
  const floor = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.06, 6.4), lambert(0x8e6b48));
  floor.position.set(0, 0.01, 0);
  root.add(floor);
  for (let p = 0; p < 6; p++) {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(9.45, 0.015, 0.04), lambert(0x63472c));
    seam.position.set(0, 0.045, -2.6 + p * 1.05);
    root.add(seam);
  }

  // Cutaway walls (slate blue living side, warm terracotta dining side)
  const backL = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.25, 0.22), lambert(0x3b4d6b));
  backL.position.set(-2.4, 1.62, -3.22);
  const backR = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.25, 0.22), lambert(0xcab49e));
  backR.position.set(2.4, 1.62, -3.22);
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.25, 6.6), lambert(0x33445e));
  wallL.position.set(-4.82, 1.62, 0);
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.25, 6.6), lambert(0xbda68f));
  wallR.position.set(4.82, 1.62, 0);
  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.2, 0.26), lambert(0x3b2d26));
  baseboard.position.set(0, 0.12, -3.2);
  root.add(backL, backR, wallL, wallR, baseboard);

  // Warm living & dining lights (no shadow maps!)
  const tvGlowLight = new THREE.PointLight(0x7dd3fc, 2.2, 13, 1.4);
  tvGlowLight.position.set(-2.1, 2.0, -1.5);
  const dineLight = new THREE.PointLight(0xfde68a, 2.3, 13, 1.4);
  dineLight.position.set(2.4, 2.7, -0.8);
  root.add(tvGlowLight, dineLight);

  // ─── 🎮 LIVING ROOM: BIG 3D SMART TV + PLAYSTATION + SOFA ───
  const rug = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.03, 3.2), lambert(0x334155));
  rug.position.set(-2.15, 0.05, -0.5);
  root.add(rug);

  const tvCanvas = document.createElement('canvas');
  tvCanvas.width = 512;
  tvCanvas.height = 288;
  paintTvCanvas(tvCanvas, 0);
  const tvTex = new THREE.CanvasTexture(tvCanvas);
  tvTex.colorSpace = THREE.SRGBColorSpace;

  const tvGroup = new THREE.Group();
  const tvStand = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.68, 0.85), lambert(0x475569));
  tvStand.position.y = 0.36;
  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.48, 0.12), lambert(0x0f172a));
  tvFrame.position.set(-0.2, 1.72, -0.18);
  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.38, 1.32),
    new THREE.MeshBasicMaterial({ map: tvTex })
  );
  tvScreen.position.set(-0.2, 1.72, -0.11);
  const tvBase = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.32), lambert(0x1e293b));
  tvBase.position.set(-0.2, 0.76, -0.18);
  tvGroup.add(tvStand, tvFrame, tvScreen, tvBase);
  tvGroup.position.set(-2.1, 0.04, -2.55);
  root.add(tvGroup);
  const tvRing = makeRing(root, 0.88, 0x38bdf8, -2.95, -1.4);

  // Sleek White/Black PlayStation Tower + glowing cyan LED strip right on console!
  const psGroup = new THREE.Group();
  const psCore = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.68, 0.42), lambert(0x0f172a));
  psCore.position.y = 0.35;
  const psSideL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.44), lambert(0xf8fafc));
  psSideL.position.set(-0.14, 0.36, 0);
  const psSideR = psSideL.clone();
  psSideR.position.x = 0.14;
  const psLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.05, 0.44),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  psLed.position.set(0, 0.65, 0.01);
  psGroup.add(psCore, psSideL, psSideR, psLed);
  psGroup.position.set(-0.88, 0.72, -2.42);
  root.add(psGroup);
  const psRing = makeRing(root, 0.82, 0x4ade80, -0.95, -1.4);

  // Coffee table with 2 mini PlayStation controllers!
  const coffee = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.36, 0.82), lambert(0x6b4423));
  coffee.position.set(-2.15, 0.22, -0.88);
  const ctrl1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.16), lambert(0xf8fafc));
  ctrl1.position.set(-2.55, 0.43, -0.88);
  const ctrl2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.16), lambert(0x0f172a));
  ctrl2.position.set(-1.75, 0.43, -0.88);
  root.add(coffee, ctrl1, ctrl2);

  // Cozy couch facing the TV!
  const sofa = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.46, 0.96), lambert(0x2563eb));
  seat.position.y = 0.26;
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.62, 0.24), lambert(0x1d4ed8));
  back.position.set(0, 0.68, 0.36);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.56, 0.96), lambert(0x1e40af));
  armL.position.set(-1.28, 0.46, 0);
  const armR = armL.clone();
  armR.position.x = 1.28;
  sofa.add(seat, back, armL, armR);
  sofa.position.set(-2.15, 0.04, 0.62);
  root.add(sofa);

  // Friendly Neighbor host standing right beside couch!
  hostVisitor.group.position.set(-3.95, 0.06, -0.2);
  hostVisitor.group.rotation.y = Math.PI / 3;
  root.add(hostVisitor.group);

  // ─── 🍛 DINING ROOM (RIGHT HALF): REAL 3D TABLE + LUNCH & DINNER PLATES ───
  const dineGroup = new THREE.Group();
  const dTop = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.12, 1.55), lambert(0x7c5332));
  dTop.position.y = 0.9;
  [
    [-1.02, -0.58],
    [1.02, -0.58],
    [-1.02, 0.58],
    [1.02, 0.58],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.88, 0.11), lambert(0x3f2e22));
    leg.position.set(lx, 0.44, lz);
    dineGroup.add(leg);
  });

  // 2 wooden dining chairs
  [-1.62, 1.62].forEach((cx) => {
    const chSeat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.55), lambert(0xb45309));
    chSeat.position.set(cx, 0.52, 0);
    const chLeg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 0.1), lambert(0x3f2e22));
    chLeg.position.set(cx, 0.26, 0);
    const chBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 0.55), lambert(0x92400e));
    chBack.position.set(cx + (cx < 0 ? -0.24 : 0.24), 0.82, 0);
    dineGroup.add(chSeat, chLeg, chBack);
  });

  // Hot Lunch plate (left) & Cozy Dinner bowl (right)
  const lunchPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.06, 12), lambert(0xf8fafc));
  lunchPlate.position.set(-0.62, 0.98, 0);
  const lunchFood = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.07, 10), lambert(0xfbbf24));
  lunchFood.position.set(-0.62, 1.03, 0);
  const dinnerBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.18, 0.18, 12), lambert(0xe11d48));
  dinnerBowl.position.set(0.62, 1.04, 0);
  const dinnerSoup = new THREE.Mesh(new THREE.CircleGeometry(0.22, 10), lambert(0xf59e0b));
  dinnerSoup.rotation.x = -Math.PI / 2;
  dinnerSoup.position.set(0.62, 1.135, 0);
  const centerpiece = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.28, 8), lambert(0x38bdf8));
  centerpiece.position.set(0, 1.09, -0.32);

  dineGroup.add(lunchPlate, lunchFood, dinnerBowl, dinnerSoup, centerpiece);
  dineGroup.position.set(2.45, 0.04, -0.85);
  root.add(dineGroup);
  const dineRing = makeRing(root, 0.95, 0xfbbf24, 2.45, 0.58);

  // Steam wisps above dining food
  const foodSteam = [];
  for (let i = 0; i < 3; i++) {
    const sp = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.07, 0),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42 })
    );
    root.add(sp);
    foodSteam.push({ mesh: sp, offset: i * 0.35 });
  }

  // Potted plant in dining corner
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.46, 8), lambert(0xb45309));
  pot.position.set(4.15, 0.26, -2.55);
  const leaves = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 0), lambert(0x2f7a58));
  leaves.position.set(4.15, 0.85, -2.55);
  leaves.scale.y = 1.25;
  root.add(pot, leaves);

  // Front Exit Mat back to West Terrace outside Friend's Home!
  const exitGroup = new THREE.Group();
  const exitMat = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.05, 0.78), lambert(0x16a34a));
  exitMat.position.y = 0.04;
  const exitSignTex = makeFloorSign('← OUTSIDE', '#0f172a', '#fde68a', '#fbbf24');
  const exitSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.48, 0.08),
    new THREE.MeshBasicMaterial({ map: exitSignTex })
  );
  exitSign.position.set(0, 0.38, 0.32);
  exitGroup.add(exitMat, exitSign);
  exitGroup.position.set(-0.2, 0.04, 2.75);
  root.add(exitGroup);
  const exitRing = makeRing(root, 0.85, 0xfbbf24, -0.2, 2.65);

  const isFriendWalkable = (px, pz) => {
    if (px < -4.2 || px > 4.15 || pz < -1.85 || pz > 2.75) return false;
    // Block walking into sofa
    if (px > -3.55 && px < -0.75 && pz > 0.08 && pz < 1.18) return false;
    // Block walking into coffee table
    if (px > -3.1 && px < -1.2 && pz > -1.35 && pz < -0.42) return false;
    // Block walking into dining table
    if (px > 1.1 && px < 3.85 && pz > -1.72 && pz < 0.02) return false;
    return true;
  };

  let curTvChannel = 0;
  const cycleTv = () => {
    curTvChannel = (curTvChannel + 1) % 3;
    paintTvCanvas(tvCanvas, curTvChannel);
    tvTex.needsUpdate = true;
    return TV_SCENES[curTvChannel].title;
  };
  const showPsMatchOnTv = (score) => {
    paintTvCanvas(tvCanvas, 3, score);
    tvTex.needsUpdate = true;
  };

  return {
    root,
    tvGroup,
    psGroup,
    dineGroup,
    exitGroup,
    tvRing,
    psRing,
    dineRing,
    exitRing,
    foodSteam,
    isFriendWalkable,
    cycleTv,
    showPsMatchOnTv,
  };
}
