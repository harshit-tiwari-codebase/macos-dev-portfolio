import { useContext, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useInView, useReducedMotion } from "framer-motion";
import { ArrowUpRight, GitMerge, GitPullRequest, GitPullRequestClosed } from "lucide-react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import gsap from "gsap";
import { ScrollerCtx, Scramble, WordFill } from "./StoryMotion";

/* ------------------------------------------------------------------ */
/*  Concept: "Contribution orbit"  (three.js + GSAP edition)           */
/*  Every repo is a star. Every PR is a planet orbiting it.            */
/*  Colour = status, size = lines changed, orbit order = recency.      */
/*                                                                     */
/*  three.js : tilted 3D system, shader planets, fresnel rim light,    */
/*             nebula + twinkling starfield, HDR bloom post-process.   */
/*  GSAP     : cinematic intro, camera glide to the pinned PR's repo,  */
/*             click shockwave, animated "lines touched" counter.      */
/*  framer   : layout-animated filter pill, active list marker, card.  */
/*                                                                     */
/*  npm i three gsap     (three >= r163, WebGL2)                       */
/* ------------------------------------------------------------------ */

const EASE = [0.16, 1, 0.3, 1];
const CACHE_TTL_MS = 10 * 60 * 1000;
const MONO = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" };

const INITIAL_PRS = [
  {
    id: "commune-514",
    owner: "Haseeb-MernStack",
    repo: "commune",
    number: 514,
    title: "chore(db): a versioned migration runner",
    summary:
      "Built a versioned database migration runner to track and apply schema changes deterministically across environments.",
    files: ["src/db/migrate.js", "src/db/migrations/001_init.js", "package.json"],
    status: "merged",
    adds: 184,
    dels: 22,
    date: "Dec 2026",
    url: "https://github.com/Haseeb-MernStack/commune/pull/514",
  },
  {
    id: "commune-516",
    owner: "Haseeb-MernStack",
    repo: "commune",
    number: 516,
    title: "test(web): tests for the back-to-top button",
    summary:
      "Added automated UI tests covering scroll-threshold visibility, accessibility attributes, and smooth scroll-to-top behaviour.",
    files: ["apps/web/src/components/__tests__/BackToTop.test.tsx"],
    status: "merged",
    adds: 96,
    dels: 8,
    date: "Dec 2026",
    url: "https://github.com/Haseeb-MernStack/commune/pull/516",
  },
  {
    id: "commune-506",
    owner: "Haseeb-MernStack",
    repo: "commune",
    number: 506,
    title: "docs(api): document authController functions with route, auth and errors",
    summary:
      "Documented authentication controller endpoints with explicit route signatures, auth requirements, and error responses.",
    files: ["apps/api/src/controllers/authController.js"],
    status: "merged",
    adds: 142,
    dels: 19,
    date: "Dec 2026",
    url: "https://github.com/Haseeb-MernStack/commune/pull/506",
  },
  {
    id: "idurar-1509",
    owner: "idurar",
    repo: "idurar-erp-crm",
    number: 1509,
    title: "feat: setup jest and supertest for backend (#346)",
    summary:
      "Configured Jest and Supertest integration testing infrastructure for backend API routes in the open-source ERP/CRM.",
    files: ["backend/jest.config.js", "backend/tests/auth.test.js", "backend/package.json"],
    status: "open",
    adds: 215,
    dels: 14,
    date: "Nov 2026",
    url: "https://github.com/idurar/idurar-erp-crm/pull/1509",
  },
  {
    id: "rocketchat-44126",
    owner: "RocketChat",
    repo: "Rocket.Chat",
    number: 44126,
    title: "fix: Allow editing and deleting messages in self-DMs after time limit",
    summary:
      "Fixed permission checks so users can edit and delete notes in their own self-DM room even after the global edit window expires.",
    files: ["apps/meteor/app/authorization/server/functions/canDeleteMessage.ts"],
    status: "closed",
    adds: 48,
    dels: 11,
    date: "Dec 2026",
    url: "https://github.com/RocketChat/Rocket.Chat/pull/44126",
  },
];

// Where each repo-star sits (fractions of the view). `tall` is used on narrow screens.
const REPOS = [
  { repo: "commune", full: "Haseeb-MernStack/commune", wide: [0.27, 0.5], tall: [0.5, 0.26] },
  { repo: "idurar-erp-crm", full: "idurar/idurar-erp-crm", wide: [0.64, 0.28], tall: [0.28, 0.68] },
  { repo: "Rocket.Chat", full: "RocketChat/Rocket.Chat", wide: [0.75, 0.74], tall: [0.74, 0.8] },
];

const REPO_COUNTS = REPOS.map((r) => INITIAL_PRS.filter((p) => p.repo === r.repo).length);

// Orbit slot of every PR inside its repo (stable, based on the initial order).
const SLOTS = (() => {
  const seen = {};
  const out = {};
  INITIAL_PRS.forEach((p) => {
    const i = seen[p.repo] ?? 0;
    seen[p.repo] = i + 1;
    out[p.id] = { i, repoIdx: REPOS.findIndex((r) => r.repo === p.repo) };
  });
  return out;
})();

const FILTERS = [
  { id: "all", label: "All" },
  { id: "merged", label: "Merged" },
  { id: "open", label: "Open" },
  { id: "closed", label: "Reviewed" },
];

