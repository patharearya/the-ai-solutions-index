// The night city: 13 districts (fields), one lit window per problem.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { STATUS_COLORS } from "../lib/site.js";

// Where each field sits. x = right, z = toward the viewer. Low districts in front, tall ones at the back,
// and nothing at the back left, where the headline and search box are.
const PLACES = {
  "ai-agents-and-business-software": [12, -46], "finance-and-insurance": [44, -46], "energy-climate-and-materials": [80, -44],
  "cybersecurity-and-ai-safety": [-60, -14], "health-and-biotech": [-30, -16], "construction-real-estate-and-logistics": [2, -15],
  "ai-models-and-infrastructure": [32, -14], "education-and-jobs": [62, -14],
  "consumer-and-media": [-46, 16], "government": [-19, 17], "chips-and-quantum": [6, 17],
  "defense-and-space": [31, 17], "robotics-and-physical-ai": [58, 16],
};
// [min height, max height, building width]
const STYLE = {
  "finance-and-insurance": [9, 25, 2.7], "ai-agents-and-business-software": [10, 20, 2.6],
  "health-and-biotech": [5, 12, 2.8], "government": [3, 6, 2.9], "education-and-jobs": [4.5, 9.5, 2.7],
  "construction-real-estate-and-logistics": [5, 13, 2.8], "energy-climate-and-materials": [4.5, 9.5, 2.6],
  "ai-models-and-infrastructure": [4, 7.5, 3], "robotics-and-physical-ai": [4, 7, 3],
  "consumer-and-media": [3, 8, 2.6], "cybersecurity-and-ai-safety": [4, 9, 2.6],
  "defense-and-space": [2.6, 4.6, 2.8], "chips-and-quantum": [3, 4.5, 3],
};
const LABEL_HEIGHT = { "defense-and-space": 16.5, "consumer-and-media": 13.5, "government": 17, "chips-and-quantum": 13, "health-and-biotech": 15.5, "finance-and-insurance": 43.5, "ai-agents-and-business-software": 27 }; // clear of what moves
const LOT = 3.5, MAP = 260;

