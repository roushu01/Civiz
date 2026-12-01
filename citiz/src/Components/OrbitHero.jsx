import * as React from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CloudSun,
  Copy,
  Crosshair,
  Layers,
  Pause,
  Play,
  ScanLine,
} from "lucide-react";
const cn = (...classes) => classes.filter(Boolean).join(" ");

/**
 * @typedef {Object} Props
 * @property {string} [className]
 * @property {string} [brand]
 * @property {string} [eyebrow]
 * @property {string} [headline]
 * @property {string} [subheadline]
 * @property {string} [primaryLabel]
 * @property {string} [primaryHref]
 * @property {string} [secondaryLabel]
 * @property {string} [secondaryHref]
 * @property {number} [initialLatitude]
 * @property {number} [initialLongitude]
 */

/** @typedef {{ latitude: number, longitude: number }} Coordinate */
/** @typedef {{ x: number, y: number, z: number }} Vec3 */
/** @typedef {{ radius: number, inclination: number, node: number, phase: number }} OrbitPath */

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;

// Deliberately simplified, locally defined coastlines. No maps or textures are fetched.
const LAND_POLYGONS = [
  [
    [-168, 72], [-150, 70], [-132, 71], [-117, 76], [-100, 82],
    [-82, 80], [-66, 66], [-57, 54], [-62, 48], [-69, 44],
    [-75, 36], [-81, 25], [-84, 24], [-89, 30], [-96, 28],
    [-97, 22], [-88, 21], [-86, 16], [-78, 9], [-82, 8],
    [-91, 16], [-101, 20], [-110, 26], [-117, 33], [-124, 42],
    [-128, 51], [-137, 59], [-147, 60], [-155, 57], [-166, 61],
  ],
  [
    [-81, 12], [-72, 12], [-62, 9], [-53, 4], [-49, 0],
    [-35, -5], [-40, -20], [-49, -28], [-55, -37], [-65, -55],
    [-72, -51], [-74, -40], [-71, -28], [-76, -14], [-81, -3],
  ],
  [
    [-53, 59], [-43, 60], [-35, 67], [-23, 74], [-19, 82],
    [-35, 84], [-52, 81], [-62, 74], [-58, 66],
  ],
  [
    [-10, 36], [-9, 44], [-1, 43], [5, 48], [9, 54],
    [5, 58], [11, 65], [22, 71], [31, 70], [35, 66],
    [49, 69], [66, 73], [91, 77], [113, 75], [134, 71],
    [156, 71], [179, 65], [178, 54], [163, 60], [155, 51],
    [143, 46], [140, 39], [131, 34], [122, 30], [121, 22],
    [110, 19], [108, 10], [103, 1], [99, 7], [98, 19],
    [91, 23], [86, 20], [80, 8], [76, 9], [71, 21],
    [63, 25], [57, 25], [52, 18], [44, 12], [40, 19],
    [35, 29], [36, 36], [29, 41], [26, 36], [22, 38],
    [20, 42], [16, 40], [16, 45], [10, 44], [8, 40],
    [3, 42], [0, 38],
  ],
  [
    [-17, 34], [-6, 36], [10, 37], [24, 32], [33, 31],
    [35, 23], [43, 12], [51, 11], [47, 2], [42, -5],
    [39, -17], [32, -28], [20, -35], [17, -29], [11, -18],
    [8, -3], [1, 5], [-9, 5], [-16, 13], [-17, 24],
  ],
  [
    [113, -22], [115, -34], [128, -33], [137, -36],
    [146, -39], [153, -28], [147, -17], [137, -12],
    [130, -13], [123, -17],
  ],
  [[-24, 63], [-21, 66], [-15, 66], [-13, 64], [-18, 63]],
  [[-6, 50], [-6, 55], [-5, 59], [-1, 59], [1, 53], [0, 51]],
  [[-11, 51], [-10, 55], [-6, 55], [-6, 52]],
  [[43, -12], [50, -15], [48, -24], [44, -26], [43, -19]],
  [[130, 31], [135, 34], [139, 36], [142, 41], [145, 44], [143, 35], [136, 32]],
  [[95, 5], [101, 2], [106, -6], [102, -6], [97, -1]],
  [[105, -6], [114, -7], [116, -9], [108, -9]],
  [[109, 7], [118, 7], [119, 1], [115, -4], [109, -1]],
  [[131, -1], [141, -3], [151, -6], [147, -10], [138, -8], [132, -4]],
  [[120, 18], [124, 15], [126, 8], [122, 6], [119, 11]],
  [[166, -34], [173, -37], [178, -39], [175, -42], [170, -40]],
  [[166, -41], [173, -41], [171, -45], [166, -47], [164, -45]],
  [[-85, 23], [-78, 23], [-74, 20], [-79, 20]],
  [[-74, 20], [-68, 19], [-69, 17], [-73, 18]],
  [[119, 25], [122, 25], [122, 22], [120, 21]],
  [[144, -40], [149, -41], [147, -44], [144, -43]],
];

