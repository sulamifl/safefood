'use client';

import React, { useState, useRef, useEffect, ChangeEvent } from 'react';

// ─── Icons ────────────────────────────────────────────────────────────────────

function IconUpload({ className = '' }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
    </svg>
  );
}

function IconSparkles({ className = '' }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
    </svg>
  );
}

function IconBell({ className = '' }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
    </svg>
  );
}

function IconCheck({ className = '' }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );
}

function IconWarning({ className = '' }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
    </svg>
  );
}

function IconShield({ className = '' }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
    </svg>
  );
}

function IconMenu({ className = '' }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
    </svg>
  );
}

function IconX({ className = '' }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function Spinner({ className = '' }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

// ─── Navbar ───────────────────────────────────────────────────────────────────

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { href: '#features', label: 'Features' },
    { href: '#how-it-works', label: 'How it Works' },
    { href: '#upload', label: 'Upload' },
    { href: '#contact', label: 'Contact' },
  ];

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <a href="#" className="flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 rounded" aria-label="Allergy Scanner home">
            <IconShield className="w-6 h-6 text-green-500" />
            <span className="text-lg font-bold text-gray-900 tracking-tight">
              Allergy<span className="text-green-500">Scanner</span>
            </span>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 rounded"
              >
                {l.label}
              </a>
            ))}
          </nav>

          {/* CTA */}
          <div className="hidden md:block">
            <a
              href="#upload"
              className="inline-flex items-center px-4 py-2 bg-green-500 text-white text-sm font-semibold rounded-lg hover:bg-green-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
            >
              Try Now
            </a>
          </div>

          {/* Mobile trigger */}
          <button
            className="md:hidden p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <IconX className="w-5 h-5" /> : <IconMenu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 py-4 space-y-1">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
            >
              {l.label}
            </a>
          ))}
          <a
            href="#upload"
            onClick={() => setMobileOpen(false)}
            className="block mt-2 px-4 py-2 bg-green-500 text-white text-sm font-semibold rounded-lg text-center hover:bg-green-600 transition-colors"
          >
            Try Now
          </a>
        </div>
      )}
    </header>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="bg-[#F9FAFB] py-20 sm:py-28 px-4">
      <div className="max-w-3xl mx-auto text-center">
        <h1
          id="hero-heading"
          className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight tracking-tight"
        >
          Scan Ingredients.
          <br />
          <span className="text-green-500">Avoid Allergens.</span>
        </h1>
        <p className="mt-6 text-lg sm:text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed">
          Reliable allergen detection from labels. Scan product photos and eat safely.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="#upload"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
          >
            <IconUpload className="w-4 h-4" />
            Scan a Product
          </a>
          <a
            href="#how-it-works"
            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
          >
            Learn More
          </a>
        </div>

        {/* Trust Bar */}
        <div className="mt-12 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-gray-400 font-medium">
          {['No account needed', '100% private', 'Fast results'].map((t) => (
            <span key={t} className="flex items-center gap-1.5">
              <IconCheck className="w-4 h-4 text-green-500" />
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Features ─────────────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: <IconUpload className="w-6 h-6 text-green-500" />,
    title: 'Upload Ingredient Photo',
    description:
      'Take a photo or upload an image of any product label. Our OCR engine reads the text precisely from the image.',
  },
  {
    icon: <IconSparkles className="w-6 h-6 text-green-500" />,
    title: 'AI Ingredient Analysis',
    description:
      'Our AI cross-references every ingredient with your personal allergy profile to flag potential risks.',
  },
  {
    icon: <IconBell className="w-6 h-6 text-green-500" />,
    title: 'Accurate Allergy Alert',
    description:
      'Get a clear green or red result in seconds. Know exactly which ingredient triggered the warning.',
  },
];

function Features() {
  return (
    <section id="features" aria-labelledby="features-heading" className="bg-white py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-green-500 mb-2">Features</p>
          <h2 id="features-heading" className="text-3xl sm:text-4xl font-bold text-gray-900">
            Eat sustainably and safely
          </h2>
          <p className="mt-3 text-gray-500 max-w-xl mx-auto">
            Simple, fast, and accurate. No complicated setup required.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="p-6 border border-gray-200 rounded-lg bg-[#F9FAFB] hover:border-green-300 transition-colors"
            >
              <div className="w-10 h-10 flex items-center justify-center bg-green-50 rounded-lg mb-4">
                {f.icon}
              </div>
              <h3 className="text-base font-semibold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── How It Works ─────────────────────────────────────────────────────────────

const STEPS = [
  {
    number: '01',
    title: 'Enter Your Allergens',
    description: 'Type in the allergens you want to avoid — peanuts, lactose, gluten, and more.',
  },
  {
    number: '02',
    title: 'Upload Product Photo',
    description: 'Take a photo or upload an image of the ingredient list on the back of the product.',
  },
  {
    number: '03',
    title: 'Get Your Safety Result',
    description: 'Receive a clear Safe or Warning result in seconds, with the exact ingredient highlighted.',
  },
];

function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-heading" className="bg-[#F9FAFB] py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-green-500 mb-2">How It Works</p>
          <h2 id="how-heading" className="text-3xl sm:text-4xl font-bold text-gray-900">
            Three simple steps
          </h2>
          <p className="mt-3 text-gray-500 max-w-xl mx-auto">
            From scan to result in under 10 seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {/* Connector line (desktop only) */}
          <div className="hidden md:block absolute top-8 left-[calc(16.67%+1rem)] right-[calc(16.67%+1rem)] h-px bg-gray-200" aria-hidden="true" />

          {STEPS.map((s) => (
            <div key={s.number} className="relative flex flex-col items-center text-center p-6">
              <div className="w-16 h-16 flex items-center justify-center bg-green-500 text-white text-xl font-bold rounded-lg mb-5 relative z-10">
                {s.number}
              </div>
              <h3 className="text-base font-semibold text-gray-900 mb-2">{s.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{s.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Upload Demo ──────────────────────────────────────────────────────────────

import { createWorker } from 'tesseract.js';

// ─── Constants & Utils ───────────────────────────────────────────────────────

const ALLERGEN_REGISTRY: Record<string, string[]> = {
  'milk': ['moloko', 'lactose', 'whey', 'casein', 'cream', 'butter', 'молоко', 'лактоза', 'сыворотка', 'казеин', 'сливки', 'масло'],
  'peanut': ['araсhis', 'groundnut', 'арахис', 'земляной орех'],
  'gluten': ['wheat', 'barley', 'rye', 'pshenitsa', 'yachmen', 'rozh', 'пшеница', 'ячмень', 'рожь', 'клейковина'],
  'soy': ['soya', 'lecithin', 'соя', 'лецитин'],
  'egg': ['albumen', 'yolk', 'yaits', 'яйцо', 'белок', 'желток'],
  'fish': ['rib', 'рыба'],
  'nuts': ['almond', 'hazelnut', 'walnut', 'cashew', 'pecan', 'pistachio', 'миндаль', 'фундук', 'грецкий орех', 'кешью', 'пекан', 'фисташка'],
  'lactose': ['milk', 'whey', 'casein', 'cream', 'лактоза', 'молоко', 'сыворотка'],
};

const CROSS_ALLERGY_MAP: Record<string, string[]> = {
  'peanut': ['soy', 'peas', 'lentils', 'beans', 'legumes', 'соя', 'горох', 'чечевица', 'фасоль', 'бобовые'],
  'milk': ['beef', 'говядина'],
  'latex': ['banana', 'avocado', 'kiwi', 'chestnut', 'банан', 'авокадо', 'киви', 'каштан'],
};

/**
 * Standardizes text by converting to lowercase, removing extra symbols,
 * and normalizing whitespace.
 */
function standardizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\sа-яё]/gi, ' ') // Keep alphanumeric and spaces (including Cyrillic)
    .replace(/\s+/g, ' ')         // Normalize multiple spaces
    .trim();
}

// ─── Scan safety limits ──────────────────────────────────────────────────────

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const IMAGE_PREP_TIMEOUT_MS = 20_000;
const OCR_INIT_TIMEOUT_MS = 60_000;
const OCR_RECOGNIZE_TIMEOUT_MS = 90_000;

type ScanFailureCode =
  | 'IMAGE_DECODE'
  | 'IMAGE_TIMEOUT'
  | 'OCR_INIT_FAILED'
  | 'OCR_INIT_TIMEOUT'
  | 'OCR_FAILED'
  | 'OCR_TIMEOUT';

type ScanStage = 'idle' | 'preparing' | 'loading-ocr' | 'recognizing' | 'analyzing';

interface ScanNotice {
  kind: 'error' | 'info';
  title: string;
  message: string;
}

class ScanFailure extends Error {
  code: ScanFailureCode;

  constructor(code: ScanFailureCode) {
    super(code);
    this.name = 'ScanFailure';
    this.code = code;
  }
}

class ScanCancelled extends Error {
  constructor() {
    super('Scan cancelled');
    this.name = 'AbortError';
  }
}

type OcrWorker = Awaited<ReturnType<typeof createWorker>>;

async function terminateWorkerQuietly(worker: OcrWorker) {
  try {
    await worker.terminate();
  } catch {
    // The worker may already have been terminated by a cancellation or timeout.
  }
}

/**
 * Rejects if a library call hangs (for example while downloading OCR language
 * data or reading a very large image) so the UI can show a clear error instead
 * of an endless spinner.
 */
function withTimeout<T>(promise: Promise<T>, timeoutMs: number, code: ScanFailureCode): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new ScanFailure(code)), timeoutMs);

    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        window.clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function validateImageFile(file: File): ScanNotice | null {
  if (file.size === 0) {
    return {
      kind: 'error',
      title: 'This file is empty',
      message: 'The selected file contains no data. Please choose a different JPG, PNG or WebP photo. No scan result was produced.',
    };
  }

  if (file.type && !file.type.startsWith('image/')) {
    return {
      kind: 'error',
      title: 'This file is not an image',
      message: 'Please choose a JPG, PNG or WebP photo of the ingredient label. No scan result was produced.',
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      kind: 'error',
      title: 'This image is too large',
      message: 'Please choose a photo smaller than 10 MB. Large images are hard to process on a phone. No scan result was produced.',
    };
  }

  return null;
}

function describeFailure(error: unknown): ScanNotice {
  if (error instanceof ScanFailure) {
    switch (error.code) {
      case 'IMAGE_DECODE':
        return {
          kind: 'error',
          title: 'We could not open this image',
          message: 'The file appears to be damaged or is not a supported image. Please choose another JPG, PNG or WebP photo. No scan result was produced.',
        };
      case 'IMAGE_TIMEOUT':
        return {
          kind: 'error',
          title: 'This image is taking too long to process',
          message: 'The photo may be very large or damaged. Try a smaller image with good lighting. No scan result was produced.',
        };
      case 'OCR_INIT_FAILED':
        return {
          kind: 'error',
          title: 'The text recognition engine could not load',
          message: 'The OCR files were blocked or are unavailable. Check your internet connection and try again. No scan result was produced.',
        };
      case 'OCR_INIT_TIMEOUT':
        return {
          kind: 'error',
          title: 'The text recognition engine is taking too long to load',
          message: 'Its language data could not be downloaded in time. Check your internet connection and try again. No scan result was produced.',
        };
      case 'OCR_FAILED':
        return {
          kind: 'error',
          title: 'We could not read this label',
          message: 'The OCR engine could not process this image. It may be damaged, blurry, or the recognition failed. No result was produced, so please try another photo.',
        };
      case 'OCR_TIMEOUT':
        return {
          kind: 'error',
          title: 'Reading the label took too long',
          message: 'Text recognition did not finish in time. Try a sharper, smaller photo, or try again. No scan result was produced.',
        };
    }
  }

  return {
    kind: 'error',
    title: 'The scan could not be completed',
    message: 'Something unexpected interrupted the scan. No result was produced, so please do not treat this as a safety check. Try again or use another photo.',
  };
}

/**
 * Basic image preprocessing using Canvas API to improve OCR accuracy.
 * Adjusts contrast before OCR. Rejects with a user-facing error code when the
 * file cannot be decoded, so a corrupted image can never leave the UI hanging
 * or be mistaken for a successful scan.
 */
function preprocessImage(file: File, signal: AbortSignal): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    let image: HTMLImageElement | null = null;
    let settled = false;

    const cleanup = () => {
      signal.removeEventListener('abort', handleAbort);
      reader.onload = null;
      reader.onerror = null;
      reader.onabort = null;
      if (image) {
        image.onload = null;
        image.onerror = null;
      }
    };

    const succeed = (dataUrl: string) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(dataUrl);
    };

    const fail = (code: ScanFailureCode) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new ScanFailure(code));
    };

    function handleAbort() {
      if (settled) return;
      settled = true;
      cleanup();
      try {
        reader.abort();
      } catch {
        // Ignore a reader that has already finished.
      }
      reject(new ScanCancelled());
    }

    signal.addEventListener('abort', handleAbort, { once: true });
    if (signal.aborted) {
      handleAbort();
      return;
    }

    reader.onerror = () => fail('IMAGE_DECODE');
    reader.onabort = () => fail('IMAGE_DECODE');
    reader.onload = (event) => {
      const result = event.target?.result;
      if (typeof result !== 'string') {
        fail('IMAGE_DECODE');
        return;
      }

      image = new Image();
      image.onerror = () => fail('IMAGE_DECODE');
      image.onload = () => {
        try {
          if (!image || image.width === 0 || image.height === 0) {
            fail('IMAGE_DECODE');
            return;
          }

          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            fail('IMAGE_DECODE');
            return;
          }

          canvas.width = image.width;
          canvas.height = image.height;
          ctx.drawImage(image, 0, 0);

          // Simple contrast enhancement
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imageData.data;
          const contrast = 1.2; // Increase contrast by 20%
          const intercept = 128 * (1 - contrast);

          for (let i = 0; i < data.length; i += 4) {
            data[i] = data[i] * contrast + intercept;     // R
            data[i + 1] = data[i + 1] * contrast + intercept; // G
            data[i + 2] = data[i + 2] * contrast + intercept; // B
          }

          ctx.putImageData(imageData, 0, 0);
          succeed(canvas.toDataURL('image/jpeg', 0.9));
        } catch {
          fail('IMAGE_DECODE');
        }
      };
      image.src = result;
    };

    try {
      reader.readAsDataURL(file);
    } catch {
      fail('IMAGE_DECODE');
    }
  });
}

