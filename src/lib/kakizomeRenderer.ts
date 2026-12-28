import { INK_OPTIONS, PAPER_OPTIONS } from '../data/kakizomeData';
import { KakizomeConfig } from '../types';

export const KAKIZOME_WIDTH = 900;
export const KAKIZOME_HEIGHT = 1280;

interface InkFleck {
  x: number;
  y: number;
  r: number;
  alpha: number;
  revealAt: number;
}

interface GlyphNode {
  char: string;
  x: number;
  y: number;
  fontSize: number;
  rot: number;
  scaleX: number;
  scaleY: number;
  alpha: number;
  jitterX2: number;
  jitterY2: number;
  flecks: InkFleck[];
  // Offscreen rendered single glyph for fast masked brush sweep
  sprite: HTMLCanvasElement;
  spriteSize: number;
}

interface SigNode {
  char: string;
  x: number;
  y: number;
  fontSize: number;
  rot: number;
}

interface SealVoid {
  x: number;
  y: number;
  w: number;
  h: number;
  alpha: number;
}

export interface KakizomeScene {
  config: KakizomeConfig;
  inkColor: string;
  paperCanvas: HTMLCanvasElement;
  glyphs: GlyphNode[];
  sigChars: SigNode[];
  seal: {
    enabled: boolean;
    x: number;
    y: number;
    size: number;
    text: string;
    rot: number;
    voids: SealVoid[];
  };
}

function createRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function drawPaperTexture(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  paperId: KakizomeConfig['paper'],
  rng: () => number
) {
  const paper = PAPER_OPTIONS.find((p) => p.id === paperId) ?? PAPER_OPTIONS[0];
  ctx.fillStyle = paper.bg;
  ctx.fillRect(0, 0, width, height);

  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.48,
    width * 0.18,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.72
  );
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
  grad.addColorStop(1, 'rgba(130, 110, 82, 0.09)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 190; i++) {
    const x = rng() * width;
    const y = rng() * height;
    const len = 10 + rng() * 28;
    const angle = rng() * Math.PI * 2;
    const alpha = 0.03 + rng() * 0.055;
    ctx.strokeStyle =
      rng() > 0.45
        ? `rgba(180, 165, 140, ${alpha})`
        : `rgba(255, 255, 255, ${alpha * 1.4})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.cos(angle + 0.3) * len * 0.5,
      y + Math.sin(angle + 0.3) * len * 0.5,
      x + Math.cos(angle) * len,
      y + Math.sin(angle) * len
    );
    ctx.stroke();
  }
  ctx.restore();

  if (paperId === 'kinpaku') {
    ctx.save();
    for (let i = 0; i < 65; i++) {
      const x = rng() * width;
      const y = rng() * height;
      const r = 1.2 + rng() * 6.5;
      const alpha = 0.1 + rng() * 0.22;
      ctx.fillStyle = `rgba(184, 142, 48, ${alpha})`;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rng() * Math.PI);
      if (rng() > 0.55) {
        ctx.fillRect(-r / 2, -r / 2, r * (0.8 + rng() * 0.6), r * (0.7 + rng() * 0.5));
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  if (paperId === 'suminagashi') {
    ctx.save();
    for (let i = 0; i < 16; i++) {
      const baseY = (i / 16) * height + rng() * 45;
      ctx.strokeStyle = `rgba(60, 62, 66, ${0.03 + rng() * 0.045})`;
      ctx.lineWidth = 4 + rng() * 14;
      ctx.beginPath();
      ctx.moveTo(-20, baseY);
      const amp = 10 + rng() * 24;
      const phase = rng() * Math.PI * 2;
      for (let x = 0; x <= width + 20; x += 40) {
        ctx.lineTo(x, baseY + Math.sin(x * 0.008 + phase) * amp);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawHanshiGrid(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.save();
  ctx.strokeStyle = 'rgba(153, 27, 27, 0.16)';
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 1.5;

  const mx = width * 0.1;
  const my = height * 0.07;
  ctx.strokeRect(mx, my, width - mx * 2, height - my * 2);

  ctx.beginPath();
  ctx.moveTo(width / 2, my);
  ctx.lineTo(width / 2, height - my);
  ctx.moveTo(mx, height / 2);
  ctx.lineTo(width - mx, height / 2);
  ctx.stroke();
  ctx.restore();
}

function drawDecorativeFrame(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.save();
  ctx.strokeStyle = 'rgba(28, 25, 23, 0.18)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, width - 36, height - 36);
  ctx.strokeStyle = 'rgba(153, 27, 27, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(25, 25, width - 50, height - 50);
  ctx.restore();
}

function buildGlyphSprite(
  char: string,
  fontSize: number,
  inkColor: string,
  baseAlpha: number,
  jx2: number,
  jy2: number
): { canvas: HTMLCanvasElement; size: number } {
  const spriteSize = Math.ceil(fontSize * 1.45);
  const c = document.createElement('canvas');
  c.width = spriteSize;
  c.height = spriteSize;
  const ctx = c.getContext('2d');
  if (!ctx) return { canvas: c, size: spriteSize };

  ctx.translate(spriteSize / 2, spriteSize / 2);
  ctx.font = `400 ${Math.round(fontSize)}px "Yuji Syuku", "Shippori Mincho", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = inkColor;

  // Soft ink bleed halo (にじみ)
  ctx.globalAlpha = baseAlpha * 0.14;
  ctx.fillText(char, 0, 0);
  ctx.fillText(char, 1.5, 1.2);

  // Primary brush stroke
  ctx.globalAlpha = baseAlpha;
  ctx.fillText(char, 0, 0);

  // Double-press organic thickness
  ctx.globalAlpha = baseAlpha * 0.25;
  ctx.fillText(char, jx2, jy2);

  return { canvas: c, size: spriteSize };
}

