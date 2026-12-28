import * as THREE from 'three';

function lambert(color, opts = {}) {
  return new THREE.MeshLambertMaterial({ color, flatShading: true, ...opts });
}

function makeSign(text, bg, fg, borderHex, w = 512, h = 128, font = 54) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, w - 16, h - 16);
  ctx.fillStyle = fg;
  ctx.font = `700 ${font}px "Space Grotesk", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRing(parent, radius, hex, x, z) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius, radius + 0.11, 22),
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

function buildSnackCluster(parent, colorHex, x, zStart, zCount, yLevels) {
  const group = new THREE.Group();
  const mat = lambert(colorHex);
  const trimMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  yLevels.forEach((y) => {
    for (let i = 0; i < zCount; i++) {
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.24), mat);
      pack.position.set(x, y, zStart + i * 0.34);
      const label = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.16), trimMat);
      label.position.set(x, y + 0.02, zStart + i * 0.34);
      group.add(pack, label);
    }
  });
  parent.add(group);
  return group;
}

export function createSupermarket3D(cashierVisitor) {
  const root = new THREE.Group();
  root.position.set(0, 0, -144);
  root.visible = false;

  // Base slab
  const base = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.45, 7.2), lambert(0x1e293b));
  base.position.y = -0.22;
  root.add(base);

  // Clean bright checkerboard supermarket tile floor
  const floor = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.06, 6.6), lambert(0xf1f5f9));
  floor.position.set(0, 0.01, 0);
  root.add(floor);
  for (let tx = 0; tx < 8; tx++) {
    for (let tz = 0; tz < 5; tz++) {
      if ((tx + tz) % 2 === 0) continue;
      const tile = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.018, 1.24), lambert(0xdbeafe));
      tile.position.set(-4.15 + tx * 1.2, 0.044, -2.45 + tz * 1.28);
      root.add(tile);
    }
  }

  // Cutaway walls with crisp orange supermarket header stripe
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(9.8, 3.25, 0.22), lambert(0xf8fafc));
  backWall.position.set(0, 1.62, -3.32);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.25, 6.8), lambert(0xe2e8f0));
  leftWall.position.set(-4.9, 1.62, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.25, 6.8), lambert(0xe2e8f0));
  rightWall.position.set(4.9, 1.62, 0);
  const stripeBack = new THREE.Mesh(
    new THREE.BoxGeometry(9.82, 0.36, 0.25),
    lambert(0xf97316)
  );
  stripeBack.position.set(0, 2.86, -3.3);
  const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.36, 6.8), lambert(0xf97316));
  stripeL.position.set(-4.88, 2.86, 0);
  const stripeR = stripeL.clone();
  stripeR.position.x = 4.88;
  root.add(backWall, leftWall, rightWall, stripeBack, stripeL, stripeR);

  // Indoor header sign
  const martTex = makeSign('24/7 MART · SNACKS & CHOCOLATES', '#0f172a', '#fed7aa', '#fb923c', 720, 110, 38);
  const martSign = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.65, 0.12),
    new THREE.MeshBasicMaterial({ map: martTex })
  );
  martSign.position.set(-0.2, 2.48, -3.14);
  root.add(martSign);

  // Bright cheerful supermarket ceiling lights (zero shadow maps!)
  const l1 = new THREE.PointLight(0xffffff, 2.2, 16, 1.2);
  l1.position.set(-2.0, 3.2, -0.5);
  const l2 = new THREE.PointLight(0xfff7ed, 2.0, 16, 1.2);
  l2.position.set(2.2, 3.2, -0.5);
  root.add(l1, l2);

  // Back-wall chilled drink cooler display (decorative glowing showcase)
  const cooler = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.75, 0.6), lambert(0x0f172a));
  cooler.position.set(-1.1, 0.92, -2.85);
  const coolerGlow = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 1.38, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x1e293b })
  );
  coolerGlow.position.set(-1.1, 0.95, -2.53);
  root.add(cooler, coolerGlow);
  [0xfbbf24, 0xfb923c, 0xf472b6, 0x38bdf8, 0x4ade80, 0xb45309].forEach((hex, idx) => {
    for (let row = 0; row < 2; row++) {
      const bottle = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.42, 0.12),
        new THREE.MeshBasicMaterial({ color: hex })
      );
      bottle.position.set(-3.1 + idx * 0.8, 0.62 + row * 0.62, -2.48);
      root.add(bottle);
    }
  });

  // ─── AISLE 1: LAYS CHIPS GONDOLA (Classic Yellow + Magic Masala Blue) ───
  const gondola1 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.85, 2.6), lambert(0x475569));
  gondola1.position.set(-2.5, 0.95, -0.78);
  root.add(gondola1);
  [0.58, 1.12, 1.66].forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 2.64), lambert(0xe2e8f0));
    shelf.position.set(-2.5, sy, -0.78);
    root.add(shelf);
  });
  // Yellow front section = Lays Classic Salted (20 coins)
  const laysClassicGroup = new THREE.Group();
  buildSnackCluster(laysClassicGroup, 0xfacc15, -2.18, -0.42, 3, [0.8, 1.34]);
  buildSnackCluster(laysClassicGroup, 0xfacc15, -2.82, -0.42, 3, [0.8, 1.34]);
  root.add(laysClassicGroup);
  const classicRing = makeRing(root, 0.68, 0xfacc15, -1.25, 0.02);

  // Sky-blue back section = Lays Magic Masala (25 coins)
  const laysMasalaGroup = new THREE.Group();
  buildSnackCluster(laysMasalaGroup, 0x38bdf8, -2.18, -1.78, 3, [0.8, 1.34]);
  buildSnackCluster(laysMasalaGroup, 0x38bdf8, -2.82, -1.78, 3, [0.8, 1.34]);
  root.add(laysMasalaGroup);
  const masalaRing = makeRing(root, 0.68, 0x38bdf8, -1.25, -1.42);

  // Overhead aisle header plaque 1
  const chipsTex = makeSign('LAYS CHIPS', '#facc15', '#0f172a', '#0f172a', 320, 88, 42);
  const chipsSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.34, 0.1),
    new THREE.MeshBasicMaterial({ map: chipsTex })
  );
  chipsSign.position.set(-2.5, 2.15, -0.78);
  root.add(chipsSign);

  // ─── AISLE 2: CHOCOLATES GONDOLA (Milk Purple + Dark Brown) ───
  const gondola2 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.85, 2.5), lambert(0x475569));
  gondola2.position.set(0.45, 0.95, -0.82);
  root.add(gondola2);
  [0.58, 1.12, 1.66].forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 2.54), lambert(0xe2e8f0));
    shelf.position.set(0.45, sy, -0.82);
    root.add(shelf);
  });
  const chocoDairyGroup = new THREE.Group();
  buildSnackCluster(chocoDairyGroup, 0xa855f7, 0.77, -0.45, 3, [0.8, 1.34]);
  buildSnackCluster(chocoDairyGroup, 0xa855f7, 0.13, -0.45, 3, [0.8, 1.34]);
  root.add(chocoDairyGroup);
  const dairyRing = makeRing(root, 0.68, 0xa855f7, 1.65, -0.02);

  const chocoDarkGroup = new THREE.Group();
  buildSnackCluster(chocoDarkGroup, 0x78350f, 0.77, -1.78, 3, [0.8, 1.34]);
  buildSnackCluster(chocoDarkGroup, 0x78350f, 0.13, -1.78, 3, [0.8, 1.34]);
  root.add(chocoDarkGroup);
  const darkRing = makeRing(root, 0.68, 0xb45309, 1.65, -1.42);

  const chocoTex = makeSign('CHOCOLATES', '#7e22ce', '#fef3c7', '#fde68a', 340, 88, 38);
  const chocoSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.34, 0.1),
    new THREE.MeshBasicMaterial({ map: chocoTex })
  );
  chocoSign.position.set(0.45, 2.15, -0.82);
  root.add(chocoSign);

  // ─── CHECKOUT COUNTER + CASHIER (RIGHT SIDE) ───
  const checkoutGroup = new THREE.Group();
  const deskBody = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.02, 2.55), lambert(0xf97316));
  deskBody.position.set(3.25, 0.54, -0.65);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.1, 2.66), lambert(0xf8fafc));
  deskTop.position.set(3.25, 1.08, -0.65);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 1.35), lambert(0x1f2937));
  belt.position.set(3.25, 1.14, -0.3);
  const posMonitor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.52), lambert(0x0f172a));
  posMonitor.position.set(3.32, 1.38, -1.45);
  const posScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.3, 0.4),
    new THREE.MeshBasicMaterial({ color: 0x4ade80 })
  );
  posScreen.position.set(3.3, 1.38, -1.45);
  const miniBasket = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.32), lambert(0xef4444));
  miniBasket.position.set(3.15, 1.24, 0.25);
  checkoutGroup.add(deskBody, deskTop, belt, posMonitor, posScreen, miniBasket);
  root.add(checkoutGroup);
  const checkoutRing = makeRing(root, 0.72, 0xfb923c, 2.1, -0.65);

  // Cashier standing cheerfully behind counter
  cashierVisitor.group.position.set(4.18, 0.06, -0.65);
  cashierVisitor.group.rotation.y = -Math.PI / 2;
  root.add(cashierVisitor.group);

  // Stacked red shopping baskets by the entrance left
  [0, 0.16, 0.32].forEach((by) => {
    const bsk = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.26, 0.4), lambert(0xef4444));
    bsk.position.set(-3.95, 0.16 + by, 2.15);
    root.add(bsk);
  });

  // Exit Mat back to East Terrace outside 24/7 Mart
  const exitGroup = new THREE.Group();
  const exitMat = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.05, 0.78), lambert(0x16a34a));
  exitMat.position.y = 0.04;
  const exitSignTex = makeSign('← OUTSIDE', '#0f172a', '#fed7aa', '#fb923c', 256, 96, 34);
  const exitSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.48, 0.08),
    new THREE.MeshBasicMaterial({ map: exitSignTex })
  );
  exitSign.position.set(0, 0.38, 0.32);
  exitGroup.add(exitMat, exitSign);
  exitGroup.position.set(-0.2, 0.04, 2.75);
  root.add(exitGroup);
  const exitRing = makeRing(root, 0.85, 0xfb923c, -0.2, 2.65);

  const isMartWalkable = (px, pz) => {
    if (px < -4.25 || px > 4.05 || pz < -2.0 || pz > 2.75) return false;
    // Block walking into Aisle 1 (Lays gondola)
    if (px > -3.18 && px < -1.82 && pz > -2.18 && pz < 0.65) return false;
    // Block walking into Aisle 2 (Chocolates gondola)
    if (px > -0.22 && px < 1.12 && pz > -2.2 && pz < 0.55) return false;
    // Block walking into checkout counter
    if (px > 2.55 && px < 4.2 && pz > -2.1 && pz < 0.8) return false;
    // Block stacked baskets
    if (px < -3.45 && pz > 1.75) return false;
    return true;
  };

  return {
    root,
    laysClassicGroup,
    laysMasalaGroup,
    chocoDairyGroup,
    chocoDarkGroup,
    checkoutGroup,
    exitGroup,
    classicRing,
    masalaRing,
    dairyRing,
    darkRing,
    checkoutRing,
    exitRing,
    isMartWalkable,
  };
}
