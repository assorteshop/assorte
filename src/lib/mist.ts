// «Аромат»: amber mist rising from the bottle for a few seconds, drawn on a canvas over the photo.

type Puff = { x: number; y: number; vx: number; vy: number; r: number; life: number };

export function createMist(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 128;
  const s = sprite.getContext("2d");
  if (s) {
    const g = s.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,206,140,.22)");
    g.addColorStop(0.5, "rgba(255,180,105,.075)");
    g.addColorStop(1, "rgba(255,170,90,0)");
    s.fillStyle = g;
    s.fillRect(0, 0, 128, 128);
  }

  let puffs: Puff[] = [];
  let frame = 0;
  let until = 0;
  let from = { x: 0, y: 0 };

  const draw = (now: number) => {
    if (!ctx) return;
    const { width, height } = canvas;
    const u = Math.max(width, height) / 1500;
    if (now < until && puffs.length < 110 && Math.random() < 0.55) {
      const a = -Math.PI / 2 + (Math.random() - 0.4) * 1.9;
      const v = (0.9 + Math.random() * 2.3) * u;
      puffs.push({ x: from.x * width, y: from.y * height, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (14 + Math.random() * 18) * u, life: 1 });
    }
    ctx.clearRect(0, 0, width, height);
    puffs = puffs.filter((p) => (p.life -= 0.0045) > 0);
    for (const p of puffs) {
      p.x += p.vx + Math.sin(now / 900 + p.r / 40) * 0.5 * u;
      p.y += p.vy;
      p.vx *= 0.992;
      p.vy *= 0.992;
      p.r += 0.75 * u;
      ctx.globalAlpha = Math.min(1, p.life * 1.1) * Math.min(1, (1 - p.life) * 6);
      ctx.drawImage(sprite, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
    frame = puffs.length || now < until ? requestAnimationFrame(draw) : 0;
  };

  return {
    /** `nozzle`: where the mist starts, as a share of the photo's width and height. */
    spray(nozzle: { x: number; y: number }) {
      const box = canvas.getBoundingClientRect();
      const k = Math.min(1, 1600 / box.width);
      canvas.width = box.width * k;
      canvas.height = box.height * k;
      from = nozzle;
      until = performance.now() + 9000;
      if (!frame) frame = requestAnimationFrame(draw);
    },
    stop() {
      until = 0;
    },
    dispose() {
      cancelAnimationFrame(frame);
      frame = 0;
      puffs = [];
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    },
  };
}
export type Mist = ReturnType<typeof createMist>;
