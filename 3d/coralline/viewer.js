// Coralline 3D viewer. Loaded by coralline.js only when the viewer comes near the screen.
// A plain script, not a module: Chrome refuses local modules when the page is opened from disk.
window.startCorallineViewer = async (root) => {
  const [THREE, { OrbitControls }, { RoomEnvironment }, { DRACOLoader }, { GLTFLoader }, { MeshSurfaceSampler }] = await Promise.all([
    import("three"),
    import("three/addons/controls/OrbitControls.js"),
    import("three/addons/environments/RoomEnvironment.js"),
    import("three/addons/loaders/DRACOLoader.js"),
    import("three/addons/loaders/GLTFLoader.js"),
    import("three/addons/math/MeshSurfaceSampler.js"),
  ]);

  const MM = 0.0101; // The model is 3.14 units tall for 31 cm.
  const PAGE = 0xf7f7f7;
  const FRAMES = { filter: { y: 1.6, height: 3.9 }, soil: { y: 2.18, height: 5.1 } };
  const ease = (t) => 1 - (1 - t) ** 3;

  // Loose granules on the surface of a core, sized from the filter specification.
  const granules = (mesh, [min, max], colors) => {
    const size = ((min + max) / 2) * MM;
    const position = mesh.geometry.attributes.position;
    const index = mesh.geometry.index;
    const triangle = new THREE.Triangle();
    let area = 0;
    for (let i = 0; i < index.count; i += 3) {
      triangle.setFromAttributeAndIndices(position, index.getX(i), index.getX(i + 1), index.getX(i + 2));
      area += triangle.getArea();
    }
    const count = Math.min(9000, Math.round((area / size ** 2) * 1.1));
    const sampler = new MeshSurfaceSampler(mesh).build();
    const grains = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 0), new THREE.MeshStandardMaterial({ roughness: 0.85, flatShading: true }), count);
    const dummy = new THREE.Object3D();
    const [dark, light] = colors.map((color) => new THREE.Color(color));
    const color = new THREE.Color();
    for (let i = 0; i < count; i += 1) {
      sampler.sample(dummy.position);
      dummy.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      dummy.scale.set(1, 0.7 + Math.random() * 0.4, 0.8 + Math.random() * 0.3).multiplyScalar((min + Math.random() * (max - min)) * MM);
      dummy.updateMatrix();
      grains.setMatrixAt(i, dummy.matrix);
      grains.setColorAt(i, color.lerpColors(dark, light, Math.random()));
    }
    mesh.add(grains);
  };

  const stage = root.querySelector(".coralline-turn__stage");
  const canvas = root.querySelector("canvas");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(PAGE);
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PAGE);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-4, 6, 5);
  scene.add(sun);

  const draco = new DRACOLoader().setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/libs/draco/gltf/");
  const { scene: model } = await new GLTFLoader().setDRACOLoader(draco).parseAsync(Uint8Array.from(atob(window.corallineModel), (c) => c.charCodeAt(0)).buffer, "");
  draco.dispose();

  const part = (name) => model.getObjectByName(name);
  const plastic = new THREE.MeshStandardMaterial({ color: 0xd3dadb, roughness: 0.5 });
  const carbon = new THREE.MeshStandardMaterial({ color: 0x34373b, roughness: 0.8 });
  const zeolite = new THREE.MeshStandardMaterial({ color: 0xb9b4aa, roughness: 0.9 });
  const coir = new THREE.MeshStandardMaterial({ color: 0x4a2a1c, roughness: 1 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xe4f1f1, roughness: 0.42, transmission: 0.86, thickness: 0.1, ior: 1.3, envMapIntensity: 1.5, transparent: true });
  // The inner sleeve is clear in the middle and denser at its edges, so it reads as a container.
  const film = (settings) => {
    const material = new THREE.MeshStandardMaterial({ color: 0xb4d3db, roughness: 0.3, side: THREE.DoubleSide, ...settings });
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace("#include <alphahash_fragment>", `
        float edge = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition)));
        diffuseColor.a = mix(0.07, 0.85, pow(edge, 2.6));
        #include <alphahash_fragment>`);
    };
    return material;
  };
  // Frosted glass only shows solid objects behind it, so inside the shell the sleeve is dithered instead of blended.
  const films = { inside: film({ alphaHash: true }), bare: film({ transparent: true, depthWrite: false }) };
  ["lid", "ring", "fan"].forEach((name) => { part(name).material = plastic; });
  const shell = part("shell");
  shell.material = glass;
  [["layer1", carbon, [2, 4], [0x26282b, 0x666a70]], ["layer2", zeolite, [4, 8], [0x9d978b, 0xe4dfd5]], ["layer3", carbon, [1, 2], [0x26282b, 0x666a70]], ["layer4", zeolite, [1, 2], [0x9d978b, 0xe4dfd5]], ["soil", coir, [2, 5], [0x2c160d, 0x9a6442]]].forEach(([name, material, size, colors]) => {
    part(name).material = material;
    granules(part(name), size, colors);
  });

  // Each core has its own sleeve. The planted one is taller: the aloe sits level with the rim, as in the original scene.
  const TALLER = 1.2;
  const ALOE_LIFT = 0.45; // brings the gravel up to the shell rim
  const ring = part("ring");
  const cores = { filter: new THREE.Group(), soil: new THREE.Group() };
  const planter = new THREE.Group();
  const sleeves = [part("sleeve"), part("sleeve").clone()];
  planter.scale.y = TALLER;
  planter.add(part("soil"), sleeves[1]);
  cores.soil.add(planter);
  [...model.children].forEach((child) => {
    if (child === shell || child === ring) return;
    if (child.name.startsWith("aloe")) child.position.y += ALOE_LIFT;
    cores[child.name.startsWith("aloe") ? "soil" : "filter"].add(child);
  });
  const dress = (bare) => sleeves.forEach((sleeve) => { sleeve.material = bare ? films.bare : films.inside; });
  dress(false);
  cores.soil.visible = false;
  const product = new THREE.Group().add(shell, ring, cores.filter, cores.soil);
  scene.add(product);

  // A soft contact shadow
  const spot = document.createElement("canvas");
  spot.width = spot.height = 128;
  const pen = spot.getContext("2d");
  const fade = pen.createRadialGradient(64, 64, 8, 64, 64, 64);
  fade.addColorStop(0, "rgba(40, 60, 66, 0.3)");
  fade.addColorStop(1, "rgba(40, 60, 66, 0)");
  pen.fillStyle = fade;
  pen.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(spot), transparent: true, depthWrite: false, toneMapped: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.01;
  scene.add(shadow);

  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 60);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: true, minPolarAngle: 0.75, maxPolarAngle: 1.62, autoRotate: !still.matches, autoRotateSpeed: 1.4 });
  canvas.style.touchAction = "pan-y"; // A vertical swipe still scrolls the page.
  const view = { ...FRAMES.filter };
  const place = () => {
    const direction = camera.position.clone().sub(controls.target);
    if (!direction.lengthSq()) direction.set(0.25, 0.32, 1);
    const reach = Math.max(view.height, 2.5 / camera.aspect) / 2 / Math.tan(THREE.MathUtils.degToRad(12));
    controls.target.set(0, view.y, 0);
    camera.position.copy(controls.target).add(direction.setLength(reach));
  };
  camera.position.set(0.25, 0.32, 1);
  controls.target.set(0, 0, 0);

  const tweens = new Set();
  const tween = (duration, step) => new Promise((done) => {
    if (still.matches) { step(1); done(); return; }
    const begin = performance.now();
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - begin) / duration));
      step(t);
      if (t === 1) { tweens.delete(tick); done(); }
    };
    tweens.add(tick);
  });

  let queue = Promise.resolve();
  let core = "filter";
  const setCore = (name) => { queue = queue.then(async () => {
    if (name === core) return;
    const old = cores[core];
    const next = cores[name];
    const from = { ...view };
    core = name;
    await tween(520, (t) => { old.position.y = 4.6 * t * t; });
    old.visible = false;
    next.visible = true;
    showRing();
    await tween(720, (t) => {
      const k = ease(t);
      next.position.y = 4.6 * (1 - k);
      view.y = from.y + (FRAMES[name].y - from.y) * k;
      view.height = from.height + (FRAMES[name].height - from.height) * k;
      place();
    });
  }); };
  let open = 0;
  // The ring belongs to the shell; it stays only where it carries the lid.
  const showRing = () => { ring.visible = core === "filter" || open < 0.5; };
  const setOpen = (wanted) => {
    const from = open;
    shell.visible = true;
    tween(500, (t) => {
      open = from + ((wanted ? 1 : 0) - from) * ease(t);
      glass.opacity = 1 - open;
      shell.visible = open < 0.995;
      dress(open > 0.5);
      showRing();
    });
  };

  const inside = root.querySelector("[data-inside]");
  root.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.core) {
      root.querySelectorAll("[data-core]").forEach((el) => el.setAttribute("aria-pressed", String(el === button)));
      setCore(button.dataset.core);
    } else if (button === inside) {
      const wanted = inside.getAttribute("aria-pressed") !== "true";
      inside.setAttribute("aria-pressed", String(wanted));
      setOpen(wanted);
    }
  });
  controls.addEventListener("start", () => { controls.autoRotate = false; root.classList.add("is-touched"); });
  canvas.addEventListener("keydown", (event) => {
    const turn = { ArrowLeft: -0.2, ArrowRight: 0.2 }[event.key];
    if (!turn) return;
    event.preventDefault();
    controls.autoRotate = false;
    root.classList.add("is-touched");
    product.rotation.y += turn;
  });

  const fit = () => {
    const { clientWidth: width, clientHeight: height } = stage;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    place();
  };
  new ResizeObserver(fit).observe(stage);
  fit();
  const draw = (now = performance.now()) => {
    tweens.forEach((tick) => tick(now));
    controls.update();
    renderer.render(scene, camera);
  };
  draw();
  root.classList.add("is-live");
  // Draw only while the viewer is on screen.
  new IntersectionObserver(([entry]) => renderer.setAnimationLoop(entry.isIntersecting ? draw : null)).observe(stage);
};
