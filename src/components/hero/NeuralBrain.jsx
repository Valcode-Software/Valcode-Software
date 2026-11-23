import { useEffect, useRef } from "react";

/*
 * Cerebro de IA "pensando", dibujado en <canvas>.
 * - Neuronas dentro de la silueta de un cerebro (vista lateral) unidas por sinapsis.
 * - Un chip "AI" en el centro que envía señales a la red.
 * - Ondas de actividad que recorren el cerebro y estallidos que encienden regiones.
 * - Las neuronas cercanas al mouse se iluminan.
 * Todo se calcula en un espacio de 1000 x 720 unidades y se escala al tamaño real.
 */
const UW = 1000;
const UH = 720;

// Silueta del cerebro (lóbulo frontal a la izquierda, cerebelo abajo a la derecha)
const OUTLINE = [
  [70, 450], [40, 360], [55, 265], [110, 180], [190, 112], [290, 62], [410, 36], [530, 34],
  [640, 55], [740, 98], [830, 165], [900, 250], [945, 345], [950, 440], [915, 520],
  [930, 580], [890, 640], [800, 660], [720, 630], [670, 650], [655, 710], [600, 712],
  [598, 640], [540, 600], [430, 590], [330, 575], [240, 545], [150, 505],
];

// Chip de IA en el centro del cerebro
const CHIP = { x: 495, y: 315, size: 118 };

const COLORS = ["191,219,254", "147,197,253", "96,165,250", "103,232,249"];
const CYAN = "103,232,249";

const rand = (a, b) => a + Math.random() * (b - a);

function buildPath() {
  // Curva suave pasando por los puntos medios de la silueta
  const p = new Path2D();
  const n = OUTLINE.length;
  const mid = (i) => {
    const [x1, y1] = OUTLINE[i % n];
    const [x2, y2] = OUTLINE[(i + 1) % n];
    return [(x1 + x2) / 2, (y1 + y2) / 2];
  };
  const [sx, sy] = mid(n - 1);
  p.moveTo(sx, sy);
  for (let i = 0; i < n; i++) {
    const [cx, cy] = OUTLINE[i];
    const [mx, my] = mid(i);
    p.quadraticCurveTo(cx, cy, mx, my);
  }
  p.closePath();
  return p;
}

function buildNetwork() {
  const path = buildPath();
  const probe = document.createElement("canvas").getContext("2d");
  const inside = (x, y) => probe.isPointInPath(path, x, y);
  const nearChip = (x, y) => Math.abs(x - CHIP.x) < CHIP.size * 0.85 && Math.abs(y - CHIP.y) < CHIP.size * 0.85;

  const nodes = [];
  const tooClose = (x, y, d) => nodes.some((n) => (n.x - x) ** 2 + (n.y - y) ** 2 < d * d);
  const addNode = (x, y, hub = false) => {
    const color = hub ? COLORS[3] : COLORS[Math.floor(Math.random() * 3)];
    nodes.push({
      x,
      y,
      r: hub ? rand(4.2, 5.6) : rand(1.7, 3),
      hub,
      color,
      phase: rand(0, Math.PI * 2),
      speed: rand(0.6, 1.6),
      glow: 0,
    });
  };

  // Neuronas sobre el contorno (le dan forma nítida)
  const n = OUTLINE.length;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = OUTLINE[i];
    const [x2, y2] = OUTLINE[(i + 1) % n];
    const steps = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 55));
    for (let s = 0; s < steps; s++) {
      const x = x1 + ((x2 - x1) * s) / steps + rand(-6, 6);
      const y = y1 + ((y2 - y1) * s) / steps + rand(-6, 6);
      if (!tooClose(x, y, 30)) addNode(x, y);
    }
  }

  // Neuronas interiores (dejando libre el espacio del chip)
  let attempts = 0;
  while (nodes.length < 200 && attempts < 8000) {
    attempts++;
    const x = rand(30, 960);
    const y = rand(30, 715);
    if (inside(x, y) && !nearChip(x, y) && !tooClose(x, y, 34)) addNode(x, y, Math.random() < 0.09);
  }

  // Sinapsis: cada neurona con sus 3 vecinas más cercanas
  const edgeSet = new Set();
  const edges = [];
  const adj = nodes.map(() => []);
  nodes.forEach((a, i) => {
    const near = nodes
      .map((b, j) => ({ j, d: (a.x - b.x) ** 2 + (a.y - b.y) ** 2 }))
      .filter((o) => o.j !== i && o.d < 110 * 110)
      .sort((p, q) => p.d - q.d)
      .slice(0, 3);
    near.forEach(({ j }) => {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (edgeSet.has(key)) return;
      edgeSet.add(key);
      edges.push([i, j]);
      adj[i].push(j);
      adj[j].push(i);
    });
  });

  // Conexiones del chip: las 12 neuronas más cercanas
  const chipLinks = nodes
    .map((b, j) => ({ j, d: (b.x - CHIP.x) ** 2 + (b.y - CHIP.y) ** 2 }))
    .sort((p, q) => p.d - q.d)
    .slice(0, 12)
    .map((o) => o.j);

  // Polvo de fondo fuera del cerebro
  const dust = Array.from({ length: 40 }, () => ({
    x: rand(-40, UW + 40),
    y: rand(-20, UH + 20),
    r: rand(0.5, 1.3),
    phase: rand(0, Math.PI * 2),
  }));

  return { path, nodes, edges, adj, chipLinks, dust };
}

