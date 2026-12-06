import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCode,
  Trash2,
} from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';

type Mode = 'encode' | 'decode';

function encodeUtf8ToBase64(text: string, urlSafe: boolean): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  const base64 = btoa(binary);
  if (!urlSafe) return base64;
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64ToUtf8(input: string): { value: string; error: string | null } {
  const cleaned = input.replace(/\s+/g, '');
  if (!cleaned) return { value: '', error: null };

  // Check for invalid padding placement (e.g. "=" in the middle or > 2 trailing "=")
  if (/=[^=]/.test(cleaned) || /={3,}$/.test(cleaned)) {
    return {
      value: '',
      error: 'Invalid Base64 padding. The "=" padding character may appear at most twice at the end.',
    };
  }

  // Accept standard or URL-safe Base64 alphabets
  if (!/^[A-Za-z0-9+/_-]*={0,2}$/.test(cleaned)) {
    return {
      value: '',
      error:
        'Invalid Base64 characters detected. Only A–Z, a–z, 0–9, +, /, -, _, and trailing = padding are allowed.',
    };
  }

  let normalized = cleaned.replace(/-/g, '+').replace(/_/g, '/');
  const remainder = normalized.length % 4;
  if (remainder === 1) {
    return {
      value: '',
      error:
        'Invalid Base64 length. Encoded strings cannot have a remainder of 1 character when divided by 4.',
    };
  }
  if (remainder > 0) {
    normalized += '='.repeat(4 - remainder);
  }

  let binary: string;
  try {
    binary = atob(normalized);
  } catch {
    return {
      value: '',
      error: 'Malformed Base64 string. Check for truncated characters or incorrect padding.',
    };
  }

  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  try {
    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return { value: decoded, error: null };
  } catch {
    return {
      value: '',
      error:
        'This Base64 payload decoded to non-UTF-8 binary bytes (such as an image or compressed file) rather than plain UTF-8 text.',
    };
  }
}

const SAMPLE_TEXT = 'DevNovaTools — Fast, private UTF-8 Base64 encoding (USD / GBP / CAD / AUD)!';

export const Base64ConverterTool: React.FC = () => {
  const [mode, setMode] = useState<Mode>('encode');
  const [input, setInput] = useState<string>(SAMPLE_TEXT);
  const [urlSafe, setUrlSafe] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    if (!input) return { output: '', error: null as string | null };
    if (mode === 'encode') {
      try {
        return { output: encodeUtf8ToBase64(input, urlSafe), error: null };
      } catch {
        return { output: '', error: 'Failed to encode text to Base64.' };
      }
    }
    const decoded = decodeBase64ToUtf8(input);
    return { output: decoded.value, error: decoded.error };
  }, [input, mode, urlSafe]);

  const handleSwap = () => {
    if (result.error) return;
    const nextMode: Mode = mode === 'encode' ? 'decode' : 'encode';
    setMode(nextMode);
    if (result.output) {
      setInput(result.output);
    }
  };

  const handleCopy = async () => {
    if (!result.output || result.error) return;
    const ok = await copyToClipboard(result.output);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    if (!result.output || result.error) return;
    downloadTextFile(
      result.output,
      mode === 'encode' ? 'encoded-base64.txt' : 'decoded-text.txt'
    );
  };

  const loadSample = () => {
    if (mode === 'encode') {
      setInput(SAMPLE_TEXT);
    } else {
      setInput(encodeUtf8ToBase64(SAMPLE_TEXT, urlSafe));
    }
  };

  return (
    <div className="space-y-5">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Conversion mode"
            className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-navy-950 p-1"
          >
            <button
              type="button"
              onClick={() => setMode('encode')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === 'encode'
                  ? 'bg-white dark:bg-navy-800 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Encode to Base64
            </button>
            <button
              type="button"
              onClick={() => setMode('decode')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === 'decode'
                  ? 'bg-white dark:bg-navy-800 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Decode Base64
            </button>
          </div>

          {mode === 'encode' && (
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={urlSafe}
                onChange={(e) => setUrlSafe(e.target.checked)}
                className="h-4 w-4 rounded accent-blue-600"
              />
              URL-safe Base64 (- and _)
            </label>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSwap}
            disabled={!!result.error || !result.output}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-40 whitespace-nowrap"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            Swap
          </button>
          <button
            type="button"
            onClick={loadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
          >
            <FileCode className="h-3.5 w-3.5" aria-hidden="true" />
            Sample
          </button>
          <button
            type="button"
            onClick={() => setInput('')}
            disabled={!input}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-40 whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      {/* Input / Output Split */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <div className="mb-2.5 flex items-center justify-between text-xs">
            <label htmlFor="base64-input" className="font-semibold text-slate-700 dark:text-slate-200">
              {mode === 'encode' ? 'Plain Text Input (UTF-8)' : 'Base64 String Input'}
            </label>
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {input.length.toLocaleString()} chars
            </span>
          </div>
          <textarea
            id="base64-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={8}
            spellCheck={false}
            placeholder={
              mode === 'encode'
                ? 'Type or paste plain text to encode...'
                : 'Paste a Base64 string to decode...'
            }
            className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-sm leading-relaxed text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <label htmlFor="base64-output" className="font-semibold text-slate-700 dark:text-slate-200">
              {mode === 'encode' ? 'Base64 Output' : 'Decoded Text Output'}
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownload}
                disabled={!result.output || !!result.error}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-40 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download
              </button>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!result.output || !!result.error}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-40 whitespace-nowrap"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy Output'}
              </button>
            </div>
          </div>

          <textarea
            id="base64-output"
            readOnly
            value={result.error ? '' : result.output}
            rows={8}
            placeholder="Converted output will appear here..."
            className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-sm leading-relaxed text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Validation Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 px-4 py-3 text-xs">
        {!input ? (
          <span className="text-slate-500 dark:text-slate-400">
            Enter text or a Base64 string above to convert in real time.
          </span>
        ) : result.error ? (
          <span role="alert" className="inline-flex items-start gap-1.5 font-medium text-red-600 dark:text-red-400">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{result.error}</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {mode === 'encode' ? 'Valid UTF-8 text encoded cleanly' : 'Valid Base64 decoded cleanly'}
          </span>
        )}
        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
          Output: {new Blob([result.output]).size.toLocaleString()} bytes
        </span>
      </div>
    </div>
  );
};