const DATA_SOURCES = [
  { name: 'FARE (Food Allergy Research & Education)', url: 'https://www.foodallergy.org' },
  { name: 'Mayo Clinic', url: 'https://www.mayoclinic.org' },
  { name: 'Anaphylaxis UK', url: 'https://www.anaphylaxis.org.uk' },
];

interface ScanResultExtended {
  status: 'safe' | 'warning';
  riskLevel?: 'high' | 'medium' | 'low';
  matchedIngredients: string[];
  sources: { name: string; url: string }[];
}

type ScanResult = ScanResultExtended | null;

const SCAN_STAGE_INFO: Record<Exclude<ScanStage, 'idle'>, { title: string; detail: string }> = {
  preparing: {
    title: 'Processing your image...',
    detail: 'Checking the photo and improving its contrast so the label is easier to read.',
  },
  'loading-ocr': {
    title: 'Loading the text recognition engine...',
    detail: 'The first scan downloads language data once. Later scans are faster. This runs in your browser.',
  },
  recognizing: {
    title: 'Processing your image...',
    detail: 'Reading the ingredient text locally on your device. Your photo is never uploaded.',
  },
  analyzing: {
    title: 'Checking your allergens...',
    detail: 'Comparing the recognised ingredients with the allergens you entered.',
  },
};

