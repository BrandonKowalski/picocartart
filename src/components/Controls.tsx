interface Props {
  dither: boolean;
  onDitherChange: (v: boolean) => void;
  onBack: () => void;
  onDownload: () => void;
}

export function Controls({
  dither,
  onDitherChange,
  onBack,
  onDownload,
}: Props) {
  return (
    <div className="controls">
      <label>
        <input
          type="checkbox"
          checked={dither}
          onChange={(e) => onDitherChange(e.target.checked)}
        />
        Dithering
      </label>
      <button type="button" onClick={onBack}>New image</button>
      <button type="button" onClick={onDownload}>Download .bmp</button>
    </div>
  );
}
