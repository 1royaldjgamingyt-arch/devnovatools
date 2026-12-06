import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy, Download, RotateCcw, Trash2 } from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';

type Mode = 'binary-to-text' | 'text-to-binary';

const SAMPLE_BINARY =
  '01000100 01100101 01110110 01001110 01101111 01110110 01100001 01010100 01101111 01101111 01101100 01110011';

function encodeTextToBinary(text: string, spaced: boolean): string {
  const bytes = new TextEncoder().encode(text);
  const bits = Array.from(bytes, (b) => b.toString(2).padStart(8, '0'));
  return spaced ? bits.join(' ') : bits.join('');
}

function decodeBinaryToText(raw: string): { text: string; byteCount: number; error: string | null } {
  const trimmed = raw.trim();
  if (!trimmed) return { text: '', byteCount: 0, error: null };

  const cleaned = trimmed.replace(/0[bB]/g, '').replace(/[\s,]+/g, ' ').trim();
  const tokens = cleaned.includes(' ')
    ? cleaned.split(' ').filter(Boolean)
    : cleaned.match(/.{1,8}/g) ?? [];

  const bytes: number[] = [];
  for (const tok of tokens) {
    if (!/^[01]+$/.test(tok)) {
      return {
        text: '',
        byteCount: 0,
        error: `Invalid binary token "${tok}". Only 0s, 1s, and spaces are allowed.`,
      };
    }
    if (tok.length > 8) {
      return {
        text: '',
        byteCount: 0,
        error: `Binary group "${tok}" exceeds 8 bits. Separate bytes with spaces or use multiples of 8 bits.`,
      };
    }
    bytes.push(parseInt(tok, 2));
  }

  try {
    const decoded = new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(bytes));
    return { text: decoded, byteCount: bytes.length, error: null };
  } catch {
    return { text: '', byteCount: 0, error: 'Unable to decode binary byte sequence as UTF-8 text.' };
  }
}

export const BinaryToTextTool: React.FC = () => {
  const [mode, setMode] = useState<Mode>('binary-to-text');
  const [input, setInput] = useState<string>(SAMPLE_BINARY);
  const [spacedOutput, setSpacedOutput] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    if (mode === 'binary-to-text') {
      return decodeBinaryToText(input);
    }
    const output = encodeTextToBinary(input, spacedOutput);
    return {
      text: output,
      byteCount: new TextEncoder().encode(input).length,
      error: null,
    };
  }, [mode, input, spacedOutput]);

  const handleSwap = () => {
    if (result.error) return;
    setMode((prev) => (prev === 'binary-to-text' ? 'text-to-binary' : 'binary-to-text'));
    setInput(result.text);
  };

  const handleCopy = async () => {
    if (!result.text) return;
    const ok = await copyToClipboard(result.text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    setMode('binary-to-text');
    setInput(SAMPLE_BINARY);
    setSpacedOutput(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
        <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-1">
          <button
            type="button"
            onClick={() => setMode('binary-to-text')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'binary-to-text'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Binary → Text
          </button>
          <button
            type="button"
            onClick={() => setMode('text-to-binary')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'text-to-binary'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Text → Binary
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'text-to-binary' && (
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 mr-2 cursor-pointer">
              <input
                type="checkbox"
                checked={spacedOutput}
                onChange={(e) => setSpacedOutput(e.target.checked)}
                className="rounded border-slate-300 text-blue-600"
              />
              Space between bytes
            </label>
          )}
          <button
            type="button"
            onClick={handleSwap}
            disabled={Boolean(result.error) || !result.text}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Swap
          </button>
          <button
            type="button"
            onClick={() => setInput('')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Sample
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="bin-input" className="font-semibold text-slate-700 dark:text-slate-200">
              {mode === 'binary-to-text' ? 'Binary Input (8-bit UTF-8)' : 'Plain Text Input'}
            </label>
            <span className="font-mono text-slate-500 dark:text-slate-400">
              {result.byteCount} byte{result.byteCount === 1 ? '' : 's'}
            </span>
          </div>
          <textarea
            id="bin-input"
            rows={8}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === 'binary-to-text'
                ? 'Paste 8-bit binary e.g. 01001000 01101001...'
                : 'Type text to convert to 8-bit binary...'
            }
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
          />
          {result.error && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {result.error}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {mode === 'binary-to-text' ? 'Decoded Text Output' : 'Binary Output (8-bit UTF-8)'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!result.text}
                onClick={() =>
                  downloadTextFile(
                    result.text,
                    mode === 'binary-to-text' ? 'decoded-text.txt' : 'binary-output.txt'
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </button>
              <button
                type="button"
                disabled={!result.text}
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1 text-xs font-semibold text-white disabled:opacity-40"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
          <textarea
            readOnly
            rows={8}
            value={result.text}
            aria-label="Converted output"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200"
          />
        </div>
      </div>
    </div>
  );
};