function ScanProgressCard({ stage, elapsed }: { stage: ScanStage; elapsed: number }) {
  const info = stage === 'idle' ? SCAN_STAGE_INFO.preparing : SCAN_STAGE_INFO[stage];

  return (
    <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3" role="status" aria-live="polite">
      <div className="flex items-center gap-2">
        <Spinner className="w-4 h-4 text-green-600" />
        <p className="text-sm font-medium text-green-900">{info.title}</p>
        <span className="ml-auto text-[11px] font-medium tabular-nums text-green-600">{elapsed}s</span>
      </div>
      <p className="mt-1 text-xs text-green-700 leading-relaxed">{info.detail}</p>
      <p className="mt-1 text-[11px] text-green-600">Your image is processed locally and is never uploaded.</p>
    </div>
  );
}

function ScanNoticeCard({ notice, onDismiss }: { notice: ScanNotice; onDismiss: () => void }) {
  const isError = notice.kind === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live="polite"
      className={`rounded-lg border p-5 flex items-start gap-4 ${
        isError ? 'border-red-300 bg-red-50' : 'border-amber-300 bg-amber-50'
      }`}
    >
      <div
        className={`w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-lg border ${
          isError ? 'bg-red-100 border-red-200' : 'bg-amber-100 border-amber-200'
        }`}
      >
        {isError ? (
          <IconWarning className="w-5 h-5 text-red-700" />
        ) : (
          <IconBell className="w-5 h-5 text-amber-700" />
        )}
      </div>
      <div className="flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className={`text-sm font-semibold ${isError ? 'text-red-900' : 'text-amber-900'}`}>
            {notice.title}
          </p>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss message"
            className={`p-1 -m-1 rounded opacity-70 hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${
              isError ? 'text-red-700 focus-visible:ring-red-500' : 'text-amber-700 focus-visible:ring-amber-500'
            }`}
          >
            <IconX className="w-4 h-4" />
          </button>
        </div>
        <p className={`mt-1 text-xs leading-relaxed ${isError ? 'text-red-700' : 'text-amber-800'}`}>
          {notice.message}
        </p>
      </div>
    </div>
  );
}

