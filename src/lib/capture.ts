/**
 * Placement of the source image within the 106×96 usable output area, in output
 * pixels. x/y is the top-left of the image (may be negative or extend past the
 * edges); w/h are independent (no aspect-ratio lock), so the image may stretch.
 */
export interface Placement {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Render the placed image into the usable area and return its RGBA ImageData.
 * Areas not covered by the image are black (index 0 after quantization). The
 * right-side padding is added later by `compose`; here we only produce the
 * outW×outH usable region.
 */
export function captureImageData(
  image: HTMLImageElement,
  placement: Placement,
  outW = 106,
  outH = 96,
): ImageData {
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, outW, outH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, placement.x, placement.y, placement.w, placement.h);
  return ctx.getImageData(0, 0, outW, outH);
}

/** Whole image visible inside the usable area, centered (preserves aspect). */
export function fitPlacement(
  image: HTMLImageElement,
  usableW = 106,
  usableH = 96,
): Placement {
  const scale = Math.min(
    usableW / image.naturalWidth,
    usableH / image.naturalHeight,
  );
  const w = image.naturalWidth * scale;
  const h = image.naturalHeight * scale;
  return { x: (usableW - w) / 2, y: (usableH - h) / 2, w, h };
}

/** Stretch the image to exactly fill the usable area (ignores aspect). */
export function fillPlacement(usableW = 106, usableH = 96): Placement {
  return { x: 0, y: 0, w: usableW, h: usableH };
}
