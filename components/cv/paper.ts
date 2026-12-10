import type * as THREE_NS from "three";
import { createLoop, isSmallScreen, prefersReducedMotion } from "@/components/three/loop";

export type PaperApi = {
  showPage: (page: 0 | 1) => void;
  flip: () => void;
  setZoom: (zoomed: boolean) => void;
  reset: () => void;
  dispose: () => void;
};

const W = 2.1;
const H = 2.97;

const vertex = /* glsl */ `
  uniform float uBend;
  uniform float uTime;
  uniform float uWave;
  varying vec2 vUv;
  varying float vShade;

  void main() {
    vec3 p = position;
    float nx = p.x / ${(W / 2).toFixed(3)} * 0.5 + 0.5;      // 0 at the spine, 1 at the free edge
    float curl = uBend * nx * nx;
    p.z += curl * 0.85;
    p.x -= abs(curl) * nx * 0.18;
    p.z += sin(p.y * 2.3 + uTime * 1.3) * sin(p.x * 1.7 + uTime) * 0.012 * uWave;
    vShade = 1.0 - abs(curl) * 0.35;
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D uFront;
  uniform sampler2D uBack;
  uniform vec2 uLight;
  varying vec2 vUv;
  varying float vShade;

  void main() {
    vec4 color = gl_FrontFacing
      ? texture2D(uFront, vUv)
      : texture2D(uBack, vec2(1.0 - vUv.x, vUv.y));
    vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    float sheen = pow(max(0.0, 1.0 - distance(uv, uLight) * 1.15), 3.0) * 0.09;
    float edge = smoothstep(0.0, 0.012, uv.x) * smoothstep(0.0, 0.012, 1.0 - uv.x)
               * smoothstep(0.0, 0.009, uv.y) * smoothstep(0.0, 0.009, 1.0 - uv.y);
    vec3 rgb = color.rgb * vShade * mix(0.9, 1.0, edge) + sheen;
    gl_FragColor = vec4(rgb, 1.0);
    #include <colorspace_fragment>
  }
`;

