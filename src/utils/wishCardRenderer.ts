import { AgeResult, Lang } from '../types';
import { formatDisplayDate, formatNumber, t4, toLocalDigits } from './i18n';

export type WishCardTemplateId =
  | 'celebration'
  | 'floral_cream'
  | 'navy_modern'
  | 'rose_romantic'
  | 'pastel_kids'
  | 'emerald_heritage'
  | 'royal_gold'
  | 'aurora_glass';

export type CardOccasionId = 'birthday' | 'anniversary' | 'baby' | 'wishes' | 'congrats';

export interface CardOccasionMeta {
  id: CardOccasionId;
  labelBn: string;
  labelEn: string;
  labelHi: string;
  labelEs: string;
  headlineBn: string;
  headlineEn: string;
  headlineHi: string;
  headlineEs: string;
  storyHeadlineBn: string;
  storyHeadlineEn: string;
  storyHeadlineHi: string;
  storyHeadlineEs: string;
}

export const CARD_OCCASIONS: CardOccasionMeta[] = [
  {
    id: 'birthday',
    labelBn: 'জন্মদিন',
    labelEn: 'Birthday',
    labelHi: 'जन्मदिन',
    labelEs: 'Cumpleaños',
    headlineBn: 'শুভ জন্মদিন!',
    headlineEn: 'HAPPY BIRTHDAY',
    headlineHi: 'जन्मदिन मुबारक!',
    headlineEs: '¡FELIZ CUMPLEAÑOS!',
    storyHeadlineBn: 'শুভ জন্মদিন ও মাইলস্টোন',
    storyHeadlineEn: 'BIRTHDAY MILESTONE',
    storyHeadlineHi: 'जन्मदिन माइलस्टोन',
    storyHeadlineEs: 'HITO DE CUMPLEAÑOS',
  },
  {
    id: 'anniversary',
    labelBn: 'বার্ষিকী',
    labelEn: 'Anniversary',
    labelHi: 'वर्षगांठ',
    labelEs: 'Aniversario',
    headlineBn: 'শুভ বিবাহবার্ষিকী!',
    headlineEn: 'HAPPY ANNIVERSARY',
    headlineHi: 'शुभ वर्षगांठ!',
    headlineEs: '¡FELIZ ANIVERSARIO!',
    storyHeadlineBn: 'শুভ বিবাহবার্ষিকী',
    storyHeadlineEn: 'ANNIVERSARY CELEBRATION',
    storyHeadlineHi: 'वर्षगांठ उत्सव',
    storyHeadlineEs: 'CELEBRACIÓN DE ANIVERSARIO',
  },
  {
    id: 'baby',
    labelBn: 'নতুন শিশু',
    labelEn: 'New Baby',
    labelHi: 'नन्हा शिशु',
    labelEs: 'Bebé',
    headlineBn: 'আশীর্বাদ ও ভালোবাসা!',
    headlineEn: 'WELCOME LITTLE STAR',
    headlineHi: 'स्वागत है नन्हे सितारे!',
    headlineEs: '¡BIENVENIDA ESTRELLITA!',
    storyHeadlineBn: 'ছোট্ট সোনামণির জন্য দোয়া',
    storyHeadlineEn: 'LITTLE STAR MILESTONE',
    storyHeadlineHi: 'नन्हे सितारे का माइलस्टोन',
    storyHeadlineEs: 'HITO DEL BEBÉ',
  },
  {
    id: 'wishes',
    labelBn: 'শুভকামনা',
    labelEn: 'Best Wishes',
    labelHi: 'शुभकामनाएँ',
    labelEs: 'Buenos deseos',
    headlineBn: 'আন্তরিক শুভেচ্ছা!',
    headlineEn: 'WARMEST WISHES',
    headlineHi: 'हार्दिक शुभकामनाएँ!',
    headlineEs: 'CON TODO CARIÑO',
    storyHeadlineBn: 'ভালোবাসা ও শুভকামনা',
    storyHeadlineEn: 'WITH WARMEST WISHES',
    storyHeadlineHi: 'ढेर सारी शुभकामनाएँ',
    storyHeadlineEs: 'MEJORES DESEOS',
  },
  {
    id: 'congrats',
    labelBn: 'অভিনন্দন',
    labelEn: 'Congrats',
    labelHi: 'बधाई',
    labelEs: 'Felicidades',
    headlineBn: 'অসংখ্য অভিনন্দন!',
    headlineEn: 'CONGRATULATIONS',
    headlineHi: 'हार्दिक बधाई!',
    headlineEs: '¡FELICITACIONES!',
    storyHeadlineBn: 'দারুণ সাফল্যে অভিনন্দন',
    storyHeadlineEn: 'PROUD MILESTONE',
    storyHeadlineHi: 'गौरवशाली उपलब्धि',
    storyHeadlineEs: 'GRAN LOGRO',
  },
];

export interface CardThemeSpec {
  id: WishCardTemplateId;
  labelBn: string;
  labelEn: string;
  labelHi: string;
  labelEs: string;
  previewBg: string;
  previewAccent: string;
  previewText: string;
  isLight?: boolean;
  premium?: boolean;
}