function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1 + 5, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3 + 9) * 0.17;
const outside = (x, z) => Math.hypot((x - 2) / 96, (z + 14) / 50);
function groundHeight(x, z) {
  const o = outside(x, z), far = smooth(-60, -230, z) + smooth(110, 260, Math.abs(x)) * 0.5;
  return smooth(1.02, 2.1, o) * fbm(x * 0.017 + 3, z * 0.02) * (16 + 78 * far) * (1 - smooth(10, 60, z) * 0.85);
}
const segDist = (px, pz, a, b) => {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const t = Math.min(1, Math.max(0, ((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(px - a[0] - t * dx, pz - a[1] - t * dz);
};

export function createCity(canvas, { fields, problems, reduced, onFrame }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const phone = matchMedia("(max-width: 700px)").matches;
  let ratio = Math.min(devicePixelRatio, phone ? 1.25 : 1.5);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 1, 900);
  const rand = rng(271); // just a seed: changing it rearranges the city

  // ---------- shared look
  const time = { value: 0 };
  const look = {
    uTime: time,
    uHaze: { value: new THREE.Color("#1d5049") },
    uMoonDir: { value: new THREE.Vector3() }, uSunDir: { value: new THREE.Vector3() },
    uTop: { value: new THREE.Color() }, uSunCol: { value: new THREE.Color("#ffb27a") },
    uDay: { value: 0 }, uMoon: { value: 1 }, uSun: { value: 0 },
  };
  const HAZE = /* glsl */ `
    uniform vec3 uHaze; uniform vec3 uMoonDir; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uTop;
    uniform float uTime; uniform float uDay; uniform float uMoon; uniform float uSun;
    vec3 haze(vec3 c, vec3 wp) {
      vec3 d = wp - cameraPosition; float l = length(d);
      float f = 1.0 - exp(-pow(l * 0.0036, 2.0));
      f *= mix(1.0, 0.55, smoothstep(0.0, 70.0, wp.y));
      float drift = sin(wp.x * 0.035 + uTime * 0.05) * sin(wp.z * 0.05 - uTime * 0.035 + wp.x * 0.012);
      f += (1.0 - smoothstep(0.0, 12.0, wp.y)) * smoothstep(110.0, 230.0, l) * (0.16 + 0.12 * drift);
      f *= mix(1.0, 0.6, uDay); // clearer air by day
      float glow = pow(max(dot(normalize(d), uMoonDir), 0.0), 5.0) * uMoon;
      float warm = pow(max(dot(normalize(d), uSunDir), 0.0), 7.0) * uSun;
      return mix(c, uHaze * (mix(0.72, 0.92, uDay) + glow * 0.95) + uSunCol * warm * 0.32, clamp(f, 0.0, 1.0));
    }`;

  function litMaterial(opts, { grid = false, glow = 0 } = {}) {
    const m = new THREE.MeshLambertMaterial(opts);
    m.customProgramCacheKey = () => `city-${grid}-${glow}`;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, look);
      s.vertexShader = s.vertexShader
        .replace("#include <common>", `#include <common>\nvarying vec3 vWp; varying vec3 vWn;${grid ? " attribute float grid; varying float vGrid;" : ""}`)
        .replace("#include <project_vertex>", `#include <project_vertex>
          vec4 wpos = vec4(transformed, 1.0); vec3 wnor = objectNormal;
          #ifdef USE_INSTANCING
            wpos = instanceMatrix * wpos; wnor = mat3(instanceMatrix) * wnor;
          #endif
          vWp = (modelMatrix * wpos).xyz; vWn = normalize(mat3(modelMatrix) * wnor);${grid ? " vGrid = grid;" : ""}`);
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", `#include <common>\nvarying vec3 vWp; varying vec3 vWn;${grid ? " varying float vGrid;" : ""}\n${HAZE}`)
        .replace("#include <opaque_fragment>", `${grid ? `
          float wall = 1.0 - abs(vWn.y);
          if (wall > 0.5) {
            // unlit windows: dark glass that picks up a little sky
            vec2 g = vec2(abs(vWn.x) > abs(vWn.z) ? vWp.z : vWp.x, vWp.y) / vec2(0.62, 0.86);
            vec2 w = fwidth(g); vec2 q = abs(fract(g) - 0.5);
            vec2 e = smoothstep(vec2(0.33) + w, vec2(0.33) - w, q);
            float keep = vGrid * (1.0 - smoothstep(0.35, 0.8, max(w.x, w.y)));
            outgoingLight += vec3(0.010, 0.030, 0.032) * e.x * e.y * keep * (0.5 + vWp.y * 0.07) * (1.0 + uDay * 3.0);
            // light rising from the streets
            outgoingLight += vec3(0.060, 0.050, 0.022) * exp(-vWp.y * 0.55) * vGrid * (1.0 - uDay);
          } else { outgoingLight *= 1.15; }` : ""}
          ${glow ? `outgoingLight += diffuseColor.rgb * ${glow.toFixed(2)};` : ""}
          outgoingLight = haze(outgoingLight, vWp);
          #include <opaque_fragment>`);
    };
    return m;
  }

  // ---------- sky
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(700, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: look,
      vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `varying vec3 vD; ${HAZE}
        float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
        float fb(vec2 p){ return n2(p)*0.5 + n2(p*2.03+3.1)*0.27 + n2(p*4.1+7.7)*0.15 + n2(p*8.3)*0.08; }
        void main(){
          vec3 d = normalize(vD); float y = max(d.y, 0.0);
          float m = max(dot(d, uMoonDir), 0.0);
          vec3 c = mix(uHaze * mix(1.25, 1.06, uDay), uTop, smoothstep(-0.02, 0.27, y));
          c += uHaze * pow(m, 7.0) * 0.55 * uMoon;
          float sm = max(dot(d, uSunDir), 0.0);
          c += uSunCol * (pow(sm, 9.0) * 0.38 + pow(sm, 120.0) * 0.35) * uSun;
          vec2 sp = vec2(atan(d.x, -d.z), d.y) * 95.0; vec2 id = floor(sp);
          float r = h2(id); vec2 o = vec2(h2(id + 3.0), h2(id + 9.0)) * 0.6 + 0.2;
          float star = smoothstep(0.11, 0.0, length(fract(sp) - o)) * step(0.935, r);
          c += vec3(0.75, 0.95, 0.9) * star * (0.35 + 0.65 * h2(id + 5.0)) * smoothstep(0.05, 0.25, y) * (0.8 + 0.2 * sin(uTime * 1.1 + r * 400.0)) * (1.0 - smoothstep(0.08, 0.42, uDay));
          vec2 cp = vec2(atan(d.x, -d.z) * 3.2 + uTime * 0.004, y * 15.0);
          float cl = smoothstep(0.50, 0.82, fb(cp)) * smoothstep(0.02, 0.10, y) * smoothstep(0.42, 0.16, y);
          c = mix(c, uHaze * (mix(0.62, 1.12, uDay) + 2.1 * pow(m, 10.0) * uMoon) + uSunCol * pow(sm, 5.0) * 0.4 * uSun, cl * 0.62);
          float disc = smoothstep(0.99962, 0.99974, m) * uMoon;
          c = mix(c, vec3(0.93, 0.90, 0.76) * (0.80 + 0.2 * n2(d.xy * 60.0)), disc);
          c += vec3(0.55, 0.62, 0.48) * (pow(m, 900.0) * 0.35 + pow(m, 90.0) * 0.12) * uMoon;
          c = mix(c, vec3(1.0, 0.93, 0.78), smoothstep(0.99935, 0.99955, sm) * uSun);
          c += (h2(gl_FragCoord.xy) - 0.5) / 200.0;
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    }));
  sky.frustumCulled = false; sky.renderOrder = -1;
  scene.add(sky);

  const fill = new THREE.HemisphereLight("#4a8a85", "#0c1f1c", 0.85);
  scene.add(fill);
  const moon = new THREE.DirectionalLight("#c6ead9", 2.5);
  moon.position.set(88, 82, -106);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -115, right: 115, top: 85, bottom: -85, near: 20, far: 330 });
  moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.12;
  scene.add(moon);

  // ---------- buildings
  const parts = [], boxes = [], spinners = [];
  const tint = new THREE.Color();
  function prep(geo, x, y, z, color, grid, rot) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (rot) { g.rotateX(rot[0]); g.rotateY(rot[1]); g.rotateZ(rot[2]); }
    g.translate(x, y, z); g.deleteAttribute("uv");
    const n = g.attributes.position.count, c = new Float32Array(n * 3);
    tint.set(color);
    for (let i = 0; i < n; i++) c.set([tint.r, tint.g, tint.b], i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    g.setAttribute("grid", new THREE.BufferAttribute(new Float32Array(n).fill(grid), 1));
    return g;
  }
  // boxes = what can hide a window
  const add = (geo, x, y, z, color, grid = 0, rot) => {
    const g = prep(geo, x, y, z, color, grid, rot); parts.push(g); g.computeBoundingBox();
    const s = g.boundingBox.getSize(new THREE.Vector3());
    if (Math.min(s.x, s.y, s.z) > 0.32) boxes.push(g.boundingBox);
  };
  const box = (w, h, d, x, y, z, color, grid = 1) => {
    add(new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, color, grid);
  };
  const cyl = (r1, r2, h, x, y, z, color, seg = 16, grid = 0) => add(new THREE.CylinderGeometry(r1, r2, h, seg), x, y + h / 2, z, color, grid);
  const spin = (list, x, y, z, axis, speed) => spinners.push({ list, x, y, z, axis, speed });
  const STONE = "#5d7f78", PALE = "#a9c2b4", STEEL = "#3f5f5c", WARM = "#8f7a5c";

  const landmarks = {
    "health-and-biotech"(x, z) {
      box(9, 9, 5, x, 0, z - 1, PALE); box(4, 5, 7, x - 5, 0, z + 1, PALE); box(4, 5, 7, x + 5, 0, z + 1, PALE);
      box(1, 3.4, 0.5, x, 9.2, z + 1, "#eafff2", 0); box(3.4, 1, 0.5, x, 10.4, z + 1, "#eafff2", 0);
    },
    "finance-and-insurance"(x, z) {
      box(5, 24, 5, x, 0, z, STEEL); box(3.8, 6, 3.8, x, 24, z, STEEL); box(2.4, 4, 2.4, x, 30, z, STEEL); cyl(0.12, 0.3, 2, x, 34, z, PALE, 6);
    },
    "construction-real-estate-and-logistics"(x, z) {
      for (let i = 0; i < 5; i++) box(6, 0.4, 5, x, i * 2.3, z, WARM, 0);
      for (const a of [-2.7, 0, 2.7]) for (const b of [-2.2, 2.2]) box(0.35, 11, 0.35, x + a, 0, z + b, WARM, 0);
      for (const [cx, cz, h, s] of [[x + 5, z - 1, 17, 0.12], [x - 6, z + 3, 13, -0.09]]) {
        box(0.55, h, 0.55, cx, 0, cz, "#a98a55", 0);
        spin([[new THREE.BoxGeometry(12, 0.4, 0.4), 4, 0, 0, "#a98a55"], [new THREE.BoxGeometry(1.4, 1.2, 0.9), -2.2, -0.4, 0, STONE],
          [new THREE.BoxGeometry(0.06, 5, 0.06), 7.5, -2.5, 0, PALE], [new THREE.BoxGeometry(0.9, 0.9, 0.9), 0, 0.2, 0, "#a98a55"]], cx, h, cz, "y", s);
      }
    },
    "energy-climate-and-materials"(x, z) {
      for (const [dx, dz, h] of [[-7, -5, 15], [0, -9, 17], [7, -5, 15], [-3, 3, 13], [9, 5, 14]]) {
        cyl(0.16, 0.36, h, x + dx, 0, z + dz, PALE, 8);
        const blades = [0, 1, 2].map((i) => {
          const b = new THREE.BoxGeometry(0.42, 5.6, 0.1); b.translate(0, 2.9, 0); b.rotateZ((i * Math.PI * 2) / 3); return [b, 0, 0, 0, "#dcebe2"];
        });
        spin(blades, x + dx, h, z + dz + 0.5, "z", 0.9 + rand() * 0.4);
      }
    },
    "ai-models-and-infrastructure"(x, z) {
      for (const dx of [-4.6, 0, 4.6]) {
        box(3.8, 4.2, 11, x + dx, 0, z, STEEL);
        for (let i = -2; i <= 2; i++) cyl(0.92, 0.92, 0.5, x + dx, 4.2, z + i * 2, "#16302c", 18);
      }
    },
    "ai-agents-and-business-software"(x, z) {
      box(4, 18, 4, x - 3, 0, z, STEEL); box(4, 14, 4, x + 3, 0, z, STEEL); box(3, 1.2, 1.8, x, 10, z, PALE, 0);
    },
    "education-and-jobs"(x, z) {
      box(11, 4, 4, x, 0, z, WARM); box(2.6, 10, 2.6, x, 0, z + 1, WARM);
      add(new THREE.ConeGeometry(2.2, 3.4, 4), x, 11.7, z + 1, "#3b6a5c", 0, [0, Math.PI / 4, 0]);
      add(new THREE.CircleGeometry(0.8, 24), x, 8.6, z + 2.33, "#fff8e0");
    },
    "robotics-and-physical-ai"(x, z) {
      box(11, 3.6, 7, x, 0, z, STEEL);
      for (let i = -2; i <= 2; i++) add(new THREE.CylinderGeometry(1.25, 1.25, 7, 3), x + i * 2.2, 4.1, z, STONE, 0, [Math.PI / 2, 0, 0]);
      cyl(0.5, 0.7, 8, x + 4.4, 3, z - 2.4, PALE, 10); cyl(0.5, 0.7, 7, x + 2.6, 3, z - 2.4, PALE, 10);
    },
    "consumer-and-media"(x, z) {
      const wheel = [[new THREE.TorusGeometry(5, 0.16, 6, 48), 0, 0, 0, PALE]];
      for (let i = 0; i < 6; i++) { const b = new THREE.BoxGeometry(0.1, 10, 0.1); b.rotateZ((i * Math.PI) / 6); wheel.push([b, 0, 0, 0, STONE]); }
      for (let i = 0; i < 12; i++) wheel.push([new THREE.SphereGeometry(0.42, 8, 6), Math.cos((i * Math.PI) / 6) * 5, Math.sin((i * Math.PI) / 6) * 5, 0, "#cfe3d6"]);
      spin(wheel, x, 6.3, z, "z", 0.07);
      for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.3, 7, 0.3), x + s * 1.4, 3.1, z - 0.4, STONE, 0, [0, 0, s * 0.42]);
    },
    "cybersecurity-and-ai-safety"(x, z) {
      box(8, 2.6, 8, x, 0, z, STONE); box(5, 6, 5, x, 0, z, STEEL); cyl(1.6, 1.8, 2, x, 6, z, STONE);
      add(new THREE.SphereGeometry(2.3, 20, 14), x, 9.2, z, "#c6d8ce");
    },
    "defense-and-space"(x, z) {
      cyl(3.6, 4, 0.8, x, 0, z, STONE, 24);
      boxes.push(new THREE.Box3(new THREE.Vector3(x - 1, 0, z - 1), new THREE.Vector3(x + 1, 12.5, z + 1)));
      box(1.2, 13, 1.2, x - 3, 0, z, "#a5583f", 0); box(2.2, 0.3, 0.4, x - 1.7, 9, z, "#a5583f", 0);
    },
    "government"(x, z) {
      box(12, 3.4, 5, x, 0, z, PALE); box(5, 4.6, 6, x, 0, z, PALE);
      for (let i = -3; i <= 3; i++) cyl(0.2, 0.2, 3.6, x + i * 0.75, 0, z + 3.4, "#dfe9de", 8);
      cyl(2, 2.1, 1.8, x, 4.6, z, PALE, 24);
      add(new THREE.SphereGeometry(2.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), x, 6.4, z, "#c9dace"); cyl(0.3, 0.35, 1.4, x, 8.4, z, PALE, 8);
    },
    "chips-and-quantum"(x, z) {
      box(7, 2.6, 7, x, 0, z, STEEL); box(4, 0.8, 4, x, 2.6, z, "#7fae9b", 0);
      for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) { box(0.3, 0.3, 1, x + i * 0.95, 0.4, z + s * 4, "#d9c27c", 0); box(1, 0.3, 0.3, x + s * 4, 0.4, z + i * 0.95, "#d9c27c", 0); }
    },
  };
  const CLEAR = { "chips-and-quantum": 5.2, "cybersecurity-and-ai-safety": 5, "consumer-and-media": 5.5, "energy-climate-and-materials": 3.5, "government": 7.5, "finance-and-insurance": 4 };

  const districts = fields.map((f) => {
    const [x, z] = PLACES[f.slug];
    return { ...f, x, z, r: Math.max(9.6, 5.4 + 1.5 * Math.sqrt(f.count)), lots: [] };
  });
  // main roads: each district to its three nearest neighbours
  const roads = [];
  districts.forEach((a, i) => {
    districts.map((b, j) => [Math.hypot(a.x - b.x, a.z - b.z), j]).sort((p, q) => p[0] - q[0]).slice(1, 4).forEach(([, j]) => {
      if (!roads.some((r) => r.i === Math.min(i, j) && r.j === Math.max(i, j))) {
        roads.push({ i: Math.min(i, j), j: Math.max(i, j), a: [a.x, a.z], b: [districts[j].x, districts[j].z] });
      }
    });
  });

  for (const d of districts) {
    landmarks[d.slug](d.x, d.z);
    const [lo, hi, w] = STYLE[d.slug], clear = CLEAR[d.slug] ?? 7;
    const n = Math.ceil(d.r / LOT);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
      const x = d.x + i * LOT + Math.sign(i) * 0.7, z = d.z + j * LOT + Math.sign(j) * 0.7, dist = Math.hypot(x - d.x, z - d.z);
      if (dist > d.r || Math.max(Math.abs(x - d.x), Math.abs(z - d.z)) < clear) continue;
      if (roads.some((r) => segDist(x, z, r.a, r.b) < 1.9)) continue;
      const mid = 1 - (dist / d.r) ** 2;
      const h = lo + (hi - lo) * Math.max(0, Math.min(1, rand() * 0.4 + mid * 0.4 + ((d.z - z) / d.r) * 0.35)), bw = w * (0.8 + rand() * 0.2), bd = w * (0.8 + rand() * 0.2);
      const color = new THREE.Color(STEEL).lerp(new THREE.Color(rand() < 0.3 ? WARM : STONE), rand() * 0.8);
      box(bw, h, bd, x, 0, z, color);
      if (rand() < 0.5) box(bw * 0.45, 0.7, bd * 0.4, x + (rand() - 0.5) * 0.7, h, z, STONE, 0);
      if (h > 13) { box(bw * 0.7, h * 0.14, bd * 0.7, x, h, z, color); }
      d.lots.push({ x, z, h, w: bw, d: bd, used: [] });
    }
  }

  const cityMat = litMaterial({ vertexColors: true }, { grid: true });
  const city = new THREE.Mesh(mergeGeometries(parts), cityMat);
  city.castShadow = city.receiveShadow = true;
  scene.add(city);
  const turning = spinners.map((s) => {
    const m = new THREE.Mesh(mergeGeometries(s.list.map(([g, x, y, z, c]) => prep(g, x, y, z, c, 0))), cityMat);
    m.position.set(s.x, s.y, s.z); m.rotation[s.axis] = rand() * 6; scene.add(m);
    return { m, axis: s.axis, speed: s.speed };
  });

  // ---------- one moving detail per district (cranes, turbines and the big wheel turn above).
  // Each is a function of time, so nothing drifts and a paused tab picks up where it was.
  const live = [];
  const brightMat = litMaterial({ vertexColors: true, side: THREE.DoubleSide }, { grid: true, glow: 0.12 });
  const rig = (list, parent = scene, mat = brightMat) => {
    const m = new THREE.Mesh(mergeGeometries(list.map(([g, x, y, z, c, rot]) => prep(g, x, y, z, c, 0, rot))), mat);
    parent.add(m); return m;
  };
  // move along an oval, nose first (models point to +x)
  const circle = (m, cx, y, cz, rx, rz, a) => { m.position.set(cx + Math.cos(a) * rx, y, cz + Math.sin(a) * rz); m.rotation.y = Math.atan2(-Math.cos(a) * rz, -Math.sin(a) * rx); };
  const dab = document.createElement("canvas"); dab.width = dab.height = 64;
  { const g = dab.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "#fff"); r.addColorStop(0.4, "rgba(255,255,255,.35)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
  const puffMap = new THREE.CanvasTexture(dab);
  const puff = (color, additive) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffMap, color, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending })); s.renderOrder = 4; scene.add(s); return s; };

  const details = {
    "health-and-biotech"(x, z) { // rescue helicopter
      const heli = rig([[new THREE.SphereGeometry(1, 14, 10).scale(1.5, 0.95, 0.9), 0, 0, 0, "#aebfb5"], [new THREE.BoxGeometry(2.6, 0.3, 0.25), -2.3, 0.15, 0, "#aebfb5"],
        [new THREE.BoxGeometry(0.5, 1.1, 0.12), -3.5, 0.5, 0, "#8a5149"], [new THREE.BoxGeometry(2.2, 0.12, 0.12), 0, -1.15, 0.6, STONE], [new THREE.BoxGeometry(2.2, 0.12, 0.12), 0, -1.15, -0.6, STONE], [new THREE.BoxGeometry(0.9, 0.5, 1.84), 0.1, 0, 0, "#8a5149"]]);
      const rotor = rig([[new THREE.BoxGeometry(6, 0.07, 0.32), 0, 0, 0, PALE], [new THREE.BoxGeometry(0.32, 0.07, 6), 0, 0, 0, PALE]], heli); rotor.position.y = 1.15;
      live.push((t) => { circle(heli, x, 15.5 + Math.sin(t * 0.5) * 0.9, z, 9.5, 7, t * 0.33); rotor.rotation.y = t * 17; });
    },
    "finance-and-insurance"(x, z) { // spinning coin
      const coin = rig([[new THREE.CylinderGeometry(2.7, 2.7, 0.5, 36), 0, 0, 0, "#ab8d52", [Math.PI / 2, 0, 0]], [new THREE.TorusGeometry(2.35, 0.16, 8, 36), 0, 0, 0.26, "#c4b27f"], [new THREE.TorusGeometry(2.35, 0.16, 8, 36), 0, 0, -0.26, "#c4b27f"],
        ...[0.3, -0.3].flatMap((f) => [...[[0.22, 3.5, 0, 0], [1.6, 0.34, 0, 1.05], [1.6, 0.34, 0, 0], [1.6, 0.34, 0, -1.05], [0.34, 1.3, -0.63, 0.52], [0.34, 1.3, 0.63, -0.52]] // a dollar sign, readable from both sides
          .map(([w, h, a, b]) => [new THREE.BoxGeometry(w, h, 0.1), a * Math.sign(f), b, f, "#57442a"])])]);
      live.push((t) => { coin.position.set(x, 38.9 + Math.sin(t * 0.9) * 0.3, z); coin.rotation.y = 0.5 + t * 0.9; });
    },
    "ai-models-and-infrastructure"(x, z) { // cooling fans
      for (const dx of [-4.6, 0, 4.6]) for (let i = -2; i <= 2; i++) {
        const fan = rig([0, 1, 2].map((b) => [new THREE.BoxGeometry(1.7, 0.08, 0.3), 0, 0, 0, "#93aba0", [0, (b * Math.PI) / 3, 0]]));
        fan.position.set(x + dx, 4.76, z + i * 2); live.push((t) => { fan.rotation.y = t * (2.6 + (i & 1)) + dx; });
      }
    },
    "ai-agents-and-business-software"(x, z) { // paper planes carrying messages between the towers
      for (let i = 0; i < 4; i++) {
        const plane = rig([[new THREE.ConeGeometry(0.95, 2.6, 3).rotateZ(-Math.PI / 2).scale(1, 0.28, 1), 0, 0, 0, "#c3d0c5"], [new THREE.BoxGeometry(1.9, 0.6, 0.08), -0.2, -0.28, 0, "#9fb3a8"]]);
        live.push((t) => { const a = t * 0.42 + (i * Math.PI) / 2; circle(plane, x, 20.5 + i * 0.9 + Math.sin(a * 2) * 1.6, z, 8.5, 4.2, a); plane.rotation.x = 0.35; });
      }
    },
    "education-and-jobs"(x, z) { // school bus, and hands on the clock
      const bus = rig([[new THREE.BoxGeometry(2.9, 1.15, 1.15), 0, 0.95, 0, "#a78a4a"], [new THREE.BoxGeometry(0.7, 0.7, 1.1), 1.7, 0.7, 0, "#a78a4a"], [new THREE.BoxGeometry(2.4, 0.38, 1.19), -0.1, 1.2, 0, "#173632"], [new THREE.BoxGeometry(2.8, 0.3, 1.2), 0.1, 0.3, 0, "#10201e"]]);
      live.push((t) => circle(bus, x, 0.05, z + 0.6, 7, 4.9, -t * 0.4));
      const hand = (l, w, speed) => { const h = rig([[new THREE.BoxGeometry(w, l, 0.06), 0, l / 2, 0, "#12302b"]]); h.position.set(x, 8.6, z + 2.4); live.push((t) => { h.rotation.z = -t * speed; }); };
      hand(0.7, 0.12, 0.6); hand(0.48, 0.16, 0.05);
    },
    "robotics-and-physical-ai"(x, z) { // robot arm moving a crate
      const ORANGE = "#94674c", base = rig([[new THREE.CylinderGeometry(1, 1.25, 1.2, 18), 0, 0.6, 0, STONE], [new THREE.SphereGeometry(0.85, 14, 10), 0, 1.5, 0, ORANGE]]);
      base.position.set(x - 3, 5.2, z + 0.6);
      const upper = rig([[new THREE.BoxGeometry(0.8, 4.6, 0.8), 0, 2.3, 0, ORANGE], [new THREE.SphereGeometry(0.7, 12, 8), 0, 4.6, 0, STONE]], base); upper.position.y = 1.5;
      const fore = rig([[new THREE.BoxGeometry(0.62, 4, 0.62), 0, 2, 0, ORANGE], [new THREE.BoxGeometry(1.5, 0.25, 0.9), 0, 4.1, 0, STONE], [new THREE.BoxGeometry(1.1, 1.1, 1.1), 0, 4.8, 0, "#a39071"]], upper); fore.position.y = 4.6;
      live.push((t) => { base.rotation.y = Math.sin(t * 0.5) * 1.5; upper.rotation.z = -0.35 - Math.sin(t) * 0.25; fore.rotation.z = -1.55 + Math.sin(t) * 0.45; });
    },
    "cybersecurity-and-ai-safety"(x, z) { // searchlight on watch
      const g = new THREE.ConeGeometry(3.4, 26, 28, 1, true); g.rotateZ(Math.PI / 2); g.translate(13, 0, 0); g.rotateZ(0.16);
      const beam = new THREE.Mesh(g, new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uDay: look.uDay },
        vertexShader: `varying float vL; varying vec3 vN; varying vec3 vV; void main(){ vL = length(position) / 27.0; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform float uDay; varying float vL; varying vec3 vN; varying vec3 vV; void main(){ float e = pow(abs(dot(normalize(vN), vV)), 1.6); gl_FragColor = vec4(vec3(0.86, 0.95, 0.88) * e * pow(max(1.0 - vL, 0.0), 1.5) * 0.34 * (1.0 - uDay), 1.0); }`,
      }));
      beam.position.set(x, 10.4, z); beam.renderOrder = 2; scene.add(beam);
      live.push((t) => { beam.rotation.y = 0.6 - t * 0.38; });
    },
    "defense-and-space"(x, z) { // the rocket launches, then comes back to land
      const rocket = rig([[new THREE.CylinderGeometry(0.95, 0.95, 9, 18), 0, 4.5, 0, "#a9bab0"], [new THREE.ConeGeometry(0.95, 2.6, 18), 0, 10.3, 0, "#8a5149"], [new THREE.CylinderGeometry(0.97, 0.97, 0.6, 18), 0, 6.4, 0, "#2c4a46"],
        ...[0, 1, 2, 3].map((i) => [new THREE.BoxGeometry(1.1, 2, 0.14).translate(1.2, 0, 0), 0, 1, 0, STONE, [0, (i * Math.PI) / 2 + 0.6, 0]])]);
      const core = puff("#fff1c4", true), flame = puff("#ff9a3c", true), smoke = Array.from({ length: 9 }, () => puff("#a9bdb4", false));
      const PAD = 0.9, TOP = 85, LOOP = 30;
      live.push((t) => {
        const c = (t + 22) % LOOP; // first launch about 8 seconds after the page opens
        const up = c < 7 ? c / 7 : c < 9 ? 1 : c < 16 ? (16 - c) / 7 : 0; // up, away, down, resting
        const h = up * up * TOP, burning = c < 7 || (c > 9 && c < 16);
        rocket.position.set(x, PAD + h, z); rocket.visible = up < 1;
        const flick = 1 + Math.sin(t * 41) * 0.08 + Math.sin(t * 67) * 0.06;
        flame.visible = core.visible = burning && t > 0;
        flame.position.set(x, PAD + h - 1.6, z + 0.3); flame.scale.set(4.6 * flick, 9 * flick, 1);
        core.position.set(x, PAD + h - 0.4, z + 0.4); core.scale.set(2.1, 4.2 * flick, 1);
        smoke.forEach((s, i) => {
          // blown out while the engine is near the pad, then thins away
          const age = c < 9 ? c : c > 13.6 && c < 20 ? c - 13.6 : -1, a = (i / 9) * Math.PI * 2, k = 1 - Math.exp(-Math.max(age, 0) * 0.9);
          s.visible = age >= 0 && t > 0; s.position.set(x + Math.cos(a) * k * 5.5, 1.4 + k * 1.2 + (i % 3) * 0.4, z + Math.sin(a) * k * 4.2);
          s.scale.setScalar(2 + k * 5); s.material.opacity = 0.34 * Math.min(1, Math.max(age, 0) * 2) * Math.max(0, 1 - age / 6.4);
        });
      });
    },
    "government"(x, z) { // flag on the dome
      const pole = rig([[new THREE.CylinderGeometry(0.09, 0.12, 6.4, 8), 0, 3.2, 0, "#a9bab0"], [new THREE.SphereGeometry(0.22, 10, 8), 0, 6.4, 0, "#ab8d52"]]); pole.position.set(x, 9, z);
      const g = new THREE.PlaneGeometry(4.4, 2.6, 16, 13).toNonIndexed(), pos = g.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
      for (let i = 0; i < pos.count; i += 3) { // US flag: 13 stripes and a blue corner
        const mx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3 + 2.2, my = 1.3 - (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
        c.set(mx < 1.8 && my < 1.4 ? "#2f4358" : Math.floor(my / 0.2) % 2 ? "#b9c0b0" : "#85504a");
        for (let j = 0; j < 3; j++) c.toArray(col, (i + j) * 3);
      }
      g.translate(2.2, 0, 0); g.deleteAttribute("uv"); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setAttribute("grid", new THREE.BufferAttribute(new Float32Array(pos.count), 1));
      const flag = new THREE.Mesh(g, brightMat); flag.position.set(x + 0.1, 13.9, z); flag.frustumCulled = false; scene.add(flag);
      live.push((t) => { for (let i = 0; i < pos.count; i++) { const u = pos.getX(i); pos.setZ(i, Math.sin(u * 1.9 - t * 4.2) * 0.13 * u); } pos.needsUpdate = true; g.computeVertexNormals(); });
    },
    "chips-and-quantum"(x, z) { // atom above the chip
      const core = rig([[new THREE.SphereGeometry(0.75, 16, 12), 0, 0, 0, "#c9cfb8"]]); core.position.set(x, 8, z);
      [0, 1, 2].forEach((i) => {
        const tilt = new THREE.Group(); tilt.position.set(x, 8, z); tilt.rotation.z = (i * Math.PI) / 3; scene.add(tilt);
        const orbit = rig([[new THREE.TorusGeometry(3.1, 0.07, 6, 56).scale(1, 0.42, 1), 0, 0, 0, "#8fb0a3"]], tilt);
        const e = rig([[new THREE.SphereGeometry(0.34, 12, 8), 0, 0, 0, "#d3ddd0"]], orbit);
        live.push((t) => { const a = t * 1.7 + i * 2.1; e.position.set(Math.cos(a) * 3.1, Math.sin(a) * 1.3, 0); tilt.rotation.y = Math.sin(t * 0.3) * 0.5; });
      });
    },
  };
  for (const d of districts) details[d.slug]?.(d.x, d.z);
  live.forEach((f) => f(0));

  // ---------- the lit windows
  const HOME = { pos: new THREE.Vector3(0, 50, 135), at: new THREE.Vector3(0, 30.5, 0) };
  // where the camera stands when one field is chosen: a little toward the middle, so inner side walls show too
  function fieldView(d, narrow) {
    const tall = d.slug === "finance-and-insurance" ? 38 : STYLE[d.slug][1], back = d.r * (narrow ? 3.2 : 2.1) + 21 + tall * 0.9;
    return {
      pos: new THREE.Vector3(d.x - Math.sign(d.x) * back * 0.38, 17 + d.r + tall * 0.5, d.z + back),
      at: new THREE.Vector3(d.x, (narrow ? 9 : 3) + tall * 0.3, d.z),
    };
  }
  const ray = new THREE.Ray();
  const hit = new THREE.Vector3();
  let walls = null; // all boxes as plain numbers: this runs hundreds of thousands of times while loading
  function visible(p, from) {
    walls ??= Float32Array.from(boxes.flatMap((b) => [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z]));
    const dx = p.x - from.x, dy = p.y - from.y, dz = p.z - from.z, end = 1 - 0.35 / Math.hypot(dx, dy, dz);
    const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9);
    for (let i = 0; i < walls.length; i += 6) {
      const x1 = (walls[i] - from.x) * ix, x2 = (walls[i + 3] - from.x) * ix; let near = Math.min(x1, x2), far = Math.max(x1, x2);
      if (far < 0 || near > end) continue;
      const z1 = (walls[i + 2] - from.z) * iz, z2 = (walls[i + 5] - from.z) * iz; near = Math.max(near, Math.min(z1, z2)); far = Math.min(far, Math.max(z1, z2));
      if (near > far || near > end) continue;
      const y1 = (walls[i + 1] - from.y) * iy, y2 = (walls[i + 4] - from.y) * iy; near = Math.max(near, Math.min(y1, y2)); far = Math.min(far, Math.max(y1, y2));
      if (near <= far && far >= 0 && near < end) return false;
    }
    return true;
  }
  // Every window must be in plain sight from the opening view and from its field's close-up, on computers and phones.
  const corner = new THREE.Vector3(), out = new THREE.Vector3();
  function plain(pos, ry, from, face = 0.12) {
    out.copy(from).sub(pos).normalize();
    if (out.x * Math.sin(ry) + out.z * Math.cos(ry) < face) return false; // facing away, or edge-on
    return [[0, 0], [-0.4, -0.55], [0.4, 0.55], [0.4, -0.55], [-0.4, 0.55]].every(([a, b]) =>
      visible(corner.set(pos.x + a * Math.cos(ry), pos.y + b, pos.z - a * Math.sin(ry)), from));
  }
  const wins = new Array(problems.length);
  districts.forEach((d, f) => {
    const views = [[HOME.pos], [HOME.pos.clone().setX(-6)], [HOME.pos.clone().setX(6)], // the opening view sways a little
      [fieldView(d, false).pos, 0.3], [fieldView(d, true).pos, 0.3]];
    const spots = [];
    for (const lot of d.lots) for (const side of [false, true]) for (const o of [-0.55, 0.55]) {
      for (let y = lot.h - 1.1; y > 1; y -= 1.72) {
        const s = lot.x < 0 ? 1 : -1, ry = side ? (s * Math.PI) / 2 : 0;
        const pos = side ? new THREE.Vector3(lot.x + s * (lot.w / 2 + 0.05), y, lot.z + o) : new THREE.Vector3(lot.x + o, y, lot.z + lot.d / 2 + 0.05);
        spots.push({ pos, lot, ry, luck: rand() * 1.5, gap: 9 });
      }
    }
    problems.forEach((p, i) => {
      if (p.f !== f) return;
      // next free spot, as far as possible from the ones taken
      let strict = true;
      for (;;) {
        let best = null;
        for (const s of spots) if (!s.used && !(strict && s.bad) && (!best || Math.min(s.gap, 4) + s.luck > Math.min(best.gap, 4) + best.luck)) best = s;
        if (!best) { // the field outgrew its district: still show the problem, and say so
          if (!strict) throw new Error(`${d.name} has more problems than windows`);
          console.warn(`${d.name} needs more or taller buildings: a window may be hidden`); strict = false; continue;
        }
        if (strict && (best.gap < 1.05 || !views.every(([from, face]) => plain(best.pos, best.ry, from, face)))) { best.bad = true; continue; }
        best.used = true;
        for (const s of spots) s.gap = Math.min(s.gap, s.pos.distanceTo(best.pos));
        wins[i] = best; break;
      }
    });
  });

  const N = wins.length;
  const colors = STATUS_COLORS.map((c) => new THREE.Color(c));
  const aOn = new THREE.InstancedBufferAttribute(new Float32Array(N), 1);
  const aCol = new Float32Array(N * 3), aPos = new Float32Array(N * 3);
  const winGeo = new THREE.PlaneGeometry(0.86, 1.18);
  const winMesh = new THREE.InstancedMesh(winGeo, new THREE.ShaderMaterial({
    uniforms: look,
    vertexShader: `attribute float aOn; attribute vec3 aCol; varying float vOn; varying vec3 vC; varying vec2 vU; varying vec3 vWp;
      void main(){ vOn = aOn; vC = aCol; vU = uv; vec4 w = instanceMatrix * vec4(position, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying float vOn; varying vec3 vC; varying vec2 vU; varying vec3 vWp; ${HAZE}
      void main(){
        vec2 q = abs(vU - 0.5); float bar = smoothstep(0.02, 0.045, q.x) * smoothstep(0.015, 0.035, abs(vU.y - 0.58));
        vec3 hot = mix(vC, vec3(1.0, 0.97, 0.88), (0.55 * (1.0 - vU.y) + 0.2) * (1.0 - 0.8 * uDay));
        vec3 c = mix(vec3(0.01, 0.03, 0.03), hot * mix(0.45, 1.0, bar), min(vOn, 1.0)) * (0.85 + 0.35 * max(vOn - 1.0, 0.0));
        gl_FragColor = vec4(mix(haze(c, vWp), c, 0.75), 1.0);
        #include <colorspace_fragment>
      }`,
  }), N);
  const M = new THREE.Matrix4();
  wins.forEach((w, i) => {
    M.makeRotationY(w.ry).setPosition(w.pos); winMesh.setMatrixAt(i, M);
    colors[problems[i].s].toArray(aCol, i * 3); w.pos.toArray(aPos, i * 3);
  });
  winGeo.setAttribute("aOn", aOn);
  winGeo.setAttribute("aCol", new THREE.InstancedBufferAttribute(aCol, 3));
  winMesh.frustumCulled = false;
  scene.add(winMesh);

  const glowGeo = new THREE.BufferGeometry();
  const gOn = new THREE.BufferAttribute(aOn.array, 1);
  glowGeo.setAttribute("position", new THREE.BufferAttribute(aPos, 3));
  glowGeo.setAttribute("aCol", new THREE.BufferAttribute(aCol, 3));
  glowGeo.setAttribute("aOn", gOn);
  const uPx = { value: 1 }, uGlow = { value: 1 };
  const glow = new THREE.Points(glowGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uPx: uGlow, uDay: look.uDay },
    vertexShader: `attribute float aOn; attribute vec3 aCol; varying float vOn; varying vec3 vC; uniform float uPx;
      void main(){ vOn = aOn; vC = aCol; vec4 mv = modelViewMatrix * vec4(position, 1.0); mv.xyz *= 1.0 - 2.4 / length(mv.xyz);
        gl_Position = projectionMatrix * mv; gl_PointSize = uPx * (7.4 + 3.0 * max(aOn - 1.0, 0.0)) / -mv.z; }`,
    fragmentShader: `uniform float uDay; varying float vOn; varying vec3 vC;
      void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard;
        float g = pow(1.0 - r, 3.0) * 0.62 + pow(1.0 - r, 1.8) * 0.13;
        gl_FragColor = vec4(vC * g * vOn * (1.0 - 0.72 * uDay), 1.0); // left linear on purpose: the halo fades softly to nothing
      }`,
  }));
  glow.frustumCulled = false; glow.renderOrder = 3;
  scene.add(glow);

  // "Working well" gets a beam of light, which dims along with its window
  const beams = [];
  problems.forEach((p, i) => {
    if (p.s !== 3) return;
    const lot = wins[i].lot, g = new THREE.PlaneGeometry(1.7, 17); g.translate(0, 8.5, 0);
    const beam = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uC: { value: colors[3] }, uOn: { value: 0 }, uDay: look.uDay },
      vertexShader: `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `varying vec2 vU; uniform vec3 uC; uniform float uOn; uniform float uDay; void main(){ float x = abs(vU.x - 0.5) * 2.0;
        gl_FragColor = vec4(uC * pow(1.0 - x, 2.0) * pow(1.0 - vU.y, 1.6) * 0.6 * uOn * (1.0 - 0.45 * uDay), 1.0);
        #include <colorspace_fragment>
      }`,
    }));
    beam.position.set(lot.x, lot.h, lot.z); beam.renderOrder = 2; scene.add(beam);
    beams.push([beam.material.uniforms.uOn, i]);
  });

  // ---------- ground: street light and window spill are painted once into a texture
  const cv = document.createElement("canvas"); cv.width = cv.height = 2048;
  const c2 = cv.getContext("2d"), k = 2048 / MAP, cx = (x) => (x + MAP / 2) * k, cz = (z) => (z + MAP / 2 + 14) * k;
  c2.fillStyle = "#000"; c2.fillRect(0, 0, 2048, 2048);
  c2.globalCompositeOperation = "lighter";
  const blob = (x, z, r, col, a) => {
    const g = c2.createRadialGradient(cx(x), cz(z), 0, cx(x), cz(z), r * k);
    g.addColorStop(0, col); g.addColorStop(1, "#000"); c2.globalAlpha = a; c2.fillStyle = g;
    c2.fillRect(cx(x) - r * k, cz(z) - r * k, 2 * r * k, 2 * r * k);
  };
  const line = (x1, z1, x2, z2, w, col, a, dash) => {
    c2.globalAlpha = a; c2.strokeStyle = col; c2.lineWidth = w * k; c2.setLineDash(dash ? dash.map((v) => v * k) : []);
    c2.beginPath(); c2.moveTo(cx(x1), cz(z1)); c2.lineTo(cx(x2), cz(z2)); c2.stroke();
  };
  for (const d of districts) {
    blob(d.x, d.z, d.r * 1.5, "#31432f", 0.75);
    const n = Math.floor(d.r / LOT);
    for (let i = -n; i < n; i++) {
      const o = (i + 0.5) * LOT + Math.sign(i + 0.5) * 0.7, half = Math.sqrt(Math.max(0, d.r ** 2 - o * o));
      for (const v of [[d.x + o, d.z - half, d.x + o, d.z + half], [d.x - half, d.z + o, d.x + half, d.z + o]]) {
        line(...v, 0.7, "#5a4a2a", 0.5); line(...v, 0.34, "#f0c987", 0.55, [0.34, 2.6]);
      }
    }
  }
  for (const r of roads) { line(...r.a, ...r.b, 1.5, "#57492c", 0.6); line(...r.a, ...r.b, 0.4, "#ffdca0", 0.7, [0.4, 2.4]); }
  wins.forEach((w, i) => blob(w.pos.x + Math.sin(w.ry) * 1.6, w.pos.z + Math.cos(w.ry) * 1.6, 4.2, STATUS_COLORS[problems[i].s], 0.2));
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; map.flipY = false;

  const gGeo = new THREE.PlaneGeometry(820, 420, 220, 120); gGeo.rotateX(-Math.PI / 2); gGeo.translate(0, 0, -120);
  const gp = gGeo.attributes.position, gu = gGeo.attributes.uv;
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i), z = gp.getZ(i);
    gp.setY(i, groundHeight(x, z)); gu.setXY(i, (x + MAP / 2) / MAP, (z + MAP / 2 + 14) / MAP);
  }
  gGeo.computeVertexNormals();
  const ground = new THREE.Mesh(gGeo, litMaterial({ color: "#12283a", emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.62 }));
  ground.receiveShadow = true;
  scene.add(ground);

  // forest around the city
  const treeGeo = new THREE.ConeGeometry(1.15, 2.8, 6); treeGeo.translate(0, 1.4, 0);
  const spots = [], crown = new THREE.Box3();
  function blocksWindow(x, z) {
    return districts.some((d, f) => {
      if (z < d.z - d.r || Math.hypot(x - d.x, z - d.z) > d.r + 34) return false;
      const y = groundHeight(x, z); crown.min.set(x - 1.3, y, z - 1.3); crown.max.set(x + 1.3, y + 4.8, z + 1.3);
      return [HOME.pos, fieldView(d, false).pos, fieldView(d, true).pos].some((from) => wins.some((w, i) => {
        if (problems[i].f !== f || w.pos.z > z + 1) return false;
        ray.origin.copy(from); ray.direction.copy(w.pos).sub(from).normalize();
        return ray.intersectsBox(crown);
      }));
    });
  }
  for (let t = 0; t < 30000 && spots.length < (phone ? 2600 : 5200); t++) {
    const x = (rand() - 0.5) * 300, z = -135 + rand() * 185, o = outside(x, z);
    if (districts.some((d) => Math.hypot(x - d.x, z - d.z) < d.r + 1.4) || roads.some((r) => segDist(x, z, r.a, r.b) < 1.8)) continue;
    if (noise(x * 0.07, z * 0.07) + (o - 1) * 0.6 > 0.42 + rand() * 0.25 && !blocksWindow(x, z)) spots.push([x, z]);
  }
  const trees = new THREE.InstancedMesh(treeGeo, litMaterial({ color: "#ffffff" }), spots.length);
  const leafA = new THREE.Color("#3b7046"), leafB = new THREE.Color("#5f8f4a"), leaf = new THREE.Color();
  spots.forEach(([x, z], i) => {
    const s = 0.55 + rand() * 0.75;
    trees.setMatrixAt(i, M.makeScale(s, s * (0.8 + rand() * 0.5), s).setPosition(x, groundHeight(x, z) - 0.2, z));
    trees.setColorAt(i, leaf.copy(leafA).lerp(leafB, rand()));
  });
  trees.castShadow = true;
  scene.add(trees);

  // traffic on the main roads: small and dim, so it never reads as a problem light
  const CARS = phone ? 90 : 190, carPos = new Float32Array(CARS * 3);
  const cars = Array.from({ length: CARS }, () => ({ r: roads[Math.floor(rand() * roads.length)], t: rand(), v: (rand() < 0.5 ? -1 : 1) * (1.6 + rand() * 1.8) }));
  const carGeo = new THREE.BufferGeometry(); carGeo.setAttribute("position", new THREE.BufferAttribute(carPos, 3));
  const carPts = new THREE.Points(carGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uPx, uDay: look.uDay },
    vertexShader: `uniform float uPx; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = max(uPx * 0.75 / -mv.z, 2.0); }`,
    fragmentShader: `uniform float uDay; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(0.85, 0.9, 0.8) * max(1.0 - r, 0.0) * 0.55 * (1.0 - 0.85 * uDay), 1.0); }`,
  }));
  carPts.frustumCulled = false; scene.add(carPts);
  function moveCars(dt) {
    cars.forEach((c, i) => {
      const { a, b } = c.r, dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
      c.t = (c.t + (c.v * dt) / len + 1) % 1;
      const s = Math.sign(c.v) * 0.35;
      carPos.set([a[0] + dx * c.t - (dz / len) * s, 0.35, a[1] + dz * c.t + (dx / len) * s], i * 3);
    });
    carGeo.attributes.position.needsUpdate = true;
  }

  // ---------- camera, state and loop
  const target = { pos: HOME.pos.clone(), at: HOME.at.clone() };
  const eye = HOME.pos.clone(), at = HOME.at.clone();
  if (!reduced) { eye.add(new THREE.Vector3(-7, 9, 26)); }
  let W = 1, H = 1, focus = null, pan = 0, side = 0, shift = 0, near = 1, active = -1, matches = null, started = performance.now(), last = started;
  const mouse = { x: 0, y: 0 }, soft = { x: 0, y: 0 };
  const delay = wins.map((w) => 0.25 + Math.hypot(w.pos.x - 28, w.pos.z + 36) * 0.013 + rand() * 0.35);

  function aim() {
    const narrow = W / H < 0.8;
    if (focus?.window != null) {
      const w = wins[focus.window].pos;
      target.at.set(w.x, w.y - (narrow ? 5 : 0), w.z); target.pos.copy(focus.from);
    } else if (focus?.district != null) {
      const see = fieldView(districts[focus.district], narrow); target.pos.copy(see.pos); target.at.copy(see.at);
    } else {
      target.pos.copy(HOME.pos); target.at.copy(HOME.at);
      if (narrow) { target.pos.set(8, 58, 112); target.at.set(8, 38, 0); }
      const lim = narrow ? 58 : 26; pan = Math.max(-lim, Math.min(lim, pan));
      target.pos.x += pan; target.at.x += pan;
    }
  }
  // look straight at the window; climb until nothing is in the way
  function closeUp(i) {
    const { pos, ry } = wins[i], narrow = W / H < 0.8, far = narrow ? 44 : 32;
    for (const [turn, up] of [[0.25, 11], [-0.25, 11], [0, 17], [0.5, 17], [-0.5, 17], [0.2, 24], [-0.2, 24], [0, 34]]) {
      const from = new THREE.Vector3(pos.x + Math.sin(ry * 0.8 + turn) * far, pos.y + up, pos.z + Math.cos(ry * 0.8 + turn) * far);
      if (plain(pos, ry, from, 0.3)) return from;
    }
    return fieldView(districts[problems[i].f], narrow).pos.lerp(pos, 0.3); // the field's own view always sees it
  }
  // ---------- night to morning. One number, 0 to 1, comes from the scroll position; everything else follows it.
  const STOPS = [0, 0.36, 0.66, 1];
  const ramp = (...hex) => hex.map((h) => new THREE.Color(h));
  const HAZE_AT = ramp("#1d5049", "#4d6270", "#d6a48c", "#c9d8cc"), TOP_AT = ramp("#0a2529", "#1d3a50", "#6a8aa0", "#8fb9c4");
  const FILL_AT = ramp("#4a8a85", "#7892a8", "#d9bfb4", "#dcebea"), BOUNCE_AT = ramp("#0c1f1c", "#1d2b30", "#5c5246", "#6f7f5f");
  const KEY_AT = ramp("#c6ead9", "#b9c4d6", "#ffc59a", "#ffe2b8"), LAND_AT = ramp("#12283a", "#233a48", "#5d6f5a", "#87a07a");
  const POWER = { fill: [0.85, 1.15, 1.7, 2.3], key: [2.5, 1.3, 2.4, 3], street: [0.62, 0.5, 0.2, 0.05] };
  function at4(day) { let i = 0; while (i < 2 && day > STOPS[i + 1]) i++; return [i, smooth(STOPS[i], STOPS[i + 1], day)]; }
  let day = 0, goalDay = 0;
  function applyDay() {
    const [i, k] = at4(day), mix = (out, r) => out.copy(r[i]).lerp(r[i + 1], k), num = (r) => r[i] + (r[i + 1] - r[i]) * k;
    mix(look.uHaze.value, HAZE_AT); mix(look.uTop.value, TOP_AT);
    mix(fill.color, FILL_AT); mix(fill.groundColor, BOUNCE_AT); mix(moon.color, KEY_AT); mix(ground.material.color, LAND_AT);
    fill.intensity = num(POWER.fill); moon.intensity = num(POWER.key); ground.material.emissiveIntensity = num(POWER.street);
    look.uDay.value = day; look.uMoon.value = 1 - smooth(0.2, 0.42, day); look.uSun.value = smooth(0.38, 0.62, day);
    look.uMoonDir.value.set(0.37, 0.168 - 0.16 * smooth(0, 0.42, day), -1).normalize(); // the moon sets,
    look.uSunDir.value.set(0.2, -0.02 + 0.2 * smooth(0.4, 1, day), -1).normalize(); // then the sun comes up in the gap between the mountains
  }
  applyDay();
  const v = new THREE.Vector3();
  const project = (p) => { v.copy(p).project(camera); return { x: (v.x * 0.5 + 0.5) * W, y: (0.5 - v.y * 0.5) * H, front: v.z < 1 }; };

  let frames = 0, spent = 0, slow = 0; const stats = { avg: 0, worst: 0, ratio };
  function draw(now) {
    const dt = Math.min(0.05, (now - last) / 1000); 
    if (now - last < 250) { spent += now - last; frames++; stats.worst = Math.max(stats.worst, now - last); }
    last = now;
    if (frames >= 60) {
      stats.avg = spent / frames; stats.ratio = ratio; stats.lastWorst = stats.worst; stats.worst = frames = spent = 0;
      slow = stats.avg > 21 ? slow + 1 : 0;
      if (slow >= 2 && ratio > 0.7) { ratio = Math.max(0.7, ratio * 0.82); slow = 0; resize(); }
    }
    time.value += reduced ? 0 : dt;
    if (day !== goalDay) { day += (goalDay - day) * (reduced ? 1 : 1 - Math.exp(-dt * 5)); if (Math.abs(goalDay - day) < 0.0005) day = goalDay; applyDay(); }
    const age = (now - started) / 1000, ease = reduced ? 1 : 1 - Math.exp(-dt * (focus ? 2.6 : 2.1));
    soft.x += (mouse.x - soft.x) * ease; soft.y += (mouse.y - soft.y) * ease;
    aim();
    eye.lerp(target.pos, ease); at.lerp(target.at, ease);
    const sway = reduced ? 0 : 1, depth = focus ? 0.35 : 1;
    camera.position.set(eye.x + (soft.x * 5 + Math.sin(time.value * 0.11) * 3) * sway * depth, eye.y - soft.y * 2.4 * sway * depth, eye.z);
    near += ((focus ? 0.62 : 1) - near) * ease; uGlow.value = uPx.value * near; // smaller halos up close
    // slide the picture right so the chosen field sits beside the panel, not under it
    shift += ((focus ? side / 2 : 0) - shift) * ease;
    if (Math.abs(shift) > 0.5) camera.setViewOffset(W, H, -shift, 0, W, H); else camera.clearViewOffset();
    camera.lookAt(at); camera.updateMatrixWorld();
    for (let i = 0; i < N; i++) {
      let goal = age > delay[i] || reduced ? 1 : 0;
      if (matches) goal = matches.has(i) ? 1.35 : 0.07;
      if (i === active) goal = 2.6;
      aOn.array[i] += (goal - aOn.array[i]) * (reduced ? 1 : 1 - Math.exp(-dt * 7));
    }
    // with one problem open, another problem's beam would shine over its window in the wrong color
    beams.forEach(([u, i]) => {
      const goal = focus?.window != null && focus.window !== i ? 0 : Math.min(aOn.array[i], 1.2);
      u.value += (goal - u.value) * (reduced ? 1 : 1 - Math.exp(-dt * 7));
    });
    aOn.needsUpdate = gOn.needsUpdate = true;
    if (!reduced) { turning.forEach((t) => { t.m.rotation[t.axis] += t.speed * dt; }); }
    if (!reduced) live.forEach((f) => f(time.value));
    moveCars(reduced ? 0 : dt);
    renderer.render(scene, camera);
    renderer.shadowMap.autoUpdate = false; // nothing that casts a shadow moves
    onFrame?.(day);
  }
  let onScreen = true;
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(canvas);
  const loop = (now) => { if (onScreen) draw(now); requestAnimationFrame(loop); };
  let ready = false;
  const refresh = () => { if (reduced && ready) requestAnimationFrame(draw); };
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setPixelRatio(ratio); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.fov = W / H < 0.8 ? 46 : W / H > 2 ? 34 : 38; camera.updateProjectionMatrix();
    uPx.value = (H * ratio) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    refresh();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();
  // let the graphics card compile in the background, so the page stays usable meanwhile
  const whenReady = renderer.compileAsync(scene, camera).then(() => new Promise((done) => requestAnimationFrame((t) => {
    ready = true; started = last = t;
    if (reduced) draw(t); else loop(t);
    done();
  })));

  return {
    stats, whenReady,
    setDay(d) { goalDay = Math.min(1, Math.max(0, d)); refresh(); },
    setMouse(x, y) { mouse.x = x; mouse.y = y; },
    panBy(px) { pan -= px * 0.14; refresh(); },
    setSide(px) { side = px; refresh(); },
    focusField(i) { focus = i == null ? null : { district: i }; refresh(); },
    focusProblem(i) { focus = { window: i, from: closeUp(i) }; refresh(); },
    closeUpClear: (i) => plain(wins[i].pos, wins[i].ry, closeUp(i)),
    canSee: (i) => visible(wins[i].pos, camera.position),
    setActive(i) { active = i; refresh(); },
    setMatches(set) { matches = set; refresh(); },
    windowAt: (i) => project(wins[i].pos),
    labelAt: (i) => { const d = districts[i]; return project(hit.set(d.x, LABEL_HEIGHT[d.slug] ?? STYLE[d.slug][1] * 0.75 + 7, d.z)); },
    pick(x, y, reach) {
      let best = -1, bd = reach;
      for (let i = 0; i < N; i++) {
        if (matches && !matches.has(i)) continue; // only lit windows respond
        const p = project(wins[i].pos), d = Math.hypot(p.x - x, p.y - y);
        if (p.front && d < bd && visible(wins[i].pos, camera.position)) { bd = d; best = i; }
      }
      return best;
    },
    hiddenNow: (list) => list.filter((i) => !plain(wins[i].pos, wins[i].ry, camera.position)),
  };
}