const ORBITS = [
  { radius: 1.25, inclination: 0.32, node: -0.4, phase: 0.9 },
  { radius: 1.38, inclination: 1.08, node: 0.75, phase: 3.7 },
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function toVector(latitude, longitude) {
  const lat = latitude * DEG;
  const lon = longitude * DEG;
  return {
    x: Math.cos(lat) * Math.sin(lon),
    y: -Math.sin(lat),
    z: Math.cos(lat) * Math.cos(lon),
  };
}

function isLand(longitude, latitude) {
  if (latitude < -74 + Math.sin(longitude * DEG * 3) * 2) return true;

  return LAND_POLYGONS.some((polygon) => {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const a = polygon[i];
      const b = polygon[j];
      if (
        a[1] > latitude !== b[1] > latitude &&
        longitude <
          ((b[0] - a[0]) * (latitude - a[1])) / (b[1] - a[1]) + a[0]
      ) {
        inside = !inside;
      }
    }
    return inside;
  });
}

// Land colour ramp: dirty brown -> olive -> green.
const LAND_RAMP = [
  [122, 88, 56],
  [140, 110, 60],
  [150, 138, 64],
  [120, 150, 66],
  [72, 150, 78],
  [34, 128, 66],
];
const COLOR_STEPS = LAND_RAMP.length;
const LIGHT_STEPS = 4;
const LAND_COLORS = LAND_RAMP.map(([r, g, b]) => `rgb(${r}, ${g}, ${b})`);

// Cheap deterministic noise so patches of "dirt" and "green" look organic.
function hash(latitude, longitude) {
  const n = Math.sin(latitude * 12.9898 + longitude * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

// 0 = dirty, 1 = green. Arid belts and poles skew dirty, tropics/temperate skew green.
function greenness(latitude, longitude) {
  const lat = Math.abs(latitude);
  const base = lat < 12 ? 0.85 : lat < 28 ? 0.35 : lat < 55 ? 0.7 : 0.4;
  const patch =
    Math.sin(longitude * DEG * 2.3 + latitude * DEG * 1.7) * 0.22 +
    Math.sin(longitude * DEG * 5.1 - latitude * DEG * 3.2) * 0.12;
  return clamp(base + patch + (hash(latitude, longitude) - 0.5) * 0.3, 0, 0.999);
}

let cachedLandPoints = null;

function getLandPoints() {
  if (cachedLandPoints) return cachedLandPoints;

  const points = [];
  const count = 15500;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const latitude = Math.asin(1 - (2 * (i + 0.5)) / count) / DEG;
    const longitude = (((i * goldenAngle) / DEG) % 360) - 180;
    if (isLand(longitude, latitude)) {
      const point = toVector(latitude, longitude);
      point.tone = Math.floor(greenness(latitude, longitude) * COLOR_STEPS);
      points.push(point);
    }
  }

  cachedLandPoints = points;
  return points;
}

function makeGraticule() {
  const lines = [];

  for (let latitude = -60; latitude <= 60; latitude += 20) {
    lines.push(
      Array.from({ length: 97 }, (_, i) =>
        toVector(latitude, (i / 96) * 360),
      ),
    );
  }

  for (let longitude = 0; longitude < 180; longitude += 15) {
    lines.push(
      Array.from({ length: 97 }, (_, i) => {
        const angle = (i / 96) * TAU;
        return {
          x: Math.cos(angle) * Math.sin(longitude * DEG),
          y: Math.sin(angle),
          z: Math.cos(angle) * Math.cos(longitude * DEG),
        };
      }),
    );
  }

  return lines;
}

function orbitVector(angle, orbit) {
  const x = Math.cos(angle) * orbit.radius;
  const y = Math.sin(angle) * Math.sin(orbit.inclination) * orbit.radius;

  return {
    x: x * Math.cos(orbit.node) - y * Math.sin(orbit.node),
    y: x * Math.sin(orbit.node) + y * Math.cos(orbit.node),
    z: Math.sin(angle) * Math.cos(orbit.inclination) * orbit.radius,
  };
}

function makeRotation(yaw, pitch, roll) {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);

  return {
    apply(point) {
      const x = point.x * cy + point.z * sy;
      const z = -point.x * sy + point.z * cy;
      const y = point.y * cp - z * sp;
      return {
        x: x * cr - y * sr,
        y: x * sr + y * cr,
        z: point.y * sp + z * cp,
      };
    },
    inverse(point) {
      const x = point.x * cr + point.y * sr;
      const y = -point.x * sr + point.y * cr;
      const localY = y * cp + point.z * sp;
      const z = -y * sp + point.z * cp;
      return {
        x: x * cy - z * sy,
        y: localY,
        z: x * sy + z * cy,
      };
    },
  };
}