export const CARD_THEMES: CardThemeSpec[] = [
  {
    id: 'celebration',
    labelBn: 'পার্টি ও বেলুন',
    labelEn: 'Festive Cake',
    labelHi: 'उत्सव केक',
    labelEs: 'Pastel festivo',
    previewBg: 'linear-gradient(135deg, #1E3A8A 0%, #7C3AED 55%, #DB2777 100%)',
    previewAccent: '#FDE047',
    previewText: '#FFFFFF',
  },
  {
    id: 'floral_cream',
    labelBn: 'ফ্লোরাল ক্রিম',
    labelEn: 'Floral Ivory',
    labelHi: 'फ्लोरल क्रीम',
    labelEs: 'Marfil floral',
    previewBg: 'linear-gradient(135deg, #FFFDF7 0%, #F7EFE1 100%)',
    previewAccent: '#B45309',
    previewText: '#3F2E21',
    isLight: true,
  },
  {
    id: 'navy_modern',
    labelBn: 'মডার্ন এডিটোরিয়াল',
    labelEn: 'Modern Split',
    labelHi: 'मॉडर्न स्प्लिट',
    labelEs: 'Moderno editorial',
    previewBg: 'linear-gradient(135deg, #071E36 0%, #0E3F6E 100%)',
    previewAccent: '#F59E0B',
    previewText: '#FFFFFF',
  },
  {
    id: 'rose_romantic',
    labelBn: 'রোমান্টিক রোজ',
    labelEn: 'Rose Bokeh',
    labelHi: 'रोमांटिक रोज़',
    labelEs: 'Rosa romántico',
    previewBg: 'linear-gradient(135deg, #831843 0%, #BE185D 55%, #F472B6 100%)',
    previewAccent: '#FFE4E6',
    previewText: '#FFFFFF',
  },
  {
    id: 'pastel_kids',
    labelBn: 'রঙিন কিডস',
    labelEn: 'Pastel Party',
    labelHi: 'पेस्टल पार्टी',
    labelEs: 'Fiesta pastel',
    previewBg: 'linear-gradient(135deg, #E0F2FE 0%, #FCE7F3 52%, #FEF3C7 100%)',
    previewAccent: '#0284C7',
    previewText: '#1E293B',
    isLight: true,
  },
  {
    id: 'emerald_heritage',
    labelBn: 'রাজকীয় আর্চ',
    labelEn: 'Emerald Arch',
    labelHi: 'रॉयल एमराल्ड',
    labelEs: 'Arco esmeralda',
    previewBg: 'linear-gradient(135deg, #022C22 0%, #065F46 60%, #047857 100%)',
    previewAccent: '#FCD34D',
    previewText: '#FEF9C3',
    premium: true,
  },
  {
    id: 'royal_gold',
    labelBn: 'রয়াল গোল্ড গালা',
    labelEn: 'Royal Art Deco',
    labelHi: 'रॉयल गोल्ड',
    labelEs: 'Dorado real',
    previewBg: 'linear-gradient(135deg, #0B1020 0%, #1E1B4B 60%, #312E81 100%)',
    previewAccent: '#FACC15',
    previewText: '#FEF08A',
    premium: true,
  },
  {
    id: 'aurora_glass',
    labelBn: 'অরোরা নাইট',
    labelEn: 'Cosmic Aurora',
    labelHi: 'कॉस्मिक ऑरोरा',
    labelEs: 'Aurora cósmica',
    previewBg: 'linear-gradient(135deg, #020617 0%, #0F766E 55%, #4338CA 100%)',
    previewAccent: '#5EEAD4',
    previewText: '#FFFFFF',
    premium: true,
  },
];

export interface RenderWishCardOptions {
  canvas: HTMLCanvasElement;
  themeId: WishCardTemplateId;
  cardFormat: 'classic' | 'story';
  occasion: CardOccasionId;
  lang: Lang;
  recipientName: string;
  senderName: string;
  message: string;
  showMeta: boolean;
  ageInfo: AgeResult | null;
  hideBrandFooter: boolean;
  photoImg: HTMLImageElement | null;
  qrCanvas: HTMLCanvasElement | null;
}

const FONT_STACK = '"Noto Sans Bengali", "Noto Sans Devanagari", "Outfit", "Hind Siliguri", system-ui, -apple-system, sans-serif';

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