export function buildKakizomeScene(config: KakizomeConfig): KakizomeScene {
  const width = KAKIZOME_WIDTH;
  const height = KAKIZOME_HEIGHT;
  const rng = createRng(config.seed);
  const inkOption = INK_OPTIONS.find((i) => i.id === config.ink) ?? INK_OPTIONS[0];
  const phrase = config.phrase.trim() || '初日の出';
  const chars = Array.from(phrase).slice(0, 12);

  // Offscreen cached paper canvas
  const paperCanvas = document.createElement('canvas');
  paperCanvas.width = width;
  paperCanvas.height = height;
  const pCtx = paperCanvas.getContext('2d');
  if (pCtx) {
    drawPaperTexture(pCtx, width, height, config.paper, rng);
    if (config.showGrid) drawHanshiGrid(pCtx, width, height);
    if (config.showFrame) drawDecorativeFrame(pCtx, width, height);
  }

  // Main vertical glyph layout
  const useTwoColumns = chars.length > 6;
  const colCount = useTwoColumns ? 2 : 1;
  const firstColCount = useTwoColumns ? Math.ceil(chars.length / 2) : chars.length;

  const topPadding = 125;
  const bottomPadding = 125;
  const usableHeight = height - topPadding - bottomPadding;

  let fontSize: number;
  if (!useTwoColumns) {
    if (chars.length <= 2) fontSize = 310;
    else if (chars.length === 3) fontSize = 250;
    else if (chars.length === 4) fontSize = 205;
    else if (chars.length === 5) fontSize = 170;
    else fontSize = 148;
  } else {
    fontSize = Math.min(185, Math.floor(usableHeight / firstColCount) * 0.88);
  }

  const colSpacing = useTwoColumns ? Math.max(fontSize * 1.32, 235) : 0;
  const mainCenterX = config.subText.trim() || config.showSeal ? width * 0.54 : width * 0.5;

  const glyphs: GlyphNode[] = [];

  for (let col = 0; col < colCount; col++) {
    const startIdx = col === 0 ? 0 : firstColCount;
    const endIdx = col === 0 ? firstColCount : chars.length;
    const colChars = chars.slice(startIdx, endIdx);
    const colX = useTwoColumns
      ? mainCenterX + (col === 0 ? colSpacing * 0.5 : -colSpacing * 0.5)
      : mainCenterX;

    const totalColHeight = colChars.length * fontSize * 1.08;
    const startY = Math.max(
      topPadding + fontSize * 0.52,
      (height - totalColHeight) / 2 + fontSize * 0.52
    );
    const stepY =
      colChars.length > 1
        ? Math.min(fontSize * 1.12, (usableHeight - fontSize * 0.4) / (colChars.length - 1))
        : 0;

    colChars.forEach((ch, idx) => {
      const cy = colChars.length === 1 ? height * 0.47 : startY + idx * stepY;
      const jitterX = (rng() - 0.5) * 14;
      const jitterY = (rng() - 0.5) * 8;
      const jitterRot = (rng() - 0.5) * 0.055;
      const jitterScale = 0.96 + rng() * 0.09;
      const scaleY = jitterScale * (0.98 + rng() * 0.05);
      const progressInColumn = colChars.length > 1 ? idx / (colChars.length - 1) : 0;
      const baseAlpha = Math.max(
        0.7,
        config.inkDensity - progressInColumn * 0.12 + (rng() - 0.5) * 0.04
      );
      const jx2 = (rng() - 0.5) * 2.2;
      const jy2 = (rng() - 0.5) * 2.2;

      const fleckCount = Math.floor(3 + rng() * 5);
      const flecks: InkFleck[] = [];
      for (let f = 0; f < fleckCount; f++) {
        flecks.push({
          x: colX + jitterX + (rng() - 0.5) * fontSize * 0.88,
          y: cy + jitterY + (rng() - 0.5) * fontSize * 0.88,
          r: 0.9 + rng() * 2.4,
          alpha: (0.08 + rng() * 0.18) * config.inkDensity,
          revealAt: 0.18 + rng() * 0.72,
        });
      }

      const { canvas: sprite, size: spriteSize } = buildGlyphSprite(
        ch,
        fontSize,
        inkOption.color,
        baseAlpha,
        jx2,
        jy2
      );

      glyphs.push({
        char: ch,
        x: colX + jitterX,
        y: cy + jitterY,
        fontSize,
        rot: jitterRot,
        scaleX: jitterScale,
        scaleY,
        alpha: baseAlpha,
        jitterX2: jx2,
        jitterY2: jy2,
        flecks,
        sprite,
        spriteSize,
      });
    });
  }

  // Signature column
  const subChars = Array.from(config.subText.trim()).slice(0, 14);
  const sigX = useTwoColumns ? 105 : 155;
  const sigFontSize = 46;
  const sigStep = 50;
  const sigTotalHeight = subChars.length * sigStep;
  const sealSize = 68;
  const sigBottomAnchor = config.showSeal ? height - 195 : height - 120;
  const sigStartY = Math.max(210, sigBottomAnchor - sigTotalHeight);

  const sigChars: SigNode[] = subChars.map((ch, idx) => ({
    char: ch,
    x: sigX + (rng() - 0.5) * 3,
    y: sigStartY + idx * sigStep,
    fontSize: sigFontSize,
    rot: (rng() - 0.5) * 0.04,
  }));

  // Seal stamp
  const voids: SealVoid[] = [];
  for (let i = 0; i < 26; i++) {
    voids.push({
      x: rng() * sealSize,
      y: rng() * sealSize,
      w: 1 + rng() * 2.5,
      h: 1 + rng() * 2,
      alpha: 0.08 + rng() * 0.16,
    });
  }

  return {
    config,
    inkColor: inkOption.color,
    paperCanvas,
    glyphs,
    sigChars,
    seal: {
      enabled: config.showSeal,
      x: sigX - sealSize / 2,
      y: height - 168,
      size: sealSize,
      text: config.sealText.trim().slice(0, 2) || '寿',
      rot: (rng() - 0.5) * 0.06,
      voids,
    },
  };
}

