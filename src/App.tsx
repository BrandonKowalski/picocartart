import { useState } from 'react';
import { Uploader } from './components/Uploader';
import './index.css';

export default function App() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  if (!image) {
    return (
      <main className="app">
        <h1>picocartart cover converter</h1>
        <Uploader onImage={setImage} />
      </main>
    );
  }

  return (
    <main className="app">
      <h1>picocartart cover converter</h1>
      <p>Loaded image: {image.naturalWidth}×{image.naturalHeight}px</p>
      <button onClick={() => setImage(null)}>Start over</button>
    </main>
  );
}
