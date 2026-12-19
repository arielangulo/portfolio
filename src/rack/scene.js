// Escena 3D del rack. Se carga en diferido (import dinámico desde RackStage) y
// se dibuja encima del SVG, con la misma geometría de layout.js.
import {
  BoxGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry,
  DirectionalLight, FrontSide, Group, HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, Object3D, OrthographicCamera, PCFShadowMap, PlaneGeometry,
  Raycaster, Scene, ShadowMaterial, SRGBColorSpace, TubeGeometry, Vector2, Vector3, WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { CABLE_R, CAMERA, DEVICE_H, GRILLE, PORT, buildRack, grilleCols } from "./layout";

const THEMES = {
  light: {
    body: "#f1f2f5", rough: 0.46, metal: 0.04, panel: "#15171d", port: "#31353f", contact: "#c9a45a", vent: "#9aa1b0",
    cables: ["#ff5a1f", "#2457f5", "#ffb300", "#f7f8fa", "#22252d"], ink: "#15171c", inkDim: "#5b6272",
    pulse: "#ffffff", shadow: "#3c4663", shadowAlpha: 0.34, sun: "#fffaf2", sunPower: 2, sky: "#ffffff", ground: "#b9c0d0",
    fill: 1.46, rim: "#dfe8ff", rimPower: 1.1, led: "#5fe08d",
  },
  dark: {
    body: "#1c484e", rough: 0.36, metal: 0.25, panel: "#020c0e", port: "#1d3033", contact: "#e79a5e", vent: "#04171a",
    cables: ["#d97a3d", "#3fa39c", "#efe6d6", "#7d4a2b", "#21555a"], ink: "#f3eee6", inkDim: "#9fbab7",
    pulse: "#ffe9cf", shadow: "#000000", shadowAlpha: 0.55, sun: "#fff1e2", sunPower: 1.9, sky: "#cfeef0", ground: "#12343a",
    fill: 1.35, rim: "#ffb27a", rimPower: 2.2, led: "#ffb27a",
  },
};

const FONT = '"Host Grotesk Variable", "Segoe UI", sans-serif';
const PULSE_EVERY = 4.2; // segundos entre paquetes de un mismo cable
const MIN_FRAME = 12; // ms entre cuadros: en pantallas de 120/144 Hz no hace falta más
// Capa de lo que se mueve solo (cables y LEDs). Si nadie interactúa, se redibuja
// únicamente esto sobre el cuadro anterior; es lo que más alivia a la GPU.
const LIVE = 1;

// Todo lo impreso o perforado en la tapa: rejilla, rótulo y tecnologías.
function lidTexture(unit, w, d, theme) {
  const k = 160; // píxeles por unidad
  const c = document.createElement("canvas");
  c.width = Math.round(w * k);
  c.height = Math.round(d * k);
  const g = c.getContext("2d");
  g.fillStyle = theme.vent;
  const cols = grilleCols(w);
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < GRILLE.depth; j++) {
      g.beginPath();
      g.arc((GRILLE.inset + (i + 0.5) * GRILLE.step) * k, (GRILLE.inset + (j + 0.5) * GRILLE.step) * k, GRILLE.r * k, 0, 7);
      g.fill();
    }
  const base = c.height - 0.34 * k;
  const left = 0.34 * k;
  const u = k / 100;
  g.fillStyle = theme.ink;
  g.letterSpacing = `${-0.03 * unit.size * u}px`;
  g.font = `500 ${unit.size * u}px ${FONT}`;
  g.fillText(unit.label, left, base - (unit.specs ? 34 * u : 0));
  if (unit.specs) {
    g.letterSpacing = "0px";
    g.fillStyle = theme.inkDim;
    g.font = `450 ${23 * u}px ${FONT}`;
    g.fillText(unit.specs, left, base);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Paquetes de luz que recorren el cable: una banda brillante que avanza por uv.x.
function cableMaterial(uniforms) {
  const m = new MeshStandardMaterial({ roughness: 0.38, metalness: 0, shadowSide: FrontSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vAlong;\nuniform float uLift;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvAlong = uv.x;\ntransformed.y += uLift * (1. - smoothstep(0., .1, uv.x));");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vAlong;\nuniform float uTime, uLength, uOffset;\nuniform vec3 uPulse;")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float head = fract(uTime / ${PULSE_EVERY.toFixed(1)} + uOffset) * (uLength + 3.) - 1.;
        float behind = head - vAlong * uLength;
        float core = smoothstep(-.05, .03, behind) * exp(-max(behind, 0.) * 3.6);
        float spine = pow(max(dot(normal, normalize(vViewPosition)), 0.), 5.); // luz por dentro, no pintura
        totalEmissiveRadiance += uPulse * core * (spine * 2.2 + .12);`
      );
  };
  return m;
}

// Devuelve el control al navegador entre paso y paso: en un teléfono lento armar
// todo de una vez trabaría los toques.
const pause = () => (globalThis.scheduler?.yield ? scheduler.yield() : new Promise((r) => setTimeout(r)));

export async function createRack({ canvas, units, shape, dark, onPick, onHover }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "low-power" });
  const tall = shape === "tall";
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, tall ? 2 : 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const rack = buildRack(units.length, shape);
  const scene = new Scene();
  const root = new Group(); // recibe la inclinación del mouse y del scroll
  root.matrixAutoUpdate = false;
  scene.add(root);

  const [vx, vy, vw, vh] = rack.view;
  const camera = new OrthographicCamera(vx, vx + vw, -vy, -(vy + vh), -60, 90);
  camera.position.set(...CAMERA);
  camera.lookAt(0, 0, 0);

  const sun = new DirectionalLight();
  // Intensidades calibradas para que la cara superior dé el color exacto de la
  // paleta: sin tone mapping, el 3D y el SVG se ven del mismo color.
  sun.position.set(-4, 13, 7);
  sun.target.position.set(2, 0, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(tall ? 1536 : 2048);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 40 });
  sun.shadow.radius = 4;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.02;
  const sky = new HemisphereLight();
  // Contraluz: marca los cantos biselados de los equipos y el brillo de los cables.
  const rim = new DirectionalLight();
  rim.position.set(9, 5, -8);
  for (const l of [sun, sky, rim]) l.layers.enable(LIVE);
  scene.add(sun, sun.target, sky, rim);

  const floorMat = new ShadowMaterial();
  const floor = new Mesh(new PlaneGeometry(80, 80), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const mats = {
    body: new MeshStandardMaterial(),
    panel: new MeshStandardMaterial({ roughness: 0.62 }),
    port: new MeshStandardMaterial({ roughness: 0.5, metalness: 0.35 }),
    contact: new MeshStandardMaterial({ roughness: 0.3, metalness: 0.4 }),
    vent: new MeshStandardMaterial({ roughness: 0.9 }),
    screw: new MeshStandardMaterial({ color: "#8b909c", roughness: 0.3, metalness: 0.9 }),
  };
  const tmp = new Object3D();
  const geos = {
    port: new BoxGeometry(PORT.w, PORT.h, 0.05),
    hole: new BoxGeometry(PORT.w - 0.07, PORT.h - 0.08, 0.02),
    contact: new BoxGeometry(0.16, 0.026, 0.012),
    vent: new BoxGeometry(0.02, 0.34, 0.075),
    led: new BoxGeometry(0.055, 0.032, 0.02),
    status: new CylinderGeometry(0.052, 0.052, 0.03, 20),
    screw: new CylinderGeometry(0.06, 0.06, 0.03, 18),
    plug: new RoundedBoxGeometry(0.26, 0.22, 0.46, 2, 0.045),
    boot: new CylinderGeometry(CABLE_R * 1.08, CABLE_R * 1.3, 0.2, 18),
  };
  const place = (mesh, i, x, y, z) => {
    tmp.position.set(x, y, z);
    tmp.updateMatrix();
    mesh.setMatrixAt(i, tmp.matrix);
  };

  // Equipos del mismo tamaño comparten geometría.
  const boxes = new Map();
  const box = (w, h, d, segments, radius) => {
    const key = `${w} ${h} ${d}`;
    if (!boxes.has(key)) boxes.set(key, new RoundedBoxGeometry(w, h, d, segments, radius));
    return boxes.get(key);
  };

  const groups = [];
  const picks = [];
  const leds = [];
  const labels = [];
  const statuses = [];

  for (const d of rack.devices) {
    await pause();
    const g = new Group();
    g.position.set(d.x, 0, d.z);
    const half = d.d / 2;
    const mid = DEVICE_H / 2;
    const body = new Mesh(box(d.w, DEVICE_H, d.d, 4, 0.085), mats.body);
    body.position.y = mid;
    body.castShadow = body.receiveShadow = true;
    body.userData.i = d.i;
    picks.push(body);
    const panel = new Mesh(box(d.w - 0.48, DEVICE_H - 0.36, 0.05, 1, 0.022), mats.panel);
    panel.position.set(0, mid, half + 0.004);
    panel.receiveShadow = true;
    g.add(body, panel);

    const total = d.count * 2;
    const ports = new InstancedMesh(geos.port, mats.port, total);
    const holes = new InstancedMesh(geos.hole, mats.panel, total);
    const contacts = new InstancedMesh(geos.contact, mats.contact, total);
    const led = new InstancedMesh(geos.led, new MeshBasicMaterial({ toneMapped: false }), d.count);
    for (let n = 0; n < d.count; n++) {
      const x = d.portX(n) - d.x;
      PORT.rows.forEach((r, row) => {
        const i = n + row * d.count;
        place(ports, i, x, mid + r, half + 0.03);
        place(holes, i, x, mid + r - 0.012, half + 0.05);
        place(contacts, i, x, mid + r + 0.05, half + 0.062);
      });
      place(led, n, x, DEVICE_H - 0.213, half + 0.034);
      led.setColorAt(n, new Color());
    }
    led.layers.enable(LIVE);
    g.add(ports, holes, contacts, led);
    leds.push(led);

    const slots = Math.floor((d.d - 1.1) / 0.2);
    const vents = new InstancedMesh(geos.vent, mats.vent, slots);
    for (let n = 0; n < slots; n++) place(vents, n, d.w / 2 + 0.002, mid, half - 0.64 - n * 0.2);
    g.add(vents);

    for (let n = 0; n < 3; n++) {
      const s = new Mesh(geos.status, new MeshBasicMaterial({ toneMapped: false }));
      s.rotation.x = Math.PI / 2;
      s.position.set(d.w / 2 - 0.78 + n * 0.18, mid, half + 0.035);
      g.add(s);
      statuses.push({ mesh: s, device: d.i, on: n === 0 });
    }
    for (const sx of [-1, 1]) {
      const s = new Mesh(geos.screw, mats.screw);
      s.rotation.x = Math.PI / 2;
      s.position.set(sx * (d.w / 2 - 0.12), mid, half + 0.006);
      g.add(s);
    }

    const label = new Mesh(new PlaneGeometry(d.w, d.d), new MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false }));
    label.rotation.x = -Math.PI / 2;
    label.position.y = DEVICE_H + 0.004;
    g.add(label);
    labels.push({ mesh: label, unit: units[d.i], w: d.w, d: d.d });

    root.add(g);
    groups.push(g);
  }

  const time = { value: 0 };
  const pulse = { value: new Color() };
  const lifts = rack.devices.map(() => ({ value: 0, target: 0 }));
  const cables = [];
  for (const [i, c] of [...rack.drops, ...rack.links].entries()) {
    await pause();
    const curve = new CatmullRomCurve3(c.points.map((p) => new Vector3(...p)));
    const length = curve.getLength();
    const mat = cableMaterial({
      uTime: time, uPulse: pulse, uLift: lifts[c.from], uLength: { value: length }, uOffset: { value: (i * 0.37) % 1 },
    });
    const tube = new Mesh(new TubeGeometry(curve, Math.round(length * (tall ? 7 : 10)), CABLE_R, tall ? 10 : 14), mat);
    tube.castShadow = tube.receiveShadow = true;
    tube.layers.enable(LIVE);
    root.add(tube);
    const plugMat = new MeshStandardMaterial({ roughness: 0.42 });
    for (const [end, dev] of [[c.start, c.from], [c.end, c.to]]) {
      if (!end) continue;
      const owner = rack.devices[dev];
      const plug = new Mesh(geos.plug, plugMat);
      plug.position.set(end[0] - owner.x, end[1], end[2] - owner.z + 0.2);
      const boot = new Mesh(geos.boot, plugMat);
      boot.rotation.x = -Math.PI / 2;
      boot.position.set(end[0] - owner.x, end[1], end[2] - owner.z + 0.5);
      plug.castShadow = true;
      groups[dev].add(plug, boot);
    }
    cables.push({ mats: [mat, plugMat], color: c.color });
  }

  let theme;
  let dirty = true; // hay que redibujar la escena entera
  function setTheme(isDark) {
    theme = isDark ? THEMES.dark : THEMES.light;
    mats.body.color.set(theme.body);
    mats.body.roughness = theme.rough;
    mats.body.metalness = theme.metal;
    mats.panel.color.set(theme.panel);
    mats.port.color.set(theme.port);
    mats.contact.color.set(theme.contact);
    mats.vent.color.set(theme.vent);
    floorMat.color.set(theme.shadow);
    floorMat.opacity = theme.shadowAlpha;
    sun.color.set(theme.sun);
    sun.intensity = theme.sunPower;
    sky.color.set(theme.sky);
    sky.groundColor.set(theme.ground);
    sky.intensity = theme.fill;
    rim.color.set(theme.rim);
    rim.intensity = theme.rimPower;
    pulse.value.set(theme.pulse);
    for (const c of cables) c.mats.forEach((m) => m.color.set(theme.cables[c.color]));
    for (const s of statuses) s.mesh.material.color.set(s.on ? theme.cables[s.device] : theme.contact).multiplyScalar(s.on ? 1 : 0.45);
    for (const l of labels) {
      l.mesh.material.map?.dispose();
      l.mesh.material.map = lidTexture(l.unit, l.w, l.d, theme);
      l.mesh.material.needsUpdate = true;
    }
    renderer.shadowMap.needsUpdate = true;
    dirty = true;
  }
  setTheme(dark);

  // Actividad de los puertos: cada LED tiene su propio ritmo, tranquilo.
  const on = new Color();
  function blink(t) {
    leds.forEach((mesh, k) => {
      on.set(theme.led);
      for (let n = 0; n < mesh.count; n++) {
        const a = Math.sin(t * (1.1 + ((n * 7) % 5) * 0.45) + n * 2.3 + k);
        const b = Math.sin(t * (2.3 + ((n * 3) % 4) * 0.3) + n);
        const v = n % 3 === 1 ? 0.95 : a + b > 0.55 ? 0.85 : 0.14;
        mesh.setColorAt(n, tint.copy(on).multiplyScalar(v));
      }
      mesh.instanceColor.needsUpdate = true;
    });
  }
  const tint = new Color();

  // Inclinación: cizalla según la altura. El piso queda fijo, por eso los
  // cables siempre coinciden con los que siguen en la página.
  const lean = new Vector2();
  const leanTo = new Vector2();
  const shear = new Matrix4();
  let scroll = 0;
  let hovered = -1;
  let last = 0;
  let nextBlink = 0;
  let frame = 0;
  let odd = false;
  let wasMoving = false;

  function render(now) {
    const dt = Math.min((now - last) / 1000 || 0, 0.05);
    last = now;
    time.value += dt;
    const ease = 1 - Math.exp(-dt * 5);
    lean.lerp(leanTo, ease);
    const kx = lean.x * 0.2 - scroll * 0.16;
    const kz = lean.y * 0.2 - scroll * 0.16;
    root.matrix.copy(shear.set(1, kx, 0, 0, 0, 1 + scroll * 0.1, 0, 0, 0, kz, 1, 0, 0, 0, 0, 1));
    root.matrixWorldNeedsUpdate = true;
    let moving = dirty || leanTo.distanceToSquared(lean) > 1e-5;
    lifts.forEach((l, i) => {
      const d = l.target - l.value;
      if (Math.abs(d) > 1e-4) moving = true;
      l.value += d * ease;
      groups[i].position.y = l.value;
    });
    // Las sombras cambian poco con la inclinación: alcanza con un cuadro por medio.
    if (moving && (dirty || (odd = !odd))) renderer.shadowMap.needsUpdate = true;
    if (now > nextBlink) {
      blink(time.value);
      nextBlink = now + 110;
    }
    const full = moving || wasMoving;
    wasMoving = moving;
    dirty = false;
    renderer.autoClear = full;
    camera.layers.set(full ? 0 : LIVE);
    renderer.render(scene, camera);
  }
  function loop(now) {
    frame = requestAnimationFrame(loop);
    if (now - last >= MIN_FRAME) render(now);
  }

  const ray = new Raycaster();
  const ndc = new Vector2();
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects(picks, false)[0]?.object.userData.i ?? -1;
  }
  function setHover(i) {
    if (i === hovered) return;
    hovered = i;
    lifts.forEach((l, k) => (l.target = k === i ? 0.2 : 0));
    canvas.style.cursor = i < 0 ? "" : "pointer";
    onHover?.(i);
  }
  const move = (e) => {
    if (e.pointerType === "touch") return;
    leanTo.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    if (e.target === canvas) setHover(pick(e));
  };
  const leave = () => setHover(-1);
  const click = (e) => {
    const i = pick(e);
    if (i >= 0) onPick?.(i);
  };
  window.addEventListener("pointermove", move, { passive: true });
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("click", click);

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    renderer.shadowMap.needsUpdate = true;
    dirty = true;
    render(performance.now()); // cambiar el tamaño borra el canvas: se repinta ya mismo
  }
  // Primera imagen por partes, con el canvas todavía invisible: cada pieza sube
  // sus datos a la GPU en un turno distinto.
  await pause();
  await renderer.compileAsync(scene, camera);
  const parts = [...groups, ...root.children.filter((o) => o.isMesh), floor];
  parts.forEach((o) => (o.visible = false));
  for (const o of parts) {
    await pause();
    o.visible = true;
    renderer.render(scene, camera);
  }
  await pause();
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  return {
    setTheme,
    setScroll(v) {
      if (v !== scroll) dirty = true;
      scroll = v;
    },
    play() {
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    },
    pause() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
    dispose() {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("click", click);
      scene.traverse((o) => {
        o.geometry?.dispose();
        [].concat(o.material ?? []).forEach((m) => {
          m.map?.dispose();
          m.dispose();
        });
      });
      renderer.dispose();
    },
  };
}
