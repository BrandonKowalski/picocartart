import { useEffect, useRef } from 'react';
import type { RGB } from '../lib/bmpEncoder';

interface Props {
  indices: Uint8Array; // length width*height
  palette: RGB[];
  width?: number;
  height?: number;
  usedWidth?: number;
  scale?: number;
}

export function Preview({
  indices,
  palette,
  width = 128,
  height = 96,
  usedWidth = 106,
  scale = 4,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = ctx.createImageData(width, height);
    for (let i = 0; i < width * height; i++) {
      const c = palette[indices[i]] ?? { r: 0, g: 0, b: 0 };
      img.data[i * 4] = c.r;
      img.data[i * 4 + 1] = c.g;
      img.data[i * 4 + 2] = c.b;
      img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, [indices, palette, width, height]);

  return (
    <div
      className="preview-wrap"
      style={{ width: width * scale, height: height * scale }}
    >
      <canvas
        ref={ref}
        className="preview"
        style={{
          width: width * scale,
          height: height * scale,
          imageRendering: 'pixelated',
        }}
      />
      {/* divider showing the used 106px region vs padding */}
      <div
        className="used-divider"
        style={{ left: usedWidth * scale }}
        title="Right of this line is ignored padding"
      />
    </div>
  );
}
