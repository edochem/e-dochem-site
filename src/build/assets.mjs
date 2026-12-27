// assets.mjs — 拷贝静态资源、生成带内容哈希的 CSS / JS 文件名、写出品牌与装饰 SVG、生成 og:image PNG
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { SRC_DIR } from './load.mjs';
import { codePoint } from './contract.mjs';

function hash8(str) {
  return createHash('sha256').update(str).digest('hex').slice(0, 8);
}

/**
 * 保守的 CSS 压缩（零依赖）。
 * 只做四件确定安全的事：删注释、删换行、压缩空白为单空格、删 `{` `}` `;` `,` 两侧的空格。
 * **不**动 `:` 两侧的空格（`a :hover` 与 `a:hover` 语义不同），也**不**动 `calc()` 里的运算符空格。
 */
function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,])\s*/g, '$1')
    .replace(/;\}/g, '}')
    .trim();
}

/**
 * 保守的 JS 压缩（零依赖）。
 * 只删块注释、整行 `//` 注释、行首缩进与空行；不重排语句、不改标识符、不动字符串内容。
 */
function minifyJs(js) {
  return js
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l !== '' && !l.startsWith('//'))
    .join('\n');
}

/**
 * 合并 src/styles/*.css → app.<hash>.css；src/scripts/app.js → app.<hash>.js
 * 顺序即 @layer 覆盖顺序：tokens → base → layout → components → rtl
 */
export function buildAssets(outDir) {
  const cssOrder = ['tokens.css', 'base.css', 'layout.css', 'components.css', 'rtl.css'];
  const cssRaw = cssOrder
    .map((f) => `/* ===== ${f} ===== */\n` + fs.readFileSync(path.join(SRC_DIR, 'styles', f), 'utf8'))
    .join('\n');
  const css = minifyCss(cssRaw);
  const js = minifyJs(fs.readFileSync(path.join(SRC_DIR, 'scripts', 'app.js'), 'utf8'));

  const cssName = `app.${hash8(css)}.css`;
  const jsName = `app.${hash8(js)}.js`;

  fs.mkdirSync(path.join(outDir, 'assets'), { recursive: true });
  fs.writeFileSync(path.join(outDir, 'assets', cssName), css);
  fs.writeFileSync(path.join(outDir, 'assets', jsName), js);

  // 品牌与装饰图形（§11.5 F / G）—— 源文件在 src/assets/（site-spec §7.8），构建时拷贝到 dist/
  // 映射：[源文件, 产物相对路径]
  const files = [
    ['brand/favicon.svg', 'favicon.svg'],
    ['brand/logo.svg', 'images/brand/logo.svg'],
    ['brand/logo-dark.svg', 'images/brand/logo-dark.svg'],
    // 真实 E-DO 品牌 logo（用户提供，透明底 PNG；彩色版页头 / 白色反白版页脚 / favicon）
    ['brand/logo-real.png', 'images/brand/logo.png'],
    ['brand/logo-real-white.png', 'images/brand/logo-white.png'],
    ['brand/favicon-real.png', 'favicon.png'],
    ['abstract/hero-lattice.svg', 'images/abstract/hero-lattice.svg'],
    ['abstract/empty-void.svg', 'images/abstract/empty-void.svg'],
    // 首页全幅背景大图 + 8 个应用行业场景图（原创统一风格，已裁去水印并压缩）
    ['scenes/hero-bg.jpg', 'images/scenes/hero-bg.jpg'],
    ['scenes/feed-additives.jpg', 'images/scenes/feed-additives.jpg'],
    ['scenes/food-additives.jpg', 'images/scenes/food-additives.jpg'],
    ['scenes/leather-processing.jpg', 'images/scenes/leather-processing.jpg'],
    ['scenes/industrial-manufacturing.jpg', 'images/scenes/industrial-manufacturing.jpg'],
    ['scenes/agriculture.jpg', 'images/scenes/agriculture.jpg'],
    ['scenes/water-treatment.jpg', 'images/scenes/water-treatment.jpg'],
    ['scenes/aluminum-industry.jpg', 'images/scenes/aluminum-industry.jpg'],
    ['scenes/oilfield-drilling.jpg', 'images/scenes/oilfield-drilling.jpg'],
    // 首页品质核验视觉带配图（合成至 --color-brand-tint 底色，去光晕）
    ['scenes/quality-inspection.jpg', 'images/scenes/quality-inspection.jpg'],
  ];
  const written = [];
  for (const [srcRel, outRel] of files) {
    const srcAbs = path.join(SRC_DIR, 'assets', srcRel);
    if (!fs.existsSync(srcAbs)) {
      throw new Error(`[assets] 缺少静态资源源文件：src/assets/${srcRel}（site-spec §7.8）`);
    }
    const abs = path.join(outDir, outRel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, fs.readFileSync(srcAbs));
    written.push(outRel);
  }

  return {
    css: `/assets/${cssName}`,
    js: `/assets/${jsName}`,
    cssBytes: Buffer.byteLength(css),
    jsBytes: Buffer.byteLength(js),
    // 本次构建写出的全部文件（相对 outDir，posix 分隔），供 dist 残留检测
    files: [`assets/${cssName}`, `assets/${jsName}`, ...written],
  };
}

