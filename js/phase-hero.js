/**
 * Interactive Phase-Plane Hero Canvas
 * ---------------------------------------------------------------------------
 * Renders a genuine 2D nonlinear dynamical system (perturbed Van der Pol /
 * Duffing-inspired planar flow) with subtle vector arrows, RK4-integrated
 * orbits, and drifting phase tracers that gently respond to pointer motion.
 * Respects prefers-reduced-motion and pauses when scrolled offscreen.
 */

export function initPhaseHero(canvas, container) {
  if (!canvas || !container) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = reducedMotionQuery.matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let isVisible = true;
  let phaseTime = 0;

  // Normalized pointer coordinates in phase space [-3, 3]
  const pointer = {
    active: false,
    x: 0.9,
    y: 0.1,
    targetX: 0.9,
    targetY: 0.1,
    strength: 0,
    targetStrength: 0
  };

  // Phase-space bounding box
  const DOMAIN = { xMin: -3.4, xMax: 3.4, yMin: -2.15, yMax: 2.15 };

  function toScreen(x, y) {
    const sx = ((x - DOMAIN.xMin) / (DOMAIN.xMax - DOMAIN.xMin)) * width;
    const sy = ((DOMAIN.yMax - y) / (DOMAIN.yMax - DOMAIN.yMin)) * height;
    return [sx, sy];
  }

  function toPhase(sx, sy) {
    const x = DOMAIN.xMin + (sx / Math.max(1, width)) * (DOMAIN.xMax - DOMAIN.xMin);
    const y = DOMAIN.yMax - (sy / Math.max(1, height)) * (DOMAIN.yMax - DOMAIN.yMin);
    return [x, y];
  }

  // Planar autonomous system + gentle smooth pointer swirl perturbation
  function field(x, y, t) {
    // Shift origin slightly toward the right (portrait side) for balanced composition
    const u = x - 0.85;
    const v = y + 0.05;
    const mu = 0.62 + 0.08 * Math.sin(t * 0.25);

    // Van der Pol-like limit cycle blended with gentle harmonic outer flow
    let dx = v;
    let dy = mu * (1 - u * u) * v - u;

    // Gentle local rotational perturbation near pointer
    if (pointer.strength > 0.005) {
      const px = x - pointer.x;
      const py = y - pointer.y;
      const r2 = px * px + py * py + 0.55;
      const influence = (pointer.strength * 0.68) / r2;
      dx += -py * influence;
      dy += px * influence;
    }

    return [dx, dy];
  }

  function rk4Step(x, y, h, t) {
    const [k1x, k1y] = field(x, y, t);
    const [k2x, k2y] = field(x + 0.5 * h * k1x, y + 0.5 * h * k1y, t);
    const [k3x, k3y] = field(x + 0.5 * h * k2x, y + 0.5 * h * k2y, t);
    const [k4x, k4y] = field(x + h * k3x, y + h * k3y, t);
    return [
      x + (h / 6) * (k1x + 2 * k2x + 2 * k3x + k4x),
      y + (h / 6) * (k1y + 2 * k2y + 2 * k3y + k4y)
    ];
  }

  // Static seed curves around the attractor + saddle exterior
  const ORBIT_SEEDS = [
    { x: 1.15, y: 0.0, steps: 220, h: 0.045, gold: false },
    { x: 1.85, y: 0.25, steps: 230, h: 0.045, gold: false },
    { x: 2.65, y: -0.2, steps: 210, h: 0.045, gold: true },
    { x: 0.95, y: 0.9, steps: 220, h: 0.045, gold: false },
    { x: -1.1, y: 1.3, steps: 190, h: 0.045, gold: false },
    { x: -1.7, y: -1.1, steps: 190, h: 0.045, gold: true }
  ];

  // Drifting particles tracing real RK4 trajectories
  const PARTICLES = Array.from({ length: 22 }, (_, i) => {
    const angle = (i / 22) * Math.PI * 2;
    const radius = 0.55 + (i % 5) * 0.45;
    return {
      x: 0.85 + Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      age: Math.random() * 240,
      life: 180 + Math.random() * 140,
      gold: i % 4 === 0,
      trail: []
    };
  });

  function resetParticle(p) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 0.35 + Math.random() * 2.4;
    p.x = 0.85 + Math.cos(angle) * radius;
    p.y = Math.sin(angle) * radius * 0.8;
    p.age = 0;
    p.life = 170 + Math.random() * 150;
    p.trail = [];
  }

  function resize() {
    const rect = container.getBoundingClientRect();
    width = Math.max(300, Math.floor(rect.width));
    height = Math.max(300, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reducedMotion) {
      drawFrame(false);
    }
  }

  function drawVectorField() {
    const cols = width < 640 ? 15 : 24;
    const rows = width < 640 ? 10 : 14;
    const segLen = width < 640 ? 9 : 12;

    ctx.lineWidth = 1;
    ctx.lineCap = 'round';

    for (let i = 0; i <= cols; i++) {
      for (let j = 0; j <= rows; j++) {
        const x = DOMAIN.xMin + ((i + 0.5) / (cols + 1)) * (DOMAIN.xMax - DOMAIN.xMin);
        const y = DOMAIN.yMin + ((j + 0.5) / (rows + 1)) * (DOMAIN.yMax - DOMAIN.yMin);
        const [dx, dy] = field(x, y, phaseTime);
        const mag = Math.hypot(dx, dy) || 1;
        const ux = dx / mag;
        const uy = -dy / mag; // canvas y points downward

        const [sx, sy] = toScreen(x, y);
        const ex = sx + ux * segLen;
        const ey = sy + uy * segLen;

        // Subtle brightness boost near pointer
        let alpha = 0.13;
        if (pointer.strength > 0.01) {
          const dist = Math.hypot(x - pointer.x, y - pointer.y);
          alpha += Math.max(0, 1 - dist / 1.9) * 0.14 * pointer.strength;
        }

        ctx.strokeStyle = `rgba(125, 211, 252, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(sx - ux * (segLen * 0.35), sy - uy * (segLen * 0.35));
        ctx.lineTo(ex, ey);
        ctx.stroke();

        // Tiny directional dot at tip
        ctx.fillStyle = `rgba(148, 163, 184, ${(alpha * 1.15).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ex, ey, 1.05, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawOrbits() {
    for (const seed of ORBIT_SEEDS) {
      let x = seed.x;
      let y = seed.y;
      ctx.beginPath();
      const [sx0, sy0] = toScreen(x, y);
      ctx.moveTo(sx0, sy0);

      for (let k = 0; k < seed.steps; k++) {
        [x, y] = rk4Step(x, y, seed.h, phaseTime);
        if (x < DOMAIN.xMin - 1 || x > DOMAIN.xMax + 1 || y < DOMAIN.yMin - 1 || y > DOMAIN.yMax + 1) {
          break;
        }
        const [sx, sy] = toScreen(x, y);
        ctx.lineTo(sx, sy);
      }

      ctx.strokeStyle = seed.gold
        ? 'rgba(234, 179, 8, 0.13)'
        : 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }
  }

  function drawParticles(advance) {
    for (const p of PARTICLES) {
      if (advance) {
        p.age += 1;
        const [nx, ny] = rk4Step(p.x, p.y, 0.024, phaseTime);
        p.x = nx;
        p.y = ny;
        p.trail.push([nx, ny]);
        if (p.trail.length > 26) p.trail.shift();

        if (
          p.age > p.life ||
          p.x < DOMAIN.xMin - 0.8 ||
          p.x > DOMAIN.xMax + 0.8 ||
          p.y < DOMAIN.yMin - 0.8 ||
          p.y > DOMAIN.yMax + 0.8
        ) {
          resetParticle(p);
          continue;
        }
      }

      if (p.trail.length < 2) continue;

      const fade = Math.sin((p.age / p.life) * Math.PI);
      const baseAlpha = Math.max(0, Math.min(1, fade)) * 0.42;

      ctx.beginPath();
      for (let i = 0; i < p.trail.length; i++) {
        const [sx, sy] = toScreen(p.trail[i][0], p.trail[i][1]);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = p.gold
        ? `rgba(250, 204, 21, ${(baseAlpha * 0.85).toFixed(3)})`
        : `rgba(56, 189, 248, ${baseAlpha.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      const head = p.trail[p.trail.length - 1];
      const [hx, hy] = toScreen(head[0], head[1]);
      ctx.fillStyle = p.gold
        ? `rgba(250, 204, 21, ${(baseAlpha * 1.4).toFixed(3)})`
        : `rgba(125, 211, 252, ${(baseAlpha * 1.5).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(hx, hy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawFrame(advance) {
    ctx.clearRect(0, 0, width, height);

    // Smoothly interpolate pointer state
    pointer.x += (pointer.targetX - pointer.x) * 0.08;
    pointer.y += (pointer.targetY - pointer.y) * 0.08;
    pointer.strength += (pointer.targetStrength - pointer.strength) * 0.07;

    drawVectorField();
    drawOrbits();
    if (!reducedMotion) {
      drawParticles(advance);
    }
  }

  function tick() {
    if (!isVisible || reducedMotion) {
      rafId = null;
      return;
    }
    phaseTime += 0.016;
    drawFrame(true);
    rafId = window.requestAnimationFrame(tick);
  }

  function start() {
    if (reducedMotion) {
      drawFrame(false);
      return;
    }
    if (rafId === null && isVisible) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function stop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  // Pointer interaction on hero container
  container.addEventListener('pointermove', (ev) => {
    if (reducedMotion) return;
    const rect = container.getBoundingClientRect();
    const [px, py] = toPhase(ev.clientX - rect.left, ev.clientY - rect.top);
    pointer.targetX = px;
    pointer.targetY = py;
    pointer.targetStrength = 1;
  });

  container.addEventListener('pointerleave', () => {
    pointer.targetStrength = 0;
  });

  // Pause animation when hero is offscreen
  if (typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) start();
        else stop();
      },
      { threshold: 0.02 }
    );
    io.observe(container);
  }

  // Respect dynamic changes to prefers-reduced-motion
  reducedMotionQuery.addEventListener?.('change', (ev) => {
    reducedMotion = ev.matches;
    if (reducedMotion) {
      stop();
      drawFrame(false);
    } else {
      start();
    }
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 100);
  });

  resize();
  start();
}