/* Deterministic pseudo-random helper so particles never flicker while typing */
function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* -------------------------------------------------------------------------- */
/* Reusable Vector Artwork Primitives                                         */
/* -------------------------------------------------------------------------- */
function drawSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const ox = x + Math.cos(angle) * r;
    const oy = y + Math.sin(angle) * r;
    const midAngle = angle + Math.PI / 4;
    const ix = x + Math.cos(midAngle) * (r * 0.28);
    const iy = y + Math.sin(midAngle) * (r * 0.28);
    if (i === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBalloon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string,
  tilt = 0
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  // String
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, ry + 4);
  ctx.bezierCurveTo(-8, ry + 26, 10, ry + 48, -4, ry + 78);
  ctx.stroke();

  // Body
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gloss highlight
  ctx.fillStyle = 'rgba(255,255,255,0.34)';
  ctx.beginPath();
  ctx.ellipse(-rx * 0.34, -ry * 0.3, rx * 0.22, ry * 0.36, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Knot
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-4, ry - 1);
  ctx.lineTo(4, ry - 1);
  ctx.lineTo(0, ry + 6);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawBirthdayCake(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  scale = 1
) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Plate
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 48, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lower tier
  ctx.fillStyle = '#FBCFE8';
  ctx.beginPath();
  ctx.roundRect(-36, -28, 72, 28, [6, 6, 8, 8]);
  ctx.fill();

  // Upper tier
  ctx.fillStyle = '#FDE68A';
  ctx.beginPath();
  ctx.roundRect(-24, -48, 48, 22, [6, 6, 4, 4]);
  ctx.fill();

  // Icing drips
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(-24, -44);
  for (let i = -24; i <= 24; i += 12) {
    ctx.quadraticCurveTo(i + 6, -34, i + 12, -44);
  }
  ctx.lineTo(24, -48);
  ctx.lineTo(-24, -48);
  ctx.closePath();
  ctx.fill();

  // 3 Candles
  [-12, 0, 12].forEach((offset, idx) => {
    const ch = idx === 1 ? 18 : 14;
    ctx.fillStyle = idx === 1 ? '#38BDF8' : '#FB7185';
    ctx.fillRect(offset - 2.5, -48 - ch, 5, ch);
    // Glow
    const glow = ctx.createRadialGradient(offset, -52 - ch, 1, offset, -52 - ch, 10);
    glow.addColorStop(0, 'rgba(253,224,71,0.95)');
    glow.addColorStop(1, 'rgba(253,224,71,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(offset, -52 - ch, 10, 0, Math.PI * 2);
    ctx.fill();
    // Flame
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.ellipse(offset, -53 - ch, 3.2, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha = 1
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.35);
  ctx.bezierCurveTo(-size, -size * 0.35, -size * 0.5, -size, 0, -size * 0.35);
  ctx.bezierCurveTo(size * 0.5, -size, size, -size * 0.35, 0, size * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBotanicalCorner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rot: number,
  scale = 1
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  // Curved stem
  ctx.strokeStyle = '#6B7C59';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 120);
  ctx.quadraticCurveTo(22, 42, 118, 12);
  ctx.stroke();

  // Leaves
  const leaves: Array<[number, number, number, string]> = [
    [18, 86, -0.7, '#7C9066'],
    [38, 62, 0.35, '#8DA176'],
    [60, 42, -0.8, '#6B7C59'],
    [82, 26, 0.25, '#8DA176'],
    [102, 16, -0.4, '#7C9066'],
  ];
  leaves.forEach(([lx, ly, lr, col]) => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(lr);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(12, 0, 15, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Main rose/blossom
  const petals = 6;
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.translate(22, 22);
    ctx.rotate((i * Math.PI * 2) / petals);
    ctx.fillStyle = i % 2 === 0 ? '#E8A598' : '#F3C7BA';
    ctx.beginPath();
    ctx.ellipse(12, 0, 14, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.arc(22, 22, 6, 0, Math.PI * 2);
  ctx.fill();

  // Small accent buds
  ctx.fillStyle = '#FDE68A';
  ctx.beginPath();
  ctx.arc(64, 16, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E8A598';
  ctx.beginPath();
  ctx.arc(14, 62, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawBunting(ctx: CanvasRenderingContext2D, width: number, yStart: number, scale = 1) {
  const colors = ['#F472B6', '#38BDF8', '#FACC15', '#34D399', '#A78BFA', '#FB923C'];
  const count = 9;
  const flagW = width / count;

  ctx.save();
  ctx.strokeStyle = 'rgba(100,116,139,0.45)';
  ctx.lineWidth = 2.5 * scale;
  ctx.beginPath();
  ctx.moveTo(0, yStart);
  ctx.quadraticCurveTo(width / 2, yStart + 36 * scale, width, yStart);
  ctx.stroke();

  for (let i = 0; i < count; i++) {
    const x1 = i * flagW + 6 * scale;
    const x2 = (i + 1) * flagW - 6 * scale;
    const tMid = (i + 0.5) / count;
    const topY = yStart + 4 * tMid * (1 - tMid) * 36 * scale;
    const tipY = topY + 42 * scale;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(x1, topY - 1);
    ctx.lineTo(x2, topY - 1);
    ctx.lineTo((x1 + x2) / 2, tipY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawAvatarOrMonogram(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  photoImg: HTMLImageElement | null,
  name: string,
  ringColor: string,
  bgColor: string,
  textColor: string
) {
  ctx.save();
  // Outer glow ring
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = Math.max(4, radius * 0.1);
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 4, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  if (photoImg) {
    const imgRatio = photoImg.naturalWidth / Math.max(1, photoImg.naturalHeight);
    let drawW = radius * 2;
    let drawH = radius * 2;
    let dx = cx - radius;
    let dy = cy - radius;
    if (imgRatio > 1) {
      drawW = drawH * imgRatio;
      dx = cx - drawW / 2;
    } else {
      drawH = drawW / imgRatio;
      dy = cy - drawH / 2;
    }
    ctx.drawImage(photoImg, dx, dy, drawW, drawH);
  } else {
    ctx.fillStyle = bgColor;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    const initial = Array.from(name.trim())[0]?.toUpperCase() || '★';
    ctx.fillStyle = textColor;
    ctx.font = `700 ${Math.round(radius * 0.92)}px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initial, cx, cy + 2);
  }
  ctx.restore();
  ctx.textBaseline = 'alphabetic';
}

/* -------------------------------------------------------------------------- */
/* Theme Backgrounds & Bespoke Artwork                                        */
/* -------------------------------------------------------------------------- */
interface ThemePalette {
  headline: string;
  name: string;
  body: string;
  muted: string;
  accent: string;
  divider: string;
  footer: string;
  panelBg: string;
  panelBorder: string;
  avatarBg: string;
  avatarText: string;
  isLight: boolean;
}

function paintThemeBackdrop(
  ctx: CanvasRenderingContext2D,
  themeId: WishCardTemplateId,
  width: number,
  height: number,
  isStory: boolean
): ThemePalette {
  const rand = seeded(themeId.length * 917 + width);

  if (themeId === 'celebration') {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#1E1B4B');
    grad.addColorStop(0.5, '#4C1D95');
    grad.addColorStop(1, '#9D174D');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle radial spotlight
    const spot = ctx.createRadialGradient(width / 2, height * 0.35, 30, width / 2, height * 0.35, width * 0.7);
    spot.addColorStop(0, 'rgba(253,224,71,0.18)');
    spot.addColorStop(1, 'rgba(253,224,71,0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, width, height);

    // Confetti ribbons
    const confettiColors = ['#FDE047', '#38BDF8', '#F472B6', '#34D399', '#FB923C', '#FFFFFF'];
    for (let i = 0; i < (isStory ? 60 : 40); i++) {
      ctx.save();
      const cx = rand() * width;
      const cy = rand() * height;
      ctx.translate(cx, cy);
      ctx.rotate(rand() * Math.PI);
      ctx.globalAlpha = 0.55 + rand() * 0.35;
      ctx.fillStyle = confettiColors[i % confettiColors.length];
      ctx.fillRect(-6, -2.5, 12, 5);
      ctx.restore();
    }

    // Balloons on sides
    const s = isStory ? 1.35 : 0.92;
    drawBalloon(ctx, isStory ? 110 : 84, isStory ? 260 : 165, 42 * s, 52 * s, '#F43F5E', -0.14);
    drawBalloon(ctx, isStory ? 195 : 144, isStory ? 350 : 230, 32 * s, 40 * s, '#FACC15', 0.1);
    drawBalloon(ctx, width - (isStory ? 115 : 86), isStory ? 250 : 160, 40 * s, 50 * s, '#38BDF8', 0.15);
    drawBalloon(ctx, width - (isStory ? 200 : 146), isStory ? 345 : 235, 30 * s, 38 * s, '#34D399', -0.12);

    // Sparkles
    drawSparkle(ctx, width * 0.25, height * 0.18, isStory ? 20 : 13, '#FEF08A', 0.85);
    drawSparkle(ctx, width * 0.78, height * 0.22, isStory ? 16 : 11, '#BAE6FD', 0.85);
    drawSparkle(ctx, width * 0.16, height * 0.78, isStory ? 18 : 11, '#FBCFE8', 0.7);
    drawSparkle(ctx, width * 0.84, height * 0.76, isStory ? 22 : 14, '#FDE047', 0.8);

    return {
      headline: '#FDE047',
      name: '#FFFFFF',
      body: '#F8FAFC',
      muted: '#FBCFE8',
      accent: '#FDE047',
      divider: 'rgba(253,224,71,0.4)',
      footer: 'rgba(255,255,255,0.72)',
      panelBg: 'rgba(15,23,42,0.28)',
      panelBorder: 'rgba(253,224,71,0.35)',
      avatarBg: '#DB2777',
      avatarText: '#FFFFFF',
      isLight: false,
    };
  }

  if (themeId === 'floral_cream') {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#FFFDF9');
    grad.addColorStop(1, '#F6EDE0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Double fine gold border
    const m = isStory ? 46 : 28;
    ctx.strokeStyle = '#C99A5B';
    ctx.lineWidth = isStory ? 4 : 2.5;
    ctx.strokeRect(m, m, width - m * 2, height - m * 2);
    ctx.strokeStyle = 'rgba(201,154,91,0.5)';
    ctx.lineWidth = isStory ? 2 : 1.2;
    ctx.strokeRect(m + 14, m + 14, width - (m + 14) * 2, height - (m + 14) * 2);

    // Corner botanical blossoms
    const sc = isStory ? 1.55 : 1.0;
    drawBotanicalCorner(ctx, m + 4, m + 4, 0, sc);
    drawBotanicalCorner(ctx, width - m - 4, m + 4, Math.PI / 2, sc);
    drawBotanicalCorner(ctx, width - m - 4, height - m - 4, Math.PI, sc);
    drawBotanicalCorner(ctx, m + 4, height - m - 4, -Math.PI / 2, sc);

    return {
      headline: '#B45309',
      name: '#292018',
      body: '#4A3A2C',
      muted: '#7C5D3B',
      accent: '#C99A5B',
      divider: 'rgba(180,83,9,0.28)',
      footer: 'rgba(124,93,59,0.75)',
      panelBg: 'rgba(255,255,255,0.62)',
      panelBorder: 'rgba(201,154,91,0.4)',
      avatarBg: '#B45309',
      avatarText: '#FFFDF9',
      isLight: true,
    };
  }

  if (themeId === 'navy_modern') {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#071B30');
    grad.addColorStop(1, '#0F4473');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Diagonal geometric gold ribbon accent
    ctx.save();
    ctx.fillStyle = 'rgba(245,158,11,0.12)';
    ctx.beginPath();
    ctx.moveTo(width * 0.62, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, height);
    ctx.lineTo(width * 0.36, height);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(251,191,36,0.55)';
    ctx.lineWidth = isStory ? 4 : 3;
    ctx.beginPath();
    ctx.moveTo(width * 0.62, 0);
    ctx.lineTo(width * 0.36, height);
    ctx.stroke();

    // Subtle editorial dot matrix top-left
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    const step = isStory ? 34 : 24;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 6; c++) {
        ctx.beginPath();
        ctx.arc(46 + c * step, 46 + r * step, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    return {
      headline: '#FBBF24',
      name: '#FFFFFF',
      body: '#E2E8F0',
      muted: '#BAE6FD',
      accent: '#F59E0B',
      divider: 'rgba(251,191,36,0.45)',
      footer: 'rgba(226,232,240,0.68)',
      panelBg: 'rgba(255,255,255,0.06)',
      panelBorder: 'rgba(251,191,36,0.3)',
      avatarBg: '#F59E0B',
      avatarText: '#071B30',
      isLight: false,
    };
  }

  if (themeId === 'rose_romantic') {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#500724');
    grad.addColorStop(0.52, '#9D174D');
    grad.addColorStop(1, '#E11D48');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Dreamy bokeh circles
    for (let i = 0; i < (isStory ? 22 : 16); i++) {
      const bx = rand() * width;
      const by = rand() * height;
      const br = (isStory ? 45 : 30) + rand() * (isStory ? 110 : 70);
      ctx.fillStyle = `rgba(255,228,230,${0.05 + rand() * 0.08})`;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    // Floating hearts
    const hearts: Array<[number, number, number, number]> = [
      [0.12, 0.2, 22, 0.55],
      [0.88, 0.18, 28, 0.45],
      [0.16, 0.82, 26, 0.42],
      [0.84, 0.78, 20, 0.58],
      [0.08, 0.52, 16, 0.35],
      [0.92, 0.48, 18, 0.35],
    ];
    hearts.forEach(([fx, fy, sz, al]) => {
      drawHeart(ctx, width * fx, height * fy, sz * (isStory ? 1.45 : 1), '#FBCFE8', al);
    });

    // Rounded rose frame
    const p = isStory ? 60 : 38;
    ctx.strokeStyle = 'rgba(254,205,211,0.45)';
    ctx.lineWidth = isStory ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(p, p, width - p * 2, height - p * 2, isStory ? 42 : 28);
    ctx.stroke();

    return {
      headline: '#FFE4E6',
      name: '#FFFFFF',
      body: '#FFF1F2',
      muted: '#FBCFE8',
      accent: '#FBCFE8',
      divider: 'rgba(254,205,211,0.45)',
      footer: 'rgba(255,241,242,0.75)',
      panelBg: 'rgba(255,255,255,0.1)',
      panelBorder: 'rgba(254,205,211,0.38)',
      avatarBg: '#F43F5E',
      avatarText: '#FFFFFF',
      isLight: false,
    };
  }

  if (themeId === 'pastel_kids') {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#E0F2FE');
    grad.addColorStop(0.5, '#FDF2F8');
    grad.addColorStop(1, '#FEF9C3');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Rainbow arc bottom-right subtle
    ctx.save();
    const rColors = ['#FCA5A5', '#FCD34D', '#86EFAC', '#93C5FD'];
    rColors.forEach((col, i) => {
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = isStory ? 18 : 12;
      ctx.beginPath();
      ctx.arc(width * 0.9, height * 0.96, (isStory ? 280 : 170) - i * (isStory ? 20 : 13), Math.PI, Math.PI * 1.55);
      ctx.stroke();
    });
    ctx.restore();

    // Bunting banner across the top
    drawBunting(ctx, width, isStory ? 34 : 14, isStory ? 1.45 : 0.95);

    // Cute sparkles
    drawSparkle(ctx, width * 0.14, height * 0.3, isStory ? 22 : 14, '#F59E0B', 0.85);
    drawSparkle(ctx, width * 0.86, height * 0.28, isStory ? 20 : 13, '#EC4899', 0.8);
    drawSparkle(ctx, width * 0.12, height * 0.78, isStory ? 18 : 12, '#0EA5E9', 0.75);

    return {
      headline: '#DB2777',
      name: '#0F172A',
      body: '#334155',
      muted: '#0369A1',
      accent: '#0284C7',
      divider: 'rgba(2,132,199,0.28)',
      footer: 'rgba(71,85,105,0.75)',
      panelBg: 'rgba(255,255,255,0.72)',
      panelBorder: 'rgba(56,189,248,0.45)',
      avatarBg: '#EC4899',
      avatarText: '#FFFFFF',
      isLight: true,
    };
  }

  if (themeId === 'emerald_heritage') {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#022C22');
    grad.addColorStop(0.55, '#064E3B');
    grad.addColorStop(1, '#065F46');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Pointed arch frame in champagne gold
    const padX = isStory ? 68 : 54;
    const topY = isStory ? 96 : 44;
    const bottomY = height - (isStory ? 90 : 42);
    const archPeak = isStory ? 160 : 88;

    ctx.save();
    ctx.strokeStyle = '#EAB308';
    ctx.lineWidth = isStory ? 4 : 3;
    ctx.beginPath();
    ctx.moveTo(padX, bottomY);
    ctx.lineTo(padX, topY + archPeak);
    ctx.quadraticCurveTo(padX, topY + 20, width / 2, topY);
    ctx.quadraticCurveTo(width - padX, topY + 20, width - padX, topY + archPeak);
    ctx.lineTo(width - padX, bottomY);
    ctx.closePath();
    ctx.stroke();

    // Inner subtle hairline arch
    const inPad = 14;
    ctx.strokeStyle = 'rgba(253,224,71,0.38)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX + inPad, bottomY - inPad);
    ctx.lineTo(padX + inPad, topY + archPeak + 8);
    ctx.quadraticCurveTo(padX + inPad, topY + 34, width / 2, topY + inPad);
    ctx.quadraticCurveTo(width - padX - inPad, topY + 34, width - padX - inPad, topY + archPeak + 8);
    ctx.lineTo(width - padX - inPad, bottomY - inPad);
    ctx.closePath();
    ctx.stroke();

    // Hanging gold diamond lanterns on sides
    [padX + 68, width - padX - 68].forEach((lx) => {
      const ly = isStory ? 290 : 120;
      ctx.strokeStyle = 'rgba(253,224,71,0.65)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(lx, topY + 42);
      ctx.lineTo(lx, ly - 16);
      ctx.stroke();
      drawSparkle(ctx, lx, ly, isStory ? 20 : 14, '#FCD34D', 0.9);
    });
    ctx.restore();

    return {
      headline: '#FDE047',
      name: '#FFFBEB',
      body: '#ECFDF5',
      muted: '#A7F3D0',
      accent: '#EAB308',
      divider: 'rgba(234,179,8,0.45)',
      footer: 'rgba(253,230,138,0.72)',
      panelBg: 'rgba(2,44,34,0.42)',
      panelBorder: 'rgba(234,179,8,0.4)',
      avatarBg: '#B45309',
      avatarText: '#FEF9C3',
      isLight: false,
    };
  }

  if (themeId === 'royal_gold') {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#090C19');
    grad.addColorStop(0.55, '#1B1A44');
    grad.addColorStop(1, '#2D1B4E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Art Deco sunburst rays
    ctx.save();
    ctx.translate(width / 2, isStory ? height * 0.25 : height * 0.28);
    ctx.strokeStyle = 'rgba(250,204,21,0.09)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI * 2) / 24;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 60, Math.sin(a) * 60);
      ctx.lineTo(Math.cos(a) * width, Math.sin(a) * width);
      ctx.stroke();
    }
    ctx.restore();

    // Luxury Art Deco double frame + corner diamonds
    const m = isStory ? 54 : 32;
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = isStory ? 4 : 2.5;
    ctx.strokeRect(m, m, width - m * 2, height - m * 2);
    ctx.strokeStyle = 'rgba(250,204,21,0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(m + 14, m + 14, width - (m + 14) * 2, height - (m + 14) * 2);

    [
      [m, m],
      [width - m, m],
      [m, height - m],
      [width - m, height - m],
    ].forEach(([cx, cy]) => drawSparkle(ctx, cx, cy, isStory ? 18 : 12, '#FACC15', 0.95));

    // Gold stardust
    for (let i = 0; i < (isStory ? 50 : 32); i++) {
      ctx.fillStyle = `rgba(254,240,138,${0.25 + rand() * 0.5})`;
      ctx.beginPath();
      ctx.arc(rand() * width, rand() * height, 1.5 + rand() * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    return {
      headline: '#FACC15',
      name: '#FEF9C3',
      body: '#F8FAFC',
      muted: '#CBD5E1',
      accent: '#FACC15',
      divider: 'rgba(250,204,21,0.55)',
      footer: 'rgba(253,224,71,0.72)',
      panelBg: 'rgba(15,23,42,0.45)',
      panelBorder: 'rgba(250,204,21,0.45)',
      avatarBg: '#D97706',
      avatarText: '#090C19',
      isLight: false,
    };
  }

  // aurora_glass
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#020617');
  grad.addColorStop(0.55, '#0F172A');
  grad.addColorStop(1, '#1E1B4B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Flowing northern lights aurora ribbons
  const drawRibbon = (yBase: number, amp: number, color: string) => {
    ctx.save();
    const rg = ctx.createLinearGradient(0, yBase - amp, width, yBase + amp);
    rg.addColorStop(0, 'rgba(45,212,191,0)');
    rg.addColorStop(0.35, color);
    rg.addColorStop(0.7, 'rgba(129,140,248,0.34)');
    rg.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(0, yBase);
    ctx.bezierCurveTo(width * 0.25, yBase - amp, width * 0.65, yBase + amp, width, yBase - amp * 0.4);
    ctx.lineTo(width, yBase + amp * 1.4);
    ctx.bezierCurveTo(width * 0.65, yBase + amp * 2.1, width * 0.25, yBase + amp * 0.2, 0, yBase + amp * 1.1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  drawRibbon(height * 0.18, isStory ? 130 : 75, 'rgba(45,212,191,0.38)');
  drawRibbon(height * 0.68, isStory ? 140 : 85, 'rgba(167,139,250,0.30)');

  // Twinkling stars
  for (let i = 0; i < (isStory ? 85 : 55); i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.2 + rand() * 0.7})`;
    ctx.beginPath();
    ctx.arc(rand() * width, rand() * height, 1 + rand() * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crescent moon top-right
  const mx = width - (isStory ? 140 : 100);
  const my = isStory ? 170 : 88;
  const mr = isStory ? 44 : 26;
  ctx.fillStyle = '#FEF9C3';
  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(mx + mr * 0.36, my - mr * 0.18, mr * 0.88, 0, Math.PI * 2);
  ctx.fill();

  return {
    headline: '#5EEAD4',
    name: '#FFFFFF',
    body: '#E2E8F0',
    muted: '#99F6E4',
    accent: '#5EEAD4',
    divider: 'rgba(94,234,212,0.4)',
    footer: 'rgba(153,246,228,0.72)',
    panelBg: 'rgba(15,23,42,0.38)',
    panelBorder: 'rgba(94,234,212,0.32)',
    avatarBg: '#0F766E',
    avatarText: '#ECFEFF',
    isLight: false,
  };
}

/* -------------------------------------------------------------------------- */
/* Main Card Renderer (Classic 16:10 + Story 9:16)                            */
/* -------------------------------------------------------------------------- */
export function renderWishCard(opts: RenderWishCardOptions): void {
  const {
    canvas,
    themeId,
    cardFormat,
    occasion,
    lang,
    recipientName,
    senderName,
    message,
    showMeta,
    ageInfo,
    hideBrandFooter,
    photoImg,
    qrCanvas,
  } = opts;

  const isStory = cardFormat === 'story';
  const width = isStory ? 1080 : 960;
  const height = isStory ? 1920 : 620;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const palette = paintThemeBackdrop(ctx, themeId, width, height, isStory);
  const occ = CARD_OCCASIONS.find((o) => o.id === occasion) || CARD_OCCASIONS[0];
  const cleanName = recipientName.trim() || t4(lang, 'প্রিয়জন', 'Dear Friend', 'प्रिय मित्र', 'Querido amigo');
  const cleanSender = senderName.trim();

  if (!isStory) {
    /* -------------------- 16:10 CLASSIC LANDSCAPE -------------------- */
    if (themeId === 'navy_modern') {
      // Bespoke editorial left-aligned split layout
      const avatarR = 76;
      const avatarX = width - 172;
      const avatarY = height / 2 - 18;
      drawAvatarOrMonogram(
        ctx,
        avatarX,
        avatarY,
        avatarR,
        photoImg,
        cleanName,
        palette.accent,
        palette.avatarBg,
        palette.avatarText
      );

      if (showMeta && ageInfo?.isValid) {
        ctx.fillStyle = 'rgba(245,158,11,0.18)';
        ctx.beginPath();
        ctx.roundRect(avatarX - 92, avatarY + avatarR + 24, 184, 46, 23);
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FDE68A';
        ctx.font = `700 20px ${FONT_STACK}`;
        const pill = t4(
          lang,
          `${toLocalDigits(ageInfo.nextBirthday.turningAge, 'bn')}তম জন্মদিন`,
          `Turning ${ageInfo.nextBirthday.turningAge}`,
          `${ageInfo.nextBirthday.turningAge}वां जन्मदिन`,
          `Cumple ${ageInfo.nextBirthday.turningAge}`
        );
        ctx.fillText(pill, avatarX, avatarY + avatarR + 54);
      }

      // Left typography stack
      const lx = 74;
      const maxTextW = 540;
      ctx.textAlign = 'left';
      ctx.fillStyle = palette.accent;
      ctx.fillRect(lx, 108, 66, 5);

      ctx.fillStyle = palette.headline;
      ctx.font = `700 22px ${FONT_STACK}`;
      ctx.fillText(t4(lang, occ.headlineBn, occ.headlineEn, occ.headlineHi, occ.headlineEs), lx, 152);

      ctx.fillStyle = palette.name;
      ctx.font = `700 56px ${FONT_STACK}`;
      ctx.fillText(cleanName.slice(0, 22), lx, 224);

      ctx.fillStyle = palette.body;
      ctx.font = `500 25px ${FONT_STACK}`;
      const lines = wrapLines(ctx, message, maxTextW, 4);
      lines.forEach((line, idx) => ctx.fillText(line, lx, 286 + idx * 38));

      if (cleanSender) {
        ctx.fillStyle = palette.muted;
        ctx.font = `600 22px ${FONT_STACK}`;
        ctx.fillText(`— ${cleanSender}`, lx, 476);
      }

      if (showMeta && ageInfo?.isValid) {
        ctx.fillStyle = 'rgba(226,232,240,0.68)';
        ctx.font = `500 18px ${FONT_STACK}`;
        ctx.fillText(formatDisplayDate(ageInfo.dob, lang), lx, 520);
      }
      if (!hideBrandFooter) {
        ctx.fillStyle = palette.footer;
        ctx.font = `500 17px ${FONT_STACK}`;
        ctx.fillText(t4(lang, 'বয়স ক্যালকুলেটর', 'Age Calculator', 'आयु कैलकुलेटर', 'Calculadora de Edad'), lx, 558);
      }
      if (qrCanvas) {
        const qBox = 104;
        const qPad = 7;
        const qx = avatarX - qBox / 2;
        const qy = height - qBox - 46;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(qx, qy, qBox, qBox, 12);
        ctx.fill();
        ctx.drawImage(qrCanvas, qx + qPad, qy + qPad, qBox - qPad * 2, qBox - qPad * 2);
      }
      return;
    }

    // Center-glass card panel for all other classic templates
    const panelX = 68;
    const panelY = 58;
    const panelW = width - 136;
    const panelH = height - 116;
    if (themeId !== 'emerald_heritage' && themeId !== 'floral_cream' && themeId !== 'royal_gold') {
      ctx.fillStyle = palette.panelBg;
      ctx.beginPath();
      ctx.roundRect(panelX, panelY, panelW, panelH, 30);
      ctx.fill();
      ctx.strokeStyle = palette.panelBorder;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.textAlign = 'center';

    // Top focal emblem: Cake for celebration (when no photo), else portrait/monogram medallion
    if (themeId === 'celebration' && !photoImg && occasion === 'birthday') {
      drawBirthdayCake(ctx, width / 2, 166, 0.96);
    } else if (photoImg || themeId === 'emerald_heritage' || themeId === 'royal_gold' || themeId === 'pastel_kids' || themeId === 'rose_romantic') {
      drawAvatarOrMonogram(
        ctx,
        width / 2,
        142,
        42,
        photoImg,
        cleanName,
        palette.accent,
        palette.avatarBg,
        palette.avatarText
      );
    } else {
      drawSparkle(ctx, width / 2, 128, 16, palette.accent, 0.9);
    }

    const headY = themeId === 'celebration' && !photoImg && occasion === 'birthday' ? 206 : 216;
    ctx.fillStyle = palette.headline;
    ctx.font = `700 22px ${FONT_STACK}`;
    ctx.fillText(t4(lang, occ.headlineBn, occ.headlineEn, occ.headlineHi, occ.headlineEs), width / 2, headY);

    ctx.fillStyle = palette.name;
    ctx.font = `700 54px ${FONT_STACK}`;
    ctx.fillText(cleanName.slice(0, 26), width / 2, headY + 62);

    // Ornate short divider
    ctx.fillStyle = palette.divider;
    ctx.fillRect(width / 2 - 58, headY + 84, 116, 2.5);

    // Message text
    ctx.fillStyle = palette.body;
    ctx.font = `500 25px ${FONT_STACK}`;
    const lines = wrapLines(ctx, message, width - 260, 4);
    lines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, headY + 124 + idx * 36);
    });

    // Sender signature & Meta footer
    let metaY = 492;
    if (cleanSender) {
      ctx.fillStyle = palette.headline;
      ctx.font = `600 22px ${FONT_STACK}`;
      ctx.fillText(`— ${cleanSender}`, width / 2, 468);
      metaY = 504;
    }

    if (showMeta && ageInfo?.isValid) {
      ctx.fillStyle = palette.muted;
      ctx.font = `500 18px ${FONT_STACK}`;
      const label =
        occasion === 'birthday'
          ? t4(
              lang,
              `${toLocalDigits(ageInfo.nextBirthday.turningAge, 'bn')}তম জন্মদিন · ${formatDisplayDate(ageInfo.dob, 'bn')}`,
              `Turning ${ageInfo.nextBirthday.turningAge} · ${formatDisplayDate(ageInfo.dob, 'en')}`,
              `${ageInfo.nextBirthday.turningAge}वां जन्मदिन · ${formatDisplayDate(ageInfo.dob, 'hi')}`,
              `Cumple ${ageInfo.nextBirthday.turningAge} · ${formatDisplayDate(ageInfo.dob, 'es')}`
            )
          : formatDisplayDate(ageInfo.dob, lang);
      ctx.fillText(label, width / 2, metaY);
    }

    if (!hideBrandFooter) {
      ctx.fillStyle = palette.footer;
      ctx.font = `500 16px ${FONT_STACK}`;
      ctx.fillText(t4(lang, '— বয়স ক্যালকুলেটর', '— Age Calculator', '— आयु कैलकुलेटर', '— Calculadora de Edad'), width / 2, 540);
    }

    if (qrCanvas) {
      const qBox = 100;
      const qPad = 7;
      const qx = width - qBox - 86;
      const qy = height - qBox - 74;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(qx, qy, qBox, qBox, 12);
      ctx.fill();
      ctx.drawImage(qrCanvas, qx + qPad, qy + qPad, qBox - qPad * 2, qBox - qPad * 2);
    }
    return;
  }

  /* -------------------- 9:16 STORY & STATUS POSTER -------------------- */
  if (themeId !== 'emerald_heritage' && themeId !== 'floral_cream' && themeId !== 'royal_gold') {
    ctx.fillStyle = palette.panelBg;
    ctx.beginPath();
    ctx.roundRect(74, 120, width - 148, height - 240, 48);
    ctx.fill();
    ctx.strokeStyle = palette.panelBorder;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  ctx.textAlign = 'center';

  // Hero visual centerpiece
  if (themeId === 'celebration' && !photoImg && occasion === 'birthday') {
    drawBirthdayCake(ctx, width / 2, 340, 1.85);
  } else {
    drawAvatarOrMonogram(
      ctx,
      width / 2,
      305,
      92,
      photoImg,
      cleanName,
      palette.accent,
      palette.avatarBg,
      palette.avatarText
    );
  }

  ctx.fillStyle = palette.headline;
  ctx.font = `700 34px ${FONT_STACK}`;
  ctx.fillText(t4(lang, occ.storyHeadlineBn, occ.storyHeadlineEn, occ.storyHeadlineHi, occ.storyHeadlineEs), width / 2, 470);

  ctx.fillStyle = palette.name;
  ctx.font = `700 84px ${FONT_STACK}`;
  ctx.fillText(cleanName.slice(0, 18), width / 2, 578);

  if (showMeta && ageInfo?.isValid) {
    const sy = 640;
    ctx.fillStyle = palette.isLight ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.1)';
    ctx.beginPath();
    ctx.roundRect(128, sy, width - 256, 224, 30);
    ctx.fill();

    const cols = [
      { label: t4(lang, 'বয়স', 'Age', 'आयु', 'Edad'), val: toLocalDigits(ageInfo.ymd.years, lang) },
      { label: t4(lang, 'মোট দিন', 'Days Lived', 'कुल दिन', 'Días'), val: formatNumber(ageInfo.totalDays, lang) },
      { label: t4(lang, 'আগামী', 'Next Bday', 'अगला', 'Próx.'), val: `${toLocalDigits(ageInfo.nextBirthday.daysRemaining, lang)}${t4(lang, ' দি', 'd', ' दि', 'd')}` },
    ];
    cols.forEach((col, i) => {
      const cx = 128 + ((width - 256) / 3) * (i + 0.5);
      ctx.fillStyle = palette.name;
      ctx.font = `700 58px ${FONT_STACK}`;
      ctx.fillText(col.val, cx, sy + 114);
      ctx.fillStyle = palette.muted;
      ctx.font = `500 26px ${FONT_STACK}`;
      ctx.fillText(col.label, cx, sy + 172);
    });

    ctx.fillStyle = palette.muted;
    ctx.font = `500 28px ${FONT_STACK}`;
    ctx.fillText(formatDisplayDate(ageInfo.dob, lang), width / 2, 926);
  }

  // Wrapped Wish message
  ctx.fillStyle = palette.body;
  ctx.font = `500 38px ${FONT_STACK}`;
  const lines = wrapLines(ctx, message, width - 240, 5);
  lines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, 1020 + idx * 58);
  });

  if (cleanSender) {
    ctx.fillStyle = palette.headline;
    ctx.font = `600 34px ${FONT_STACK}`;
    ctx.fillText(`— ${cleanSender}`, width / 2, 1345);
  }

  if (qrCanvas) {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(width / 2 - 134, 1404, 268, 268, 24);
    ctx.fill();
    ctx.drawImage(qrCanvas, width / 2 - 122, 1416, 244, 244);

    ctx.fillStyle = palette.muted;
    ctx.font = `500 25px ${FONT_STACK}`;
    ctx.fillText(
      t4(lang, 'স্ক্যান করে বয়স ও শুভেচ্ছা দেখুন', 'Scan to view age & wish', 'आयु और शुभकामना देखने के लिए स्कैन करें', 'Escanea para ver edad y deseo'),
      width / 2,
      1720
    );
  }

  if (!hideBrandFooter) {
    ctx.fillStyle = palette.footer;
    ctx.font = `500 24px ${FONT_STACK}`;
    ctx.fillText(t4(lang, '— বয়স ক্যালকুলেটর', '— Age Calculator', '— आयु कैलकुलेटर', '— Calculadora de Edad'), width / 2, 1782);
  }
}