function drawBrushCursor(
  ctx: CanvasRenderingContext2D,
  tipX: number,
  tipY: number,
  inkColor: string,
  pressure: number
) {
  ctx.save();
  ctx.translate(tipX, tipY);
  // Subtle natural brush angle leaning up-right
  ctx.rotate(-0.46 + Math.sin(tipY * 0.03) * 0.05);

  const liftOffset = (1 - pressure) * -10;
  ctx.translate(0, liftOffset);

  // Soft shadow on paper
  ctx.fillStyle = 'rgba(28, 25, 23, 0.14)';
  ctx.beginPath();
  ctx.ellipse(6, 6, 14 + pressure * 6, 7 + pressure * 3, 0.4, 0, Math.PI * 2);
  ctx.fill();

  // Bristle tuft (穂先)
  ctx.fillStyle = '#EAE2D3';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-13, -18, -11, -48);
  ctx.lineTo(11, -48);
  ctx.quadraticCurveTo(13, -18, 0, 0);
  ctx.closePath();
  ctx.fill();

  // Wet ink gradient on tip
  const tipGrad = ctx.createLinearGradient(0, 0, 0, -42);
  tipGrad.addColorStop(0, inkColor);
  tipGrad.addColorStop(0.55, inkColor);
  tipGrad.addColorStop(1, 'rgba(30,28,26,0)');
  ctx.fillStyle = tipGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-12, -16, -9, -38);
  ctx.lineTo(9, -38);
  ctx.quadraticCurveTo(12, -16, 0, 0);
  ctx.closePath();
  ctx.fill();

  // Dark ferrule collar (口金)
  ctx.fillStyle = '#292524';
  ctx.fillRect(-10.5, -58, 21, 13);

  // Bamboo shaft (竹軸)
  const shaftGrad = ctx.createLinearGradient(-10, 0, 10, 0);
  shaftGrad.addColorStop(0, '#B99867');
  shaftGrad.addColorStop(0.45, '#E4CA99');
  shaftGrad.addColorStop(1, '#9E7D4E');
  ctx.fillStyle = shaftGrad;
  ctx.fillRect(-9.5, -245, 19, 187);

  // Subtle bamboo node rings
  ctx.fillStyle = '#8A6A3E';
  ctx.fillRect(-10, -138, 20, 4);
  ctx.fillRect(-10, -210, 20, 3);

  ctx.restore();
}

