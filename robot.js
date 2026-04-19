// ─────────────────────────────────────────────
//  RetailBot 3D Robot — inflatable, cute, soft
// ─────────────────────────────────────────────

function buildRobot(scene, THREE) {

  const root = new THREE.Group();
  scene.add(root);

  // ── MATERIAL HELPERS ──────────────────────────────────────────────────────

  function softMat(color, roughness = 0.55, metalness = 0.05) {
    return new THREE.MeshStandardMaterial({ color, roughness, metalness });
  }

  function glossMat(color, roughness = 0.15, metalness = 0.6) {
    return new THREE.MeshStandardMaterial({ color, roughness, metalness });
  }

  const matBody      = softMat(0xfaf0e6);        // warm cream
  const matAccent    = softMat(0xff8c5a);        // coral orange
  const matSoft      = softMat(0xffd6b8);        // peach puff
  const matScreen    = glossMat(0x1a1035, 0.05, 0.1);
  const matScreenGlow = new THREE.MeshStandardMaterial({
    color: 0x8eeeff, emissive: 0x4488cc, emissiveIntensity: 0.8,
    roughness: 0.1, metalness: 0.05,
  });
  const matBase      = glossMat(0x2a2040, 0.3, 0.5);
  const matWheel     = glossMat(0x1a1035, 0.4, 0.3);
  const matEye       = new THREE.MeshStandardMaterial({
    color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.9,
    roughness: 0.05, metalness: 0.1,
  });
  const matEyePupil  = new THREE.MeshStandardMaterial({
    color: 0x1a1035, roughness: 0.3, metalness: 0.2,
  });
  const matEyeShine  = new THREE.MeshStandardMaterial({
    color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.5,
    roughness: 0, metalness: 0,
  });
  const matPosScreen = new THREE.MeshStandardMaterial({
    color: 0x222244, emissive: 0x3344aa, emissiveIntensity: 0.5,
    roughness: 0.05, metalness: 0.15,
  });
  const matLip       = softMat(0xff9977);        // rosy mouth

  // ── HELPER: inflated sphere ───────────────────────────────────────────────
  function blob(rx, ry, rz, mat, segs = 32) {
    const g = new THREE.SphereGeometry(1, segs, segs);
    g.scale(rx, ry, rz);
    return new THREE.Mesh(g, mat);
  }

  function capsule(r, h, mat, segs = 20) {
    const group = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, segs), mat);
    group.add(cyl);
    const top = new THREE.Mesh(new THREE.SphereGeometry(r, segs, segs, 0, Math.PI * 2, 0, Math.PI / 2), mat);
    top.position.y = h / 2;
    group.add(top);
    const bot = new THREE.Mesh(new THREE.SphereGeometry(r, segs, segs, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat);
    bot.position.y = -h / 2;
    group.add(bot);
    return group;
  }

  // ═══════════════════════════════════════════════
  //  1. ROOMBA BASE
  // ═══════════════════════════════════════════════
  const baseGroup = new THREE.Group();
  root.add(baseGroup);
  baseGroup.position.y = -1.2;

  // main disc
  const baseDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.3, 1.2, 0.28, 64),
    matBase
  );
  baseGroup.add(baseDisc);

  // bottom rim glow strip
  const rimGlow = new THREE.Mesh(
    new THREE.TorusGeometry(1.22, 0.045, 8, 64),
    new THREE.MeshStandardMaterial({
      color: 0xff8c5a, emissive: 0xff5500, emissiveIntensity: 1.2,
      roughness: 0.1, metalness: 0,
    })
  );
  rimGlow.rotation.x = Math.PI / 2;
  rimGlow.position.y = -0.06;
  baseGroup.add(rimGlow);

  // bumper ring (soft cushion)
  const bumper = new THREE.Mesh(
    new THREE.TorusGeometry(1.28, 0.1, 12, 64),
    matAccent
  );
  bumper.rotation.x = Math.PI / 2;
  bumper.position.y = 0.04;
  baseGroup.add(bumper);

  // front sensor dome
  const sensorDome = blob(0.18, 0.12, 0.12, matScreenGlow);
  sensorDome.position.set(1.1, 0.06, 0);
  baseGroup.add(sensorDome);

  // wheels (4 small pods on sides)
  [-0.7, 0.7].forEach(x => {
    [-0.5, 0.5].forEach(z => {
      const w = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.22, 20),
        matWheel
      );
      w.rotation.z = Math.PI / 2;
      w.position.set(x * 1.15, -0.1, z);
      baseGroup.add(w);
    });
  });

  // ═══════════════════════════════════════════════
  //  2. BODY — puffy inflated torso
  // ═══════════════════════════════════════════════
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);
  bodyGroup.position.y = 0.05;

  const torso = blob(0.9, 1.1, 0.82, matBody, 40);
  bodyGroup.add(torso);

  // belly accent stripe
  const bellyStripe = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.07, 8, 48),
    matAccent
  );
  bellyStripe.position.y = -0.2;
  bellyStripe.rotation.x = Math.PI * 0.08;
  bodyGroup.add(bellyStripe);

  // cute tummy button
  const tummy = blob(0.15, 0.09, 0.08, matSoft);
  tummy.position.set(0, -0.1, 0.81);
  bodyGroup.add(tummy);

  // ═══════════════════════════════════════════════
  //  3. POS SCREEN (chest tablet)
  // ═══════════════════════════════════════════════
  const screenGroup = new THREE.Group();
  bodyGroup.add(screenGroup);
  screenGroup.position.set(0, 0.05, 0.88);

  // screen housing
  const screenBg = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.52, 0.045),
    new THREE.MeshStandardMaterial({ color: 0x2a2040, roughness: 0.3, metalness: 0.5 })
  );
  screenGroup.add(screenBg);

  // screen face
  const screenFace = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.44, 0.02),
    matPosScreen
  );
  screenFace.position.z = 0.025;
  screenGroup.add(screenFace);

  // screen glow lines (UI mock)
  [0.12, 0.0, -0.12].forEach((y, i) => {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(i === 0 ? 0.38 : 0.28, 0.03, 0.005),
      new THREE.MeshStandardMaterial({
        color: 0x55ddff, emissive: 0x33aaff, emissiveIntensity: 0.9,
        roughness: 0.1
      })
    );
    bar.position.set(i === 0 ? 0 : -0.04, y, 0.04);
    screenGroup.add(bar);
  });

  // dollar icon dot
  const priceDot = new THREE.Mesh(
    new THREE.CircleGeometry(0.05, 16),
    new THREE.MeshStandardMaterial({ color: 0x55ff88, emissive: 0x22cc66, emissiveIntensity: 1.0 })
  );
  priceDot.position.set(-0.21, 0.12, 0.042);
  screenGroup.add(priceDot);

  // screen rim
  const screenRim = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.54, 0.06),
    softMat(0x3a3060)
  );
  screenRim.position.z = -0.01;
  screenGroup.add(screenRim);

  // ═══════════════════════════════════════════════
  //  4. HEAD — big round inflated head
  // ═══════════════════════════════════════════════
  const headGroup = new THREE.Group();
  root.add(headGroup);
  headGroup.position.y = 1.3;

  const head = blob(0.78, 0.8, 0.75, matBody, 40);
  headGroup.add(head);

  // cheek blush patches
  [-0.52, 0.52].forEach(x => {
    const cheek = blob(0.22, 0.14, 0.06, softMat(0xffb8a0, 0.9, 0.0));
    cheek.position.set(x, -0.12, 0.68);
    headGroup.add(cheek);
  });

  // ── EYES ──────────────────────────────────────
  [-0.28, 0.28].forEach((x, i) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(x, 0.12, 0.72);
    headGroup.add(eyeGroup);

    // white sclera
    const sclera = blob(0.2, 0.22, 0.1, matEye, 32);
    eyeGroup.add(sclera);

    // iris
    const iris = new THREE.Mesh(
      new THREE.CircleGeometry(0.12, 24),
      new THREE.MeshStandardMaterial({
        color: i === 0 ? 0x5588ff : 0x55bbff,
        emissive: i === 0 ? 0x2244cc : 0x2288aa,
        emissiveIntensity: 0.6
      })
    );
    iris.position.z = 0.095;
    eyeGroup.add(iris);

    // pupil
    const pupil = new THREE.Mesh(
      new THREE.CircleGeometry(0.065, 24),
      matEyePupil
    );
    pupil.position.z = 0.105;
    eyeGroup.add(pupil);

    // highlight
    const shine = new THREE.Mesh(
      new THREE.CircleGeometry(0.025, 12),
      matEyeShine
    );
    shine.position.set(0.04, 0.04, 0.11);
    eyeGroup.add(shine);
  });

  // ── ANTENNA ──────────────────────────────────
  const antennaPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.42, 10),
    softMat(0xff8c5a)
  );
  antennaPole.position.y = 0.99;
  headGroup.add(antennaPole);

  const antennaBall = blob(0.09, 0.09, 0.09,
    new THREE.MeshStandardMaterial({
      color: 0xffdd44, emissive: 0xffaa00, emissiveIntensity: 1.2,
      roughness: 0.1, metalness: 0.1
    })
  );
  antennaBall.position.y = 1.24;
  headGroup.add(antennaBall);

  // ── MOUTH (cute arc) ──────────────────────────
  const mouthCurve = new THREE.TorusGeometry(0.16, 0.028, 8, 20, Math.PI);
  const mouth = new THREE.Mesh(mouthCurve, matLip);
  mouth.rotation.z = Math.PI;
  mouth.position.set(0, -0.2, 0.73);
  headGroup.add(mouth);

  // ── EAR BUMPS ─────────────────────────────────
  [-0.79, 0.79].forEach(x => {
    const ear = blob(0.15, 0.18, 0.13, matAccent);
    ear.position.set(x, 0.05, 0);
    headGroup.add(ear);
  });

  // ── TOP HAT VISOR ─────────────────────────────
  const visor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.92, 0.06, 48),
    softMat(0x2a2040)
  );
  visor.position.y = 0.72;
  headGroup.add(visor);

  // ═══════════════════════════════════════════════
  //  5. ARMS — soft inflatable
  // ═══════════════════════════════════════════════
  function buildArm(side) {
    const armGroup = new THREE.Group();
    root.add(armGroup);
    armGroup.position.set(side * 1.02, 0.3, 0);

    // shoulder puff
    const shoulder = blob(0.27, 0.27, 0.25, matAccent);
    shoulder.position.set(side * 0.05, 0.15, 0);
    armGroup.add(shoulder);

    // upper arm
    const upper = capsule(0.18, 0.38, matBody);
    upper.position.set(side * 0.1, -0.12, 0);
    upper.rotation.z = side * 0.25;
    armGroup.add(upper);

    // elbow blob
    const elbow = blob(0.2, 0.18, 0.18, matSoft);
    elbow.position.set(side * 0.2, -0.4, 0);
    armGroup.add(elbow);

    // lower arm
    const lower = capsule(0.15, 0.32, matBody);
    lower.position.set(side * 0.25, -0.65, 0.05);
    lower.rotation.z = side * 0.4;
    lower.rotation.x = 0.2;
    armGroup.add(lower);

    // hand / gripper
    const hand = blob(0.22, 0.18, 0.2, matAccent);
    hand.position.set(side * 0.32, -0.92, 0.1);
    armGroup.add(hand);

    // finger tips
    [0, 0.1, -0.1].forEach(fz => {
      const finger = blob(0.07, 0.11, 0.07, matSoft);
      finger.position.set(side * 0.37, -1.06, 0.1 + fz);
      armGroup.add(finger);
    });

    return armGroup;
  }

  const armL = buildArm(-1);
  const armR = buildArm(1);

  // product held in right hand (visible during stocking)
  const armRProduct = blob(0.17, 0.19, 0.14, softMat(0xffdd88));
  armRProduct.position.set(0.38, -1.12, 0.12);
  armRProduct.visible = false;
  armR.add(armRProduct);

  // ═══════════════════════════════════════════════
  //  6. STORE SHELF (right side, stocking section)
  // ═══════════════════════════════════════════════
  const shelfUnit = new THREE.Group();
  root.add(shelfUnit);
  shelfUnit.position.set(2.4, -0.2, 0);
  shelfUnit.visible = false;

  // back panel
  const shelfBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 2.6, 0.9),
    softMat(0xd4c4b0)
  );
  shelfUnit.add(shelfBack);

  // shelves (3 horizontal boards)
  [-0.6, 0.2, 1.0].forEach(y => {
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.06, 0.9),
      softMat(0xc8b89a)
    );
    board.position.set(-0.25, y, 0);
    shelfUnit.add(board);

    // products sitting on each shelf
    const shelfProdColors = [0xff8888, 0x88ddff, 0x88ff99, 0xffaacc];
    shelfProdColors.slice(0, 3).forEach((c, i) => {
      const sp = blob(0.1, 0.14, 0.09, softMat(c));
      sp.position.set(-0.38 + i * 0.18, y + 0.12, 0.05);
      shelfUnit.add(sp);
    });
  });

  // ═══════════════════════════════════════════════
  //  7. CLEANING MESS (floor splat, shown in cleaning section)
  // ═══════════════════════════════════════════════
  const cleanGroup = new THREE.Group();
  root.add(cleanGroup);
  cleanGroup.position.set(0, -1.3, 0.7);
  cleanGroup.visible = false;

  // main green splat
  const splatMat = new THREE.MeshStandardMaterial({
    color: 0x44dd66, emissive: 0x228844, emissiveIntensity: 0.4,
    roughness: 0.9, metalness: 0, transparent: true, opacity: 0.88,
  });
  const splat = blob(1.8, 0.06, 1.3, splatMat, 28);
  cleanGroup.add(splat);

  // secondary blob drips
  [[1.1, 0, 0.6], [-1.2, 0, 0.2], [0.5, 0, -1.0], [-0.7, 0, -0.85], [0.9, 0, -0.4], [-0.4, 0, 0.9]].forEach(([x, y, z]) => {
    const drip = blob(0.32 + Math.random() * 0.18, 0.04, 0.26, splatMat, 12);
    drip.position.set(x, y, z);
    cleanGroup.add(drip);
  });

  // dirt particles
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const r = 1.2 + Math.random() * 0.6;
    const dirt = new THREE.Mesh(
      new THREE.SphereGeometry(0.07 + Math.random() * 0.05, 6, 6),
      softMat(0x336633)
    );
    dirt.position.set(Math.cos(angle) * r, 0, Math.sin(angle) * r);
    cleanGroup.add(dirt);
  }

  // ═══════════════════════════════════════════════
  //  8. SHELF BASKET (back attachment)
  // ═══════════════════════════════════════════════
  const basketGroup = new THREE.Group();
  root.add(basketGroup);
  basketGroup.position.set(0, 0.2, -1.0);

  // basket body
  const basket = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.5, 0.42),
    softMat(0xd8c8f8)
  );
  basketGroup.add(basket);

  // basket bars
  for (let i = -2; i <= 2; i++) {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.5, 0.42),
      softMat(0xb8a8e8)
    );
    bar.position.x = i * 0.22;
    basketGroup.add(bar);
  }

  // product blobs in basket
  const prodColors = [0xff8888, 0x88ddff, 0xffdd88, 0x88ff99];
  prodColors.forEach((c, i) => {
    const prod = blob(0.14, 0.18, 0.12, softMat(c));
    prod.position.set(-0.28 + i * 0.19, 0.22, 0);
    basketGroup.add(prod);
  });

  // ═══════════════════════════════════════════════
  //  7. LIGHTING
  // ═══════════════════════════════════════════════
  function addLights(scene) {
    const ambient = new THREE.AmbientLight(0xfff0e0, 0.7);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.2);
    keyLight.position.set(4, 8, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xb8e0f7, 0.8);
    fillLight.position.set(-5, 2, -2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xff8c5a, 0.6);
    rimLight.position.set(0, -3, -5);
    scene.add(rimLight);

    const pointBottom = new THREE.PointLight(0xff8c5a, 1.5, 4);
    pointBottom.position.set(0, -1.5, 0);
    scene.add(pointBottom);
  }

  addLights(scene);

  // ═══════════════════════════════════════════════
  //  ANIMATION REFS
  // ═══════════════════════════════════════════════
  return {
    root,
    headGroup,
    armL,
    armR,
    armRProduct,
    shelfUnit,
    cleanGroup,
    bodyGroup,
    baseGroup,
    basketGroup,
    rimGlow,
    antennaBall,
    screenGroup,
  };
}
