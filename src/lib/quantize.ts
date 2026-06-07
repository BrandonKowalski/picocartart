import { utils, buildPaletteSync, applyPaletteSync } from 'image-q';
import type { RGB } from './bmpEncoder';

export interface QuantizeResult {
  indices: Uint8Array; // length width*height, top-down
  palette: RGB[]; // 256 entries; index 0 is black
}

/**
 * Quantize RGBA ImageData to a 256-color indexed image.
 * Index 0 is reserved as black; the image itself is quantized to <=255 colors
 * mapped to indices 1..255. Optional Floyd-Steinberg dithering.
 */
export function quantize(
  imageData: ImageData,
  opts: { dither: boolean },
): QuantizeResult {
  const { width, height } = imageData;

  const inPoint = utils.PointContainer.fromImageData(imageData);

  const builtPalette = buildPaletteSync([inPoint], {
    colorDistanceFormula: 'euclidean',
    paletteQuantization: 'wuquant',
    colors: 255,
  });

  const outPoint = applyPaletteSync(inPoint, builtPalette, {
    colorDistanceFormula: 'euclidean',
    imageQuantization: opts.dither ? 'floyd-steinberg' : 'nearest',
  });

  // Build palette: index 0 = black, 1..255 = built palette colors.
  const palettePoints = builtPalette.getPointContainer().getPointArray();
  const palette: RGB[] = new Array(256);
  palette[0] = { r: 0, g: 0, b: 0 };
  const colorToIndex = new Map<number, number>();
  for (let i = 0; i < 255; i++) {
    const pt = palettePoints[i];
    if (pt) {
      palette[i + 1] = { r: pt.r, g: pt.g, b: pt.b };
      colorToIndex.set((pt.r << 16) | (pt.g << 8) | pt.b, i + 1);
    } else {
      palette[i + 1] = { r: 0, g: 0, b: 0 };
    }
  }

  // Map each output pixel (which is exactly a palette color) back to its index.
  const outArr = outPoint.toUint8Array();
  const indices = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) {
    const r = outArr[i * 4];
    const g = outArr[i * 4 + 1];
    const b = outArr[i * 4 + 2];
    const key = (r << 16) | (g << 8) | b;
    // Invariant: applyPaletteSync only ever writes colors from `builtPalette`,
    // so every key is present. The `?? 0` is an unreachable safety net (black).
    indices[i] = colorToIndex.get(key) ?? 0;
  }

  return { indices, palette };
}
