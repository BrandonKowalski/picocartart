import { useState } from 'react';

interface Props {
  onImage: (img: HTMLImageElement) => void;
}

const ACCEPTED = ['image/png', 'image/jpeg'];

export function Uploader({ onImage }: Props) {
  const [error, setError] = useState<string | null>(null);

  function handleFile(file: File | undefined) {
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) {
      setError('Please upload a PNG or JPG image.');
      return;
    }
    setError(null);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      onImage(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError('Could not decode that image.');
    };
    img.src = url;
  }

  return (
    <label
      htmlFor="uploader-input"
      className="uploader"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        handleFile(e.dataTransfer.files[0]);
      }}
    >
      <input
        id="uploader-input"
        type="file"
        accept="image/png,image/jpeg"
        hidden
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <p>Drop a PNG or JPG here, or click to choose</p>
      {error && <p className="error">{error}</p>}
    </label>
  );
}