// Punto donde una línea desde el centro del chip toca su borde
function chipEdgePoint(tx, ty) {
  const dx = tx - CHIP.x;
  const dy = ty - CHIP.y;
  const h = CHIP.size / 2;
  const k = h / Math.max(Math.abs(dx), Math.abs(dy), 1e-6);
  return [CHIP.x + dx * k, CHIP.y + dy * k];
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawGlowDot(ctx, x, y, R) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, R);
  g.addColorStop(0, "rgba(255,255,255,0.95)");
  g.addColorStop(0.4, `rgba(${CYAN},0.6)`);
  g.addColorStop(1, `rgba(${CYAN},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.fill();
}

export default function NeuralBrain({ className = "" }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { path, nodes, edges, adj, chipLinks, dust } = buildNetwork();

    let scale = 1;
    let rafId = 0;
    let visible = true;
    let pulses = []; // señales entre neuronas
    let chipPulses = []; // señales que salen del chip
    let ripples = []; // estallidos regionales
    let lastSpawn = 0;
    let lastChipSpawn = 0;
    let lastRipple = 0;
    let waveStart = 600;
    let chipFlash = 0;
    const pointer = { x: -9999, y: -9999 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      scale = (rect.width / UW) * dpr;
      if (reduceMotion) draw(0);
    };

    const spawnPulse = (from = Math.floor(Math.random() * nodes.length), depth = 0) => {
      const options = adj[from];
      if (!options.length) return;
      const to = options[Math.floor(Math.random() * options.length)];
      pulses.push({ from, to, t: 0, dur: rand(0.45, 0.9), depth });
    };

    const drawChip = (t) => {
      const { x, y, size } = CHIP;
      const h = size / 2;
      const beat = reduceMotion ? 0.5 : 0.5 + 0.5 * Math.sin(t * 2.2);
      const flash = chipFlash;

      // Resplandor
      const R = size * (1.25 + beat * 0.15 + flash * 0.3);
      const halo = ctx.createRadialGradient(x, y, 0, x, y, R);
      halo.addColorStop(0, `rgba(37,99,235,${0.55 + flash * 0.3})`);
      halo.addColorStop(0.5, `rgba(${CYAN},${0.18 + beat * 0.1})`);
      halo.addColorStop(1, `rgba(${CYAN},0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, R, 0, Math.PI * 2);
      ctx.fill();

      // Pines del chip
      ctx.strokeStyle = `rgba(147,197,253,${0.7 + beat * 0.3})`;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      const pins = 4;
      for (let i = 0; i < pins; i++) {
        const o = -h + (size / (pins + 1)) * (i + 1);
        ctx.beginPath();
        ctx.moveTo(x + o, y - h); ctx.lineTo(x + o, y - h - 14);
        ctx.moveTo(x + o, y + h); ctx.lineTo(x + o, y + h + 14);
        ctx.moveTo(x - h, y + o); ctx.lineTo(x - h - 14, y + o);
        ctx.moveTo(x + h, y + o); ctx.lineTo(x + h + 14, y + o);
        ctx.stroke();
      }

      // Cuerpo
      const body = ctx.createLinearGradient(x - h, y - h, x + h, y + h);
      body.addColorStop(0, "#0b1a3a");
      body.addColorStop(1, "#06102a");
      ctx.fillStyle = body;
      roundRect(ctx, x - h, y - h, size, size, 16);
      ctx.fill();

      const border = ctx.createLinearGradient(x - h, y - h, x + h, y + h);
      border.addColorStop(0, `rgb(${CYAN})`);
      border.addColorStop(1, "#3b82f6");
      ctx.strokeStyle = border;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Marco interior
      ctx.strokeStyle = `rgba(147,197,253,${0.25 + beat * 0.2})`;
      ctx.lineWidth = 1.5;
      roundRect(ctx, x - h + 12, y - h + 12, size - 24, size - 24, 10);
      ctx.stroke();

      // Texto "AI"
      ctx.save();
      ctx.font = "800 46px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = `rgba(${CYAN},0.9)`;
      ctx.shadowBlur = 14 + beat * 10 + flash * 14;
      ctx.fillStyle = "#ffffff";
      ctx.fillText("AI", x, y + 2);
      ctx.restore();
    };

    const draw = (time) => {
      const t = time / 1000;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Leve "respiración"
      const breathe = reduceMotion ? 1 : 1 + Math.sin(t * 0.8) * 0.008;
      ctx.setTransform(scale * breathe, 0, 0, scale * breathe, (canvas.width * (1 - breathe)) / 2, (canvas.height * (1 - breathe)) / 2);

      // Polvo
      dust.forEach((d) => {
        const a = 0.15 + 0.15 * Math.sin(t * 0.7 + d.phase);
        ctx.fillStyle = `rgba(191,219,254,${a})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // --- Actividad cerebral ---
      // Onda que recorre el cerebro de adelante hacia atrás cada ~5 s
      let waveX = -9999;
      if (!reduceMotion) {
        const elapsed = (time - waveStart) / 1000;
        if (elapsed > 5) waveStart = time;
        if (elapsed >= 0 && elapsed <= 2.4) waveX = -80 + (elapsed / 2.4) * 1160;
      }

      // Estallidos regionales
      if (!reduceMotion && time - lastRipple > 1100) {
        const n = nodes[Math.floor(Math.random() * nodes.length)];
        ripples.push({ x: n.x, y: n.y, start: time });
        lastRipple = time;
      }
      ripples = ripples.filter((r) => time - r.start < 1100);

      // Brillo objetivo de cada neurona (mouse, onda, estallidos)
      nodes.forEach((n) => {
        let target = 0;
        const dm = Math.hypot(n.x - pointer.x, n.y - pointer.y);
        if (dm < 140) target = 1 - dm / 140;
        const dw = Math.abs(n.x - waveX);
        if (dw < 70) target = Math.max(target, (1 - dw / 70) * 0.9);
        ripples.forEach((r) => {
          const radius = ((time - r.start) / 1100) * 130;
          const dr = Math.abs(Math.hypot(n.x - r.x, n.y - r.y) - radius);
          if (dr < 20) target = Math.max(target, 1 - dr / 20);
        });
        n.glow += (target - n.glow) * (target > n.glow ? 0.35 : 0.08);
      });

      // Banda luminosa de la onda (recortada a la silueta)
      if (waveX > -80) {
        ctx.save();
        ctx.clip(path);
        const band = ctx.createLinearGradient(waveX - 90, 0, waveX + 90, 0);
        band.addColorStop(0, `rgba(${CYAN},0)`);
        band.addColorStop(0.5, `rgba(${CYAN},0.12)`);
        band.addColorStop(1, `rgba(${CYAN},0)`);
        ctx.fillStyle = band;
        ctx.fillRect(waveX - 90, 0, 180, UH);
        ctx.restore();
      }

      // Anillos de los estallidos
      ripples.forEach((r) => {
        const p = (time - r.start) / 1100;
        ctx.strokeStyle = `rgba(${CYAN},${0.5 * (1 - p)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(r.x, r.y, p * 130, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Sinapsis
      ctx.lineWidth = 1.4;
      edges.forEach(([i, j]) => {
        const a = nodes[i];
        const b = nodes[j];
        const lit = Math.max(a.glow, b.glow);
        ctx.strokeStyle = lit > 0.25 ? `rgba(${CYAN},${0.3 + lit * 0.55})` : `rgba(125,180,255,${0.32 + lit * 0.4})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      });

      // Buses del chip hacia la red (líneas tipo circuito)
      ctx.lineWidth = 1.6;
      chipLinks.forEach((j) => {
        const n = nodes[j];
        const [sx, sy] = chipEdgePoint(n.x, n.y);
        ctx.strokeStyle = `rgba(96,165,250,${0.45 + n.glow * 0.5})`;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(n.x, n.y);
        ctx.stroke();
      });

      if (!reduceMotion) {
        const dt = 1 / 60;

        // Señales que salen del chip
        if (time - lastChipSpawn > 380) {
          chipPulses.push({ to: chipLinks[Math.floor(Math.random() * chipLinks.length)], t: 0, dur: rand(0.35, 0.6) });
          lastChipSpawn = time;
          chipFlash = 1;
        }
        chipFlash *= 0.92;
        chipPulses = chipPulses.filter((p) => {
          p.t += dt / p.dur;
          const n = nodes[p.to];
          if (p.t >= 1) {
            n.glow = 1;
            spawnPulse(p.to, 0);
            return false;
          }
          const [sx, sy] = chipEdgePoint(n.x, n.y);
          drawGlowDot(ctx, sx + (n.x - sx) * p.t, sy + (n.y - sy) * p.t, 11);
          return true;
        });

        // Señales entre neuronas (se propagan en cadena)
        if (time - lastSpawn > 110 && pulses.length < 60) {
          spawnPulse();
          lastSpawn = time;
        }
        pulses = pulses.filter((p) => {
          p.t += dt / p.dur;
          const a = nodes[p.from];
          const b = nodes[p.to];
          if (p.t >= 1) {
            b.glow = Math.min(1, b.glow + 0.6);
            if (p.depth < 5 && Math.random() < 0.6) spawnPulse(p.to, p.depth + 1);
            return false;
          }
          const x = a.x + (b.x - a.x) * p.t;
          const y = a.y + (b.y - a.y) * p.t;
          const tail = Math.max(0, p.t - 0.3);
          ctx.strokeStyle = `rgba(${CYAN},0.6)`;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(a.x + (b.x - a.x) * tail, a.y + (b.y - a.y) * tail);
          ctx.lineTo(x, y);
          ctx.stroke();
          drawGlowDot(ctx, x, y, 10);
          return true;
        });
      }

      // Neuronas
      nodes.forEach((n) => {
        const twinkle = reduceMotion ? 1 : 0.78 + 0.22 * Math.sin(t * n.speed + n.phase);
        const alpha = Math.min(1, twinkle + n.glow * 0.6);
        if (n.hub || n.glow > 0.15) {
          const R = (n.hub ? 30 : 14) * (1 + n.glow * 0.9);
          const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, R);
          g.addColorStop(0, `rgba(${n.glow > 0.3 ? CYAN : n.color},${0.65 * alpha})`);
          g.addColorStop(1, `rgba(${n.color},0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(n.x, n.y, R, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = `rgba(${n.glow > 0.3 ? "255,255,255" : n.color},${alpha})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * (1 + n.glow * 0.7), 0, Math.PI * 2);
        ctx.fill();
      });

      // Chip encima de todo
      drawChip(t);
    };

    const loop = (time) => {
      if (visible) draw(time);
      rafId = requestAnimationFrame(loop);
    };

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * UW;
      pointer.y = ((e.clientY - rect.top) / rect.height) * UH;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(canvas);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    resize();
    if (!reduceMotion) rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block aspect-[25/18] w-full ${className}`}
    />
  );
}