// ---------------------------------------------------------------------------
// og:image —— 真实 PNG（1200×630），零依赖手写 PNG 编码器（zlib 内置）
// ---------------------------------------------------------------------------

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(zlib.crc32(Buffer.concat([typeBuf, data])) >>> 0, 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

/** @param {Uint8Array} rgb  长度 = w*h*3 */
export function encodePng(w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0; // filter: None
    rgb.copy ? rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3)
      : Buffer.from(rgb.buffer, y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;   // bit depth
  ihdr[9] = 2;   // color type: truecolor RGB
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

/**
 * 解码 8-bit RGB/RGBA 非隔行 PNG（零依赖，仅用于把真实品牌 logo 叠加到 og:image）。
 * 支持 PNG 全部 5 种行 filter（None / Sub / Up / Average / Paeth）。
 * @returns {{w:number,h:number,data:Buffer}} RGBA 像素，长度 w*h*4
 */
export function decodePngRgba(filePath) {
  const b = fs.readFileSync(filePath);
  let p = 8, w = 0, h = 0, ct = 0, idat = [];
  while (p < b.length) {
    const len = b.readUInt32BE(p), t = b.toString('ascii', p + 4, p + 8);
    if (t === 'IHDR') {
      w = b.readUInt32BE(p + 8); h = b.readUInt32BE(p + 12);
      if (b[p + 16] !== 8 || b[p + 20] !== 0) throw new Error('[assets] og:image logo 仅支持 8-bit 非隔行 PNG');
      ct = b[p + 17];
    }
    if (t === 'IDAT') idat.push(b.subarray(p + 8, p + 8 + len));
    p += 12 + len;
  }
  if (ct !== 2 && ct !== 6) throw new Error(`[assets] og:image logo 仅支持 RGB/RGBA PNG（colorType=${ct}）`);
  const bpp = ct === 6 ? 4 : 3;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * bpp;
  const dec = Buffer.alloc(w * h * bpp);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    const row = raw.subarray(y * (stride + 1) + 1, y * (stride + 1) + 1 + stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? dec[y * stride + x - bpp] : 0;
      const up = y > 0 ? dec[(y - 1) * stride + x] : 0;
      const c = (x >= bpp && y > 0) ? dec[(y - 1) * stride + x - bpp] : 0;
      let v = row[x];
      if (f === 1) v += a;
      else if (f === 2) v += up;
      else if (f === 3) v += (a + up) >> 1;
      else if (f === 4) {
        const pp = a + up - c;
        const pa = Math.abs(pp - a), pb = Math.abs(pp - up), pc = Math.abs(pp - c);
        v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? up : c);
      }
      dec[y * stride + x] = v & 0xff;
    }
  }
  const rgba = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    rgba[i * 4] = dec[i * bpp];
    rgba[i * 4 + 1] = dec[i * bpp + 1];
    rgba[i * 4 + 2] = dec[i * bpp + 2];
    rgba[i * 4 + 3] = bpp === 4 ? dec[i * bpp + 3] : 255;
  }
  return { w, h, data: rgba };
}

