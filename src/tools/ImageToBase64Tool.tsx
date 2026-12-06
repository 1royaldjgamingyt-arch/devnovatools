import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import { FileDropZone } from '../components/tools/FileDropZone';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';
import { formatBytes, stripExtension } from '../utils/formatters';

type OutputStyle = 'data-uri' | 'raw' | 'html-img' | 'css-bg';

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB safe text limit

export const ImageToBase64Tool: React.FC = () => {
  const [fileMeta, setFileMeta] = useState<{
    name: string;
    size: number;
    mime: string;
    width: number;
    height: number;
    dataUri: string;
  } | null>(null);
  const [outputStyle, setOutputStyle] = useState<OutputStyle>('data-uri');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleFiles = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP, GIF, or SVG).');
      return;
    }
    if (file.size === 0) {
      setError('This image file is empty (0 bytes).');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError(
        `File is ${formatBytes(file.size)}. Please choose an image under 15 MB so the Base64 string remains fast to copy in your browser.`
      );
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUri = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUri) {
        setError('Could not encode this image to Base64.');
        return;
      }

      const img = new Image();
      img.onload = () => {
        setFileMeta({
          name: file.name,
          size: file.size,
          mime: file.type || 'image/png',
          width: img.naturalWidth,
          height: img.naturalHeight,
          dataUri,
        });
      };
      img.onerror = () => {
        setFileMeta({
          name: file.name,
          size: file.size,
          mime: file.type || 'image/png',
          width: 0,
          height: 0,
          dataUri,
        });
      };
      img.src = dataUri;
    };
    reader.onerror = () => {
      setError('Failed to read this image file from disk.');
    };
    reader.readAsDataURL(file);
  };

  const formattedOutput = useMemo(() => {
    if (!fileMeta) return '';
    const commaIdx = fileMeta.dataUri.indexOf(',');
    const rawBase64 = commaIdx >= 0 ? fileMeta.dataUri.slice(commaIdx + 1) : fileMeta.dataUri;
    const safeAlt = stripExtension(fileMeta.name).replace(/"/g, '&quot;');

    switch (outputStyle) {
      case 'raw':
        return rawBase64;
      case 'html-img':
        return `<img src="${fileMeta.dataUri}" alt="${safeAlt}"${
          fileMeta.width > 0 ? ` width="${fileMeta.width}" height="${fileMeta.height}"` : ''
        } />`;
      case 'css-bg':
        return `background-image: url("${fileMeta.dataUri}");`;
      case 'data-uri':
      default:
        return fileMeta.dataUri;
    }
  }, [fileMeta, outputStyle]);

  const handleCopy = async () => {
    if (!formattedOutput) return;
    const ok = await copyToClipboard(formattedOutput);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    if (!formattedOutput || !fileMeta) return;
    downloadTextFile(formattedOutput, `${stripExtension(fileMeta.name)}-base64.txt`);
  };

  const handleReset = () => {
    setFileMeta(null);
    setOutputStyle('data-uri');
    setError(null);
    setCopied(false);
  };

  if (!fileMeta) {
    return (
      <FileDropZone
        id="image-to-base64-input"
        accept="image/*"
        title="Drop an image here or select one to convert to Base64"
        subtitle="Supports PNG, JPG, WebP, GIF, and SVG up to 15 MB · Generates Data URI, raw Base64, HTML, and CSS snippets locally."
        buttonLabel="Select Image"
        error={error}
        onFilesSelected={handleFiles}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[240px_1fr]">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4 flex flex-col justify-between gap-4">
          <div className="flex h-44 items-center justify-center rounded-xl bg-slate-100/80 dark:bg-navy-950 p-3">
            <img
              src={fileMeta.dataUri}
              alt={`Preview of ${fileMeta.name}`}
              decoding="async"
              className="max-h-full max-w-full rounded object-contain"
            />
          </div>
          <dl className="space-y-1.5 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">File</dt>
              <dd className="truncate font-medium text-slate-900 dark:text-white">{fileMeta.name}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">Original Size</dt>
              <dd className="font-mono tabular-nums text-slate-900 dark:text-white">
                {formatBytes(fileMeta.size)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">MIME Type</dt>
              <dd className="font-mono text-slate-900 dark:text-white">{fileMeta.mime}</dd>
            </div>
            {fileMeta.width > 0 && (
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Dimensions</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-white">
                  {fileMeta.width} × {fileMeta.height}
                </dd>
              </div>
            )}
          </dl>
          <button
            type="button"
            onClick={handleReset}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Choose Another Image
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <div
              role="group"
              aria-label="Base64 output format"
              className="flex flex-wrap items-center gap-1.5"
            >
              {[
                { id: 'data-uri' as const, label: 'Data URI' },
                { id: 'raw' as const, label: 'Raw Base64' },
                { id: 'html-img' as const, label: 'HTML <img>' },
                { id: 'css-bg' as const, label: 'CSS url()' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setOutputStyle(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    outputStyle === tab.id
                      ? 'bg-blue-600/12 text-blue-700 dark:text-blue-300 border border-blue-500/30'
                      : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download .txt
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-95 whitespace-nowrap"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy Output'}
              </button>
            </div>
          </div>

          <textarea
            aria-label="Generated Base64 string"
            readOnly
            rows={10}
            value={formattedOutput}
            className="w-full flex-1 resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            <span>{formattedOutput.length.toLocaleString()} characters</span>
            <span>Encoded text size: {formatBytes(new Blob([formattedOutput]).size)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
