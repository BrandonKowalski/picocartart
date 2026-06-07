import { useMemo, useState } from 'react';
import type { Area } from 'react-easy-crop';
import { Uploader } from './components/Uploader';
import { CropStage } from './components/Cropper';
import { Controls } from './components/Controls';
import { Preview } from './components/Preview';
import { cropToImageData } from './lib/cropToImageData';
import { quantize } from './lib/quantize';
import { compose } from './lib/compose';
import { encodeBmp } from './lib/bmpEncoder';
import './index.css';

export default function App() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [area, setArea] = useState<Area | null>(null);
  const [dither, setDither] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const result = useMemo(() => {
    if (!image || !area) return null;
    try {
      const cropped = cropToImageData(image, area);
      const { indices, palette } = quantize(cropped, { dither });
      const composed = compose(indices);
      return { composed, palette };
    } catch (e) {
      console.error(e);
      setError('Failed to process the image.');
      return null;
    }
  }, [image, area, dither]);

  function download() {
    if (!result) return;
    const bytes = encodeBmp(result.composed, result.palette);
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'image/bmp' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cover.bmp';
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!image) {
    return (
      <main className="app">
        <h1>picocartart cover converter</h1>
        <Uploader
          onImage={(img) => {
            setError(null);
            setImage(img);
            setArea(null);
          }}
        />
      </main>
    );
  }

  if (!area) {
    return (
      <main className="app">
        <h1>picocartart cover converter</h1>
        <CropStage
          image={image}
          onConfirm={setArea}
          onCancel={() => setImage(null)}
        />
      </main>
    );
  }

  return (
    <main className="app">
      <h1>picocartart cover converter</h1>
      {error && <p className="error">{error}</p>}
      {result && (
        <Preview indices={result.composed} palette={result.palette} />
      )}
      <Controls
        dither={dither}
        onDitherChange={setDither}
        onBack={() => setArea(null)}
        onDownload={download}
      />
    </main>
  );
}