function coordinateLabel(value, positive, negative) {
  return `${Math.abs(value).toFixed(4)}° ${value >= 0 ? positive : negative}`;
}

async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Sandboxed previews may not grant clipboard permissions.
  }

  const previousFocus = document.activeElement;
  const input = document.createElement("textarea");
  input.value = text;
  input.readOnly = true;
  input.tabIndex = -1;
  input.style.cssText =
    "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none";
  document.body.appendChild(input);
  input.select();

  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  } finally {
    input.remove();
    previousFocus?.focus?.({ preventScroll: true });
  }
  return copied;
}

function Globe({ id, coordinate, onCoordinateChange }) {
  const canvasRef = React.useRef(null);
  const colorsRef = React.useRef(null);
  const coordinateRef = React.useRef(coordinate);
  const callbackRef = React.useRef(onCoordinateChange);
  const redrawRef = React.useRef(null);
  const pausedRef = React.useRef(false);
  const [paused, setPaused] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    coordinateRef.current = coordinate;
    callbackRef.current = onCoordinateChange;
    redrawRef.current?.();
  }, [coordinate, onCoordinateChange]);

  React.useEffect(() => {
    pausedRef.current = paused;
    redrawRef.current?.();
  }, [paused]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const probes = colorsRef.current;
    if (!canvas || !probes) return;

    const context = canvas.getContext("2d");
    if (!context) return;
    const ctx = context;

    const readPalette = () => {
      const color = (index) =>
        getComputedStyle(probes.children.item(index)).color;
      return {
        background: color(0),
        foreground: color(1),
        muted: color(2),
        border: color(3),
        primary: color(4),
        mutedForeground: color(5),
      };
    };

    let palette = readPalette();
    const land = getLandPoints();
    const graticule = makeGraticule();
    const orbitLines = ORBITS.map((orbit) =>
      Array.from({ length: 161 }, (_, i) =>
        orbitVector((i / 160) * TAU, orbit),
      ),
    );
    const dotBuckets = Array.from({ length: COLOR_STEPS * LIGHT_STEPS }, () => []);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const colorQuery = window.matchMedia("(prefers-color-scheme: dark)");
    let reduced = motionQuery.matches;
    setReducedMotion(reduced);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let radius = 0;
    let centerX = 0;
    let centerY = 0;
    let frame = 0;
    let lastTime = 0;
    let orbitTime = 0;
    let disposed = false;

    const homeYaw = -(coordinateRef.current.longitude + 32) * DEG;
    let yaw = homeYaw;
    let pitch = -0.13;
    let rotation = makeRotation(yaw, pitch, -0.18);
    const targetTilt = { x: 0, y: 0 };
    const tilt = { x: 0, y: 0 };

    function circle(x, y, r) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
    }

    function trace(lines, front, alpha, lineWidth, color) {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();

      for (const line of lines) {
        let drawing = false;
        for (const point of line) {
          if (point.z >= 0 !== front) {
            drawing = false;
            continue;
          }
          const x = centerX + point.x * radius;
          const y = centerY + point.y * radius;
          if (drawing) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
          drawing = true;
        }
      }
      ctx.stroke();
    }

    // Orthographic 3D projection keeps the visual crisp without WebGL or assets.
    function draw() {
      if (!width || !height) return;

      radius = Math.min(width, height) * 0.345;
      centerX = width * 0.5;
      centerY = height * 0.475;
      const unit = Math.max(0.7, Math.min(width, height) / 600);

      rotation = makeRotation(
        yaw + tilt.x * 0.18,
        pitch + tilt.y * 0.15,
        -0.18 + tilt.x * 0.035,
      );

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Fixed surveying guides.
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 0.65;
      ctx.setLineDash([2, 7]);
      ctx.beginPath();
      ctx.moveTo(22, centerY);
      ctx.lineTo(width - 22, centerY);
      ctx.moveTo(centerX, 34);
      ctx.lineTo(centerX, height - 35);
      ctx.stroke();
      circle(centerX, centerY, radius * 1.115);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      for (let i = 0; i < 72; i++) {
        const angle = (i / 72) * TAU;
        const start = radius * 1.115;
        const length = (i % 6 === 0 ? 6 : 2.5) * unit;
        ctx.moveTo(
          centerX + Math.cos(angle) * start,
          centerY + Math.sin(angle) * start,
        );
        ctx.lineTo(
          centerX + Math.cos(angle) * (start + length),
          centerY + Math.sin(angle) * (start + length),
        );
      }
      ctx.stroke();

      const projectedOrbits = orbitLines.map((line) =>
        line.map(rotation.apply),
      );
      trace(projectedOrbits, false, 0.23, 0.8 * unit, palette.foreground);

      // Opaque sphere masks the far side of the satellite paths.
      ctx.globalAlpha = 1;
      ctx.fillStyle = palette.background;
      circle(centerX, centerY, radius);
      ctx.fill();

      const shading = ctx.createRadialGradient(
        centerX - radius * 0.35,
        centerY - radius * 0.45,
        radius * 0.08,
        centerX,
        centerY,
        radius,
      );
      shading.addColorStop(0, palette.muted);
      shading.addColorStop(0.68, palette.background);
      shading.addColorStop(1, palette.muted);
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = shading;
      circle(centerX, centerY, radius);
      ctx.fill();

      const projectedGrid = graticule.map((line) =>
        line.map(rotation.apply),
      );
      trace(projectedGrid, false, 0.045, 0.6 * unit, palette.foreground);
      trace(projectedGrid, true, 0.13, 0.65 * unit, palette.foreground);

      for (const bucket of dotBuckets) bucket.length = 0;
      for (const point of land) {
        const p = rotation.apply(point);
        if (p.z <= 0) continue;

        const lighting = clamp(
          0.24 + p.z * 0.62 - p.x * 0.16 - p.y * 0.08,
          0,
          0.999,
        );
        const bucket =
          dotBuckets[point.tone * LIGHT_STEPS + Math.floor(lighting * LIGHT_STEPS)];
        bucket.push(
          centerX + p.x * radius,
          centerY + p.y * radius,
          (0.6 + p.z * 0.6) * unit,
        );
      }

      dotBuckets.forEach((bucket, index) => {
        ctx.fillStyle = LAND_COLORS[Math.floor(index / LIGHT_STEPS)];
        ctx.globalAlpha = 0.5 + (index % LIGHT_STEPS) * 0.17;
        ctx.beginPath();
        for (let i = 0; i < bucket.length; i += 3) {
          const x = bucket[i];
          const y = bucket[i + 1];
          const r = bucket[i + 2];
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, TAU);
        }
        ctx.fill();
      });

      ctx.globalAlpha = 0.18;
      ctx.strokeStyle = palette.foreground;
      ctx.lineWidth = 0.9 * unit;
      circle(centerX, centerY, radius);
      ctx.stroke();

      trace(projectedOrbits, true, 0.4, 0.85 * unit, palette.primary);

      // Tiny, projected satellites travel along the orbital paths.
      ORBITS.forEach((orbit, index) => {
        const p = rotation.apply(
          orbitVector(
            orbit.phase + orbitTime * (index === 0 ? 0.1 : -0.075),
            orbit,
          ),
        );
        if (p.z < 0 && p.x * p.x + p.y * p.y < 1) return;

        const x = centerX + p.x * radius;
        const y = centerY + p.y * radius;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.35);
        ctx.scale(unit, unit);
        ctx.globalAlpha = 1;
        ctx.fillStyle = palette.background;
        ctx.strokeStyle = palette.primary;
        ctx.lineWidth = 1;
        ctx.fillRect(-3, -3, 6, 6);
        ctx.strokeRect(-3, -3, 6, 6);
        ctx.globalAlpha = 0.85;
        ctx.strokeRect(-11, -3, 5, 6);
        ctx.strokeRect(6, -3, 5, 6);
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.lineTo(6, 0);
        ctx.stroke();
        ctx.restore();

        if (width > 480) {
          const direction = x > width * 0.73 ? -1 : 1;
          ctx.globalAlpha = 0.8;
          ctx.fillStyle = palette.mutedForeground;
          ctx.font = `${9 * unit}px ui-monospace, SFMono-Regular, monospace`;
          ctx.textAlign = direction === 1 ? "left" : "right";
          ctx.fillText(
            `ORB-0${index + 1}`,
            x + direction * 16 * unit,
            y - 9 * unit,
          );
        }
      });

      const selected = rotation.apply(
        toVector(
          coordinateRef.current.latitude,
          coordinateRef.current.longitude,
        ),
      );

      if (selected.z > 0.03) {
        const x = centerX + selected.x * radius;
        const y = centerY + selected.y * radius;

        ctx.globalAlpha = 1;
        ctx.fillStyle = palette.background;
        circle(x, y, 6 * unit);
        ctx.fill();

        ctx.strokeStyle = palette.primary;
        ctx.lineWidth = 1.2 * unit;
        circle(x, y, 7 * unit);
        ctx.stroke();

        ctx.fillStyle = palette.primary;
        circle(x, y, 2.5 * unit);
        ctx.fill();

        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const angle = (i / 4) * TAU;
          ctx.moveTo(
            x + Math.cos(angle) * 10 * unit,
            y + Math.sin(angle) * 10 * unit,
          );
          ctx.lineTo(
            x + Math.cos(angle) * 14 * unit,
            y + Math.sin(angle) * 14 * unit,
          );
        }
        ctx.stroke();

        if (width > 440) {
          const direction = x > centerX ? 1 : -1;
          const endX = clamp(x + direction * 64 * unit, 70, width - 70);
          const endY = clamp(y - 28 * unit, 60, height - 90);
          ctx.globalAlpha = 0.55;
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(x + direction * 11 * unit, y - 7 * unit);
          ctx.lineTo(x + direction * 28 * unit, endY);
          ctx.lineTo(endX, endY);
          ctx.stroke();
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = palette.mutedForeground;
          ctx.font = `${9 * unit}px ui-monospace, SFMono-Regular, monospace`;
          ctx.textAlign = direction === 1 ? "left" : "right";
          ctx.fillText("PT.001", endX + direction * 5 * unit, endY + 3 * unit);
        }
      }

      ctx.globalAlpha = 1;
    }

    function tick(time) {
      frame = 0;
      if (disposed || document.hidden) return;
      const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
      lastTime = time;

      if (!reduced && !pausedRef.current) {
        yaw += delta * 0.035;
        orbitTime += delta;
      }

      const smoothing = reduced ? 1 : 1 - Math.exp(-delta * 7);
      tilt.x += (targetTilt.x - tilt.x) * smoothing;
      tilt.y += (targetTilt.y - tilt.y) * smoothing;
      draw();

      if (!reduced) frame = requestAnimationFrame(tick);
    }

    function requestRender() {
      if (disposed || frame || document.hidden) return;
      lastTime = 0;
      frame = requestAnimationFrame(tick);
    }

    redrawRef.current = requestRender;

    function measure() {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      requestRender();
    }

    function onPointerMove(event) {
      if (reduced || event.pointerType === "touch") return;
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      targetTilt.x = clamp(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -1, 1);
      targetTilt.y = clamp(((event.clientY - bounds.top) / bounds.height) * 2 - 1, -1, 1);
      requestRender();
    }

    function onPointerLeave() {
      targetTilt.x = 0;
      targetTilt.y = 0;
      requestRender();
    }

    function selectVector(vector) {
      const local = rotation.inverse(vector);
      callbackRef.current({
        latitude: Number((Math.asin(clamp(-local.y, -1, 1)) / DEG).toFixed(4)),
        longitude: Number((Math.atan2(local.x, local.z) / DEG).toFixed(4)),
      });
    }

    function onClick(event) {
      if (!radius) return;
      const bounds = canvas.getBoundingClientRect();
      const x = (event.clientX - bounds.left - centerX) / radius;
      const y = (event.clientY - bounds.top - centerY) / radius;
      const distance = x * x + y * y;
      if (distance <= 1) {
        selectVector({ x, y, z: Math.sqrt(1 - distance) });
      }
    }

    function onKeyDown(event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectVector({ x: 0, y: 0, z: 1 });
        return;
      }

      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home"].includes(event.key)) {
        return;
      }

      event.preventDefault();
      pausedRef.current = true;
      setPaused(true);
      targetTilt.x = 0;
      targetTilt.y = 0;

      if (event.key === "ArrowLeft") yaw -= 0.12;
      if (event.key === "ArrowRight") yaw += 0.12;
      if (event.key === "ArrowUp") pitch = clamp(pitch - 0.1, -0.7, 0.7);
      if (event.key === "ArrowDown") pitch = clamp(pitch + 0.1, -0.7, 0.7);
      if (event.key === "Home") {
        yaw = homeYaw;
        pitch = -0.13;
      }
      requestRender();
    }

    function onMotionPreference() {
      reduced = motionQuery.matches;
      setReducedMotion(reduced);
      if (reduced) {
        cancelAnimationFrame(frame);
        frame = 0;
        tilt.x = tilt.y = targetTilt.x = targetTilt.y = 0;
      }
      requestRender();
    }

    function onThemeChange() {
      palette = readPalette();
      requestRender();
    }

    function onVisibilityChange() {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else {
        requestRender();
      }
    }

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(canvas);

    const themeObserver = new MutationObserver(onThemeChange);
    for (
      let ancestor = canvas.parentElement;
      ancestor;
      ancestor = ancestor.parentElement
    ) {
      themeObserver.observe(ancestor, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme", "data-color-mode"],
      });
    }

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("click", onClick);
    canvas.addEventListener("keydown", onKeyDown);
    motionQuery.addEventListener("change", onMotionPreference);
    colorQuery.addEventListener("change", onThemeChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("resize", measure);
    measure();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      redrawRef.current = null;
      resizeObserver.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("click", onClick);
      canvas.removeEventListener("keydown", onKeyDown);
      motionQuery.removeEventListener("change", onMotionPreference);
      colorQuery.removeEventListener("change", onThemeChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div className="relative mx-auto aspect-[1.08] w-full max-w-[500px] sm:aspect-square lg:max-w-[640px]">
      <div
        ref={colorsRef}
        aria-hidden="true"
        className="pointer-events-none absolute size-0 overflow-hidden opacity-0"
      >
        <span className="text-background" />
        <span className="text-foreground" />
        <span className="text-muted" />
        <span className="text-border" />
        <span className="text-primary" />
        <span className="text-muted-foreground" />
      </div>


      <canvas
        ref={canvasRef}
        id={`${id}-globe`}
        role="button"
        tabIndex={0}
        aria-label="Select a coordinate on the interactive 3D globe"
        aria-describedby={`${id}-globe-help`}
        className="absolute inset-0 block h-full w-full cursor-crosshair touch-pan-y rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      />



      <div className="absolute inset-x-3 bottom-0 flex items-center justify-between gap-2 sm:inset-x-5">
        {/*  */}
      </div>
    </div>
  );
}

