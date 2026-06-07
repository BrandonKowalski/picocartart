export interface RGB {
  r: number;
  g: number;
  b: number;
}

/**
 * Encode an 8 bpp (256-color) BMP.
 * @param indices Palette indices, length width*height, in top-down row order.
 * @param palette Up to 256 RGB entries (missing entries are treated as black).
 */
export function encodeBmp(
  indices: Uint8Array,
  palette: RGB[],
  width = 128,
  height = 96,
): Uint8Array {
  // 8 bpp: 1 byte per pixel. Rows are padded to a 4-byte boundary.
  const rowSize = Math.ceil(width / 4) * 4;
  const pixelDataSize = rowSize * height;
  const headerSize = 14 + 40 + 256 * 4; // file header + info header + palette
  const fileSize = headerSize + pixelDataSize;

  const buf = new ArrayBuffer(fileSize);
  const dv = new DataView(buf);
  const bytes = new Uint8Array(buf);

  // BITMAPFILEHEADER (14 bytes)
  dv.setUint8(0, 0x42); // 'B'
  dv.setUint8(1, 0x4d); // 'M'
  dv.setUint32(2, fileSize, true);
  dv.setUint32(6, 0, true); // reserved
  dv.setUint32(10, headerSize, true); // pixel data offset

  // BITMAPINFOHEADER (40 bytes)
  dv.setUint32(14, 40, true); // biSize
  dv.setInt32(18, width, true); // biWidth
  dv.setInt32(22, height, true); // biHeight (positive = bottom-up)
  dv.setUint16(26, 1, true); // biPlanes
  dv.setUint16(28, 8, true); // biBitCount
  dv.setUint32(30, 0, true); // biCompression = BI_RGB
  dv.setUint32(34, pixelDataSize, true); // biSizeImage
  dv.setInt32(38, 2835, true); // biXPelsPerMeter (~72 dpi)
  dv.setInt32(42, 2835, true); // biYPelsPerMeter
  dv.setUint32(46, 256, true); // biClrUsed
  dv.setUint32(50, 0, true); // biClrImportant

  // Palette: 256 BGRA entries
  let p = 54;
  for (let i = 0; i < 256; i++) {
    const c = palette[i] ?? { r: 0, g: 0, b: 0 };
    bytes[p++] = c.b;
    bytes[p++] = c.g;
    bytes[p++] = c.r;
    bytes[p++] = 0;
  }

  // Pixel data, written bottom-up
  for (let y = 0; y < height; y++) {
    const srcRow = y * width;
    const dstRow = headerSize + (height - 1 - y) * rowSize;
    for (let x = 0; x < width; x++) {
      bytes[dstRow + x] = indices[srcRow + x];
    }
  }

  return bytes;
}
