export interface RGBA {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
  a: number; // 0-1
}

export interface HSL {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
}

export interface CMYK {
  c: number; // 0-100
  m: number; // 0-100
  y: number; // 0-100
  k: number; // 0-100
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function parseHex(raw: string): RGBA | null {
  const cleaned = raw.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]+$/.test(cleaned)) return null;

  if (cleaned.length === 3 || cleaned.length === 4) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    const a = cleaned.length === 4 ? parseInt(cleaned[3] + cleaned[3], 16) / 255 : 1;
    return { r, g, b, a };
  }

  if (cleaned.length === 6 || cleaned.length === 8) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    const a = cleaned.length === 8 ? parseInt(cleaned.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a };
  }

  return null;
}

export function rgbToHex(r: number, g: number, b: number, a?: number, uppercase = true): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  let out = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  if (a !== undefined && a < 1) {
    out += toHex(clamp(a, 0, 1) * 255);
  }
  return uppercase ? out.toUpperCase() : out.toLowerCase();
}

export function rgbToHsl(r: number, g: number, b: number): HSL {
  const rn = clamp(r, 0, 255) / 255;
  const gn = clamp(g, 0, 255) / 255;
  const bn = clamp(b, 0, 255) / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }

  return {
    h: Math.round(h) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;

  let r1 = 0;
  let g1 = 0;
  let b1 = 0;

  if (hn < 60) {
    r1 = c;
    g1 = x;
  } else if (hn < 120) {
    r1 = x;
    g1 = c;
  } else if (hn < 180) {
    g1 = c;
    b1 = x;
  } else if (hn < 240) {
    g1 = x;
    b1 = c;
  } else if (hn < 300) {
    r1 = x;
    b1 = c;
  } else {
    r1 = c;
    b1 = x;
  }

  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

export function rgbToCmyk(r: number, g: number, b: number): CMYK {
  const rn = clamp(r, 0, 255) / 255;
  const gn = clamp(g, 0, 255) / 255;
  const bn = clamp(b, 0, 255) / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k >= 1) return { c: 0, m: 0, y: 0, k: 100 };
  return {
    c: Math.round(((1 - rn - k) / (1 - k)) * 100),
    m: Math.round(((1 - gn - k) / (1 - k)) * 100),
    y: Math.round(((1 - bn - k) / (1 - k)) * 100),
    k: Math.round(k * 100),
  };
}

export function relativeLuminance(r: number, g: number, b: number): number {
  const toLinear = (c: number) => {
    const s = clamp(c, 0, 255) / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function contrastRatio(
  c1: { r: number; g: number; b: number },
  c2: { r: number; g: number; b: number }
): number {
  const l1 = relativeLuminance(c1.r, c1.g, c1.b);
  const l2 = relativeLuminance(c2.r, c2.g, c2.b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function bestTextColor(r: number, g: number, b: number): '#FFFFFF' | '#0F172A' {
  const whiteRatio = contrastRatio({ r, g, b }, { r: 255, g: 255, b: 255 });
  const darkRatio = contrastRatio({ r, g, b }, { r: 15, g: 23, b: 42 });
  return whiteRatio >= darkRatio ? '#FFFFFF' : '#0F172A';
}

export type HarmonyScheme =
  | 'analogous'
  | 'complementary'
  | 'triadic'
  | 'split-complementary'
  | 'tetradic'
  | 'monochromatic';

export function generateHarmonyHexes(baseHex: string, scheme: HarmonyScheme): string[] {
  const parsed = parseHex(baseHex) ?? { r: 59, g: 130, b: 246, a: 1 };
  const { h, s, l } = rgbToHsl(parsed.r, parsed.g, parsed.b);

  const fromHsl = (nh: number, ns: number, nl: number) => {
    const { r, g, b } = hslToRgb(nh, clamp(ns, 5, 100), clamp(nl, 8, 94));
    return rgbToHex(r, g, b);
  };

  switch (scheme) {
    case 'complementary':
      return [
        fromHsl(h, s, Math.max(18, l - 16)),
        rgbToHex(parsed.r, parsed.g, parsed.b),
        fromHsl(h, Math.max(15, s - 20), Math.min(88, l + 22)),
        fromHsl(h + 180, s, l),
        fromHsl(h + 180, s, Math.max(18, l - 18)),
      ];
    case 'analogous':
      return [
        fromHsl(h - 40, s, l),
        fromHsl(h - 20, s, l),
        rgbToHex(parsed.r, parsed.g, parsed.b),
        fromHsl(h + 20, s, l),
        fromHsl(h + 40, s, l),
      ];
    case 'triadic':
      return [
        rgbToHex(parsed.r, parsed.g, parsed.b),
        fromHsl(h, Math.max(15, s - 15), Math.min(88, l + 20)),
        fromHsl(h + 120, s, l),
        fromHsl(h + 240, s, l),
        fromHsl(h + 240, s, Math.max(18, l - 18)),
      ];
    case 'split-complementary':
      return [
        fromHsl(h, s, Math.max(18, l - 16)),
        rgbToHex(parsed.r, parsed.g, parsed.b),
        fromHsl(h + 150, s, l),
        fromHsl(h + 210, s, l),
        fromHsl(h + 180, Math.max(15, s - 25), Math.min(90, l + 24)),
      ];
    case 'tetradic':
      return [
        rgbToHex(parsed.r, parsed.g, parsed.b),
        fromHsl(h + 90, s, l),
        fromHsl(h + 180, s, l),
        fromHsl(h + 270, s, l),
        fromHsl(h, Math.max(10, s - 30), Math.min(92, l + 26)),
      ];
    case 'monochromatic':
      return [
        fromHsl(h, s, 18),
        fromHsl(h, s, 34),
        rgbToHex(parsed.r, parsed.g, parsed.b),
        fromHsl(h, Math.max(15, s - 10), 70),
        fromHsl(h, Math.max(10, s - 20), 88),
      ];
  }
}
