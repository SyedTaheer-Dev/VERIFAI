import { ImagePlus, UploadCloud, X } from 'lucide-react';
import { useRef, useState } from 'react';

export default function FileDropzone({ preview, setPreview, setImageFile }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = file => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file only.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('Image should be under 10MB.');
      return;
    }
    setImageFile?.(file);
    const reader = new FileReader();
    reader.onload = event => setPreview(event.target.result);
    reader.readAsDataURL(file);
  };

  return (
    <div
      className={`dropzone ${dragging ? 'dragging' : ''} ${preview ? 'has-preview' : ''}`}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files?.[0]); }}
    >
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={e => handleFile(e.target.files?.[0])} />
      {preview ? (
        <>
          <img src={preview} alt="Uploaded evidence preview" />
          <button className="remove-preview" onClick={() => { setPreview(''); setImageFile?.(null); }} aria-label="Remove image"><X size={18} /></button>
        </>
      ) : (
        <button className="dropzone-inner" type="button" onClick={() => inputRef.current?.click()}>
          <UploadCloud size={34} />
          <strong>Drag & drop image here</strong>
          <span>PNG, JPG, WebP up to 10MB</span>
          <em><ImagePlus size={15} /> Choose File</em>
        </button>
      )}
    </div>
  );
}
