// ─────────────────────────────────────────────
//  RetailBot — Scroll-driven 3D Scene
// ─────────────────────────────────────────────

(function () {
  gsap.registerPlugin(ScrollTrigger);

  // ── SCENE SETUP ───────────────────────────────────────────────────────────
  const canvas = document.getElementById('three-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.8, 6.5);

  // ── BUILD ROBOT ───────────────────────────────────────────────────────────
  const robot = buildRobot(scene, THREE);

  // ── FLOATING PARTICLES ────────────────────────────────────────────────────
  const particleCount = 120;
  const particleGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
  }
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xff8c5a, size: 0.045, transparent: true, opacity: 0.5,
    sizeAttenuation: true,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // ── GROUND GLOW ───────────────────────────────────────────────────────────
  const groundGlow = new THREE.Mesh(
    new THREE.CircleGeometry(2.2, 48),
    new THREE.MeshStandardMaterial({
      color: 0xff8c5a, transparent: true, opacity: 0.12,
      roughness: 1, metalness: 0,
    })
  );
  groundGlow.rotation.x = -Math.PI / 2;
  groundGlow.position.y = -1.35;
  scene.add(groundGlow);

  // ── RESIZE ────────────────────────────────────────────────────────────────
  function onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);
  onResize();

  // ── SCROLL STATE ──────────────────────────────────────────────────────────
  const state = {
    robotX: 1.8,
    robotY: 0,
    robotRotY: 0,
    cameraZ: 6.5,
    cameraX: 0,
    cameraY: 0.8,
    bgR: 253, bgG: 246, bgB: 236,
    nightMode: 0,
    screenGlow: 0.5,
    floatAmp: 0.12,
    spinActive: false,
  };

  renderer.setClearColor(new THREE.Color(0xfdf6ec), 1);

  // ── POSE HELPERS ──────────────────────────────────────────────────────────
  const invChart = document.getElementById('inv-chart');

  function killSpin() {
    gsap.killTweensOf(robot.root.rotation);
    state.spinActive = false;
  }

  function killCleanAnim() {
    if (robot.cleanGroup.children[0]) {
      gsap.killTweensOf(robot.cleanGroup.children[0].scale);
      gsap.set(robot.cleanGroup.children[0].scale, { x: 1, y: 1, z: 1 });
    }
  }

  function hideExtras() {
    robot.shelfUnit.visible = false;
    robot.armRProduct.visible = false;
    robot.cleanGroup.visible = false;
    killCleanAnim();
    invChart.classList.remove('visible');
    gsap.to(robot.basketGroup.scale, { x: 1, y: 1, z: 1, duration: 0.5 });
    gsap.to(robot.antennaBall.material, { emissiveIntensity: 1.2, duration: 0.5 });
    gsap.to(robot.rimGlow.material,     { emissiveIntensity: 1.2, duration: 0.5 });
  }

  function resetArms(dur = 0.8) {
    gsap.to(robot.armL.rotation, { z: 0, x: 0, duration: dur });
    gsap.to(robot.armR.rotation, { z: 0, x: 0, duration: dur });
  }

  function spinRobot(totalAngle, duration, ease) {
    killSpin();
    state.spinActive = true;
    const start = robot.root.rotation.y;
    gsap.to(robot.root.rotation, {
      y: start + totalAngle, duration, ease,
      onComplete: () => {
        robot.root.rotation.y = 0;
        state.robotRotY = 0;
        state.spinActive = false;
      }
    });
  }

  // ── SECTION POSES (called for onEnter AND onEnterBack) ────────────────────

  function poseHero() {
    killSpin();
    hideExtras();
    resetArms();
    gsap.to(state, { robotX: 1.8, robotRotY: 0, cameraZ: 6.5, bgR: 253, bgG: 246, bgB: 236, nightMode: 0, screenGlow: 0.5, floatAmp: 0.12, duration: 0.9 });
    gsap.to(robot.headGroup.rotation, { y: 0, x: 0, duration: 0.7 });
  }

  function poseStocking() {
    killSpin();
    hideExtras();
    robot.shelfUnit.visible = true;
    robot.armRProduct.visible = true;
    gsap.to(state, { robotX: 1.8, robotRotY: -0.25, cameraZ: 6.5, bgR: 253, bgG: 246, bgB: 236, nightMode: 0, screenGlow: 0.5, floatAmp: 0.12, duration: 1.0, ease: 'power2.out' });
    // Right arm UP toward shelf (z=2.0 is clearly upward for right arm)
    gsap.to(robot.armR.rotation, { z: 2.0, x: -0.1, duration: 1.1, ease: 'elastic.out(1, 0.7)' });
    gsap.to(robot.armL.rotation, { z: -0.15, x: 0.1, duration: 0.8 });
    gsap.to(robot.headGroup.rotation, { y: 0.3, x: 0, duration: 0.7 });
  }

  function poseInventory(doSpin) {
    killSpin();
    robot.shelfUnit.visible = false;
    robot.armRProduct.visible = false;
    robot.cleanGroup.visible = false;
    killCleanAnim();
    gsap.to(state, { robotX: -1.8, robotRotY: 0, cameraZ: 6.5, bgR: 253, bgG: 246, bgB: 236, nightMode: 0, screenGlow: 0.5, floatAmp: 0.12, duration: 1.0, ease: 'power2.out' });
    gsap.to(robot.armL.rotation, { z: 0.12, x: 0.1, duration: 0.8 });
    gsap.to(robot.armR.rotation, { z: -0.12, x: 0.1, duration: 0.8 });
    gsap.to(robot.basketGroup.scale, { x: 1.15, y: 1.15, z: 1.15, duration: 0.6 });
    gsap.to(robot.headGroup.rotation, { y: 0, x: 0, duration: 0.7 });
    invChart.classList.add('visible');
    if (doSpin) {
      setTimeout(() => {
        state.spinActive = true;
        const tl = gsap.timeline({
          onComplete: () => {
            robot.root.rotation.y = 0;
            state.robotRotY = 0;
            state.spinActive = false;
          }
        });
        tl.to(robot.root.rotation, { y: Math.PI,     duration: 1.4, ease: 'power2.inOut' });
        tl.to(robot.root.rotation, { y: Math.PI * 2, duration: 1.4, ease: 'power2.inOut', delay: 0.85 });
      }, 500);
    }
  }

  function poseCustomer() {
    killSpin();
    hideExtras();
    gsap.to(state, { robotX: 1.8, robotRotY: 0, cameraZ: 5.5, bgR: 253, bgG: 246, bgB: 236, nightMode: 0, screenGlow: 1.8, floatAmp: 0.12, duration: 1.1, ease: 'power2.out' });
    gsap.to(robot.armL.rotation, { z: 0.65, x: 0.4, duration: 0.9, ease: 'elastic.out(1, 0.7)' });
    gsap.to(robot.armR.rotation, { z: -0.65, x: 0.4, duration: 0.9, ease: 'elastic.out(1, 0.7)' });
    gsap.to(robot.headGroup.rotation, { y: -0.2, x: 0.05, duration: 0.9 });
  }

  function poseCleaning() {
    killSpin();
    hideExtras();
    robot.cleanGroup.visible = true;
    gsap.to(state, { robotX: -1.8, robotRotY: 0, cameraZ: 6.5, bgR: 253, bgG: 246, bgB: 236, nightMode: 0, screenGlow: 0.5, floatAmp: 0.08, duration: 1.0, ease: 'power2.out' });
    gsap.to(robot.armL.rotation, { z: 0, x: 0, duration: 0.7 });
    gsap.to(robot.armR.rotation, { z: 0, x: 0, duration: 0.7 });
    gsap.to(robot.headGroup.rotation, { y: 0.25, x: 0.1, duration: 0.8 });
    // splat breathes in/out to show cleaning in progress
    const splat = robot.cleanGroup.children[0];
    gsap.killTweensOf(splat.scale);
    gsap.to(splat.scale, {
      x: 0.15, y: 0.15, z: 0.15,
      duration: 2.2, ease: 'power1.inOut',
      yoyo: true, repeat: -1,
    });
  }

  function poseNight(doSpin) {
    killSpin();
    hideExtras();
    gsap.to(state, { robotX: -1.8, robotRotY: 0, cameraZ: 7.0, bgR: 26, bgG: 16, bgB: 53, nightMode: 1, screenGlow: 2.4, floatAmp: 0.22, duration: 1.2, ease: 'power2.out' });
    gsap.to(robot.armL.rotation, { z: -0.18, x: -0.1, duration: 0.9 });
    gsap.to(robot.armR.rotation, { z: 0.18,  x: -0.1, duration: 0.9 });
    gsap.to(robot.headGroup.rotation, { y: 0, x: 0, duration: 0.7 });
    gsap.to(robot.antennaBall.material, { emissiveIntensity: 2.5, duration: 0.6 });
    gsap.to(robot.rimGlow.material,     { emissiveIntensity: 2.2, duration: 0.6 });
    if (doSpin) {
      setTimeout(() => spinRobot(Math.PI * 2, 2.2, 'power2.inOut'), 550);
    }
  }

  function poseStats() {
    killSpin();
    hideExtras();
    resetArms();
    gsap.to(state, { robotX: 0, robotRotY: 0, cameraZ: 8, bgR: 26, bgG: 16, bgB: 53, nightMode: 0, screenGlow: 0.5, floatAmp: 0.08, duration: 1.2 });
    gsap.to(robot.headGroup.rotation, { y: 0, x: 0, duration: 0.7 });
    gsap.to(robot.antennaBall.material, { emissiveIntensity: 1.2, duration: 0.6 });
    gsap.to(robot.rimGlow.material,     { emissiveIntensity: 1.2, duration: 0.6 });
  }

  // ── SCROLL TRIGGERS — all 4 callbacks for bidirectional correctness ────────
  //  onEnter    = scroll down into section
  //  onLeave    = scroll down out of section (next section handles it)
  //  onEnterBack = scroll up into section
  //  onLeaveBack = scroll up out of section

  // Initial state
  robot.root.position.x = 1.8;
  gsap.from(robot.root.position, { y: -2, duration: 1.5, ease: 'elastic.out(1, 0.6)', delay: 0.3 });
  gsap.from(robot.root.scale,    { x: 0, y: 0, z: 0, duration: 1.2, ease: 'back.out(1.8)', delay: 0.3 });

  const T = 'top 55%'; // threshold: fires when section top crosses 55% down viewport

  ScrollTrigger.create({
    trigger: '#hero',
    start: T, end: 'bottom 45%',
    onEnter:     () => poseHero(),
    onEnterBack: () => poseHero(),
  });

  ScrollTrigger.create({
    trigger: '#stocking',
    start: T, end: 'bottom 45%',
    onEnter:     () => poseStocking(),
    onEnterBack: () => poseStocking(),
    onLeaveBack: () => poseHero(),
  });

  ScrollTrigger.create({
    trigger: '#inventory',
    start: T, end: 'bottom 45%',
    onEnter:     () => poseInventory(true),   // spin on fresh entry
    onEnterBack: () => poseInventory(false),  // no spin when scrolling back up
    onLeaveBack: () => poseStocking(),
  });

  ScrollTrigger.create({
    trigger: '#customer',
    start: T, end: 'bottom 45%',
    onEnter:     () => poseCustomer(),
    onEnterBack: () => poseCustomer(),
    onLeaveBack: () => poseInventory(false),
  });

  ScrollTrigger.create({
    trigger: '#cleaning',
    start: T, end: 'bottom 45%',
    onEnter:     () => poseCleaning(),
    onEnterBack: () => poseCleaning(),
    onLeaveBack: () => poseCustomer(),
  });

  ScrollTrigger.create({
    trigger: '#night',
    start: T, end: 'bottom 45%',
    onEnter:     () => poseNight(true),   // spin on entry
    onEnterBack: () => poseNight(false),  // no spin when coming back up
    onLeaveBack: () => poseCleaning(),
  });

  ScrollTrigger.create({
    trigger: '#stats',
    start: T, end: 'bottom 45%',
    onEnter:     () => poseStats(),
    onEnterBack: () => poseStats(),
    onLeaveBack: () => poseNight(false),
  });

  // ── MOUSE PARALLAX ────────────────────────────────────────────────────────
  const mouse = { x: 0, y: 0 };
  window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // ── FADE-UP OBSERVER ──────────────────────────────────────────────────────
  const fadeEls = document.querySelectorAll('.fade-up');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) setTimeout(() => e.target.classList.add('visible'), 100);
    });
  }, { threshold: 0.15 });
  fadeEls.forEach(el => observer.observe(el));

  // ── RENDER LOOP ───────────────────────────────────────────────────────────
  let t = 0, lastFrame = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    t += dt;

    // float bob + x slide
    robot.root.position.x += (state.robotX - robot.root.position.x) * 0.055;
    robot.root.position.y  = state.robotY + Math.sin(t * 1.4) * state.floatAmp;

    // head idle sway
    robot.headGroup.rotation.x = Math.sin(t * 0.9) * 0.05 + mouse.y * 0.07;
    robot.headGroup.rotation.y += (state.robotRotY + Math.cos(t * 0.7) * 0.04 + mouse.x * 0.1 - robot.headGroup.rotation.y) * 0.06;

    // body sway
    robot.bodyGroup.rotation.z = Math.sin(t * 0.6) * 0.02;

    // Roomba base spin
    robot.baseGroup.rotation.y += dt * 0.45;

    // antenna bounce
    robot.antennaBall.position.y = 1.24 + Math.sin(t * 2.8) * 0.05;

    // screen glow pulse
    if (robot.screenGroup.children[1]) {
      robot.screenGroup.children[1].material.emissiveIntensity =
        state.screenGlow + Math.sin(t * 2) * 0.12;
    }

    // particles drift
    const pos = particles.geometry.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3 + 1] += dt * 0.08;
      if (pos[i * 3 + 1] > 8) pos[i * 3 + 1] = -8;
    }
    particles.geometry.attributes.position.needsUpdate = true;
    particles.rotation.y += dt * 0.02;

    // robot body rotation (lerp unless mid-spin)
    if (!state.spinActive) {
      robot.root.rotation.y += (state.robotRotY - robot.root.rotation.y) * 0.07;
    }

    // camera
    camera.position.x += (mouse.x * 0.25 - camera.position.x) * 0.04;
    camera.position.y += (state.cameraY + mouse.y * -0.2 - camera.position.y) * 0.04;
    camera.position.z += (state.cameraZ - camera.position.z) * 0.04;
    camera.lookAt(0, 0.4, 0);

    // background
    renderer.setClearColor(
      new THREE.Color(`rgb(${Math.round(state.bgR)},${Math.round(state.bgG)},${Math.round(state.bgB)})`), 1
    );

    // night fog
    scene.fog = state.nightMode > 0.5
      ? new THREE.FogExp2(0x1a1035, 0.035 * state.nightMode)
      : null;

    renderer.render(scene, camera);
  }

  animate(0);

})();
