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
    // Copy one source row into the top-left of the destination row; the
    // remaining dstW - srcW columns stay 0 (black padding).
    out.set(indices.subarray(y * srcW, y * srcW + srcW), y * dstW);
  }
  return out;
}
