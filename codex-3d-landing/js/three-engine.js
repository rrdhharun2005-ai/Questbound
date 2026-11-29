// -------------------------------------------------------------
// 40-Frame Fullscreen Background Sequence Canvas Engine
// -------------------------------------------------------------
function initBackgroundSequence(){
  const bgCanvas = document.getElementById('bg-sequence-canvas');
  if(!bgCanvas) return;
  const ctx = bgCanvas.getContext('2d');
  if(!ctx) return;

  const totalFrames = 40;
  const frames = [];
  let scrollProgress = 0;

  function resize(){
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    bgCanvas.width = window.innerWidth * dpr;
    bgCanvas.height = window.innerHeight * dpr;
  }
  resize();
  window.addEventListener('resize', resize);

  // Preload all 40 frames
  for(let i = 1; i <= totalFrames; i++){
    const idx = String(i).padStart(3, '0');
    const img = new Image();
    img.src = `assets/ezgif-53a3d6b8228cc2b1-jpg/ezgif-frame-${idx}.jpg`;
    img.onerror = () => {
      img.src = `ezgif-53a3d6b8228cc2b1-jpg/ezgif-frame-${idx}.jpg`;
    };
    frames.push(img);
  }

  function onScroll(){
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  function renderBg(){
    if(bgCanvas.style.display === 'none') {
      requestAnimationFrame(renderBg);
      return;
    }
    const w = bgCanvas.width;
    const h = bgCanvas.height;
    if(w === 0 || h === 0) {
      requestAnimationFrame(renderBg);
      return;
    }

    ctx.clearRect(0, 0, w, h);

    const frameIdx = Math.min(totalFrames - 1, Math.max(0, Math.floor(scrollProgress * (totalFrames - 1))));
    const img = frames[frameIdx];

    if(img && img.complete && img.naturalWidth > 0){
      // Fullscreen Cover Drawing Math
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const canvasAspect = w / h;
      let drawW, drawH, drawX, drawY;

      if(canvasAspect > imgAspect){
        drawW = w;
        drawH = w / imgAspect;
        drawX = 0;
        drawY = (h - drawH) / 2;
      } else {
        drawH = h;
        drawW = h * imgAspect;
        drawX = (w - drawW) / 2;
        drawY = 0;
      }

      ctx.drawImage(img, drawX, drawY, drawW, drawH);

      // Dark atmospheric fantasy vignette overlay for high text contrast
      const gradient = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.7);
      gradient.addColorStop(0, 'rgba(8, 6, 13, 0.45)');
      gradient.addColorStop(0.7, 'rgba(8, 6, 13, 0.78)');
      gradient.addColorStop(1, 'rgba(8, 6, 13, 0.94)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.fillStyle = '#08060d';
      ctx.fillRect(0, 0, w, h);
    }

    requestAnimationFrame(renderBg);
  }

  requestAnimationFrame(renderBg);
}

// -------------------------------------------------------------
// Three.js 3D WebGL Background Engine
// -------------------------------------------------------------
function initLanding3D(){
  const canvas = document.getElementById('landing-3d-canvas');
  if(!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x08060d, 0.025);

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 0, 16);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Lights
  const ambientLight = new THREE.AmbientLight(0x221a3a, 1.6);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xfce082, 1.8);
  dirLight.position.set(12, 18, 14);
  scene.add(dirLight);

  const blueLight = new THREE.PointLight(0x4f8bf9, 2.5, 35);
  blueLight.position.set(-8, 5, 8);
  scene.add(blueLight);

  const purpleLight = new THREE.PointLight(0xa855f7, 2.2, 35);
  purpleLight.position.set(8, -5, 8);
  scene.add(purpleLight);

  const goldLight = new THREE.PointLight(0xe2aa46, 2.0, 30);
  goldLight.position.set(0, 8, 5);
  scene.add(goldLight);

  // 1. Central Floating Codex Artifact
  const codexGroup = new THREE.Group();

  // Core Solid Polyhedron
  const coreGeo = new THREE.IcosahedronGeometry(2.3, 0);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x140f21,
    roughness: 0.25,
    metalness: 0.85,
    emissive: 0x261445,
    emissiveIntensity: 0.7,
    flatShading: true
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  codexGroup.add(coreMesh);

  // Outer Glowing Wireframe Cage
  const wireGeo = new THREE.IcosahedronGeometry(2.6, 1);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xe2aa46,
    wireframe: true,
    transparent: true,
    opacity: 0.55
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  codexGroup.add(wireMesh);

  // Inner Diamond Jewel
  const innerDiamondGeo = new THREE.OctahedronGeometry(1.2, 0);
  const innerDiamondMat = new THREE.MeshBasicMaterial({
    color: 0x4f8bf9,
    wireframe: true,
    transparent: true,
    opacity: 0.85
  });
  const innerDiamond = new THREE.Mesh(innerDiamondGeo, innerDiamondMat);
  codexGroup.add(innerDiamond);

  // Orbiting Runic Rings
  const ring1Geo = new THREE.TorusGeometry(4.2, 0.08, 16, 80);
  const ring1Mat = new THREE.MeshStandardMaterial({
    color: 0xfce082,
    metalness: 0.9,
    roughness: 0.1,
    emissive: 0x856226,
    emissiveIntensity: 0.4
  });
  const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
  ring1.rotation.x = Math.PI / 3;
  codexGroup.add(ring1);

  const ring2Geo = new THREE.TorusGeometry(4.9, 0.06, 16, 80);
  const ring2Mat = new THREE.MeshStandardMaterial({
    color: 0x4f8bf9,
    metalness: 0.85,
    roughness: 0.2,
    emissive: 0x1d3557,
    emissiveIntensity: 0.5
  });
  const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
  ring2.rotation.y = Math.PI / 4;
  ring2.rotation.x = -Math.PI / 6;
  codexGroup.add(ring2);

  scene.add(codexGroup);

  // 2. 5 Orbiting Stat Gemstones (INT, STR, AGI, RES, DEX)
  const statGemsGroup = new THREE.Group();
  const gemConfigs = [
    { geo: new THREE.IcosahedronGeometry(0.65, 0), color: 0x4f8bf9, emissive: 0x1d3557 }, // INT Blue
    { geo: new THREE.OctahedronGeometry(0.65, 0), color: 0xf04848, emissive: 0x5a1818 },  // STR Red
    { geo: new THREE.DodecahedronGeometry(0.6, 0), color: 0x10b981, emissive: 0x064e3b }, // AGI Green
    { geo: new THREE.TetrahedronGeometry(0.7, 0), color: 0xa855f7, emissive: 0x3b0764 },  // RES Purple
    { geo: new THREE.CylinderGeometry(0.4, 0.4, 0.8, 6), color: 0xf59e0b, emissive: 0x78350f } // DEX Amber
  ];

  const statGemMeshes = gemConfigs.map((cfg, i) => {
    const mat = new THREE.MeshStandardMaterial({
      color: cfg.color,
      roughness: 0.2,
      metalness: 0.8,
      emissive: cfg.emissive,
      emissiveIntensity: 0.6,
      flatShading: true
    });
    const mesh = new THREE.Mesh(cfg.geo, mat);
    statGemsGroup.add(mesh);
    return mesh;
  });
  scene.add(statGemsGroup);

  // 3. 3D Particle Nebula
  const particleCount = 1200;
  const particleGeo = new THREE.BufferGeometry();
  const posArray = new Float32Array(particleCount * 3);
  const colorArray = new Float32Array(particleCount * 3);

  const pColors = [
    new THREE.Color(0xfce082), // Gold
    new THREE.Color(0x4f8bf9), // Cyan / Blue
    new THREE.Color(0xa855f7), // Amethyst
    new THREE.Color(0xf04848)  // Ruby
  ];

  for(let i = 0; i < particleCount * 3; i += 3){
    posArray[i] = (Math.random() - 0.5) * 50;
    posArray[i + 1] = (Math.random() - 0.5) * 60;
    posArray[i + 2] = (Math.random() - 0.5) * 50;

    const c = pColors[Math.floor(Math.random() * pColors.length)];
    colorArray[i] = c.r;
    colorArray[i + 1] = c.g;
    colorArray[i + 2] = c.b;
  }

  particleGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));

  const particleMat = new THREE.PointsMaterial({
    size: 0.16,
    vertexColors: true,
    transparent: true,
    opacity: 0.75,
    blending: THREE.AdditiveBlending
  });

  const particleMesh = new THREE.Points(particleGeo, particleMat);
  scene.add(particleMesh);

  // 4. 40-Frame Exploded Holographic Sequence Texture Screen
  const totalFrames = 40;
  const textures = [];
  const textureLoader = new THREE.TextureLoader();

  const screenGeo = new THREE.PlaneGeometry(8.5, 8.5);
  const screenMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending
  });
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.set(0, 0, 0);
  scene.add(screenMesh);

  for(let i = 1; i <= totalFrames; i++){
    const idxStr = String(i).padStart(3, '0');
    const primaryPath = `assets/ezgif-53a3d6b8228cc2b1-jpg/ezgif-frame-${idxStr}.jpg`;
    const fallbackPath = `ezgif-53a3d6b8228cc2b1-jpg/ezgif-frame-${idxStr}.jpg`;

    textureLoader.load(
      primaryPath,
      (tex) => {
        textures[i - 1] = tex;
        if(i === 1) {
          screenMesh.material.map = tex;
          screenMesh.material.needsUpdate = true;
        }
      },
      undefined,
      () => {
        textureLoader.load(fallbackPath, (tex) => {
          textures[i - 1] = tex;
          if(i === 1) {
            screenMesh.material.map = tex;
            screenMesh.material.needsUpdate = true;
          }
        });
      }
    );
  }

  // Mouse Parallax
  let mouseX = 0, mouseY = 0;
  let targetMouseX = 0, targetMouseY = 0;
  window.addEventListener('mousemove', e => {
    targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // Scroll Sync & Choreography
  let scrollProgress = 0;
  function onScroll(){
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    
    // Update top progress bar
    const bar = document.getElementById('l-scroll-bar');
    if(bar) bar.style.width = `${(scrollProgress * 100).toFixed(1)}%`;
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  // Render Loop
  let clock = new THREE.Clock();

  function animate(){
    requestAnimationFrame(animate);
    
    if(canvas.style.display === 'none') return;

    const delta = clock.getDelta();
    const elapsedTime = clock.getElapsedTime();

    // Mouse Lerp
    mouseX += (targetMouseX - mouseX) * 0.05;
    mouseY += (targetMouseY - mouseY) * 0.05;

    // Update 40-Frame Exploded Sequence based on scroll
    if(textures.length > 0){
      const frameIndex = Math.min(totalFrames - 1, Math.max(0, Math.floor(scrollProgress * totalFrames)));
      if(textures[frameIndex] && screenMesh.material.map !== textures[frameIndex]){
        screenMesh.material.map = textures[frameIndex];
        screenMesh.material.needsUpdate = true;
      }
    }

    // Rotate Codex & Screen Plane Parallax
    codexGroup.rotation.y = elapsedTime * 0.25 + mouseX * 0.4;
    codexGroup.rotation.x = Math.sin(elapsedTime * 0.2) * 0.15 + mouseY * 0.3;
    screenMesh.rotation.y = mouseX * 0.2;
    screenMesh.rotation.x = -mouseY * 0.2;
    innerDiamond.rotation.y = -elapsedTime * 0.6;
    ring1.rotation.z = elapsedTime * 0.35;
    ring2.rotation.z = -elapsedTime * 0.28;

    // Orbit Stat Gems
    const radius = 6.2 + Math.sin(elapsedTime * 0.8) * 0.4;
    statGemMeshes.forEach((gem, idx) => {
      const angle = elapsedTime * 0.45 + (idx * (Math.PI * 2 / 5));
      gem.position.x = Math.cos(angle) * radius;
      gem.position.z = Math.sin(angle) * radius;
      gem.position.y = Math.sin(elapsedTime * 1.2 + idx) * 1.5;
      gem.rotation.x += 0.02;
      gem.rotation.y += 0.03;
    });

    // Particle subtle rotation
    particleMesh.rotation.y = elapsedTime * 0.02 + scrollProgress * 1.5;

    // Scroll Camera Interpolation
    let camTargetX = 0;
    let camTargetY = 0;
    let camTargetZ = 16;
    let lookTargetY = 0;

    if(scrollProgress < 0.25){
      // Hero -> Pillars
      const t = scrollProgress / 0.25;
      camTargetX = mouseX * 2 - (t * 3.5);
      camTargetY = -mouseY * 2 - (t * 1.5);
      camTargetZ = 16 - (t * 2.5);
    } else if(scrollProgress < 0.5){
      // Pillars -> Warfare
      const t = (scrollProgress - 0.25) / 0.25;
      camTargetX = -3.5 + (t * 7.0);
      camTargetY = -1.5 - (t * 2.0);
      camTargetZ = 13.5 + (t * 1.5);
    } else if(scrollProgress < 0.75){
      // Warfare -> Classes / Battle
      const t = (scrollProgress - 0.5) / 0.25;
      camTargetX = 3.5 - (t * 3.5);
      camTargetY = -3.5 + (t * 2.0);
      camTargetZ = 15.0 - (t * 3.0);
    } else {
      // Battle -> Portal
      const t = (scrollProgress - 0.75) / 0.25;
      camTargetX = mouseX * 1.5;
      camTargetY = -1.5 + (t * 2.0);
      camTargetZ = 12.0 - (t * 4.5);
    }

    camera.position.x += (camTargetX - camera.position.x) * 0.06;
    camera.position.y += (camTargetY - camera.position.y) * 0.06;
    camera.position.z += (camTargetZ - camera.position.z) * 0.06;
    camera.lookAt(0, lookTargetY, 0);

    renderer.render(scene, camera);
  }

  animate();

  // Resize handler
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

// Initialise Landing Page systems
initBackgroundSequence();
initLanding3D();
init3DCardTilt();