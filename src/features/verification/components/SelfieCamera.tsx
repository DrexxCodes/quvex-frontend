'use client';

import { Camera, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';

/**
 * A LIVE selfie: the camera opens in the page and the photo is taken from the video. There is no "choose a file" here on purpose,
 * so a photo taken earlier (or of someone else) cannot be uploaded. The person holds their ID next to their face.
 */
export function SelfieCamera({ onCapture, captured }: { onCapture: (blob: Blob | null) => void; captured: Blob | null }) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const [state, setState] = useState<'idle' | 'starting' | 'live' | 'denied' | 'unsupported'>('idle');

  const stop = useCallback(() => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  }, []);
  useEffect(() => stop, [stop]);
  const preview = useMemo(() => (captured ? URL.createObjectURL(captured) : null), [captured]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  async function start() {
    if (!navigator.mediaDevices?.getUserMedia) return setState('unsupported');
    setState('starting');
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
      stream.current = s;
      if (video.current) {
        video.current.srcObject = s;
        await video.current.play();
      }
      setState('live');
    } catch {
      setState('denied');
    }
  }

  function snap() {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    const scale = Math.min(1, 1024 / Math.max(v.videoWidth, v.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(v.videoWidth * scale);
    canvas.height = Math.round(v.videoHeight * scale);
    canvas.getContext('2d')?.drawImage(v, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((b) => { if (b) { onCapture(b); stop(); setState('idle'); } }, 'image/jpeg', 0.85);
  }

  if (captured && preview) {
    return (
      <div className="space-y-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={preview} alt="Your selfie" className="aspect-[4/3] w-full rounded-card bg-muted object-cover [transform:scaleX(-1)]" />
        <Button variant="outline" onClick={() => { onCapture(null); void start(); }}><RefreshCw className="size-4" aria-hidden="true" />Retake</Button>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-black/90">
        <video ref={video} playsInline muted className="size-full object-cover [transform:scaleX(-1)]" />
        {state !== 'live' ? <div className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-white/80">{state === 'denied' ? 'Camera blocked. Allow camera access in your browser settings, then try again.' : state === 'unsupported' ? 'This browser cannot open the camera. Try another browser or phone.' : 'Hold your ID next to your face, in good light.'}</div> : null}
      </div>
      {state === 'live' ? <Button size="lg" className="w-full" onClick={snap}><Camera className="size-5" aria-hidden="true" />Take selfie</Button> : <Button size="lg" variant="outline" className="w-full" loading={state === 'starting'} onClick={() => void start()}><Camera className="size-5" aria-hidden="true" />Open camera</Button>}
    </div>
  );
}