function shadowTexture(THREE: typeof THREE_NS) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;
  // Soft blue halo behind the sheet: reads as light on the dark stage.
  ctx.filter = "blur(16px)";
  ctx.fillStyle = "rgba(120,150,255,0.9)";
  ctx.fillRect(30, 32, 68, 96);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export async function mountPaper(
  host: HTMLElement,
  { front, back, onPage, onReady }: { front: string; back: string; onPage?: (page: 0 | 1) => void; onReady?: () => void },
): Promise<PaperApi | null> {
  const THREE = await import("three");
  const small = isSmallScreen();
  const reduced = prefersReducedMotion();

  let renderer: THREE_NS.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, stencil: false });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 2 : 2.25));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);

  const loader = new THREE.TextureLoader();
  const load = (url: string) =>
    new Promise<THREE_NS.Texture>((resolve, reject) => loader.load(url, resolve, undefined, reject));
  let textures: THREE_NS.Texture[];
  try {
    textures = await Promise.all([load(front), load(back)]);
  } catch {
    renderer.dispose();
    canvas.remove();
    return null;
  }
  const aniso = renderer.capabilities.getMaxAnisotropy();
  for (const tex of textures) {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(aniso, 8);
    tex.needsUpdate = true;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);

  const uniforms = {
    uFront: { value: textures[0] },
    uBack: { value: textures[1] },
    uBend: { value: 0 },
    uTime: { value: 0 },
    uWave: { value: reduced ? 0 : 1 },
    uLight: { value: new THREE.Vector2(0.3, 0.8) },
  };
  const geometry = new THREE.PlaneGeometry(W, H, small ? 32 : 64, 16);
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide,
  });
  const sheet = new THREE.Mesh(geometry, material);

  const shadowTex = shadowTexture(THREE);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
  });
  const shadowGeo = new THREE.PlaneGeometry(W * 1.9, H * 1.55);
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.position.set(0.12, -0.14, -0.9);

  const holder = new THREE.Group();
  holder.add(sheet);
  scene.add(shadow, holder);

  // Floating dust in the light.
  const dustCount = small ? 60 : 140;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 7;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 5;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 3 - 0.5;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0x9fb6ff,
    size: 0.022,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  // ── State ─────────────────────────────────────────────────────────────
  const state = {
    page: 0 as 0 | 1,
    flip: reduced ? 0 : -0.45, // 0 = page 1, 1 = page 2 (rotation π)
    flipVel: 0,
    tiltX: 0,
    tiltY: 0,
    targetTiltX: 0,
    targetTiltY: 0,
    drag: 0,
    zoom: 0,
    targetZoom: 0,
    panX: 0,
    panY: 0,
    targetPanX: 0,
    targetPanY: 0,
    hovering: false,
    intro: reduced ? 1 : 0,
  };
  let fitDistance = 6;

  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const half = THREE.MathUtils.degToRad(camera.fov / 2);
    const byHeight = (H / 2) / Math.tan(half) / 0.86;
    const byWidth = (W / 2) / (Math.tan(half) * camera.aspect) / 0.86;
    fitDistance = Math.max(byHeight, byWidth);
    camera.updateProjectionMatrix();
    loop.invalidate();
  };
  const ro = new ResizeObserver(resize);

  // ── Input ─────────────────────────────────────────────────────────────
  let dragging = false;
  let startX = 0;
  let moved = false;

  const setPage = (page: 0 | 1) => {
    if (page === state.page) return;
    state.page = page;
    onPage?.(page);
    loop.invalidate();
  };

  const onMove = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const py = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    if (dragging) {
      const dx = (event.clientX - startX) / rect.width;
      if (Math.abs(dx) > 0.01) moved = true;
      state.drag = dx * 2.4;
    } else if (event.pointerType === "mouse") {
      state.targetTiltY = px * 0.32;
      state.targetTiltX = py * 0.22;
    }
    state.hovering = true;
    state.targetPanX = px;
    state.targetPanY = -py;
    uniforms.uLight.value.set(0.5 + px * 0.5, 0.5 - py * 0.5);
    loop.invalidate();
  };
  const onDown = (event: PointerEvent) => {
    dragging = true;
    moved = false;
    startX = event.clientX;
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = "grabbing";
  };
  const onUp = () => {
    if (!dragging) return;
    dragging = false;
    canvas.style.cursor = "grab";
    // A strong enough swipe turns the page; anything else springs back.
    if (Math.abs(state.drag) > 0.55) setPage(state.page === 0 ? 1 : 0);
    state.drag = 0;
    loop.invalidate();
  };
  const onDouble = () => {
    if (moved) return;
    state.targetZoom = state.targetZoom ? 0 : 1;
    loop.invalidate();
  };
  const onLeave = () => {
    state.targetTiltX = state.targetTiltY = 0;
    state.targetPanX = state.targetPanY = 0;
    state.hovering = false;
    loop.invalidate();
  };
  canvas.style.cursor = "grab";
  canvas.style.touchAction = "pan-y";
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("dblclick", onDouble);

  // ── Frame ─────────────────────────────────────────────────────────────
  let readySent = false;
  const loop = createLoop(
    host,
    (dt, time) => {
      const ease = (k: number) => 1 - Math.exp(-dt * k);
      let busy = false;

      if (state.intro < 1) {
        state.intro = Math.min(1, state.intro + dt / 1.4);
        busy = true;
      }
      const intro = 1 - Math.pow(1 - state.intro, 3);

      // Spring for the page turn: overshoots a touch, like real paper.
      const target = state.page;
      const force = (target - state.flip) * 70 - state.flipVel * 13;
      state.flipVel += force * dt;
      state.flip += state.flipVel * dt;
      if (Math.abs(target - state.flip) > 0.0005 || Math.abs(state.flipVel) > 0.001) busy = true;

      // At rest the sheet sways gently so it reads as an object, not a picture.
      if (!state.hovering && !reduced) {
        state.targetTiltY = Math.sin(time * 0.45) * 0.16;
        state.targetTiltX = 0.05 + Math.sin(time * 0.31) * 0.05;
      }
      state.tiltX += (state.targetTiltX - state.tiltX) * ease(5);
      state.tiltY += (state.targetTiltY - state.tiltY) * ease(5);
      state.zoom += (state.targetZoom - state.zoom) * ease(6);
      state.panX += (state.targetPanX * state.zoom - state.panX) * ease(5);
      state.panY += (state.targetPanY * state.zoom - state.panY) * ease(5);
      if (
        Math.abs(state.targetTiltX - state.tiltX) > 0.001 ||
        Math.abs(state.targetTiltY - state.tiltY) > 0.001 ||
        Math.abs(state.targetZoom - state.zoom) > 0.001 ||
        Math.abs(state.targetPanY * state.zoom - state.panY) > 0.001 ||
        Math.abs(state.targetPanX * state.zoom - state.panX) > 0.001
      )
        busy = true;

      const turn = state.flip + state.drag / Math.PI;
      const zoomDamp = 1 - state.zoom * 0.85;
      holder.rotation.y = turn * Math.PI + state.tiltY * zoomDamp;
      holder.rotation.x = state.tiltX * zoomDamp + (1 - intro) * 0.9;
      holder.rotation.z = (1 - intro) * -0.25;
      holder.position.y = (reduced ? 0 : Math.sin(time * 0.9) * 0.035) * zoomDamp - (1 - intro) * 1.2;
      // Bend the page while it turns, signed by the direction of the turn.
      const frac = turn - Math.floor(turn);
      uniforms.uBend.value = Math.sin(frac * Math.PI) * 0.7 * Math.sign(state.flipVel || state.drag || 1);
      uniforms.uTime.value = time;

      shadow.position.x = 0.12 + state.tiltY * 0.6;
      shadow.position.y = -0.14 - state.tiltX * 0.5 - holder.position.y * 0.5;
      shadow.scale.x = 0.55 + Math.abs(Math.cos(turn * Math.PI)) * 0.45;
      shadowMat.opacity = 0.38 * intro * (1 - state.zoom * 0.6);

      // Reading mode: close enough to read comfortably; the pointer pans across the sheet.
      const readingDistance = ((H / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) * 0.5;
      const lookX = state.panX * W * 0.3;
      const lookY = state.panY * H * 0.36;
      camera.position.set(lookX, lookY, THREE.MathUtils.lerp(fitDistance, readingDistance, state.zoom) + (1 - intro) * 3);
      camera.lookAt(lookX, lookY, 0);

      if (!reduced) {
        dust.rotation.y = time * 0.03;
        dust.position.y = Math.sin(time * 0.2) * 0.1;
      }

      renderer.render(scene, camera);
      if (!readySent) {
        readySent = true;
        onReady?.();
      }
      return busy;
    },
    { continuous: !reduced },
  );

  ro.observe(host);
  resize();

  return {
    showPage: setPage,
    flip: () => setPage(state.page === 0 ? 1 : 0),
    setZoom: (zoomed) => {
      state.targetZoom = zoomed ? 1 : 0;
      loop.invalidate();
    },
    reset: () => {
      state.targetZoom = 0;
      state.targetTiltX = state.targetTiltY = 0;
      setPage(0);
      loop.invalidate();
    },
    dispose: () => {
      loop.dispose();
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("dblclick", onDouble);
      for (const tex of textures) tex.dispose();
      shadowTex.dispose();
      geometry.dispose();
      material.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
