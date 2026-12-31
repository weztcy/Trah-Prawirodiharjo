'use client';

/* eslint-disable @next/next/no-img-element */

import { Check, Minus, Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cropAndCompressImageFile } from '@/lib/photo';

type PhotoCropperProps = {
  file: File;
  onCancel: () => void;
  onComplete: (file: File) => Promise<void> | void;
};

type ImageSize = { width: number; height: number };
type DragState = { pointerId: number; startX: number; startY: number; offsetX: number; offsetY: number };

const defaultViewportSize = 320;
const minimumZoom = 1;
const maximumZoom = 3;

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(Math.max(value, minimum), maximum);
}

export function PhotoCropper({ file, onCancel, onComplete }: PhotoCropperProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [objectUrl, setObjectUrl] = useState<string>();
  const [imageSize, setImageSize] = useState<ImageSize>();
  const [viewportSize, setViewportSize] = useState(defaultViewportSize);
  const [zoom, setZoom] = useState(minimumZoom);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const nextObjectUrl = URL.createObjectURL(file);
    setObjectUrl(nextObjectUrl);
    setImageSize(undefined);
    setZoom(minimumZoom);
    setOffset({ x: 0, y: 0 });
    setError('');
    return () => URL.revokeObjectURL(nextObjectUrl);
  }, [file]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;
    const resize = () => setViewportSize(frame.getBoundingClientRect().width || defaultViewportSize);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const baseScale = imageSize ? Math.max(viewportSize / imageSize.width, viewportSize / imageSize.height) : 1;
  const renderedWidth = imageSize ? imageSize.width * baseScale * zoom : viewportSize;
  const renderedHeight = imageSize ? imageSize.height * baseScale * zoom : viewportSize;
  const maximumOffsetX = Math.max(0, (renderedWidth - viewportSize) / 2);
  const maximumOffsetY = Math.max(0, (renderedHeight - viewportSize) / 2);

  const updateZoom = (nextZoom: number) => {
    const safeZoom = clamp(nextZoom, minimumZoom, maximumZoom);
    setZoom(safeZoom);
    setOffset((current) => ({
      x: clamp(current.x, -Math.max(0, (imageSize ? imageSize.width * baseScale * safeZoom : viewportSize) - viewportSize) / 2, Math.max(0, (imageSize ? imageSize.width * baseScale * safeZoom : viewportSize) - viewportSize) / 2),
      y: clamp(current.y, -Math.max(0, (imageSize ? imageSize.height * baseScale * safeZoom : viewportSize) - viewportSize) / 2, Math.max(0, (imageSize ? imageSize.height * baseScale * safeZoom : viewportSize) - viewportSize) / 2),
    }));
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (processing) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, offsetX: offset.x, offsetY: offset.y };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    setOffset({
      x: clamp(drag.offsetX + event.clientX - drag.startX, -maximumOffsetX, maximumOffsetX),
      y: clamp(drag.offsetY + event.clientY - drag.startY, -maximumOffsetY, maximumOffsetY),
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const applyCrop = async () => {
    if (!imageSize || processing) return;
    try {
      setProcessing(true);
      setError('');
      const croppedFile = await cropAndCompressImageFile(file, { viewportSize, offsetX: offset.x, offsetY: offset.y, zoom });
      await onComplete(croppedFile);
    } catch (cropError) {
      setError(cropError instanceof Error ? cropError.message : 'Foto tidak dapat diproses.');
      setProcessing(false);
    }
  };

  return (
    <div className="photo-cropper-backdrop" role="presentation">
      <div className="photo-cropper" role="dialog" aria-modal="true" aria-labelledby="photo-cropper-title">
        <button className="drawer-close" type="button" onClick={onCancel} aria-label="Tutup cropper" disabled={processing}><X size={16} /></button>
        <div className="photo-cropper-heading">
          <span className="eyebrow">Foto profil</span>
          <h3 id="photo-cropper-title" className="serif">Atur potongan foto.</h3>
          <p>Geser foto untuk mengatur posisi di dalam bingkai square.</p>
        </div>
        <div
          ref={frameRef}
          className="photo-cropper-frame"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {objectUrl && <img className="photo-cropper-image" src={objectUrl} alt="Pratinjau foto yang akan dipotong" draggable={false} onLoad={(event) => setImageSize({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })} style={{ width: renderedWidth, height: renderedHeight, transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))` }} />}
          <span className="photo-cropper-corners" aria-hidden="true" />
          {!imageSize && <span className="photo-cropper-loading">Memuat foto…</span>}
        </div>
        <div className="photo-cropper-controls">
          <button type="button" className="photo-cropper-zoom-button" onClick={() => updateZoom(zoom - 0.1)} disabled={processing || zoom <= minimumZoom} aria-label="Perkecil foto"><Minus size={15} /></button>
          <input type="range" min={minimumZoom} max={maximumZoom} step="0.01" value={zoom} onChange={(event) => updateZoom(Number(event.target.value))} disabled={processing} aria-label="Atur zoom foto" />
          <button type="button" className="photo-cropper-zoom-button" onClick={() => updateZoom(zoom + 0.1)} disabled={processing || zoom >= maximumZoom} aria-label="Perbesar foto"><Plus size={15} /></button>
          <span>{Math.round(zoom * 100)}%</span>
        </div>
        {error && <p className="photo-cropper-error">{error}</p>}
        <div className="photo-cropper-actions">
          <button type="button" className="button-secondary" onClick={onCancel} disabled={processing}>Batal</button>
          <button type="button" className="button-primary" onClick={applyCrop} disabled={!imageSize || processing}>{processing ? 'Memproses…' : <>Gunakan foto <Check size={15} /></>}</button>
        </div>
      </div>
    </div>
  );
}
