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

function makeZzzSprite() {
  const canvas = document.createElement('canvas');
  canvas.width = 220;
  canvas.height = 120;
  const ctx = canvas.getContext('2d');
  ctx.font = '700 58px "Space Grotesk", system-ui, sans-serif';
  ctx.fillStyle = '#fde047';
  ctx.shadowColor = '#6366f1';
  ctx.shadowBlur = 12;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Z z z', 110, 62);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
  );
  s.scale.set(1.35, 0.72, 1);
  s.renderOrder = 14;
  return s;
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

function makeSleepingFaceTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#b47d54';
  ctx.fillRect(0, 0, 128, 128);
  // Peaceful closed eyes
  ctx.strokeStyle = '#1b1615';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(42, 62, 10, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(86, 62, 10, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();
  // Soft smile
  ctx.beginPath();
  ctx.arc(64, 82, 11, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHomeInterior(indoorCat) {
  const root = new THREE.Group();
  root.position.set(0, 0, -48);
  root.visible = false;

  // Base platform slab under the cutaway home
  const base = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.45, 7.0), lambert(0x272d40));
  base.position.y = -0.22;
  root.add(base);

  // Left half floor: cream/warm checkered kitchen tiles
  const kitchenFloor = new THREE.Mesh(new THREE.BoxGeometry(4.75, 0.06, 6.4), lambert(0xd9d1c3));
  kitchenFloor.position.set(-2.38, 0.01, 0);
  root.add(kitchenFloor);
  for (let tx = 0; tx < 4; tx++) {
    for (let tz = 0; tz < 5; tz++) {
      if ((tx + tz) % 2 === 0) continue;
      const tile = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.02, 1.18), lambert(0xbcb2a3));
      tile.position.set(-4.15 + tx * 1.18, 0.045, -2.5 + tz * 1.24);
      root.add(tile);
    }
  }

  // Right half floor: warm honey-wood bedroom planks
  const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(4.75, 0.06, 6.4), lambert(0x875d3b));
  bedFloor.position.set(2.38, 0.01, 0);
  root.add(bedFloor);
  for (let p = 0; p < 6; p++) {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(4.72, 0.015, 0.04), lambert(0x5e3e26));
    seam.position.set(2.38, 0.046, -2.6 + p * 1.05);
    root.add(seam);
  }

  // Cutaway walls (open front so camera sees everything clearly!)
  const kitchenBack = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.25, 0.22), lambert(0xd4e2d4));
  kitchenBack.position.set(-2.4, 1.62, -3.22);
  const bedBack = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.25, 0.22), lambert(0x4b5375));
  bedBack.position.set(2.4, 1.62, -3.22);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.25, 6.6), lambert(0xc6d6c7));
  leftWall.position.set(-4.82, 1.62, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.25, 6.6), lambert(0x3f4768));
  rightWall.position.set(4.82, 1.62, 0);

  // Subtle room divider stub (leaves front wide open for walking!)
  const divider = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.75, 2.15), lambert(0xe2e8f0));
  divider.position.set(0.0, 1.38, -2.12);
  const baseboardBack = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.2, 0.26), lambert(0x3b2d26));
  baseboardBack.position.set(0, 0.12, -3.2);
  root.add(kitchenBack, bedBack, leftWall, rightWall, divider, baseboardBack);

  // Soft warm ambient light inside room (dimmed when sleeping!)
  const roomLampLight = new THREE.PointLight(0xffd08a, 2.6, 15, 1.3);
  roomLampLight.position.set(2.9, 2.4, -1.2);
  const kitchenLight = new THREE.PointLight(0xfff4d6, 1.8, 12, 1.4);
  kitchenLight.position.set(-2.3, 2.6, -1.0);
  root.add(roomLampLight, kitchenLight);

  // ─── 🍳 KITCHEN (LEFT HALF) ───
  const fridgeGroup = new THREE.Group();
  const fBody = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.38, 0.96), lambert(0xeff6ff));
  fBody.position.y = 1.2;
  const fSeam = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.04, 0.98), lambert(0x94a3b8));
  fSeam.position.y = 1.56;
  const fHandle1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 0.1), lambert(0x64748b));
  fHandle1.position.set(0.36, 1.92, 0.52);
  const fHandle2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.58, 0.1), lambert(0x64748b));
  fHandle2.position.set(0.36, 1.05, 0.52);
  // Colorful fridge magnets
  [
    [-0.25, 1.88, 0xf472b6],
    [0.02, 1.78, 0x38bdf8],
    [-0.18, 1.15, 0xfbbf24],
  ].forEach(([mx, my, hex]) => {
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.04), lambert(hex));
    mag.position.set(mx, my, 0.49);
    fridgeGroup.add(mag);
  });
  fridgeGroup.add(fBody, fSeam, fHandle1, fHandle2);
  fridgeGroup.position.set(-3.95, 0.04, -2.42);
  root.add(fridgeGroup);
  const fridgeRing = makeRing(root, 0.72, 0x38bdf8, -3.95, -1.25);

  // Kitchen counter + sink + faucet
  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.94, 0.92), lambert(0x9a6f4b));
  counterBase.position.set(-1.75, 0.5, -2.55);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.1, 0.98), lambert(0xf8fafc));
  counterTop.position.set(-1.75, 1.0, -2.55);
  const sinkBasin = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 0.54), lambert(0x64748b));
  sinkBasin.position.set(-2.55, 1.04, -2.55);
  const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.34, 6), lambert(0xcbd5e1));
  faucet.position.set(-2.55, 1.22, -2.85);
  const faucetSpout = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.24), lambert(0xcbd5e1));
  faucetSpout.position.set(-2.55, 1.38, -2.74);
  root.add(counterBase, counterTop, sinkBasin, faucet, faucetSpout);

  // Stove + steaming kettle/pot
  const stoveGroup = new THREE.Group();
  const stovePlate = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 0.76), lambert(0x1f2937));
  stovePlate.position.set(-1.35, 1.07, -2.52);
  stoveGroup.add(stovePlate);
  [
    [-1.62, -2.68],
    [-1.08, -2.68],
    [-1.62, -2.35],
    [-1.08, -2.35],
  ].forEach(([bx, bz]) => {
    const burner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.03, 10),
      lambert(0x374151)
    );
    burner.position.set(bx, 1.1, bz);
    stoveGroup.add(burner);
  });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.17, 0.24, 10), lambert(0xe2e8f0));
  pot.position.set(-1.62, 1.22, -2.35);
  const kettle = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), lambert(0xf97316));
  kettle.position.set(-1.08, 1.21, -2.38);
  stoveGroup.add(pot, kettle);
  root.add(stoveGroup);
  const stoveRing = makeRing(root, 0.72, 0xfb923c, -1.35, -1.35);

  // Steam wisps above kettle
  const kettleSteam = [];
  for (let i = 0; i < 3; i++) {
    const sp = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.075, 0),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 })
    );
    root.add(sp);
    kettleSteam.push({ mesh: sp, offset: i * 0.35 });
  }

  // Upper cabinets + shelf
  const upperCab = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.78, 0.48), lambert(0x7c5c41));
  upperCab.position.set(-1.75, 2.38, -2.86);
  root.add(upperCab);

  // Mini kitchen table + 2 stools + snack plate
  const tableGroup = new THREE.Group();
  const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.1, 14), lambert(0xa6734a));
  tTop.position.y = 0.82;
  const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.82, 8), lambert(0x3f332c));
  tLeg.position.y = 0.41;
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.04, 12), lambert(0xf8fafc));
  plate.position.set(-0.2, 0.89, 0.05);
  const kMug = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.14, 8), lambert(0x38bdf8));
  kMug.position.set(0.22, 0.94, -0.08);
  tableGroup.add(tTop, tLeg, plate, kMug);
  [-0.95, 0.95].forEach((sx) => {
    const stoolTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 10), lambert(0x7c5332));
    stoolTop.position.set(sx, 0.5, 0);
    const stoolLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.48, 6), lambert(0x374151));
    stoolLeg.position.set(sx, 0.24, 0);
    tableGroup.add(stoolTop, stoolLeg);
  });
  tableGroup.position.set(-2.95, 0.04, 1.05);
  root.add(tableGroup);

  // ─── 🛏️ BEDROOM (RIGHT HALF) ───
  const rug = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.03, 3.05), lambert(0x6d3b5c));
  rug.position.set(2.4, 0.05, 0.72);
  root.add(rug);

  // Bedroom window (changes between starry night & sunny day!)
  const winGlassMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const winGlass = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.15, 0.06), winGlassMat);
  winGlass.position.set(2.45, 2.02, -3.09);
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.94, 1.32, 0.08), lambert(0x1f2438));
  winFrame.position.set(2.45, 2.02, -3.11);
  const winOrbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const winOrb = new THREE.Mesh(new THREE.CircleGeometry(0.22, 12), winOrbMat);
  winOrb.position.set(2.9, 2.26, -3.05);
  const curtainL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.55, 0.14), lambert(0xc084fc));
  curtainL.position.set(1.5, 1.92, -3.02);
  const curtainR = curtainL.clone();
  curtainR.position.x = 3.4;
  root.add(winFrame, winGlass, winOrb, curtainL, curtainR);

  // REAL 3D BIG BED for Adithya
  const bedGroup = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.42, 2.75), lambert(0x5c3b28));
  frame.position.set(0, 0.24, 0);
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.34, 1.24, 0.2), lambert(0x4a2f20));
  headboard.position.set(0, 0.68, -1.28);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.34, 2.52), lambert(0xf8fafc));
  mattress.position.set(0, 0.56, 0.04);
  const pillowL = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.18, 0.52), lambert(0xe2e8f0));
  pillowL.position.set(-0.5, 0.8, -0.82);
  pillowL.rotation.x = 0.16;
  const pillowR = pillowL.clone();
  pillowR.position.x = 0.5;
  const sheetLip = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.36), lambert(0xf1f5f9));
  sheetLip.position.set(0, 0.74, -0.32);
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.24, 1.72), lambert(0x6366f1));
  blanket.position.set(0, 0.72, 0.48);

  // Sleeping Adithya tucked right inside the big bed (shown when sleeping!)
  const sleepingAdithya = new THREE.Group();
  const sleepHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.29, 14, 12),
    new THREE.MeshBasicMaterial({ map: makeSleepingFaceTexture() })
  );
  sleepHead.position.set(0, 0.96, -0.78);
  sleepHead.rotation.x = -0.38;
  sleepHead.rotation.y = -Math.PI / 2;
  const sleepHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.305, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    lambert(0x191618)
  );
  sleepHair.position.set(0, 1.0, -0.82);
  sleepHair.rotation.x = -0.35;
  const lump = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.28, 1.25), lambert(0x4f46e5));
  lump.position.set(0, 0.88, 0.15);
  sleepingAdithya.add(sleepHead, sleepHair, lump);
  sleepingAdithya.visible = false;

  const zzzSprite = makeZzzSprite();
  zzzSprite.position.set(0.55, 1.95, -0.65);
  zzzSprite.visible = false;

  bedGroup.add(frame, headboard, mattress, pillowL, pillowR, sheetLip, blanket, sleepingAdithya, zzzSprite);
  bedGroup.position.set(2.45, 0.04, -1.52);
  root.add(bedGroup);
  const bedRing = makeRing(root, 0.95, 0xc084fc, 2.25, 0.35);

  // Nightstand + glowing bedside lamp
  const nsGroup = new THREE.Group();
  const nsBox = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 0.65), lambert(0x6b4423));
  nsBox.position.y = 0.38;
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.36, 7), lambert(0xfbbf24));
  lampStem.position.y = 0.92;
  const lampShadeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.34, 8), lampShadeMat);
  lampShade.position.y = 1.22;
  nsGroup.add(nsBox, lampStem, lampShade);
  nsGroup.position.set(4.08, 0.04, -2.35);
  root.add(nsGroup);

  // Cozy right-wall bookshelf
  const shelf = new THREE.Group();
  const shBody = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.55, 1.35), lambert(0x475569));
  shBody.position.y = 0.8;
  [0.42, 0.86, 1.28].forEach((by, i) => {
    const bk = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.24, 0.98),
      lambert([0x38bdf8, 0xf472b6, 0xfbbf24][i])
    );
    bk.position.set(-0.08, by, 0);
    shelf.add(bk);
  });
  shelf.add(shBody);
  shelf.position.set(4.42, 0.04, 0.65);
  root.add(shelf);

  // REAL 3D SMALL MAT FOR CODING CAT right beside the big bed!
  const catMatGroup = new THREE.Group();
  const matOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.07, 16), lambert(0xd97706));
  matOuter.position.y = 0.04;
  const matInner = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.085, 14), lambert(0xfef3c7));
  matInner.position.y = 0.045;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.1, 10), lambert(0x38bdf8));
  bowl.position.set(-0.82, 0.06, 0.28);
  catMatGroup.add(matOuter, matInner, bowl);
  indoorCat.cat.position.set(0, 0.09, 0.0);
  indoorCat.cat.scale.setScalar(0.95);
  indoorCat.cat.rotation.y = 0.35;
  catMatGroup.add(indoorCat.cat);
  catMatGroup.position.set(1.02, 0.04, 1.38);
  root.add(catMatGroup);
  const catMatRing = makeRing(root, 0.88, 0xf472b6, 1.02, 1.38);

  // Real front exit mat back to rooftop
  const exitGroup = new THREE.Group();
  const exitMat = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.05, 0.78), lambert(0x16a34a));
  exitMat.position.y = 0.04;
  const exitSignTex = makeFloorSign('← ROOFTOP', '#0f172a', '#4ade80', '#4ade80');
  const exitSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.48, 0.08),
    new THREE.MeshBasicMaterial({ map: exitSignTex })
  );
  exitSign.position.set(0, 0.38, 0.32);
  exitGroup.add(exitMat, exitSign);
  exitGroup.position.set(-0.35, 0.04, 2.75);
  root.add(exitGroup);
  const exitRing = makeRing(root, 0.85, 0x4ade80, -0.35, 2.65);

  const isInsideWalkable = (px, pz) => {
    if (px < -4.2 || px > 4.0 || pz < -1.85 || pz > 2.75) return false;
    // Block walking into fridge/counter along kitchen back wall
    if (px < 0.1 && pz < -1.55) return false;
    // Block walking into Big Bed solid footprint
    if (px > 1.02 && px < 3.85 && pz < 0.05) return false;
    // Block walking into mini kitchen table
    if (Math.hypot(px + 2.95, pz - 1.05) < 0.78) return false;
    return true;
  };

  const setSleepingVisual = (sleeping) => {
    sleepingAdithya.visible = sleeping;
    zzzSprite.visible = sleeping;
    roomLampLight.intensity = sleeping ? 0.35 : 2.6;
    kitchenLight.intensity = sleeping ? 0.45 : 1.8;
    lampShadeMat.color.setHex(sleeping ? 0x64748b : 0xfef08a);
  };

  return {
    root,
    fridgeGroup,
    stoveGroup,
    bedGroup,
    catMatGroup,
    exitGroup,
    fridgeRing,
    stoveRing,
    bedRing,
    catMatRing,
    exitRing,
    kettleSteam,
    winGlassMat,
    winOrbMat,
    zzzSprite,
    setSleepingVisual,
    isInsideWalkable,
  };
}
