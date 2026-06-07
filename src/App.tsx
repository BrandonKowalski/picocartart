import { useMemo, useState } from 'react';
import { Uploader } from './components/Uploader';
import { Editor } from './components/Editor';
import { Controls } from './components/Controls';
import { Preview } from './components/Preview';
import { captureImageData, fitPlacement, type Placement } from './lib/capture';
import { quantize } from './lib/quantize';
import { compose } from './lib/compose';
import { encodeBmp } from './lib/bmpEncoder';
import type { RGB } from './lib/bmpEncoder';
import './index.css';

export default function App() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  // `placement` drives the live editor; `committed` drives the expensive
  // quantize/preview and only updates on drag release (keeps dragging smooth).
  const [placement, setPlacement] = useState<Placement | null>(null);
  const [committed, setCommitted] = useState<Placement | null>(null);
  const [dither, setDither] = useState(true);

  const result = useMemo<
    { composed: Uint8Array; palette: RGB[] } | { error: string } | null
  >(() => {
    if (!image || !committed) return null;
    try {
      const captured = captureImageData(image, committed);
      const { indices, palette } = quantize(captured, { dither });
      const composed = compose(indices);
      return { composed, palette };
    } catch (e) {
      console.error(e);
      return { error: 'Failed to process the image.' };
    }
  }, [image, committed, dither]);

  const output = result && 'composed' in result ? result : null;
  const error = result && 'error' in result ? result.error : null;

  function loadImage(img: HTMLImageElement) {
    const p = fitPlacement(img);
    setImage(img);
    setPlacement(p);
    setCommitted(p);
  }

  function download() {
    if (!output) return;
    const bytes = encodeBmp(output.composed, output.palette);
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'image/bmp' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cover.bmp';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  if (!image || !placement) {
    return (
      <main className="app">
        <header className="masthead">
        <h1>picocartart</h1>
        <p className="tagline">.bmp cover art converter for picolauncher</p>
      </header>
        <Uploader onImage={loadImage} />
      </main>
    );
  }

  return (
    <main className="app">
      <header className="masthead">
        <h1>picocartart</h1>
        <p className="tagline">.bmp cover art converter for picolauncher</p>
      </header>
      <Editor
        image={image}
        placement={placement}
        onChange={setPlacement}
        onCommit={setCommitted}
      />
      {error && <p className="error">{error}</p>}
      <p className="preview-label">Output preview (128×96, right 22px padding)</p>
      {output && <Preview indices={output.composed} palette={output.palette} />}
      <Controls
        dither={dither}
        onDitherChange={setDither}
        onBack={() => setImage(null)}
        onDownload={download}
      />
    </main>
  );
}