const STATUS_META = {
  merged: { label: "Merged", Icon: GitMerge, rgb: [0.33, 0.4, 1], css: "#5B6BFF", text: "#2B3EF2" },
  open: { label: "Open", Icon: GitPullRequest, rgb: [0.2, 0.9, 0.55], css: "#34D399", text: "#15803D" },
  closed: { label: "Reviewed", Icon: GitPullRequestClosed, rgb: [0.62, 0.68, 0.8], css: "#9AA6B8", text: "#5B6573" },
};

/* ------------------------------ Shaders ------------------------------ */

// Full-screen animated nebula (ignores the camera, drawn first)
const NEBULA_VERT = `
varying vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}`;

const NEBULA_FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uT;
uniform float uAspect;
uniform vec2 uMouse;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 5; i++) { s += a * n(p); p *= 2.02; a *= 0.5; }
  return s;
}
void main() {
  vec2 uv = vUv;
  vec2 q = vec2(uv.x * uAspect, uv.y) * 2.4 + uMouse * 0.12;
  float w = fbm(q + vec2(uT * 0.012, -uT * 0.008));
  float w2 = fbm(q * 1.7 - vec2(uT * 0.01, uT * 0.014) + w * 1.6);
  float cloud = smoothstep(0.25, 0.85, w2);

  float g1 = smoothstep(0.7, 0.0, distance(uv * vec2(uAspect, 1.0), vec2(0.25 * uAspect, 0.55)));
  float g2 = smoothstep(0.65, 0.0, distance(uv * vec2(uAspect, 1.0), vec2(0.88 * uAspect, 0.15)));
  float g3 = smoothstep(0.55, 0.0, distance(uv * vec2(uAspect, 1.0), vec2(0.7 * uAspect, 0.85)));

  vec3 col = vec3(0.003, 0.004, 0.014);
  col += vec3(0.02, 0.045, 0.24) * g1 * (0.4 + 1.1 * cloud);
  col += vec3(0.11, 0.03, 0.22) * g2 * (0.4 + 1.1 * cloud);
  col += vec3(0.0, 0.1, 0.09) * g3 * 0.5 * (0.4 + cloud);
  col += vec3(0.02, 0.03, 0.08) * cloud * 0.35;

  float v = smoothstep(1.15, 0.25, distance(uv, vec2(0.5)));
  col *= 0.55 + 0.45 * v;
  col += (h(uv * 900.0 + uT) - 0.5) * 0.004;
  gl_FragColor = vec4(col, 1.0);
}`;

const STAR_VERT = `
attribute vec3 aSeed;
uniform float uT;
uniform float uPR;
varying float vA;
varying vec3 vC;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float tw = 0.5 + 0.5 * sin(uT * (0.6 + aSeed.x * 1.8) + aSeed.y * 6.2831);
  vA = 0.25 + 0.75 * tw;
  vC = aSeed.z < 0.7 ? vec3(0.8, 0.86, 1.0) : (aSeed.z < 0.9 ? vec3(0.7, 0.6, 1.0) : vec3(1.0, 0.9, 0.8));
  gl_PointSize = (1.6 + aSeed.x * 3.4) * uPR * (260.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}`;

const STAR_FRAG = `
precision highp float;
varying float vA;
varying vec3 vC;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = pow(1.0 - d * 2.0, 2.0) * vA;
  gl_FragColor = vec4(vC * a, 1.0);
}`;

const BODY_VERT = `
varying vec3 vN;
varying vec3 vP;
void main() {
  vN = normalize(normalMatrix * normal);
  vP = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const SUN_FRAG = `
precision highp float;
varying vec3 vN;
varying vec3 vP;
uniform float uT;
void main() {
  float f = pow(1.0 - max(normalize(vN).z, 0.0), 2.0);
  float n = sin(vP.x * 7.0 + uT * 1.2) * sin(vP.y * 7.0 - uT) * sin(vP.z * 7.0 + uT * 0.7);
  vec3 col = mix(vec3(0.86, 0.9, 1.0), vec3(0.4, 0.5, 1.0), f) + n * 0.07;
  col *= 1.25 + f * 0.8;
  gl_FragColor = vec4(col, 1.0);
}`;

const PLANET_FRAG = `
precision highp float;
varying vec3 vN;
varying vec3 vP;
uniform vec3 uColor;
uniform float uVis;
uniform float uHover;
uniform float uT;
void main() {
  vec3 N = normalize(vN);
  vec3 L = normalize(vec3(-0.45, 0.55, 0.7));
  float lam = max(dot(N, L), 0.0);
  float fres = pow(1.0 - max(N.z, 0.0), 2.4);
  float band = 0.5 + 0.5 * sin(vP.y * 7.0 + sin(vP.x * 4.0 + uT * 0.3) * 1.5);
  vec3 base = uColor * (0.22 + 0.95 * lam) * (0.8 + 0.35 * band);
  vec3 col = base + uColor * fres * (1.1 + uHover * 1.2);
  col += vec3(0.9, 0.95, 1.0) * pow(lam, 22.0) * 0.28;
  col *= 1.0 + uHover * 0.35;
  gl_FragColor = vec4(col, uVis);
}`;

/* ------------------------------ helpers ------------------------------ */

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function makeGlowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.18, "rgba(255,255,255,0.55)");
  grad.addColorStop(0.5, "rgba(255,255,255,0.12)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeStars(count) {
  // deterministic so the sky is stable between mounts
  let s = 1337;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (rnd() - 0.5) * 460;
    pos[i * 3 + 1] = (rnd() - 0.5) * 240;
    pos[i * 3 + 2] = -30 - rnd() * 140;
    seed[i * 3] = rnd();
    seed[i * 3 + 1] = rnd();
    seed[i * 3 + 2] = rnd();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 3));
  return geo;
}