const DATA_LAYERS = [
  {
    icon: ScanLine,
    title: "Imagery",
    description: "Optical & multispectral",
  },
  {
    icon: CloudSun,
    title: "Weather",
    description: "Historical & real-time",
  },
  {
    icon: Layers,
    title: "Ground truth",
    description: "Context at every coordinate",
  },
];

/** @param {Props} props */
export function OrbitHero({
  className = "",
  brand = "Orbit",
  eyebrow = "Now in public beta",
  headline = "The planet,\nas an API",
  subheadline = "Query imagery, weather and ground truth for any coordinate in a single call.",
  primaryLabel = "Track application",
  primaryHref = "/track",
  onPrimaryClick,
  secondaryLabel = "File a complaint",
  secondaryHref = "/complaint",
  onSecondaryClick,
  initialLatitude = 40.7128,
  initialLongitude = -74.006,
} = {}) {
  const reactId = React.useId();
  const id = `orbit-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [coordinate, setCoordinate] = React.useState(() => ({
    latitude: clamp(
      Number.isFinite(initialLatitude) ? initialLatitude : 40.7128,
      -90,
      90,
    ),
    longitude: Number.isFinite(initialLongitude)
      ? ((((initialLongitude + 180) % 360) + 360) % 360) - 180
      : -74.006,
  }));
  /** @type {["idle" | "copied" | "error", Function]} */
  const [copyStatus, setCopyStatus] = React.useState("idle");
  const copyTimer = React.useRef(null);
  const mountedRef = React.useRef(true);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    };
  }, []);

  React.useEffect(() => {
    setCopyStatus("idle");
  }, [coordinate]);

  const latitude = coordinate.latitude.toFixed(4);
  const longitude = coordinate.longitude.toFixed(4);
  const request = `GET /v1/query?lat=${latitude}&lon=${longitude}&layers=imagery,weather,ground_truth`;

  async function handleCopy() {
    const copied = await copyText(request);
    if (!mountedRef.current) return;
    setCopyStatus(copied ? "copied" : "error");
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopyStatus("idle"), 2200);
  }

  const focusClasses =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  return (
    <section
      id={id}
      aria-labelledby={`${id}-headline`}
      className={cn(
        " isolate flex min-h-[calc(100svh-4rem)] w-full flex-col overflow-hidden bg-background font-sans text-foreground",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-35"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--color-border) 1px, transparent 1px), linear-gradient(to bottom, var(--color-border) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage:
            "radial-gradient(ellipse at 72% 42%, var(--color-background) 0%, transparent 67%)",
        }}
      />

      <div className="relative mx-auto grid w-full max-w-[1440px] flex-1 items-center gap-8 px-6 pt-0 pb-6 sm:px-10 sm:pt-4 lg:grid-cols-[1fr_1.08fr] lg:gap-6 lg:px-16 lg:py-4">
        <div className="order-2 min-w-0 lg:order-1 lg:py-6">
         

          <h1
            id={`${id}-headline`}
            className="mt-6 text-[clamp(2.875rem,5.8vw,5.5rem)] leading-[1.035] font-semibold tracking-[-0.065em] whitespace-pre-line text-foreground"
          >
            {headline}
          </h1>

          <p className="mt-6 max-w-[29rem] text-base leading-[1.7] text-muted-foreground sm:text-[17px]">
            {subheadline}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              id={`${id}-track-application`}
              href={primaryHref}
              onClick={(e) => {
                if (onPrimaryClick) {
                  e.preventDefault();
                  onPrimaryClick(e);
                }
              }}
              className={cn(
                "inline-flex h-11 items-center justify-center gap-3 rounded-md bg-white px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 motion-reduce:transition-none",
                focusClasses,
              )}
            >
              {primaryLabel}
              <ArrowRight aria-hidden="true" className="size-4" />
            </a>
            <a
              id={`${id}-file-complaint`}
              href={secondaryHref}
              onClick={(e)=>{if (onSecondaryClick){e.preventDefault();onSecondaryClick(e)}}}
              className={cn(
                "inline-flex h-11 items-center justify-center gap-2 rounded-md border border-border bg-white px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted motion-reduce:transition-none",
                focusClasses,
              )}
            >
              {secondaryLabel}
              <ArrowUpRight
                aria-hidden="true"
                className="size-3.5 text-muted-foreground"
              />
            </a>
          </div>

         
          <span role="status" className="sr-only">
            {copyStatus === "copied"
              ? "API request copied to clipboard."
              : copyStatus === "error"
                ? "Clipboard access is unavailable. You can select the request text instead."
                : ""}
          </span>
        </div>

        <div className="order-1 min-w-0 lg:order-2">
          <Globe
            id={id}
            coordinate={coordinate}
            onCoordinateChange={setCoordinate}
          />
        </div>
      </div>

    </section>
  );
}

export default OrbitHero;
