/**
 * Place a srcW×srcH index buffer into the top-left of a dstW×srcH buffer.
 * The extra columns on the right are left as index 0 (black padding).
 */
export function compose(
  indices: Uint8Array,
  srcW = 106,
  srcH = 96,
  dstW = 128,
): Uint8Array {
  const out = new Uint8Array(dstW * srcH); // zero-filled => index 0 padding
  for (let y = 0; y < srcH; y++) {
    const srcRow = y * srcW;
    const dstRow = y * dstW;
    for (let x = 0; x < srcW; x++) {
      out[dstRow + x] = indices[srcRow + x];
    }
  }
  return out;
}