/** 双线性缩放 RGBA 像素（零依赖，用于 og:image 上的品牌 logo） */
function resizeRgba(src, sw, sh, dw, dh) {
  const out = Buffer.alloc(dw * dh * 4);
  for (let y = 0; y < dh; y++) {
    const sy = (y + 0.5) * sh / dh - 0.5;
    const y0 = Math.max(0, Math.floor(sy)), y1 = Math.min(sh - 1, y0 + 1), fy = sy - y0;
    for (let x = 0; x < dw; x++) {
      const sx = (x + 0.5) * sw / dw - 0.5;
      const x0 = Math.max(0, Math.floor(sx)), x1 = Math.min(sw - 1, x0 + 1), fx = sx - x0;
      for (let k = 0; k < 4; k++) {
        const v00 = src[(y0 * sw + x0) * 4 + k], v10 = src[(y0 * sw + x1) * 4 + k];
        const v01 = src[(y1 * sw + x0) * 4 + k], v11 = src[(y1 * sw + x1) * 4 + k];
        out[(y * dw + x) * 4 + k] = Math.round((v00 * (1 - fx) + v10 * fx) * (1 - fy) + (v01 * (1 - fx) + v11 * fx) * fy);
      }
    }
  }
  return out;
}

// 5×7 位图字体（仅大写字母 / 数字 / 少量符号），用于在 og:image 上绘制品牌名
const FONT = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  0: ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  2: ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  3: ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  6: ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  9: ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
};

/**
 * W17 —— og:image 品牌名绘制隐患（构建期警告，不改变绘制行为）。
 *
 * 2026-12-24：og:image 已改为叠加用户提供的真实 E-DO logo PNG + 固定英文定位文案，
 * 品牌名不再由位图字体绘制；本守卫保留，仅在未来改回位图字体绘制品牌名时相关。
 *
 * buildOgPng 的品牌名用内置 5×7 位图字体绘制，只有两个上线后才会暴露的问题：
 *   (a) `FONT[ch] || FONT[' ']` 会把 FONT 未收录的字符（如中文 / 日文 / 韩文品牌名）
 *       **静默渲染成空白**，用户看不出问题；
 *   (b) `totalW = text.length * charW`（charW = 48），超过 1120px（1200 画布左右各留 40px）
 *       时文字会溢出右边界被裁掉。
 * 这里只发警告：不截断、不缩放、不换字体。占位状态（`{{BRAND_NAME}}`）不触发。
 *
 * @param {object} site site.json
 * @returns {{rule:string,file:string,path:string,msg:string}[]}
 */
export function checkOgBrandName(site) {
  const useShort = Boolean(site?.brand?.short_name);
  const name = site?.brand?.short_name || site?.brand?.name || '';
  const fieldPath = useShort ? 'brand.short_name' : 'brand.name';
  if (!name) return [];
  if (/\{\{[A-Z][A-Z0-9_]*\}\}/.test(name)) return [];   // 占位状态：品牌名回填前不报警

  const text = name.toUpperCase();
  const out = [];

  const missing = [...new Set([...text].filter((ch) => !(ch in FONT)))];
  if (missing.length) {
    out.push({
      rule: 'W17',
      file: 'content/site.json',
      path: fieldPath,
      msg: `og:image 品牌名 "${name}" 含位图字体未收录的字符：${missing.map((c) => `"${c}"（${codePoint(c)}）`).join('、')}` +
        ` —— 这些字符会被静默渲染成空白（现有绘制行为不改），请改用拉丁字母 / 数字 / 空格 / - . &，或替换 og:image 为设计稿`,
    });
  }

  const charW = 48;          // 5 × scale(8) + scale(8)
  const maxW = 1120;         // 1200 画布左右各留 40px
  const totalW = text.length * charW;
  if (totalW > maxW) {
    out.push({
      rule: 'W17',
      file: 'content/site.json',
      path: fieldPath,
      msg: `og:image 品牌名 "${name}" 文字宽度 ${totalW}px（${text.length} 字符 × ${charW}px）超过可用宽度 ${maxW}px` +
        `（1200px 画布左右各留 40px）—— 右侧会被裁掉（现有绘制行为不改），请缩短品牌名或替换 og:image 为设计稿`,
    });
  }

  return out;
}

