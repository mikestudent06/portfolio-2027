import type * as THREE_NS from "three";
import { createLoop, isSmallScreen, prefersReducedMotion } from "@/components/three/loop";
import type { SkillGroup } from "@/lib/skills";

type Three = typeof THREE_NS;

export type ConstellationApi = {
  setFocus: (id: string | null) => void;
  dispose: () => void;
};

type GroupNode = {
  id: string;
  angle: number;
  cluster: THREE_NS.Group;
  hub: THREE_NS.Mesh;
  fade: { current: number; target: number };
  materials: { mat: THREE_NS.Material & { opacity: number }; base: number }[];
};


function glowTexture(THREE: Three): THREE_NS.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,0.45)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function labelSprite(
  THREE: Three,
  text: string,
  color: string,
  { height, strong, font }: { height: number; strong: boolean; font: string },
): THREE_NS.Sprite {
  const px = strong ? 64 : 40;
  const pad = px * 0.55;
  const measure = document.createElement("canvas").getContext("2d")!;
  measure.font = `${strong ? 800 : 600} ${px}px ${font}`;
  const w = Math.ceil(measure.measureText(text).width + pad * 2);
  const h = Math.ceil(px * 1.7);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const r = h / 2;
  ctx.beginPath();
  ctx.roundRect(1, 1, w - 2, h - 2, r);
  ctx.fillStyle = strong ? color : "rgba(10,14,22,0.72)";
  ctx.fill();
  ctx.lineWidth = strong ? 0 : 2;
  ctx.strokeStyle = color;
  if (!strong) ctx.stroke();
  ctx.font = `${strong ? 800 : 600} ${px}px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = strong ? "#0b0f16" : "#eef2f7";
  ctx.fillText(text, w / 2, h / 2 + px * 0.04);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set((height * w) / h, height, 1);
  return sprite;
}

/** Points spread evenly on a sphere (Fibonacci lattice). */
function fibonacci(n: number, radius: number): [number, number, number][] {
  const out: [number, number, number][] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / Math.max(1, n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i;
    out.push([Math.cos(t) * r * radius, y * radius * 0.8, Math.sin(t) * r * radius]);
  }
  return out;
}

export async function mountConstellation(
  host: HTMLElement,
  groups: SkillGroup[],
  {
    onHover,
    onSelect,
  }: { onHover?: (id: string | null) => void; onSelect?: (id: string) => void } = {},
): Promise<ConstellationApi | null> {
  const THREE = await import("three");
  const small = isSmallScreen();
  // On narrow screens the skills stay as dots; the cards below list them in full.
  const narrow = matchMedia("(max-width: 720px)").matches;
  const RING_RADIUS = narrow ? 3.9 : 4.6;
  const reduced = prefersReducedMotion();
  await document.fonts?.ready;
  const font = getComputedStyle(document.body).fontFamily || "sans-serif";

  let renderer: THREE_NS.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !small,
      alpha: true,
      powerPreference: "high-performance",
      stencil: false,
    });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070a12, 0.035);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  let baseZ = 12.8;
  camera.position.set(0, 1.6, baseZ);

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.PointLight(0xffffff, 60, 40);
  key.position.set(4, 6, 8);
  scene.add(key);

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const glow = track(glowTexture(THREE));
  const root = new THREE.Group();
  root.rotation.x = 0.18;
  scene.add(root);

  // ── Core ────────────────────────────────────────────────────────────────
  const coreGeo = track(new THREE.IcosahedronGeometry(1.25, 1));
  const coreEdges = track(new THREE.EdgesGeometry(coreGeo));
  const coreLines = new THREE.LineSegments(
    coreEdges,
    track(new THREE.LineBasicMaterial({ color: 0x8fa8ff, transparent: true, opacity: 0.9 })),
  );
  const coreInner = new THREE.Mesh(
    track(new THREE.IcosahedronGeometry(0.78, 2)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x1d3b8a,
        emissive: 0x3d5fd0,
        emissiveIntensity: 0.9,
        roughness: 0.35,
        metalness: 0.2,
        flatShading: true,
      }),
    ),
  );
  const coreGlow = new THREE.Sprite(
    track(
      new THREE.SpriteMaterial({
        map: glow,
        color: 0x8fa8ff,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    ),
  );
  coreGlow.scale.setScalar(5.5);
  const core = new THREE.Group();
  core.add(coreGlow, coreInner, coreLines);
  const coreLabel = labelSprite(THREE, "Michel Mouhani", "#8fa8ff", {
    height: 0.5,
    strong: true,
    font,
  });
  coreLabel.position.set(0, -1.9, 0);
  core.add(coreLabel);
  root.add(core);

  // ── Orbit ring ──────────────────────────────────────────────────────────
  const ringPts: THREE_NS.Vector3[] = [];
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * Math.PI * 2;
    ringPts.push(new THREE.Vector3(Math.cos(a) * RING_RADIUS, 0, Math.sin(a) * RING_RADIUS));
  }
  const ring = new THREE.Line(
    track(new THREE.BufferGeometry().setFromPoints(ringPts)),
    track(new THREE.LineDashedMaterial({ color: 0x8fa8ff, dashSize: 0.18, gapSize: 0.14, transparent: true, opacity: 0.35 })),
  );
  ring.computeLineDistances();
  root.add(ring);

  // ── Groups ──────────────────────────────────────────────────────────────
  const nodes: GroupNode[] = [];
  const hubs: THREE_NS.Mesh[] = [];
  const hubGeo = track(new THREE.SphereGeometry(0.34, 32, 16));
  const dotGeo = track(new THREE.SphereGeometry(0.06, 8, 6));

  groups.forEach((group, index) => {
    const angle = (index / groups.length) * Math.PI * 2 + Math.PI / 2;
    const color = new THREE.Color(group.couleur);
    const materials: GroupNode["materials"] = [];
    const remember = <M extends THREE_NS.Material & { opacity: number }>(mat: M): M => {
      mat.transparent = true;
      materials.push({ mat, base: mat.opacity });
      return track(mat);
    };

    const anchor = new THREE.Group();
    anchor.position.set(
      Math.cos(angle) * RING_RADIUS,
      Math.sin(index * 1.7) * 0.6,
      Math.sin(angle) * RING_RADIUS,
    );
    root.add(anchor);

    const hub = new THREE.Mesh(
      hubGeo,
      remember(
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.65,
          roughness: 0.3,
          metalness: 0.1,
        }),
      ),
    );
    hub.userData.groupId = group.id;
    hubs.push(hub);
    anchor.add(hub);

    const halo = new THREE.Sprite(
      remember(
        new THREE.SpriteMaterial({
          map: glow,
          color,
          opacity: 0.6,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
    );
    halo.scale.setScalar(2.2);
    anchor.add(halo);

    const title = labelSprite(THREE, narrow ? group.court : group.titre, group.couleur, {
      height: narrow ? 0.72 : 0.5,
      strong: true,
      font,
    });
    remember(title.material);
    title.position.set(0, 0.78, 0);
    anchor.add(title);

    // Skills orbit their hub on a small sphere.
    const cluster = new THREE.Group();
    anchor.add(cluster);
    const items = small ? group.items.slice(0, 7) : group.items;
    const radius = 1.25 + items.length * 0.06;
    const positions = fibonacci(items.length, radius);
    const linePositions: number[] = [];
    const dotMat = remember(new THREE.MeshBasicMaterial({ color, opacity: 0.95 }));
    items.forEach((item, i) => {
      const [x, y, z] = positions[i];
      if (!narrow) {
        const label = labelSprite(THREE, item, group.couleur, { height: 0.27, strong: false, font });
        remember(label.material);
        label.position.set(x * 1.12, y * 1.12 + 0.05, z * 1.12);
        cluster.add(label);
      }
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.set(x, y, z);
      cluster.add(dot);
      linePositions.push(0, 0, 0, x, y, z);
    });
    const linesGeo = track(new THREE.BufferGeometry());
    linesGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
    cluster.add(
      new THREE.LineSegments(linesGeo, remember(new THREE.LineBasicMaterial({ color, opacity: 0.28 }))),
    );
    cluster.rotation.set(index * 0.6, index * 1.1, 0);

    // Beam from the core to the hub.
    const beamGeo = track(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), anchor.position.clone()]),
    );
    root.add(new THREE.Line(beamGeo, remember(new THREE.LineBasicMaterial({ color, opacity: 0.22 }))));

    nodes.push({ id: group.id, angle, cluster, hub, fade: { current: 1, target: 1 }, materials });
  });

  // ── Stars ───────────────────────────────────────────────────────────────
  const starCount = small ? 450 : 1100;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 18 + Math.random() * 26;
    const t = Math.random() * Math.PI * 2;
    const p = Math.acos(2 * Math.random() - 1);
    starPos[i * 3] = r * Math.sin(p) * Math.cos(t);
    starPos[i * 3 + 1] = r * Math.cos(p);
    starPos[i * 3 + 2] = r * Math.sin(p) * Math.sin(t);
  }
  const starGeo = track(new THREE.BufferGeometry());
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    track(
      new THREE.PointsMaterial({
        size: 0.09,
        map: glow,
        color: 0xbfd0ff,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    ),
  );
  scene.add(stars);

  // ── Sizing ──────────────────────────────────────────────────────────────
  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Fit the whole constellation in both directions.
    const fit = RING_RADIUS + (narrow ? 1.5 : 2.6);
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    baseZ = Math.max(fit / (tanHalf * camera.aspect), (fit * 0.68) / tanHalf);
    camera.position.z = baseZ;
    camera.updateProjectionMatrix();
    loop.invalidate();
  };
  const ro = new ResizeObserver(resize);

  // ── Interaction ─────────────────────────────────────────────────────────
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const spin = reduced ? 0 : 0.07;
  let velocity = 0;
  let dragging = false;
  let lastX = 0;
  let downX = 0;
  let focusAngle: number | null = null;
  let hovered: string | null = null;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  const pick = (event: PointerEvent): string | null => {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(hubs, false)[0];
    return (hit?.object.userData.groupId as string | undefined) ?? null;
  };

  const onMove = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointer.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    pointer.ty = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    if (dragging) {
      const dx = event.clientX - lastX;
      lastX = event.clientX;
      velocity = dx * 0.0045;
      root.rotation.y += velocity;
      focusAngle = null;
    } else if (event.pointerType === "mouse") {
      const id = pick(event);
      if (id !== hovered) {
        hovered = id;
        canvas.style.cursor = id ? "pointer" : "grab";
        onHover?.(id);
      }
    }
    loop.invalidate();
  };
  const onDown = (event: PointerEvent) => {
    dragging = true;
    lastX = downX = event.clientX;
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = "grabbing";
  };
  const onUp = (event: PointerEvent) => {
    dragging = false;
    canvas.style.cursor = hovered ? "pointer" : "grab";
    if (Math.abs(event.clientX - downX) < 5) {
      const id = pick(event);
      if (id) onSelect?.(id);
    }
  };
  const onLeave = () => {
    pointer.tx = pointer.ty = 0;
    if (hovered) {
      hovered = null;
      onHover?.(null);
    }
  };
  canvas.style.cursor = "grab";
  canvas.style.touchAction = "pan-y";
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointerleave", onLeave);

  // ── Frame ───────────────────────────────────────────────────────────────
  const shortest = (from: number, to: number) => {
    let d = (to - from) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  };

  const loop = createLoop(
    host,
    (dt, time) => {
      let busy = false;
      const ease = 1 - Math.exp(-dt * 4);

      pointer.x += (pointer.tx - pointer.x) * ease;
      pointer.y += (pointer.ty - pointer.y) * ease;
      camera.position.x = pointer.x * 1.4;
      camera.position.y = 1.6 - pointer.y * 0.9;
      camera.lookAt(0, 0, 0);

      if (focusAngle !== null) {
        const d = shortest(root.rotation.y, focusAngle);
        root.rotation.y += d * ease;
        if (Math.abs(d) > 0.002) busy = true;
      } else if (!dragging) {
        root.rotation.y += spin * dt + velocity;
        velocity *= Math.pow(0.04, dt);
        if (Math.abs(velocity) > 0.0005) busy = true;
      }

      if (!reduced) {
        core.rotation.y = time * 0.25;
        coreLines.rotation.x = time * 0.18;
        coreGlow.material.opacity = 0.5 + Math.sin(time * 1.6) * 0.08;
        nodes.forEach((node, i) => {
          node.cluster.rotation.y += dt * (0.12 + i * 0.015);
        });
        stars.rotation.y = time * 0.008;
      }

      for (const node of nodes) {
        const f = node.fade;
        if (Math.abs(f.target - f.current) > 0.002) {
          f.current += (f.target - f.current) * ease;
          busy = true;
          for (const { mat, base } of node.materials) mat.opacity = base * f.current;
        }
        const s = node.id === hovered || (f.target === 1 && focusAngle !== null) ? 1.25 : 1;
        node.hub.scale.setScalar(node.hub.scale.x + (s - node.hub.scale.x) * ease);
      }

      renderer.render(scene, camera);
      return busy || Math.abs(pointer.tx - pointer.x) > 0.001;
    },
    { continuous: !reduced },
  );

  ro.observe(host);
  resize();

  return {
    setFocus(id) {
      const target = nodes.find((n) => n.id === id);
      for (const node of nodes) node.fade.target = !target || node === target ? 1 : 0.14;
      focusAngle = target ? target.angle - Math.PI / 2 : null;
      if (target) velocity = 0;
      loop.invalidate();
    },
    dispose() {
      loop.dispose();
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      scene.traverse((object) => {
        if (object instanceof THREE.Sprite) {
          object.material.map?.dispose();
          object.material.dispose();
        }
      });
      for (const item of disposables) item.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
