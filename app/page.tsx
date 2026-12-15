'use client';

import React, { useState, useRef, useEffect, ChangeEvent } from 'react';
import { analyzeLabel, type AllergenMatch, type LabelAnalysis, type RiskLevel } from './lib/allergen-engine';
import {
  addScanHistoryEntry,
  clearAllergenProfile,
  clearScanHistory,
  createHistoryId,
  loadAllergenProfile,
  loadScanHistory,
  removeScanHistoryEntry,
  saveAllergenProfile,
  type ScanHistoryEntry,
  type StoredMatch,
} from './lib/scan-storage';
import CameraCaptureModal from './components/camera-capture-modal';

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

function IconCamera({ className = '' }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
    </svg>
  );
}

function IconHistory({ className = '' }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function IconTrash({ className = '' }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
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
          Read an ingredient list with OCR and compare it with your allergen profile. Files never leave your device, and unclear reads are flagged instead of guessed.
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
          {['No account needed', 'Photos stay local', 'Exact OCR text shown'].map((t) => (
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
    title: 'Photo or built-in camera',
    description:
      'Take a photo, use your camera, or upload an image. Text recognition runs in your browser, and you can review the exact OCR output.',
  },
  {
    icon: <IconSparkles className="w-6 h-6 text-green-500" />,
    title: 'Allergen-aware matching',
    description:
      'Checks recognised ingredients against your list, including plurals, synonyms, trace statements, and possible cross-reactions.',
  },
  {
    icon: <IconBell className="w-6 h-6 text-green-500" />,
    title: 'Cautious, clear alerts',
    description:
      'Each scan ends as a match, no match in the recognised text, or a manual-check request. A failed or partial read never becomes a green result.',
  },
];

function Features() {
  return (
    <section id="features" aria-labelledby="features-heading" className="bg-white py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-green-500 mb-2">Features</p>
          <h2 id="features-heading" className="text-3xl sm:text-4xl font-bold text-gray-900">
            Check labels with more context
          </h2>
          <p className="mt-3 text-gray-500 max-w-xl mx-auto">
            Simple, private, and cautious. No account or setup required.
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
    title: 'Review the match',
    description:
      'See declared ingredients, trace mentions, and possible cross-reactions. If the text cannot be read, you get an explicit error, not a verdict.',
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
            A scan usually takes a few seconds, depending on your device and the photo.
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

// Matching rules, synonyms and cross-reactivity live in `lib/allergen-engine.ts`
// so they can be tested independently from the UI.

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

function hasAllergenTerms(value: string): boolean {
  return value
    .split(/[,;\n]+|\s+(?:and|&|и)\s+/i)
    .some((term) => term.trim().length > 0);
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
  /** `review` means the reading was incomplete: never displayed as safe. */
  status: 'safe' | 'warning' | 'review';
  analysis: LabelAnalysis;
  sources: { name: string; url: string }[];
}

type ScanResult = ScanResultExtended | null;

const RESOLUTION_VIA_LABEL: Record<string, string> = {
  name: 'recognised name',
  synonym: 'matched a known synonym',
  plural: 'matched a plural form',
  fuzzy: 'matched a close spelling',
  literal: 'not in dictionary — exact word only',
};

function toStoredMatches(matches: AllergenMatch[]): StoredMatch[] {
  return matches.map(({ familyLabel, matchedTerm, source, riskLevel, confidence, snippet }) => ({
    familyLabel,
    matchedTerm,
    source,
    riskLevel,
    confidence,
    snippet,
  }));
}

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

const RISK_BADGE: Record<RiskLevel, { label: string; className: string }> = {
  high: { label: 'High risk', className: 'bg-red-200 text-red-800' },
  medium: { label: 'Trace risk', className: 'bg-orange-200 text-orange-800' },
  low: { label: 'Possible cross-reaction', className: 'bg-yellow-200 text-yellow-900' },
};

const MATCH_SOURCE: Record<AllergenMatch['source'], { label: string; className: string }> = {
  ingredients: {
    label: 'Declared ingredient',
    className: 'border-red-200 bg-red-100 text-red-700',
  },
  traces: {
    label: 'May contain / traces',
    className: 'border-amber-200 bg-amber-100 text-amber-800',
  },
  'cross-reaction': {
    label: 'Possible cross-reaction',
    className: 'border-yellow-200 bg-yellow-100 text-yellow-800',
  },
};

function RiskBadge({ riskLevel }: { riskLevel: RiskLevel | null }) {
  if (!riskLevel) return null;
  const info = RISK_BADGE[riskLevel];
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${info.className}`}>
      {info.label}
    </span>
  );
}

function AllergenInterpretation({ analysis }: { analysis: LabelAnalysis }) {
  if (analysis.resolutions.length === 0) return null;

  return (
    <details className="mt-4 rounded-lg border border-gray-200 bg-white/70 px-3 py-2">
      <summary className="cursor-pointer rounded text-xs font-semibold text-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500">
        How we read your allergen list ({analysis.checkedAllergens})
      </summary>
      <ul className="mt-2 space-y-1.5">
        {analysis.resolutions.map((resolution, index) => (
          <li key={`${resolution.familyKey}-${index}`} className="text-[11px] leading-relaxed text-gray-600">
            <span className="font-medium text-gray-800">&ldquo;{resolution.input}&rdquo;</span>
            {' → '}
            <span>{resolution.familyLabel}</span>
            <span className="text-gray-400"> ({RESOLUTION_VIA_LABEL[resolution.matchedVia]})</span>
            {resolution.crossReactive.length > 0 && (
              <span className="mt-0.5 block text-gray-400">
                Cross-reactions checked: {resolution.crossReactive.slice(0, 6).join(', ')}
                {resolution.crossReactive.length > 6 ? '…' : ''}
              </span>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}

function UnknownTermsNote({ terms }: { terms: string[] }) {
  if (terms.length === 0) return null;

  return (
    <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
      <p className="text-[10px] font-bold uppercase tracking-wide text-amber-800">
        Not in our dictionary
      </p>
      <p className="mt-0.5 text-[11px] leading-relaxed text-amber-800">
        {terms.map((term) => `“${term}”`).join(', ')} {terms.length === 1 ? 'was' : 'were'} searched
        as an exact word because no synonym or cross-reaction list is known. Check the label for
        related ingredient names as well.
      </p>
    </div>
  );
}

function NegatedMentions({ matches }: { matches: AllergenMatch[] }) {
  if (matches.length === 0) return null;

  const unique = Array.from(
    new Map(matches.map((match) => [`${match.familyKey}|${match.matchedTerm}`, match])).values(),
  );

  return (
    <div className="mt-3 rounded-lg border border-green-200 bg-white/70 px-3 py-2">
      <p className="text-[10px] font-bold uppercase tracking-wide text-gray-500">Mentioned as absent</p>
      <p className="mt-0.5 text-[11px] leading-relaxed text-gray-600">
        The label uses a &ldquo;free from&rdquo; statement for{' '}
        {unique.map((match) => `“${match.matchedTerm}”`).join(', ')}. These mentions were not
        counted as a match.
      </p>
    </div>
  );
}

function ResultSources({ sources }: { sources: { name: string; url: string }[] }) {
  return (
    <div className="mt-4 border-t border-gray-200/80 pt-3">
      <p className="text-[10px] font-bold uppercase tracking-tighter text-gray-500">Reference sources</p>
      <div className="mt-1 flex flex-wrap gap-2">
        {sources.map((source) => (
          <a
            key={source.url}
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] text-gray-500 hover:text-gray-800 hover:underline"
          >
            {source.name}
          </a>
        ))}
      </div>
      <p className="mt-2 text-[10px] leading-relaxed text-gray-500">
        This tool does not replace professional medical advice. Recipes and labelling change:
        always confirm with the package or the manufacturer, and follow your allergy action plan.
      </p>
    </div>
  );
}

function MatchRow({ match }: { match: AllergenMatch }) {
  const source = MATCH_SOURCE[match.source];

  return (
    <li className="rounded-lg border border-red-200 bg-white/75 p-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-semibold text-gray-900">{match.familyLabel}</span>
        <span className="text-[11px] text-gray-500">found &ldquo;{match.matchedTerm}&rdquo;</span>
        <span className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${source.className}`}>
          {source.label}
        </span>
        {match.confidence === 'possible' && (
          <span className="rounded border border-yellow-200 bg-yellow-50 px-1.5 py-0.5 text-[10px] font-medium text-yellow-800">
            possible, not confirmed
          </span>
        )}
      </div>
      {match.snippet && (
        <p className="mt-1 text-[11px] italic leading-relaxed text-gray-600">{match.snippet}</p>
      )}
    </li>
  );
}

function DetectedTextCard({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  const handleCopy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('error');
    }
    window.setTimeout(() => setCopyStatus('idle'), 2000);
  };

  return (
    <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
          Detected text <span className="font-normal normal-case text-gray-400">({text.trim().length} characters)</span>
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleCopy}
            className="rounded px-2 py-1 text-[11px] font-medium text-gray-600 hover:bg-white hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
          >
            {copyStatus === 'copied' ? 'Copied' : copyStatus === 'error' ? 'Copy failed' : 'Copy text'}
          </button>
          <button
            type="button"
            onClick={() => setExpanded((current) => !current)}
            aria-expanded={expanded}
            className="rounded px-2 py-1 text-[11px] font-medium text-green-700 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
          >
            {expanded ? 'Collapse' : 'Expand'}
          </button>
        </div>
      </div>

      <div className={`mt-2 rounded border border-gray-200 bg-white ${expanded ? '' : 'max-h-36 overflow-y-auto'}`}>
        <p className="whitespace-pre-wrap break-words px-3 py-2 text-xs leading-relaxed text-gray-700">
          {text.trim()}
        </p>
      </div>
      <p className="mt-1 text-[10px] text-gray-400">
        Exact OCR output — scroll or expand to review every line.
      </p>
    </div>
  );
}

function ScanResultCard({ result }: { result: ScanResultExtended }) {
  const { analysis, sources, status } = result;

  if (status === 'warning') {
    const description =
      analysis.riskLevel === 'high'
        ? 'A matching ingredient is declared in the ingredient list.'
        : analysis.riskLevel === 'medium'
          ? 'A matching allergen appears only in a “may contain” or trace statement.'
          : 'A related food was found. It is not the same allergen, but it may cross-react or share production lines. Ask your allergist before relying on it.';

    return (
      <div role="alert" aria-live="assertive" className="rounded-lg border border-red-300 bg-red-50 p-5 ring-2 ring-red-300">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-100">
            <IconWarning className="h-5 w-5 text-red-700" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-red-900">
                {analysis.riskLevel === 'low' ? 'Possible cross-reaction' : 'Allergen found'}
              </p>
              <RiskBadge riskLevel={analysis.riskLevel} />
            </div>
            <p className="mt-1 text-xs leading-relaxed text-red-800">{description}</p>

            <ul className="mt-3 space-y-2">
              {analysis.matches.map((match, index) => (
                <MatchRow key={`${match.familyKey}-${match.source}-${match.matchedTerm}-${index}`} match={match} />
              ))}
            </ul>

            {analysis.matches.some((match) => match.confidence === 'possible') && (
              <p className="mt-3 text-[11px] leading-relaxed text-red-800">
                Cross-reactive foods are marked as possible, not confirmed. Ask your allergist whether
                you need to avoid them.
              </p>
            )}

            <UnknownTermsNote terms={analysis.unknownTerms} />
            {analysis.coverage === 'partial' && (
              <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-800">
                We found a match, but no clear ingredient-list heading. The result is based on the text
                that was successfully read.
              </p>
            )}

            <AllergenInterpretation analysis={analysis} />
            <ResultSources sources={sources} />
          </div>
        </div>
      </div>
    );
  }

  if (status === 'safe') {
    return (
      <div role="status" aria-live="polite" className="rounded-lg border border-green-300 bg-green-50 p-5 ring-2 ring-green-300">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-green-200 bg-green-100">
            <IconCheck className="h-5 w-5 text-green-700" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-green-900">No match found in the text we read</p>
              <span className="rounded-full bg-green-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-green-800">
                Text only
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-green-800">
              None of the allergens in your list were found in the ingredient text recognised from this
              photo.
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-green-700">
              This is not a guarantee of safety. OCR can miss or misread text, recipes change, and
              &ldquo;may contain&rdquo; statements may be elsewhere on the package. Always check the
              label yourself and contact the manufacturer if you are unsure.
            </p>

            <NegatedMentions matches={analysis.negatedMatches} />
            <AllergenInterpretation analysis={analysis} />
            <ResultSources sources={sources} />
          </div>
        </div>
      </div>
    );
  }

  const reasons: string[] = [];
  if (!analysis.ingredientSectionFound) {
    reasons.push('We could not find an “Ingredients” heading. The photo may be cropped, or the OCR may have missed part of the list.');
  }
  if (analysis.unknownTerms.length > 0) {
    reasons.push(`We could not expand ${analysis.unknownTerms.map((term) => `“${term}”`).join(', ')} into synonyms or cross-reactions.`);
  }
  if (reasons.length === 0) {
    reasons.push('The reading was incomplete, so the app cannot confirm the full ingredient list.');
  }

  return (
    <div role="status" aria-live="polite" className="rounded-lg border border-amber-300 bg-amber-50 p-5 ring-2 ring-amber-200">
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-100">
          <IconBell className="h-5 w-5 text-amber-700" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-amber-900">Manual check needed — no verdict</p>
          <p className="mt-1 text-xs leading-relaxed text-amber-800">
            We cannot confirm this label, so the app is not showing a safe result.
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] leading-relaxed text-amber-800">
            {reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] leading-relaxed text-amber-800">
            Try a closer, well-lit photo of the complete ingredient block — or read the packaging
            yourself. Do not rely on this scan as a safety check.
          </p>

          <UnknownTermsNote terms={analysis.unknownTerms} />
          <AllergenInterpretation analysis={analysis} />
          <ResultSources sources={sources} />
        </div>
      </div>
    </div>
  );
}

