'use client';

import React, { useEffect, useRef, useState } from 'react';

interface CameraCaptureModalProps {
  open: boolean;
  onClose: () => void;
  onCapture: (file: File) => void;
}

type CameraStatus = 'starting' | 'ready' | 'error';

function IconCamera({ className = '' }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
    </svg>
  );
}

function IconClose({ className = '' }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function IconSwitch({ className = '' }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
    </svg>
  );
}

export default function CameraCaptureModal({ open, onClose, onCapture }: CameraCaptureModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const captureButtonRef = useRef<HTMLButtonElement>(null);
  const [status, setStatus] = useState<CameraStatus>('starting');
  const [error, setError] = useState('');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  const stopStream = () => {
    const stream = streamRef.current;
    streamRef.current = null;
    stream?.getTracks().forEach((track) => track.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    const start = async () => {
      setStatus('starting');
      setError('');
      stopStream();

      if (typeof window !== 'undefined' && !window.isSecureContext) {
        setStatus('error');
        setError('The camera needs a secure connection (HTTPS). Open the site over HTTPS or use the photo upload instead.');
        return;
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus('error');
        setError('This browser does not expose a camera API. Please upload a photo instead.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          try {
            await video.play();
          } catch {
            // Some browsers require a user gesture; the controls remain usable.
          }
        }
        setStatus('ready');
        window.setTimeout(() => captureButtonRef.current?.focus(), 50);
      } catch (reason) {
        if (cancelled) return;
        const name = reason instanceof DOMException ? reason.name : '';
        const message =
          name === 'NotAllowedError'
            ? 'Camera access was blocked. Allow camera permission in your browser, then try again, or upload a photo instead.'
            : name === 'NotFoundError'
              ? 'No camera was found on this device. Upload a photo instead.'
              : name === 'NotReadableError'
                ? 'The camera is busy in another app. Close that app and try again, or upload a photo instead.'
                : name === 'OverconstrainedError'
                  ? 'This camera cannot provide a usable video stream. Try switching the camera or upload a photo instead.'
                  : 'The camera could not be started. Check your browser permissions or upload a photo instead.';
        setStatus('error');
        setError(message);
      }
    };

    void start();

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [open, facingMode]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  const handleCapture = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) {
      setError('The photo could not be captured. Please try again or upload a file.');
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setError('The photo could not be captured. Please try again or upload a file.');
          return;
        }
        const file = new File([blob], `camera-${Date.now()}.jpg`, { type: 'image/jpeg' });
        onCapture(file);
        onClose();
      },
      'image/jpeg',
      0.92,
    );
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="presentation">
      <div
        className="absolute inset-0 bg-black/70"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="camera-dialog-title"
        className="relative w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <IconCamera className="h-5 w-5 text-green-600" />
            <h2 id="camera-dialog-title" className="text-sm font-semibold text-gray-900">
              Photograph the ingredient label
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close camera"
            className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
          >
            <IconClose className="h-5 w-5" />
          </button>
        </div>

        <div className="bg-gray-950">
          <div className="relative aspect-[4/3] w-full">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`h-full w-full object-cover ${status === 'ready' ? '' : 'opacity-0'}`}
              aria-label="Camera preview"
            />

            {status !== 'ready' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                {status === 'starting' ? (
                  <>
                    <svg className="h-8 w-8 animate-spin text-green-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <p className="text-sm text-gray-300">Starting the camera...</p>
                  </>
                ) : (
                  <>
                    <IconCamera className="h-9 w-9 text-gray-500" />
                    <p className="max-w-sm text-sm leading-relaxed text-gray-300" role="alert">
                      {error}
                    </p>
                    <button
                      type="button"
                      onClick={onClose}
                      className="mt-1 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
                    >
                      Upload a photo instead
                    </button>
                  </>
                )}
              </div>
            )}

            {status === 'ready' && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-[68%] w-[86%] rounded-lg border-2 border-white/70 shadow-[0_0_0_9999px_rgba(0,0,0,0.18)]" />
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-gray-200 px-5 py-4">
          <p className="max-w-[55%] text-[11px] leading-relaxed text-gray-500">
            Fill the frame with the ingredient block. The photo stays on this device.
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFacingMode((current) => (current === 'environment' ? 'user' : 'environment'))}
              disabled={status !== 'ready'}
              aria-label="Switch camera"
              className="rounded-lg border border-gray-300 p-2.5 text-gray-600 hover:bg-gray-50 disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
            >
              <IconSwitch className="h-4 w-4" />
            </button>
            <button
              ref={captureButtonRef}
              type="button"
              onClick={handleCapture}
              disabled={status !== 'ready'}
              className="flex items-center gap-2 rounded-lg bg-green-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-600 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
            >
              <IconCamera className="h-4 w-4" />
              Capture
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
