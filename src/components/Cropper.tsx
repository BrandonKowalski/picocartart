import { useCallback, useState } from 'react';
import Cropper from 'react-easy-crop';
import type { Area } from 'react-easy-crop';

interface Props {
  image: HTMLImageElement;
  onConfirm: (area: Area) => void;
  onCancel: () => void;
}

export function CropStage({ image, onConfirm, onCancel }: Props) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);

  const onCropComplete = useCallback((_: Area, areaPixels: Area) => {
    setArea(areaPixels);
  }, []);

  return (
    <div className="crop-stage">
      <div className="crop-container">
        <Cropper
          image={image.src}
          crop={crop}
          zoom={zoom}
          aspect={106 / 96}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={onCropComplete}
        />
      </div>
      <div className="crop-controls">
        <label>
          Zoom
          <input
            type="range"
            min={1}
            max={5}
            step={0.01}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
          />
        </label>
        <button type="button" onClick={onCancel}>Back</button>
        <button type="button" disabled={!area} onClick={() => area && onConfirm(area)}>
          Confirm crop
        </button>
      </div>
    </div>
  );
}
