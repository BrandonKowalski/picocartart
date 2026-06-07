import { useState } from 'react';
import type { Area } from 'react-easy-crop';
import { Uploader } from './components/Uploader';
import { CropStage } from './components/Cropper';
import './index.css';

export default function App() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [area, setArea] = useState<Area | null>(null);

  if (!image) {
    return (
      <main className="app">
        <h1>picocartart cover converter</h1>
        <Uploader
          onImage={(img) => {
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
      <p>
        Crop confirmed: {Math.round(area.width)}×{Math.round(area.height)}px
        region
      </p>
      <button onClick={() => setArea(null)}>Back to crop</button>
    </main>
  );
}