/* ------------------------------ Orrery ------------------------------ */

const FOV = 38;
const CAM_D = 100;
const TILT = 0.42;
const TRAIL_N = 44;

function Orrery({ prs, filter, hoveredId, selectedId, onHover, onSelect, reduce }) {
  const wrapRef = useRef(null);
  const repoRefs = useRef([]);
  const numRefs = useRef({});
  const tipRef = useRef(null);
  const tipDotRef = useRef(null);
  const tipTextRef = useRef(null);
  const [gpuOk, setGpuOk] = useState(true);

  const live = useRef({});
  useEffect(() => {
    live.current = { prs, filter, hoveredId, selectedId, onHover, onSelect, reduce };
  }, [prs, filter, hoveredId, selectedId, onHover, onSelect, reduce]);

  useEffect(() => {
    const wrap = wrapRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
    } catch {
      window.setTimeout(() => setGpuOk(false), 0);
      return undefined;
    }
    const canvas = renderer.domElement;
    canvas.className = "absolute inset-0 h-full w-full";
    canvas.setAttribute("role", "img");
    canvas.setAttribute(
      "aria-label",
      "Interactive 3D orbit map of open source pull requests. Use the list beside it for keyboard access."
    );
    wrap.prepend(canvas);
    renderer.setClearColor(0x060813, 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 700);
    const system = new THREE.Group();
    scene.add(system);

    const statusCol = Object.fromEntries(
      Object.entries(STATUS_META).map(([k, m]) => [
        k,
        new THREE.Color().setRGB(m.rgb[0], m.rgb[1], m.rgb[2], THREE.SRGBColorSpace),
      ])
    );

    /* ----- shared resources ----- */
    const glowTex = makeGlowTexture();
    const sphereGeo = new THREE.SphereGeometry(1, 44, 30);
    const ringGeo = new THREE.RingGeometry(1.5, 1.95, 72);
    const haloRingGeo = new THREE.RingGeometry(0.94, 1, 96);
    const arcRingGeo = new THREE.RingGeometry(0.94, 1, 96, 1, 0, Math.PI * 1.65);
    const circlePts = Array.from({ length: 129 }, (_, i) => {
      const a = (i / 128) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
    });
    const circleGeo = new THREE.BufferGeometry().setFromPoints(circlePts);

    /* ----- nebula + stars ----- */
    const nebulaGeo = new THREE.BufferGeometry();
    nebulaGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const nebulaMat = new THREE.ShaderMaterial({
      vertexShader: NEBULA_VERT,
      fragmentShader: NEBULA_FRAG,
      uniforms: { uT: { value: 0 }, uAspect: { value: 1 }, uMouse: { value: new THREE.Vector2() } },
      depthTest: false,
      depthWrite: false,
    });
    const nebula = new THREE.Mesh(nebulaGeo, nebulaMat);
    nebula.frustumCulled = false;
    nebula.renderOrder = -10;
    scene.add(nebula);

    const starGeo = makeStars(950);
    const starMat = new THREE.ShaderMaterial({
      vertexShader: STAR_VERT,
      fragmentShader: STAR_FRAG,
      uniforms: { uT: { value: 0 }, uPR: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starGeo, starMat);
    stars.frustumCulled = false;
    scene.add(stars);

    /* ----- suns (repos) ----- */
    const suns = REPOS.map((r) => {
      const group = new THREE.Group();
      const core = new THREE.Mesh(
        sphereGeo,
        new THREE.ShaderMaterial({
          vertexShader: BODY_VERT,
          fragmentShader: SUN_FRAG,
          uniforms: { uT: { value: 0 } },
        })
      );
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: glowTex, color: 0xdbe4ff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })
      );
      const halo2 = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: glowTex, color: 0x4a5cff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.28 })
      );
      group.add(halo2, halo, core);
      system.add(group);
      return { ...r, group, core, halo, halo2, x: 0, y: 0, rad: 1, appear: 0 };
    });

    /* ----- bodies (pull requests) ----- */
    const bodies = INITIAL_PRS.map((pr) => {
      const slot = SLOTS[pr.id];
      const sun = suns[slot.repoIdx];
      const dir = slot.i % 2 === 0 ? 1 : -1;
      const col = statusCol[pr.status].clone();

      const planet = new THREE.Mesh(
        sphereGeo,
        new THREE.ShaderMaterial({
          vertexShader: BODY_VERT,
          fragmentShader: PLANET_FRAG,
          transparent: true,
          uniforms: {
            uColor: { value: col.clone() },
            uVis: { value: 1 },
            uHover: { value: 0 },
            uT: { value: 0 },
          },
        })
      );
      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: glowTex, color: col.clone(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })
      );
      const ring = new THREE.Mesh(
        ringGeo,
        new THREE.MeshBasicMaterial({
          color: col.clone(),
          transparent: true,
          opacity: 0.45,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      ring.rotation.set(1.18, 0.35, 0.2);
      planet.add(ring);

      const hit = new THREE.Mesh(sphereGeo, new THREE.MeshBasicMaterial({ visible: false }));
      hit.userData.id = pr.id;

      const orbitDash = new THREE.Line(
        circleGeo,
        new THREE.LineDashedMaterial({ color: 0xa0afff, transparent: true, opacity: 0.1, dashSize: 0.025, gapSize: 0.05, depthWrite: false })
      );
      orbitDash.computeLineDistances();
      const orbitSolid = new THREE.Line(
        circleGeo,
        new THREE.LineBasicMaterial({ color: 0xa0afff, transparent: true, opacity: 0.1, depthWrite: false })
      );

      const trailPos = new Float32Array(TRAIL_N * 3);
      const trailCol = new Float32Array(TRAIL_N * 3);
      const trailGeo = new THREE.BufferGeometry();
      trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPos, 3));
      trailGeo.setAttribute("color", new THREE.BufferAttribute(trailCol, 3));
      const trail = new THREE.Line(
        trailGeo,
        new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      trail.frustumCulled = false;

      sun.group.add(orbitDash, orbitSolid, trail, glow, planet, hit);

      return {
        id: pr.id,
        pr0: pr,
        slot,
        sun,
        dir,
        base: slot.i * 2.1 + slot.repoIdx * 1.3,
        speed: (0.32 / (1 + slot.i * 0.6)) * dir,
        planet,
        glow,
        ring,
        hit,
        orbitDash,
        orbitSolid,
        trail,
        trailPos,
        trailCol,
        col,
        orbit: 1,
        rpx: 6,
        vis: 1,
        hover: 0,
        sel: 0,
        appear: 0,
      };
    });

    /* ----- selection / hover / click rings (camera-facing) ----- */
    const ringMat = (c) =>
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const selRing = new THREE.Mesh(arcRingGeo, ringMat(0xffffff));
    const hovRing = new THREE.Mesh(haloRingGeo, ringMat(0xffffff));
    const shock = new THREE.Mesh(haloRingGeo, ringMat(0xffffff));
    [selRing, hovRing, shock].forEach((m) => {
      m.visible = false;
      scene.add(m);
    });

    /* ----- post-processing ----- */
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    const composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.6, 0.4);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    /* ----- state ----- */
    let W = 1;
    let H = 1;
    let worldW = 1;
    let worldH = 1;
    let pxToWorld = 1;
    let uWorld = 1;
    let kk = 1;
    let raf = 0;
    let last = performance.now();
    let t = 0;
    let visible = false;
    let started = false;
    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;
    let pointerIn = false;
    let lastSel = live.current.selectedId;
    let tipId = null;
    let tipA = 0;
    const cam = { fx: 0, fy: 0, z: CAM_D };
    const spin = { z: 0 };
    const ndc = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    const v3 = new THREE.Vector3();
    const tweens = [];

    const layout = () => {
      worldH = 2 * CAM_D * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      worldW = worldH * (W / H);
      pxToWorld = worldH / H;
      const tall = W < 640;
      uWorld = Math.min(worldW, worldH);
      kk = clamp(Math.min(W, H) / 520, 0.75, 1.2);
      const layoutH = (worldH / Math.cos(TILT)) * 0.92;
      suns.forEach((s) => {
        const f = tall ? s.tall : s.wide;
        s.x = (f[0] - 0.5) * worldW * 0.98;
        s.y = -(f[1] - 0.5) * layoutH;
        s.rad = Math.max(9, Math.min(W, H) * 0.026) * pxToWorld;
        s.group.position.set(s.x, s.y, 0);
      });
      bodies.forEach((b) => {
        b.orbit = uWorld * (0.12 + b.slot.i * 0.05);
        b.orbitDash.scale.setScalar(b.orbit);
        b.orbitSolid.scale.setScalar(b.orbit);
      });
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(W, H, false);
      composer.setPixelRatio(dpr);
      composer.setSize(W, H);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      starMat.uniforms.uPR.value = dpr;
      nebulaMat.uniforms.uAspect.value = W / H;
      bloom.strength = W < 640 ? 0.45 : 0.55;
      layout();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    /* ----- intro (GSAP) ----- */
    const playIntro = () => {
      if (started) return;
      started = true;
      if (live.current.reduce) {
        suns.forEach((s) => (s.appear = 1));
        bodies.forEach((b) => (b.appear = 1));
        return;
      }
      cam.z = CAM_D * 1.6;
      spin.z = -0.4;
      const tl = gsap.timeline();
      tweens.push(tl);
      tl.to(cam, { z: CAM_D, duration: 2.8, ease: "expo.out" }, 0);
      tl.to(spin, { z: 0, duration: 3, ease: "expo.out" }, 0);
      tl.to(suns, { appear: 1, duration: 1.6, ease: "expo.out", stagger: 0.16 }, 0.1);
      tl.to(bodies, { appear: 1, duration: 2.2, ease: "expo.out", stagger: 0.13 }, 0.55);
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) playIntro();
      },
      { threshold: 0.15 }
    );
    io.observe(wrap);

    /* ----- picking ----- */
    const pick = () => {
      raycaster.setFromCamera(ndc, camera);
      const cand = bodies.filter((b) => b.vis > 0.5 && b.appear > 0.6).map((b) => b.hit);
      const h = raycaster.intersectObjects(cand, false)[0];
      return h ? h.object.userData.id : null;
    };

    const setNdc = (e) => {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    };

    const onMove = (e) => {
      setNdc(e);
      pointerIn = true;
      tx = ndc.x;
      ty = ndc.y;
    };
    const onLeave = () => {
      pointerIn = false;
      tx = 0;
      ty = 0;
      canvas.style.cursor = "default";
      if (live.current.hoveredId !== null) live.current.onHover(null);
    };
    const onClick = (e) => {
      setNdc(e);
      const id = pick();
      if (!id) return;
      const b = bodies.find((x) => x.id === id);
      const status = (live.current.prs.find((p) => p.id === id) ?? b.pr0).status;
      b.planet.getWorldPosition(v3);
      shock.position.copy(v3);
      shock.quaternion.copy(camera.quaternion);
      shock.material.color.copy(statusCol[status]);
      shock.visible = true;
      const r0 = b.rpx * 1.4 * pxToWorld;
      const r1 = 170 * pxToWorld;
      gsap.killTweensOf(shock.scale);
      gsap.killTweensOf(shock.material);
      shock.scale.setScalar(r0);
      shock.material.opacity = 0.9;
      gsap.to(shock.scale, { x: r1, y: r1, z: r1, duration: 1.1, ease: "expo.out" });
      gsap.to(shock.material, { opacity: 0, duration: 1.1, ease: "power2.out", onComplete: () => (shock.visible = false) });
      live.current.onSelect(id);
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("click", onClick);

    /* ----- frame ----- */
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const L = live.current;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!L.reduce) t += dt;
      const e = 1 - Math.exp(-dt * 7);
      const ps = 1 - Math.exp(-dt * 3);
      mx += (tx - mx) * ps;
      my += (ty - my) * ps;

      // camera glide when the pinned PR changes (GSAP)
      if (L.selectedId !== lastSel) {
        lastSel = L.selectedId;
        const b = bodies.find((x) => x.id === L.selectedId);
        if (b && started) {
          gsap.to(cam, {
            fx: b.sun.x * 0.3,
            fy: b.sun.y * 0.3,
            z: CAM_D * 0.9,
            duration: L.reduce ? 0 : 1.5,
            ease: "power3.out",
            overwrite: "auto",
          });
        }
      }

      camera.position.set(cam.fx + mx * 7, cam.fy + my * 4, cam.z);
      camera.lookAt(cam.fx, cam.fy, 0);
      system.rotation.set(-TILT - my * 0.05, mx * 0.08, spin.z);

      nebulaMat.uniforms.uT.value = t;
      nebulaMat.uniforms.uMouse.value.set(mx, my);
      starMat.uniforms.uT.value = t;

      suns.forEach((s, i) => {
        const pulse = 0.92 + 0.08 * Math.sin(t * 1.4 + i);
        s.core.material.uniforms.uT.value = t;
        s.core.scale.setScalar(Math.max(1e-4, s.rad * 1.05 * s.appear));
        s.halo.scale.setScalar(Math.max(1e-4, s.rad * 9 * pulse * s.appear));
        s.halo2.scale.setScalar(Math.max(1e-4, s.rad * 20 * s.appear));
        s.core.rotation.y = t * 0.15;
      });

      const byId = {};
      L.prs.forEach((p) => (byId[p.id] = p));

      bodies.forEach((b) => {
        const d = byId[b.id] ?? b.pr0;
        const target = L.filter === "all" || L.filter === d.status ? 1 : 0.12;
        b.vis += (target - b.vis) * e;
        b.hover += ((L.hoveredId === b.id ? 1 : 0) - b.hover) * e;
        b.sel += ((L.selectedId === b.id ? 1 : 0) - b.sel) * e;

        const ap = b.appear;
        const fade = Math.min(1, ap * 1.5);
        const ang = b.base + t * b.speed + (1 - ap) * 2.4 * b.dir;
        const R = b.orbit * ap;
        const px = Math.cos(ang) * R;
        const py = Math.sin(ang) * R;
        b.rpx = clamp(4 + Math.sqrt(d.adds + d.dels) * 0.28, 5, 11) * kk;
        const rW = b.rpx * pxToWorld;

        b.col.lerp(statusCol[d.status], 0.12);

        b.planet.position.set(px, py, 0);
        b.glow.position.set(px, py, 0);
        b.hit.position.set(px, py, 0);
        b.hit.scale.setScalar(Math.max(rW * 2.4, 16 * pxToWorld));

        b.planet.scale.setScalar(Math.max(1e-4, rW * (1 + b.hover * 0.28 + b.sel * 0.15) * Math.min(1, ap * 1.4)));
        b.planet.rotation.y = t * 0.5;
        const u = b.planet.material.uniforms;
        u.uVis.value = b.vis * fade;
        u.uHover.value = b.hover + b.sel * 0.5;
        u.uT.value = t;
        u.uColor.value.copy(b.col);

        b.glow.material.color.copy(b.col);
        b.glow.material.opacity = b.vis * (0.36 + 0.34 * Math.max(b.hover, b.sel)) * fade;
        b.glow.scale.setScalar(Math.max(1e-4, rW * 7 * (1 + b.hover * 0.3) * fade));

        b.ring.visible = d.status === "merged";
        b.ring.material.color.copy(b.col);
        b.ring.material.opacity = 0.5 * b.vis * fade;

        const orbitOp = (0.03 + 0.1 * b.vis) * ap;
        b.orbitDash.visible = d.status === "open";
        b.orbitSolid.visible = d.status !== "open";
        b.orbitDash.material.opacity = orbitOp;
        b.orbitSolid.material.opacity = orbitOp;

        for (let k = 0; k < TRAIL_N; k++) {
          const a = ang - b.dir * k * 0.02;
          const f = Math.pow(1 - k / TRAIL_N, 1.6) * 0.6 * b.vis * ap;
          b.trailPos[k * 3] = Math.cos(a) * R;
          b.trailPos[k * 3 + 1] = Math.sin(a) * R;
          b.trailPos[k * 3 + 2] = 0;
          b.trailCol[k * 3] = b.col.r * f;
          b.trailCol[k * 3 + 1] = b.col.g * f;
          b.trailCol[k * 3 + 2] = b.col.b * f;
        }
        b.trail.geometry.attributes.position.needsUpdate = true;
        b.trail.geometry.attributes.color.needsUpdate = true;
      });

      /* selection + hover rings */
      const selB = bodies.find((b) => b.id === L.selectedId);
      if (selB) {
        selB.planet.getWorldPosition(selRing.position);
        selRing.quaternion.copy(camera.quaternion);
        selRing.rotateZ(t * 0.9);
        selRing.scale.setScalar(selB.rpx * 1.15 * pxToWorld + 10 * pxToWorld);
        selRing.material.color.copy(selB.col);
        selRing.material.opacity = 0.9 * selB.sel * selB.appear;
        selRing.visible = selRing.material.opacity > 0.01;
      } else {
        selRing.visible = false;
      }
      const hovB = bodies.find((b) => b.id === L.hoveredId);
      if (hovB) {
        hovB.planet.getWorldPosition(hovRing.position);
        hovRing.quaternion.copy(camera.quaternion);
        hovRing.scale.setScalar(hovB.rpx * 1.1 * pxToWorld + 6 * pxToWorld);
        hovRing.material.opacity = 0.85 * hovB.hover;
        hovRing.visible = true;
      } else {
        hovRing.visible = false;
      }

      composer.render();

      /* ----- DOM overlay (projected after render so matrices are fresh) ----- */
      const project = (obj, out) => {
        obj.getWorldPosition(out);
        out.project(camera);
        return [(out.x * 0.5 + 0.5) * W, (-out.y * 0.5 + 0.5) * H];
      };

      suns.forEach((s, i) => {
        const el = repoRefs.current[i];
        if (!el) return;
        const [x, y] = project(s.group, v3);
        const rpx = s.rad / pxToWorld;
        el.style.transform = `translate3d(${x}px, ${y + rpx + 16}px, 0) translateX(-50%)`;
        el.style.opacity = String(clamp((s.appear - 0.5) * 2, 0, 1));
      });

      let tipBody = null;
      bodies.forEach((b) => {
        const el = numRefs.current[b.id];
        if (!el) return;
        const [x, y] = project(b.planet, v3);
        const hov = L.hoveredId === b.id;
        const sel = L.selectedId === b.id;
        el.style.transform = `translate3d(${x + b.rpx + 7}px, ${y - 7}px, 0)`;
        el.style.opacity = String((hov || sel ? 0.95 : 0.5) * b.vis * clamp((b.appear - 0.5) * 2, 0, 1));
        if (hov) tipBody = { b, x, y };
      });

      const tip = tipRef.current;
      if (tip) {
        if (tipBody) {
          if (tipId !== tipBody.b.id) {
            tipId = tipBody.b.id;
            const d = byId[tipId] ?? tipBody.b.pr0;
            if (tipTextRef.current) tipTextRef.current.textContent = d.title;
            if (tipDotRef.current) tipDotRef.current.style.backgroundColor = STATUS_META[d.status].css;
          }
          const w = tip.offsetWidth || 220;
          const x = clamp(tipBody.x, w / 2 + 8, W - w / 2 - 8);
          const y = Math.max(40, tipBody.y - tipBody.b.rpx * 1.5 - 16);
          tip.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%)`;
        }
        tipA += ((tipBody ? 1 : 0) - tipA) * (1 - Math.exp(-dt * 14));
        tip.style.opacity = String(tipA);
      }

      /* hover picking */
      if (pointerIn) {
        const id = pick();
        canvas.style.cursor = id ? "pointer" : "default";
        if (id !== live.current.hoveredId) live.current.onHover(id);
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
      tweens.forEach((tw) => tw.kill());
      gsap.killTweensOf(cam);
      gsap.killTweensOf(spin);
      gsap.killTweensOf(shock.scale);
      gsap.killTweensOf(shock.material);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
      });
      [sphereGeo, ringGeo, haloRingGeo, arcRingGeo, circleGeo, nebulaGeo, starGeo].forEach((g) => g.dispose());
      glowTex.dispose();
      rt.dispose();
      composer.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, []);

  return (
    <div ref={wrapRef} className="absolute inset-0">
      {/* three.js canvas is prepended here */}
      {!gpuOk && (
        <p className="absolute inset-0 grid place-items-center px-8 text-center text-xs text-[#8E9AC9]" style={MONO}>
          WebGL is unavailable on this device. Use the list to browse the pull requests.
        </p>
      )}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {REPOS.map((r, i) => (
          <div
            key={r.repo}
            ref={(el) => (repoRefs.current[i] = el)}
            className="absolute left-0 top-0 whitespace-nowrap text-center opacity-0 will-change-transform"
            style={MONO}
          >
            <div className="text-[11px] font-semibold text-[#E2E8FF]/80">{r.full}</div>
            <div className="mt-0.5 text-[10px] text-[#B4C0EB]/50">
              {REPO_COUNTS[i]} pull request{REPO_COUNTS[i] === 1 ? "" : "s"}
            </div>
          </div>
        ))}
        {INITIAL_PRS.map((p) => (
          <span
            key={p.id}
            ref={(el) => (numRefs.current[p.id] = el)}
            className="absolute left-0 top-0 text-[10px] text-[#E2E8FF] opacity-0 will-change-transform"
            style={MONO}
          >
            #{p.number}
          </span>
        ))}
        <div
          ref={tipRef}
          className="absolute left-0 top-0 flex max-w-[280px] items-center gap-2 rounded-lg bg-[rgba(10,13,26,0.82)] px-3 py-1.5 text-xs font-medium text-[#EEF1FF] opacity-0 ring-1 ring-[rgba(160,175,255,0.3)] backdrop-blur-md will-change-transform"
        >
          <span ref={tipDotRef} className="h-1.5 w-1.5 shrink-0 rounded-full" />
          <span ref={tipTextRef} className="truncate" />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ Section ------------------------------ */

export default function OpenSourceSection() {
  const root = useContext(ScrollerCtx);
  const reduce = useReducedMotion();
  const sectionRef = useRef(null);
  const linesRef = useRef(null);
  const lineVal = useRef({ v: 0 });

  const [prs, setPrs] = useState(INITIAL_PRS);
  const [filter, setFilter] = useState("all");
  const [hoveredId, setHoveredId] = useState(null);
  const [selectedId, setSelectedId] = useState(INITIAL_PRS[0].id);

  // Live GitHub status per PR, cached 10 minutes in sessionStorage
  useEffect(() => {
    let cancelled = false;

    const loadPR = async (pr) => {
      const cacheKey = `oss_pr_${pr.owner}_${pr.repo}_${pr.number}`;
      try {
        const cachedRaw = sessionStorage.getItem(cacheKey);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (Date.now() - cached.ts < CACHE_TTL_MS) {
            if (!cancelled && cached.patch) {
              setPrs((prev) => prev.map((p) => (p.id === pr.id ? { ...p, ...cached.patch } : p)));
            }
            return;
          }
        }
      } catch {
        // ignore storage errors
      }

      try {
        const res = await fetch(`https://api.github.com/repos/${pr.owner}/${pr.repo}/pulls/${pr.number}`);
        if (!res.ok) throw new Error("GitHub API unavailable");
        const data = await res.json();
        const status = data.merged ? "merged" : data.state === "open" ? "open" : "closed";
        const patch = {
          status,
          adds: typeof data.additions === "number" ? data.additions : pr.adds,
          dels: typeof data.deletions === "number" ? data.deletions : pr.dels,
        };
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), patch }));
        } catch {
          // ignore quota errors
        }
        if (!cancelled) setPrs((prev) => prev.map((p) => (p.id === pr.id ? { ...p, ...patch } : p)));
      } catch {
        // silent fallback to curated static status
      }
    };

    INITIAL_PRS.forEach(loadPR);
    return () => {
      cancelled = true;
    };
  }, []);

  const inView = useInView(sectionRef, { root, once: true, margin: "0px 0px -15% 0px" });

  const counts = {
    all: prs.length,
    merged: prs.filter((p) => p.status === "merged").length,
    open: prs.filter((p) => p.status === "open").length,
    closed: prs.filter((p) => p.status === "closed").length,
  };
  const totalLines = prs.reduce((n, p) => n + p.adds + p.dels, 0);

  // "lines touched" counts up with GSAP
  useEffect(() => {
    if (!inView) return undefined;
    const tw = gsap.to(lineVal.current, {
      v: totalLines,
      duration: reduce ? 0 : 1.8,
      delay: reduce ? 0 : 0.5,
      ease: "power3.out",
      onUpdate: () => {
        if (linesRef.current) linesRef.current.textContent = Math.round(lineVal.current.v).toLocaleString();
      },
    });
    return () => tw.kill();
  }, [totalLines, inView, reduce]);

  const selected = prs.find((p) => p.id === selectedId) ?? prs[0];
  const selMeta = STATUS_META[selected.status];
  const SelIcon = selMeta.Icon;
  const addPct = Math.round((selected.adds / Math.max(1, selected.adds + selected.dels)) * 100);
  const listed = filter === "all" ? prs : prs.filter((p) => p.status === filter);

  const spotlight = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const layoutSpring = reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 };

  return (
    <section ref={sectionRef} id="story-opensource" className="scroll-mt-20 py-24 md:py-32">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 15 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <p className="text-xs font-medium text-[var(--sp-blue)]" style={MONO}>
          Open source
        </p>
        <Scramble
          as="h2"
          text="Contribution orbit"
          className="sp-display mt-4 block text-5xl font-bold sm:text-6xl"
        />
        <WordFill
          text="Every repository is a star, every pull request a planet in its orbit."
          className="mt-5 max-w-[50ch] text-lg leading-relaxed text-[var(--sp-slate)]"
        />
      </motion.div>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
        className="mt-14 grid gap-6 lg:grid-cols-12"
      >
        {/* Observatory */}
        <div
          className="relative h-[480px] overflow-hidden rounded-2xl bg-[#060813] shadow-[0_40px_120px_-48px_rgba(43,62,242,0.6)] sm:h-[580px] lg:col-span-8"
        >
          <Orrery
            prs={prs}
            filter={filter}
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={setHoveredId}
            onSelect={setSelectedId}
            reduce={reduce}
          />

          {/* glass edge */}
          <div
            className="pointer-events-none absolute inset-0 z-10 rounded-2xl ring-1 ring-inset ring-white/10"
            style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.06), transparent 14%)" }}
          />

          {/* Legend doubles as the filter */}
          <div className="absolute left-4 top-4 z-20 flex flex-wrap gap-2" role="tablist" aria-label="Filter pull requests">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              const dot = f.id === "all" ? "#E2E8FF" : STATUS_META[f.id].css;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(f.id)}
                  className={`relative flex cursor-pointer items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-xs font-medium ring-1 ring-white/10 backdrop-blur transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
                    active ? "text-white" : "text-[#B4C0EB] hover:bg-white/10"
                  }`}
                  style={MONO}
                >
                  {active && (
                    <motion.span
                      layoutId="oss-filter"
                      transition={layoutSpring}
                      className="absolute inset-0 rounded-full bg-white/15 ring-1 ring-white/40"
                    />
                  )}
                  <span className="relative h-2 w-2 rounded-full" style={{ backgroundColor: dot, boxShadow: active ? `0 0 10px ${dot}` : "none" }} />
                  <span className="relative">
                    {f.label} {counts[f.id]}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="pointer-events-none absolute bottom-4 left-4 z-20 max-w-[28ch] text-[11px] leading-relaxed text-[#8E9AC9]" style={MONO}>
            Planet size follows lines changed. Hover to inspect, click to pin.
          </p>
          <p className="pointer-events-none absolute bottom-4 right-4 z-20 text-[11px] text-[#8E9AC9]" style={MONO}>
            <span ref={linesRef}>0</span> lines touched
          </p>
        </div>

        {/* Detail + keyboard-accessible list */}
        <div className="flex flex-col gap-6 lg:col-span-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={selected.id}
              onPointerMove={spotlight}
              initial={reduce ? false : { opacity: 0, y: 10, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(4px)" }}
              transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
              className="group relative overflow-hidden rounded-2xl p-6 ring-1 ring-[var(--sp-rule)] shadow-[0_18px_50px_-32px_rgba(43,62,242,0.32)]"
              style={{
                background:
                  "radial-gradient(ellipse at 92% 4%, rgba(74,104,255,0.16), transparent 38%), radial-gradient(ellipse at 0% 100%, rgba(79,157,255,0.13), transparent 42%), radial-gradient(ellipse at 55% 45%, rgba(255,255,255,0.96), transparent 75%), linear-gradient(135deg, #fff 0%, #f7f9ff 52%, #eef3ff 100%)",
              }}
            >
              {/* cursor spotlight */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                  background:
                    "radial-gradient(260px circle at var(--mx, 50%) var(--my, 0%), rgba(74,104,255,0.14), transparent 62%)",
                }}
              />
              <div className="relative flex items-center justify-between gap-3">
                <span className="text-xs text-[var(--sp-slate)]" style={MONO}>
                  {selected.owner}/{selected.repo}
                </span>
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
                  style={{ ...MONO, color: selMeta.text, backgroundColor: "rgba(18,22,29,0.06)" }}
                >
                  <SelIcon className="h-3 w-3" />
                  {selMeta.label}
                </span>
              </div>

              <h3 className="sp-display relative mt-4 text-xl font-semibold leading-snug text-[var(--sp-ink)]">
                {selected.title}
              </h3>
              <p className="relative mt-3 text-sm leading-relaxed text-[var(--sp-slate)]">{selected.summary}</p>

              <div className="relative mt-4 flex flex-wrap gap-1.5">
                {selected.files.map((file) => (
                  <span
                    key={file}
                    className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-[var(--sp-ink)] ring-1 ring-[var(--sp-rule)]"
                    style={MONO}
                  >
                    {file}
                  </span>
                ))}
              </div>

              <div className="relative mt-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-1.5 w-24 overflow-hidden rounded-full bg-black/10"
                    aria-label={`${selected.adds} additions and ${selected.dels} deletions`}
                  >
                    <motion.span
                      className="h-full bg-emerald-500"
                      initial={reduce ? false : { width: 0 }}
                      animate={{ width: `${addPct}%` }}
                      transition={{ duration: reduce ? 0 : 0.7, delay: 0.1, ease: EASE }}
                    />
                    <span className="h-full flex-1 bg-rose-500" />
                  </div>
                  <span className="text-[11px] font-medium text-[var(--sp-slate)]" style={MONO}>
                    +{selected.adds} −{selected.dels}
                  </span>
                </div>
                <a
                  href={selected.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sp-display inline-flex items-center gap-1 text-sm font-medium text-[var(--sp-blue)] transition-colors hover:text-[#4F5FFF]"
                >
                  Open PR
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </motion.article>
          </AnimatePresence>

          <ul className="divide-y divide-[var(--sp-rule)] border-y border-[var(--sp-rule)]">
            {listed.map((pr) => {
              const meta = STATUS_META[pr.status];
              const active = pr.id === selectedId;
              return (
                <li key={pr.id} className="relative">
                  {active && (
                    <motion.span
                      layoutId="oss-active"
                      transition={layoutSpring}
                      aria-hidden="true"
                      className="absolute -inset-x-3 inset-y-0 rounded-lg bg-[var(--sp-blue)]/[0.06]"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedId(pr.id)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setHoveredId(pr.id)}
                    onPointerLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(pr.id)}
                    onBlur={() => setHoveredId(null)}
                    aria-pressed={active}
                    className="relative flex w-full cursor-pointer items-center gap-3 py-3 text-left transition-colors hover:text-[var(--sp-blue)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--sp-blue)]"
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full transition-shadow"
                      style={{ backgroundColor: meta.css, boxShadow: active ? `0 0 10px ${meta.css}` : "none" }}
                    />
                    <span className="w-14 shrink-0 text-xs text-[var(--sp-slate)]" style={MONO}>
                      #{pr.number}
                    </span>
                    <span
                      className={`truncate text-sm ${active ? "font-semibold text-[var(--sp-ink)]" : "text-[var(--sp-ink)]"}`}
                    >
                      {pr.title}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </motion.div>
    </section>
  );
}
