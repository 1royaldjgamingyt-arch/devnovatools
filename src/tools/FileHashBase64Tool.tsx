import React, { useRef, useState } from 'react';
import { Check, Copy, FileCode, RotateCcw, Upload } from 'lucide-react';

async function digestBuffer(algorithm: 'SHA-256' | 'SHA-1', buffer: ArrayBuffer): Promise<string> {
  const hashBuffer = await crypto.subtle.digest(algorithm, buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const FileHashBase64Tool: React.FC = () => {
  const [fileInfo, setFileInfo] = useState<{
    name: string;
    size: number;
    type: string;
    sha256: string;
    sha1: string;
    base64: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isComputing, setIsComputing] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setIsComputing(true);
    try {
      const buffer = await file.arrayBuffer();
      const [sha256, sha1] = await Promise.all([
        digestBuffer('SHA-256', buffer),
        digestBuffer('SHA-1', buffer),
      ]);

      const base64 = await new Promise<string>((resolve) => {
        if (file.size > 5 * 1024 * 1024) {
          resolve('Base64 preview skipped for files larger than 5 MB to keep browser memory fast.');
          return;
        }
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
        reader.readAsDataURL(file);
      });

      setFileInfo({
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
        sha256,
        sha1,
        base64,
      });
    } finally {
      setIsComputing(false);
    }
  };

  const handleCopy = async (key: string, val: string) => {
    await navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  if (!fileInfo) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-navy-900/60 p-10 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
          <Upload className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Select any file to generate SHA-256 checksum & Base64 Data URI
        </h3>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Uses your browser&apos;s native Web Crypto API · Files never leave your computer
        </p>
        <input
          ref={inputRef}
          type="file"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
          className="sr-only"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 whitespace-nowrap"
        >
          <FileCode className="h-4 w-4" aria-hidden="true" />
          {isComputing ? 'Computing...' : 'Choose File'}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">{fileInfo.name}</p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {fileInfo.size.toLocaleString()} bytes · {fileInfo.type}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFileInfo(null);
            if (inputRef.current) inputRef.current.value = '';
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Inspect Another File
        </button>
      </div>

      {[
        { key: 'sha256', label: 'SHA-256 Checksum', value: fileInfo.sha256 },
        { key: 'sha1', label: 'SHA-1 Checksum', value: fileInfo.sha1 },
      ].map((hash) => (
        <div
          key={hash.key}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{hash.label}</span>
            <button
              type="button"
              onClick={() => handleCopy(hash.key, hash.value)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-blue-500 whitespace-nowrap"
            >
              {copiedKey === hash.key ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedKey === hash.key ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p className="mt-2 break-all font-mono text-xs text-slate-900 dark:text-slate-100">{hash.value}</p>
        </div>
      ))}

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Base64 Data URI</span>
          <button
            type="button"
            onClick={() => handleCopy('base64', fileInfo.base64)}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-blue-500 whitespace-nowrap"
          >
            {copiedKey === 'base64' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedKey === 'base64' ? 'Copied' : 'Copy'}
          </button>
        </div>
        <textarea
          readOnly
          rows={4}
          value={fileInfo.base64}
          className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 p-3 font-mono text-xs text-slate-700 dark:text-slate-300"
        />
      </div>
    </div>
  );
};
