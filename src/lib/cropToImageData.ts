import type { Area } from 'react-easy-crop';

/**
 * Render the cropped region of `image` (in source-pixel coordinates) scaled
 * to exactly outW×outH and return its RGBA ImageData.
 */
export function cropToImageData(
  image: HTMLImageElement,
  area: Area,
  outW = 106,
  outH = 96,
): ImageData {
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    image,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    outW,
    outH,
  );
  return ctx.getImageData(0, 0, outW, outH);
}