/**
 * 生成 1200×630 的 og:image PNG。
 * 构图（2026-12-24 更新）：M1 六边形晶格纹理（低不透明度）+ 真实 E-DO 品牌 logo（透明底 PNG，
 * 居中放大）+ 底部固定定位文案。硬规则：图形不表达产品颜色；真实 logo 使用用户提供的品牌蓝/青绿。
 */
export function buildOgPng(site) {
  const W = 1200, H = 630;
  const buf = Buffer.alloc(W * H * 3);
  // 白底承载真实彩色 logo（最还原品牌色）；晶格纹理与底部定位文案用品牌深蓝
  const BG = [0xFF, 0xFF, 0xFF];
  const FG = [0x12, 0x3C, 0x63];

  const setPx = (x, y, c, a) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 3;
    buf[i] = Math.round(buf[i] * (1 - a) + c[0] * a);
    buf[i + 1] = Math.round(buf[i + 1] * (1 - a) + c[1] * a);
    buf[i + 2] = Math.round(buf[i + 2] * (1 - a) + c[2] * a);
  };

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 3;
      buf[i] = BG[0]; buf[i + 1] = BG[1]; buf[i + 2] = BG[2];
    }
  }

  const drawLine = (x0, y0, x1, y1, c, a, thickness) => {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) * 2;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      const r = Math.ceil(thickness / 2);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r) setPx(Math.round(cx + dx), Math.round(cy + dy), c, a);
        }
      }
    }
  };

  const hex = (cx, cy, R, c, a, th) => {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const ang = (-90 + 60 * i) * Math.PI / 180;
      pts.push([cx + R * Math.cos(ang), cy + R * Math.sin(ang)]);
    }
    for (let i = 0; i < 6; i++) {
      const p = pts[i];
      const q = pts[(i + 1) % 6];
      drawLine(p[0], p[1], q[0], q[1], c, a, th);
    }
    return pts;
  };

  // M1 晶格（边长 24，描边 1；drawLine 会重复覆盖同一像素，故单次 alpha 取 0.008，累积后约为极淡底纹）
  const S = 24;
  const HW = Math.sqrt(3) * S;
  for (let row = -1; row * 1.5 * S < H + 2 * S; row++) {
    for (let col = -1; col * HW < W + 2 * HW; col++) {
      const cx = col * HW + (row % 2 ? HW / 2 : 0);
      const cy = row * 1.5 * S;
      hex(cx, cy, S, FG, 0.008, 1);
    }
  }

  // 真实 E-DO 品牌 logo（透明底 PNG，居中放大）
  const logo = decodePngRgba(path.join(SRC_DIR, 'assets', 'brand', 'logo-real.png'));
  const lw = 420, lh = Math.round(logo.h * lw / logo.w);
  const scaled = resizeRgba(logo.data, logo.w, logo.h, lw, lh);
  const ox = Math.round((W - lw) / 2), oy = 62;
  for (let y = 0; y < lh; y++) {
    for (let x = 0; x < lw; x++) {
      const si = (y * lw + x) * 4;
      const a = scaled[si + 3] / 255;
      if (a <= 0) continue;
      setPx(ox + x, oy + y, [scaled[si], scaled[si + 1], scaled[si + 2]], a);
    }
  }

  // 底部固定定位文案（品牌深蓝 5×7 位图字体；不重复绘制 logo 内已有的 E-DO 字样）
  const text = 'BASIC CHEMICALS EXPORTER';
  const scale = 5;
  const charW = 5 * scale + scale;
  const totalW = text.length * charW;
  let x = Math.max(40, Math.round((W - totalW) / 2));
  const y0 = 530;
  for (const ch of text) {
    const g = FONT[ch] || FONT[' '];
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 5; c++) {
        if (g[r][c] !== '1') continue;
        for (let dy = 0; dy < scale; dy++) {
          for (let dx = 0; dx < scale; dx++) {
            setPx(x + c * scale + dx, y0 + r * scale + dy, FG, 1);
          }
        }
      }
    }
    x += charW;
  }

  return encodePng(W, H, buf);
}
