import { useRef } from 'react';
import {
  fillPlacement,
  fitPlacement,
  type Placement,
} from '../lib/capture';

// Output canvas is 128×96; only the left 106 columns are usable.
const OUT_W = 128;
const OUT_H = 96;
const USABLE_W = 106;
const SCALE = 5; // display pixels per output pixel
const MIN = 4; // minimum image size in output pixels

type Mode = 'move' | 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

const HANDLES: Mode[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];

interface Props {
  image: HTMLImageElement;
  placement: Placement;
  /** Called continuously while dragging (cheap; drives the live stage). */
  onChange: (p: Placement) => void;
  /** Called on drag release (triggers the expensive quantize/preview). */
  onCommit: (p: Placement) => void;
}

interface Drag {
  mode: Mode;
  startX: number;
  startY: number;
  start: Placement;
}

function applyDrag(p: Placement, mode: Mode, dx: number, dy: number): Placement {
  let { x, y, w, h } = p;
  if (mode === 'move') {
    return { x: p.x + dx, y: p.y + dy, w, h };
  }
  if (mode.includes('e')) w = p.w + dx;
  if (mode.includes('s')) h = p.h + dy;
  if (mode.includes('w')) {
    x = p.x + dx;
    w = p.w - dx;
  }
  if (mode.includes('n')) {
    y = p.y + dy;
    h = p.h - dy;
  }
  // Enforce a minimum size, keeping the anchored edge fixed.
  if (w < MIN) {
    if (mode.includes('w')) x = p.x + p.w - MIN;
    w = MIN;
  }
  if (h < MIN) {
    if (mode.includes('n')) y = p.y + p.h - MIN;
    h = MIN;
  }
  return { x, y, w, h };
}

// Position (in output px) of each handle relative to the image rect.
function handlePos(p: Placement, mode: Mode): { x: number; y: number } {
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2;
  const left = p.x;
  const right = p.x + p.w;
  const top = p.y;
  const bottom = p.y + p.h;
  switch (mode) {
    case 'nw': return { x: left, y: top };
    case 'n': return { x: cx, y: top };
    case 'ne': return { x: right, y: top };
    case 'e': return { x: right, y: cy };
    case 'se': return { x: right, y: bottom };
    case 's': return { x: cx, y: bottom };
    case 'sw': return { x: left, y: bottom };
    case 'w': return { x: left, y: cy };
    default: return { x: cx, y: cy };
  }
}

export function Editor({ image, placement, onChange, onCommit }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);

  function toOutput(clientX: number, clientY: number) {
    const rect = wrapRef.current!.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / SCALE,
      y: (clientY - rect.top) / SCALE,
    };
  }

  function onPointerDown(e: React.PointerEvent) {
    const t = e.target as HTMLElement;
    const handle = t.dataset.handle as Mode | undefined;
    const isImg = t.dataset.role === 'img';
    if (!handle && !isImg) return;
    const pt = toOutput(e.clientX, e.clientY);
    dragRef.current = {
      mode: handle ?? 'move',
      startX: pt.x,
      startY: pt.y,
      start: placement,
    };
    wrapRef.current!.setPointerCapture(e.pointerId);
    e.preventDefault();
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = dragRef.current;
    if (!d) return;
    const pt = toOutput(e.clientX, e.clientY);
    onChange(applyDrag(d.start, d.mode, pt.x - d.startX, pt.y - d.startY));
  }

  function endDrag(e: React.PointerEvent) {
    if (!dragRef.current) return;
    dragRef.current = null;
    wrapRef.current!.releasePointerCapture(e.pointerId);
    onCommit(placement);
  }

  function set(p: Placement) {
    onChange(p);
    onCommit(p);
  }

  return (
    <div className="editor">
      <div
        ref={wrapRef}
        className="stage-wrap"
        style={{ width: OUT_W * SCALE, height: OUT_H * SCALE }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="stage-clip">
          <img
            src={image.src}
            data-role="img"
            className="stage-img"
            draggable={false}
            style={{
              left: placement.x * SCALE,
              top: placement.y * SCALE,
              width: placement.w * SCALE,
              height: placement.h * SCALE,
            }}
          />
          {/* Right padding: exactly the ignored 22px, rendered black like export */}
          <div
            className="pad-strip"
            style={{ left: USABLE_W * SCALE, width: (OUT_W - USABLE_W) * SCALE }}
          />
          <div className="usable-line" style={{ left: USABLE_W * SCALE }} />
        </div>
        <div className="handle-layer">
          {HANDLES.map((m) => {
            const pos = handlePos(placement, m);
            return (
              <div
                key={m}
                data-handle={m}
                className={`handle handle-${m}`}
                style={{ left: pos.x * SCALE, top: pos.y * SCALE }}
              />
            );
          })}
        </div>
      </div>
      <div className="editor-buttons">
        <span className="hint">
          Drag image to move · drag squares to scale (W/H independent) · right
          {' '}strip is ignored padding
        </span>
        <button type="button" onClick={() => set(fitPlacement(image))}>
          Fit
        </button>
        <button type="button" onClick={() => set(fillPlacement())}>
          Stretch to fill
        </button>
      </div>
    </div>
  );
}