function drawPartialGlyph(
  ctx: CanvasRenderingContext2D,
  glyph: GlyphNode,
  localT: number
): { tipX: number; tipY: number } {
  const half = glyph.spriteSize / 2;
  const clamped = Math.max(0, Math.min(1, localT));

  // Draw flecks that have passed threshold
  if (clamped > 0.12) {
    ctx.save();
    for (const f of glyph.flecks) {
      if (clamped >= f.revealAt) {
        const pop = Math.min(1, (clamped - f.revealAt) * 6);
        ctx.fillStyle = '#1C1917';
        ctx.globalAlpha = f.alpha * pop;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Organic zig-zag writing path inside the glyph box (top->bottom, slight side strokes)
  const sweepTop = -half * 0.65;
  const sweepBottom = half * 0.72;
  const revealY = sweepTop + (sweepBottom - sweepTop) * clamped;

  // Brush tip tracks realistic calligraphy stroke wobble
  const waveX = Math.sin(clamped * Math.PI * 5.2) * glyph.fontSize * 0.24;
  const localTipX = glyph.x + waveX;
  const localTipY = glyph.y + revealY * 0.85;

  ctx.save();
  ctx.translate(glyph.x, glyph.y);
  ctx.rotate(glyph.rot);
  ctx.scale(glyph.scaleX, glyph.scaleY);

  if (clamped >= 0.999) {
    ctx.drawImage(glyph.sprite, -half, -half);
  } else if (clamped > 0) {
    ctx.beginPath();
    // Upper completed region + rounded feathered brush sweep leading edge
    ctx.rect(-half, -half, glyph.spriteSize, half + revealY + 12);
    ctx.clip();
    ctx.drawImage(glyph.sprite, -half, -half);
  }

  ctx.restore();

  return { tipX: localTipX, tipY: localTipY };
}

function drawHankoSealAnimated(
  ctx: CanvasRenderingContext2D,
  seal: KakizomeScene['seal'],
  localT: number
) {
  if (!seal.enabled || localT <= 0) return;
  const cx = seal.x + seal.size / 2;
  const cy = seal.y + seal.size / 2;

  // Stamp presses down from scale 1.45 -> 0.96 -> 1.0
  let scale = 1;
  let alpha = 1;
  if (localT < 0.45) {
    const p = easeOutCubic(localT / 0.45);
    scale = 1.48 - 0.52 * p;
    alpha = 0.25 + 0.75 * p;
  } else if (localT < 0.75) {
    const p = (localT - 0.45) / 0.3;
    scale = 0.96 + 0.04 * easeOutCubic(p);
  }

  // Subtle vermilion ripple ring when stamp touches paper
  if (localT >= 0.38 && localT < 0.95) {
    const rp = (localT - 0.38) / 0.57;
    ctx.save();
    ctx.strokeStyle = `rgba(163, 28, 28, ${0.3 * (1 - rp)})`;
    ctx.lineWidth = 3 * (1 - rp * 0.6);
    const pad = rp * 18;
    ctx.strokeRect(
      seal.x - pad,
      seal.y - pad,
      seal.size + pad * 2,
      seal.size + pad * 2
    );
    ctx.restore();
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(seal.rot);
  ctx.scale(scale, scale);
  ctx.translate(-seal.size / 2, -seal.size / 2);
  ctx.globalAlpha = alpha;

  ctx.fillStyle = '#A31C1C';
  ctx.beginPath();
  ctx.roundRect(0, 0, seal.size, seal.size, 4);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 245, 240, 0.65)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(5, 5, seal.size - 10, seal.size - 10);

  ctx.fillStyle = '#FBF6EF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (seal.text.length === 1) {
    ctx.font = `700 ${Math.round(seal.size * 0.64)}px "Yuji Syuku", "Shippori Mincho", serif`;
    ctx.fillText(seal.text, seal.size / 2, seal.size / 2 + 2);
  } else {
    ctx.font = `700 ${Math.round(seal.size * 0.42)}px "Yuji Syuku", "Shippori Mincho", serif`;
    ctx.fillText(seal.text[0], seal.size / 2, seal.size * 0.31);
    ctx.fillText(seal.text[1], seal.size / 2, seal.size * 0.7);
  }

  for (const v of seal.voids) {
    ctx.fillStyle = `rgba(251, 248, 243, ${v.alpha})`;
    ctx.fillRect(v.x, v.y, v.w, v.h);
  }

  ctx.restore();
}

export function renderKakizomeFrame(
  ctx: CanvasRenderingContext2D,
  scene: KakizomeScene,
  progress: number,
  showBrush = true
): void {
  const t = Math.max(0, Math.min(1, progress));
  ctx.clearRect(0, 0, KAKIZOME_WIDTH, KAKIZOME_HEIGHT);
  ctx.drawImage(scene.paperCanvas, 0, 0);

  // Timeline allocation
  const hasSig = scene.sigChars.length > 0;
  const hasSeal = scene.seal.enabled;
  const mainEnd = hasSig || hasSeal ? 0.72 : 0.94;
  const sigStart = mainEnd + 0.02;
  const sigEnd = hasSeal ? 0.88 : 0.96;
  const sealStart = 0.89;
  const sealEnd = 0.97;

  let activeBrushPos: { tipX: number; tipY: number; pressure: number } | null = null;

  // 1. Main characters
  const glyphCount = scene.glyphs.length;
  const perGlyphSpan = mainEnd / Math.max(1, glyphCount);
  // Small pause gap between characters
  const writeRatio = 0.84;

  scene.glyphs.forEach((glyph, idx) => {
    const start = idx * perGlyphSpan;
    const writeEnd = start + perGlyphSpan * writeRatio;
    if (t >= writeEnd) {
      drawPartialGlyph(ctx, glyph, 1);
    } else if (t > start) {
      const localT = (t - start) / Math.max(0.0001, writeEnd - start);
      const pos = drawPartialGlyph(ctx, glyph, easeOutCubic(localT));
      activeBrushPos = {
        tipX: pos.tipX,
        tipY: pos.tipY,
        pressure: 0.7 + Math.sin(localT * Math.PI) * 0.3,
      };
    } else if (
      idx > 0 &&
      t >= start - perGlyphSpan * (1 - writeRatio) &&
      t <= start
    ) {
      // Transition glide from previous glyph to next glyph
      const prev = scene.glyphs[idx - 1];
      const gapT = (t - (start - perGlyphSpan * (1 - writeRatio))) / (perGlyphSpan * (1 - writeRatio));
      activeBrushPos = {
        tipX: prev.x + (glyph.x - prev.x) * easeOutCubic(gapT),
        tipY: prev.y + prev.fontSize * 0.4 + (glyph.y - glyph.fontSize * 0.4 - (prev.y + prev.fontSize * 0.4)) * easeOutCubic(gapT),
        pressure: 0.15,
      };
    }
  });

  // 2. Signature characters
  if (hasSig) {
    const sigSpan = (sigEnd - sigStart) / scene.sigChars.length;
    ctx.save();
    ctx.fillStyle = scene.inkColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    scene.sigChars.forEach((s, idx) => {
      const start = sigStart + idx * sigSpan;
      const end = start + sigSpan * 0.9;
      if (t <= start) return;
      const localT = Math.min(1, (t - start) / Math.max(0.0001, end - start));

      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.font = `400 ${s.fontSize}px "Yuji Syuku", "Shippori Mincho", serif`;
      ctx.globalAlpha = Math.min(0.92, scene.config.inkDensity * 0.92) * (0.25 + 0.75 * localT);
      if (localT < 1) {
        const clipH = s.fontSize * 1.2 * localT;
        ctx.beginPath();
        ctx.rect(-s.fontSize, -s.fontSize * 0.6, s.fontSize * 2, clipH);
        ctx.clip();
      }
      ctx.fillText(s.char, 0, 0);
      ctx.restore();

      if (localT < 1) {
        activeBrushPos = {
          tipX: s.x,
          tipY: s.y - s.fontSize * 0.35 + s.fontSize * 0.7 * localT,
          pressure: 0.65,
        };
      }
    });
    ctx.restore();
  }

  // 3. Vermilion Hanko seal stamp
  if (hasSeal && t >= sealStart) {
    const sealT = Math.min(1, (t - sealStart) / Math.max(0.0001, sealEnd - sealStart));
    drawHankoSealAnimated(ctx, scene.seal, sealT);
  }

  // 4. Animated bamboo brush while writing
  if (showBrush && activeBrushPos && t < 0.96) {
    const pos = activeBrushPos as { tipX: number; tipY: number; pressure: number };
    drawBrushCursor(ctx, pos.tipX, pos.tipY, scene.inkColor, pos.pressure);
  }
}

export function renderKakizomeCanvas(
  canvas: HTMLCanvasElement,
  config: KakizomeConfig
): void {
  if (canvas.width !== KAKIZOME_WIDTH) canvas.width = KAKIZOME_WIDTH;
  if (canvas.height !== KAKIZOME_HEIGHT) canvas.height = KAKIZOME_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const scene = buildKakizomeScene(config);
  renderKakizomeFrame(ctx, scene, 1, false);
}