function UploadDemo() {
  const [allergens, setAllergens] = useState('');
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [result, setResult] = useState<ScanResult>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [extractedIngredients, setExtractedIngredients] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [notice, setNotice] = useState<ScanNotice | null>(null);
  const [stage, setStage] = useState<ScanStage>('idle');
  const [elapsed, setElapsed] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const workerRef = useRef<OcrWorker | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const runIdRef = useRef(0);

  useEffect(() => {
    if (!isScanning) return;

    const timer = window.setInterval(() => {
      setElapsed((seconds) => seconds + 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isScanning]);

  // Release the OCR worker if the component is unmounted mid-scan.
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      const worker = workerRef.current;
      workerRef.current = null;
      if (worker) void terminateWorkerQuietly(worker);
    };
  }, []);

  const handleFile = (file: File) => {
    if (isScanning) return;

    const problem = validateImageFile(file);
    if (problem) {
      setUploadedFile(null);
      setFileName('');
      setResult(null);
      setExtractedIngredients('');
      setNotice(problem);
      return;
    }

    setFileName(file.name);
    setUploadedFile(file);
    setResult(null);
    setExtractedIngredients('');
    setNotice(null);
  };

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
    e.target.value = '';
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (isScanning) return;
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  };

  const handleAllergensChange = (value: string) => {
    setAllergens(value);
    // An old verdict must never be shown for a changed allergen list.
    setResult(null);
  };

  const handleCancel = () => {
    if (!isScanning) return;

    const worker = workerRef.current;
    workerRef.current = null;
    runIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;

    if (worker) void terminateWorkerQuietly(worker);

    setIsScanning(false);
    setStage('idle');
    setElapsed(0);
    setResult(null);
    setExtractedIngredients('');
    setNotice({
      kind: 'info',
      title: 'Scan cancelled',
      message: 'The scan was stopped before a result was produced. You can edit your allergens or photo and start again.',
    });
  };

  const handleScan = async () => {
    if (!allergens.trim() || !uploadedFile || isScanning) return;

    const runId = ++runIdRef.current;
    const controller = new AbortController();
    abortRef.current = controller;
    let runActive = true;
    const isCurrent = () => runActive && runIdRef.current === runId;

    setIsScanning(true);
    setStage('preparing');
    setElapsed(0);
    setResult(null);
    setExtractedIngredients('');
    setNotice(null);

    let worker: OcrWorker | null = null;

    try {
      // Preprocess the image with a deadline so a damaged file cannot hang the UI.
      const processedImage = await withTimeout(
        preprocessImage(uploadedFile, controller.signal),
        IMAGE_PREP_TIMEOUT_MS,
        'IMAGE_TIMEOUT',
      );
      if (!isCurrent()) return;

      // Initialize the worker with both English and Russian support.
      setStage('loading-ocr');
      const workerPromise = createWorker(['eng', 'rus']);
      workerPromise.then(
        (createdWorker) => {
          // If the scan was cancelled or timed out before the worker finished
          // loading, release it instead of leaving it alive in the background.
          if (!isCurrent()) void terminateWorkerQuietly(createdWorker);
        },
        () => {
          // The awaited call below reports the failure to the user.
        },
      );

      try {
        worker = await withTimeout(workerPromise, OCR_INIT_TIMEOUT_MS, 'OCR_INIT_TIMEOUT');
      } catch (error) {
        if (error instanceof ScanFailure || error instanceof ScanCancelled) throw error;
        throw new ScanFailure('OCR_INIT_FAILED');
      }
      if (!isCurrent()) {
        void terminateWorkerQuietly(worker);
        return;
      }
      workerRef.current = worker;

      setStage('recognizing');
      let recognizedText: string;
      try {
        const { data: { text } } = await withTimeout(
          worker.recognize(processedImage),
          OCR_RECOGNIZE_TIMEOUT_MS,
          'OCR_TIMEOUT',
        );
        recognizedText = text;
      } catch (error) {
        if (error instanceof ScanFailure || error instanceof ScanCancelled) throw error;
        throw new ScanFailure('OCR_FAILED');
      }
      if (!isCurrent()) return;

      const text = recognizedText;

      setExtractedIngredients(text);
      setStage('analyzing');

      // An empty OCR result must never be interpreted as "safe".
      const readableLetters = text.replace(/[^a-zа-яё]/gi, '').length;
      if (readableLetters < 3) {
        setNotice({
          kind: 'error',
          title: 'No readable text found',
          message: 'We could not read any ingredient text from this photo. Move closer, avoid glare and keep the label in focus, then try again. No result was produced.',
        });
        return;
      }

      const standardIngredients = standardizeText(text);
      const userAllergenList = allergens.split(',').map(a => a.trim().toLowerCase()).filter(Boolean);

      // Expand user allergens with synonyms and cross-allergies
      const expandedTargetList = new Set<string>();
      userAllergenList.forEach(allergen => {
        expandedTargetList.add(allergen);

        // Add synonyms
        if (ALLERGEN_REGISTRY[allergen]) {
          ALLERGEN_REGISTRY[allergen].forEach(s => expandedTargetList.add(s));
        }

        // Add cross-allergies
        if (CROSS_ALLERGY_MAP[allergen]) {
          CROSS_ALLERGY_MAP[allergen].forEach(c => expandedTargetList.add(c));
        }
      });

      // Check for any matches against the standardized text
      const matched: string[] = [];
      Array.from(expandedTargetList).forEach(target => {
        if (standardIngredients.includes(target)) {
          matched.push(target);
        }
      });

      if (matched.length > 0) {
        // Simple risk level logic:
        // If matches occur after "traces" or "may contain", it's medium.
        // Otherwise it's high if it's in the main list.
        const traceKeywords = ['traces', 'may contain', 'под кодом', 'может содержать', 'следы'];
        const lowerText = text.toLowerCase();

        let riskLevel: 'high' | 'medium' | 'low' = 'high';

        const hasTraceContext = traceKeywords.some(keyword => {
          if (lowerText.includes(keyword)) {
            // Find if any matched allergen appears after this keyword
            const keywordIndex = lowerText.indexOf(keyword);
            return matched.some(m => lowerText.indexOf(m, keywordIndex) !== -1);
          }
          return false;
        });

        if (hasTraceContext) riskLevel = 'medium';

        setResult({
          status: 'warning',
          riskLevel,
          matchedIngredients: matched,
          sources: DATA_SOURCES
        });
      } else {
        setResult({
          status: 'safe',
          matchedIngredients: [],
          sources: DATA_SOURCES
        });
      }
    } catch (error) {
      if (error instanceof ScanCancelled || !isCurrent()) return;

      console.error('Scan failed:', error);
      setResult(null);
      setExtractedIngredients('');
      setNotice(describeFailure(error));
    } finally {
      runActive = false;

      if (workerRef.current === worker) {
        workerRef.current = null;
      }
      if (worker) void terminateWorkerQuietly(worker);
      if (runIdRef.current === runId) {
        setIsScanning(false);
        setStage('idle');
        setElapsed(0);
        abortRef.current = null;
      }
    }
  };

  return (
    <section id="upload" aria-labelledby="upload-heading" className="bg-white py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-green-500 mb-2">Try It Now</p>
          <h2 id="upload-heading" className="text-3xl sm:text-4xl font-bold text-gray-900">
            Scan a product right now
          </h2>
          <p className="mt-3 text-gray-500 max-w-xl mx-auto">
            Enter your allergens, upload a label photo, and get your result accurately.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Form */}
          <div className="space-y-5">
            {/* Allergens Input */}
            <div>
              <label htmlFor="demo-allergens" className="block text-sm font-medium text-gray-700 mb-1.5">
                Your allergens
              </label>
              <input
                id="demo-allergens"
                type="text"
                placeholder="e.g. peanut, milk, gluten, soy"
                value={allergens}
                onChange={(e) => handleAllergensChange(e.target.value)}
                disabled={isScanning}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 bg-[#F9FAFB] focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:border-green-500 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                aria-describedby="allergens-hint"
              />
              <p id="allergens-hint" className="mt-1 text-xs text-gray-400">
                Separate multiple allergens with commas.
              </p>
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Product label image
              </label>
              <div
                role="button"
                tabIndex={isScanning ? -1 : 0}
                aria-label="Upload product label image"
                aria-disabled={isScanning}
                onClick={() => {
                  if (!isScanning) fileRef.current?.click();
                }}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && !isScanning) {
                    e.preventDefault();
                    fileRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!isScanning) setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={onDrop}
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  isScanning
                    ? 'border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed'
                    : isDragging
                      ? 'border-green-500 bg-green-50 cursor-pointer'
                      : 'border-gray-300 hover:border-gray-400 bg-[#F9FAFB] cursor-pointer'
                }`}
              >
                <IconUpload className="w-8 h-8 mx-auto text-gray-400 mb-3" />
                {fileName ? (
                  <p className="text-sm font-medium text-gray-700">📎 {fileName}</p>
                ) : (
                  <>
                    <p className="text-sm font-medium text-gray-700">Drop image here or click to upload</p>
                    <p className="text-xs text-gray-400 mt-1">JPG, PNG or WebP &middot; up to 10 MB</p>
                  </>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={onFileChange}
                  disabled={isScanning}
                  aria-hidden="true"
                />
              </div>
              {isScanning && (
                <p className="mt-1.5 text-xs text-gray-400">
                  Cancel the scan if you need to change the photo or allergens.
                </p>
              )}
            </div>

            {/* Scan / Cancel actions */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleScan}
                disabled={!allergens.trim() || !uploadedFile || isScanning}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
                aria-busy={isScanning}
              >
                {isScanning ? (
                  <>
                    <Spinner className="w-4 h-4" />
                    Processing image...
                  </>
                ) : (
                  <>
                    <IconSparkles className="w-4 h-4" />
                    Scan Ingredients
                  </>
                )}
              </button>

              {isScanning && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-5 py-3 border border-gray-300 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
                >
                  Cancel
                </button>
              )}
            </div>

            {isScanning && <ScanProgressCard stage={stage} elapsed={elapsed} />}

            {extractedIngredients && !isScanning && (
              <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-[10px] font-semibold uppercase text-gray-400 mb-1 tracking-wider">Detected Text</p>
                <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed italic">
                  &ldquo;{extractedIngredients}&rdquo;
                </p>
              </div>
            )}
          </div>

          {/* Results Panel */}
          <div className="space-y-4" aria-busy={isScanning}>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-widest">
              {isScanning || notice ? 'Scan status' : 'Result preview'}
            </p>

            {isScanning ? (
              <div className="border border-gray-200 rounded-lg p-5 bg-[#F9FAFB]" role="status" aria-live="polite">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-green-100 rounded-lg border border-green-200">
                    <Spinner className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">Processing your image...</p>
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                      The allergy check will appear here as soon as the label has been read.
                      The first scan can take longer while the OCR language data loads.
                      You can cancel at any time.
                    </p>
                  </div>
                </div>
              </div>
            ) : notice ? (
              <ScanNoticeCard notice={notice} onDismiss={() => setNotice(null)} />
            ) : (
              <>
                {/* Safe result, or a dimmed preview before the first scan */}
                {(result?.status === 'safe' || !result) && (
                  <div
                    className={`border rounded-lg p-5 flex items-start gap-4 transition-all ${result?.status === 'safe'
                      ? 'border-green-300 bg-green-50 ring-2 ring-green-300'
                      : 'border-gray-200 bg-[#F9FAFB] opacity-60'
                      }`}
                    role={result?.status === 'safe' ? 'alert' : undefined}
                    aria-live="polite"
                  >
                    <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-green-100 rounded-lg border border-green-200">
                      <IconCheck className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-green-800">Looks Safe!</p>
                      <p className="text-xs text-green-600 mt-0.5">
                        No allergens from your list were detected in this product.
                      </p>
                      {result?.status === 'safe' && result.sources.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-green-200">
                          <p className="text-[10px] font-bold text-green-700 uppercase tracking-tighter">Sources</p>
                          <div className="mt-1 flex flex-wrap gap-2">
                            {result.sources.map(s => (
                              <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="text-[10px] text-green-600 hover:underline">
                                {s.name}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Warning result, or a dimmed preview before the first scan */}
                {(result?.status === 'warning' || !result) && (
                  <div
                    className={`border rounded-lg p-5 flex items-start gap-4 transition-all ${result?.status === 'warning'
                      ? 'border-red-300 bg-red-50 ring-2 ring-red-300'
                      : 'border-gray-200 bg-[#F9FAFB] opacity-60'
                      }`}
                    role={result?.status === 'warning' ? 'alert' : undefined}
                    aria-live="polite"
                  >
                    <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-red-100 rounded-lg border border-red-200">
                      <IconWarning className="w-5 h-5 text-red-700" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-red-800">Allergen Detected!</p>
                        {result?.status === 'warning' && (
                          <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-full ${result.riskLevel === 'high' ? 'bg-red-200 text-red-800' :
                            result.riskLevel === 'medium' ? 'bg-orange-200 text-orange-800' :
                              'bg-yellow-200 text-yellow-800'
                            }`}>
                            {result.riskLevel} risk
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-red-700 mt-0.5">
                        This product may contain ingredients that match your allergy list.
                      </p>

                      {result?.status === 'warning' && (
                        <>
                          <div className="mt-3">
                            <p className="text-[10px] font-bold text-red-700 uppercase tracking-tighter">Detected Ingredients</p>
                            <div className="mt-1 flex flex-wrap gap-1.5">
                              {result.matchedIngredients.map(ing => (
                                <span key={ing} className="px-2 py-0.5 bg-red-100 border border-red-200 text-red-700 rounded text-[10px] font-medium">
                                  {ing}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="mt-3 pt-3 border-t border-red-200">
                            <p className="text-[10px] font-bold text-red-700 uppercase tracking-tighter">Sources & Guidance</p>
                            <div className="mt-1 flex flex-wrap gap-2">
                              {result.sources.map(s => (
                                <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="text-[10px] text-red-600 hover:underline">
                                  {s.name}
                                </a>
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {!result && (
                  <p className="text-xs text-gray-400 text-center pt-2">
                    Enter your allergens above and click Scan to see a result.
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer id="contact" className="bg-gray-900 text-gray-400 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-1 gap-8 pb-10 border-b border-gray-800">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <IconShield className="w-5 h-5 text-green-400" />
              <span className="text-base font-bold text-white tracking-tight">
                Allergy<span className="text-green-400">Scanner</span>
              </span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed max-w-sm">
              AI-powered safety for people with food allergies. Fast, private, and accurate.
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-600">
          <p>© {new Date().getFullYear()} AllergyScanner. All rights reserved.</p>
          <p>This tool does not replace professional medical advice.</p>
        </div>
      </div>
    </footer>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827]">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <UploadDemo />
      </main>
      <Footer />
    </div>
  );
}