const HISTORY_VERDICT = {
  safe: { label: 'No match found', className: 'border-green-200 bg-green-100 text-green-800' },
  warning: { label: 'Allergen found', className: 'border-red-200 bg-red-100 text-red-800' },
  review: { label: 'Manual check', className: 'border-amber-200 bg-amber-100 text-amber-800' },
} as const;

function HistoryEntryCard({
  entry,
  onRemove,
}: {
  entry: ScanHistoryEntry;
  onRemove: (id: string) => void;
}) {
  const verdict = HISTORY_VERDICT[entry.verdict];
  const date = new Date(entry.createdAt).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const chips = Array.from(
    new Map(entry.matches.map((match) => [`${match.familyLabel}|${match.matchedTerm}`, match])).values(),
  );

  return (
    <li className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${verdict.className}`}>
              {verdict.label}
            </span>
            {entry.verdict === 'warning' && entry.riskLevel && (
              <RiskBadge riskLevel={entry.riskLevel} />
            )}
          </div>
          <p className="mt-1.5 truncate text-xs font-medium text-gray-800" title={entry.fileName || 'Camera photo'}>
            {entry.fileName || 'Camera photo'}
          </p>
          <p className="text-[11px] text-gray-400">{date}</p>
        </div>
        <button
          type="button"
          onClick={() => onRemove(entry.id)}
          aria-label={`Delete scan from ${date}`}
          className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          <IconTrash className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-gray-500">
        <span className="font-medium text-gray-600">Allergens:</span> {entry.allergens || '—'}
      </p>

      {chips.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {chips.map((match, index) => (
            <span
              key={`${match.familyLabel}-${match.matchedTerm}-${index}`}
              className="rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-[10px] text-gray-600"
            >
              {match.familyLabel}: {match.matchedTerm}
            </span>
          ))}
        </div>
      )}

      {entry.unknownTerms.length > 0 && (
        <p className="mt-1.5 text-[10px] leading-relaxed text-amber-700">
          Not expanded: {entry.unknownTerms.join(', ')}
        </p>
      )}

      {entry.text && (
        <details className="mt-2 rounded border border-gray-200 bg-gray-50 px-2 py-1.5">
          <summary className="cursor-pointer text-[11px] font-medium text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500">
            Recognised text
          </summary>
          <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap break-words text-[10px] leading-relaxed text-gray-600">
            {entry.text}
          </pre>
        </details>
      )}
    </li>
  );
}

function ScanHistoryPanel({
  entries,
  loaded,
  onRemove,
  onClear,
}: {
  entries: ScanHistoryEntry[];
  loaded: boolean;
  onRemove: (id: string) => void;
  onClear: () => void;
}) {
  return (
    <div className="mt-10 border-t border-gray-200 pt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <IconHistory className="h-4 w-4 text-green-600" />
            <h3 className="text-base font-semibold text-gray-900">Recent scans</h3>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Saved only in this browser. Nothing is uploaded or shared.
          </p>
        </div>
        {entries.length > 0 && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Delete all saved scans from this browser?')) onClear();
            }}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            Clear history
          </button>
        )}
      </div>

      {!loaded ? (
        <p className="mt-4 text-xs text-gray-400">Loading saved scans…</p>
      ) : entries.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-gray-300 bg-[#F9FAFB] p-5 text-center">
          <p className="text-sm font-medium text-gray-600">No scans yet</p>
          <p className="mt-1 text-xs text-gray-400">
            Completed scans will appear here, together with the recognised text.
          </p>
        </div>
      ) : (
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {entries.map((entry) => (
            <HistoryEntryCard key={entry.id} entry={entry} onRemove={onRemove} />
          ))}
        </ul>
      )}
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
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [history, setHistory] = useState<ScanHistoryEntry[]>([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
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

  // Restore the allergen profile and scan history from this browser.
  useEffect(() => {
    const savedAllergens = loadAllergenProfile();
    if (savedAllergens) setAllergens(savedAllergens);
    setProfileLoaded(true);

    setHistory(loadScanHistory());
    setHistoryLoaded(true);
  }, []);

  // Persist the allergen list so a reload does not lose it.
  useEffect(() => {
    if (!profileLoaded) return;
    if (allergens.trim()) {
      saveAllergenProfile(allergens);
    } else {
      clearAllergenProfile();
    }
  }, [allergens, profileLoaded]);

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

  const handleForgetAllergens = () => {
    setAllergens('');
    clearAllergenProfile();
    setResult(null);
  };

  const handleRemoveHistory = (id: string) => {
    setHistory(removeScanHistoryEntry(id));
  };

  const handleClearHistory = () => {
    setHistory(clearScanHistory());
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
    if (!hasAllergenTerms(allergens) || !uploadedFile || isScanning) return;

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

      const analysis = analyzeLabel(text, allergens);
      const status: ScanResultExtended['status'] =
        analysis.status === 'match' ? 'warning' : analysis.status === 'no-match' ? 'safe' : 'review';

      setResult({
        status,
        analysis,
        sources: DATA_SOURCES,
      });

      const historyEntry: ScanHistoryEntry = {
        id: createHistoryId(),
        createdAt: Date.now(),
        fileName: fileName || uploadedFile.name || 'Camera photo',
        allergens: allergens.trim(),
        verdict: status,
        riskLevel: analysis.riskLevel,
        matches: toStoredMatches(analysis.matches),
        text: text.trim(),
        ingredientSectionFound: analysis.ingredientSectionFound,
        unknownTerms: analysis.unknownTerms,
      };
      setHistory(addScanHistoryEntry(historyEntry));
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
            Enter your allergens, add a label photo, and compare it with the text we can read.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Form */}
          <div className="space-y-5">
            {/* Allergens Input */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="demo-allergens" className="block text-sm font-medium text-gray-700">
                  Your allergens
                </label>
                {profileLoaded && allergens.trim() !== '' && !isScanning && (
                  <button
                    type="button"
                    onClick={handleForgetAllergens}
                    className="rounded text-[11px] text-gray-400 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  >
                    Forget saved list
                  </button>
                )}
              </div>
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
                Separate multiple allergens with commas. Your list is saved only in this browser.
              </p>
            </div>

            {/* File Upload */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label className="block text-sm font-medium text-gray-700">
                  Product label image
                </label>
                <button
                  type="button"
                  onClick={() => setCameraOpen(true)}
                  disabled={isScanning}
                  className="flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:border-green-400 hover:text-green-700 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
                >
                  <IconCamera className="h-4 w-4" />
                  Use camera
                </button>
              </div>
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
                disabled={!hasAllergenTerms(allergens) || !uploadedFile || isScanning}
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

            {extractedIngredients && !isScanning && <DetectedTextCard text={extractedIngredients} />}
          </div>

          {/* Results Panel */}
          <div className="space-y-4" aria-busy={isScanning}>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-widest">
              {isScanning || notice ? 'Scan status' : result ? 'Result' : 'Result preview'}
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
            ) : result ? (
              <ScanResultCard result={result} />
            ) : (
              <div className="rounded-lg border border-gray-200 bg-[#F9FAFB] p-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-green-200 bg-green-50">
                  <IconShield className="h-6 w-6 text-green-600" />
                </div>
                <p className="mt-3 text-sm font-semibold text-gray-800">Your result will appear here</p>
                <p className="mt-1 text-xs leading-relaxed text-gray-500">
                  We compare the recognised ingredient list with your allergens and explain every
                  match. If the label cannot be read, you will get a clear message instead of a
                  guessed result.
                </p>
              </div>
            )}
          </div>
        </div>

        <ScanHistoryPanel
          entries={history}
          loaded={historyLoaded}
          onRemove={handleRemoveHistory}
          onClear={handleClearHistory}
        />

        <CameraCaptureModal
          open={cameraOpen}
          onClose={() => setCameraOpen(false)}
          onCapture={handleFile}
        />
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
              Private, browser-based label checks for people with food allergies. OCR can miss text, so always confirm the package and follow your allergy plan.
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
