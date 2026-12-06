import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Copy, FileSearch, RotateCcw } from 'lucide-react';
import { FileDropZone } from '../components/tools/FileDropZone';
import { copyToClipboard } from '../utils/clipboard';
import { formatBytes } from '../utils/formatters';

interface ExtInfo {
  ext: string;
  name: string;
  category: string;
  mime: string;
  safety: 'Safe' | 'Caution' | 'Executable';
  description: string;
  apps: string;
}

const EXTENSION_DB: Record<string, ExtInfo> = {
  pdf: {
    ext: '.pdf',
    name: 'Portable Document Format',
    category: 'Document',
    mime: 'application/pdf',
    safety: 'Safe',
    description: 'Cross-platform fixed-layout document preserving fonts, vector graphics, and pagination.',
    apps: 'Web Browsers, Adobe Acrobat, macOS Preview',
  },
  png: {
    ext: '.png',
    name: 'Portable Network Graphics',
    category: 'Image',
    mime: 'image/png',
    safety: 'Safe',
    description: 'Lossless raster image format supporting alpha transparency.',
    apps: 'Web Browsers, Figma, Photoshop, Preview',
  },
  jpg: {
    ext: '.jpg',
    name: 'JPEG Image',
    category: 'Image',
    mime: 'image/jpeg',
    safety: 'Safe',
    description: 'Widely compatible lossy photographic image format.',
    apps: 'Web Browsers, All Image Viewers & Cameras',
  },
  jpeg: {
    ext: '.jpeg',
    name: 'JPEG Image',
    category: 'Image',
    mime: 'image/jpeg',
    safety: 'Safe',
    description: 'Standard JPEG image extension identical to .jpg.',
    apps: 'Web Browsers, All Image Viewers',
  },
  webp: {
    ext: '.webp',
    name: 'WebP Image',
    category: 'Image',
    mime: 'image/webp',
    safety: 'Safe',
    description: 'Modern web image format providing superior lossless and lossy compression.',
    apps: 'Chrome, Safari, Firefox, Edge, Photoshop',
  },
  svg: {
    ext: '.svg',
    name: 'Scalable Vector Graphics',
    category: 'Image / Vector',
    mime: 'image/svg+xml',
    safety: 'Caution',
    description: 'XML-based vector graphics format. Can embed scripts if opened directly from untrusted sources.',
    apps: 'Web Browsers, Figma, Illustrator, Inkscape',
  },
  gif: {
    ext: '.gif',
    name: 'Graphics Interchange Format',
    category: 'Image',
    mime: 'image/gif',
    safety: 'Safe',
    description: '8-bit indexed image format supporting simple frame animations.',
    apps: 'Web Browsers, Image Viewers',
  },
  csv: {
    ext: '.csv',
    name: 'Comma-Separated Values',
    category: 'Data / Spreadsheet',
    mime: 'text/csv',
    safety: 'Safe',
    description: 'Plain-text tabular data file separated by commas or semicolons.',
    apps: 'Excel, Google Sheets, LibreOffice Calc, VS Code',
  },
  json: {
    ext: '.json',
    name: 'JavaScript Object Notation',
    category: 'Data / Developer',
    mime: 'application/json',
    safety: 'Safe',
    description: 'Lightweight structured data interchange format used across APIs and configuration files.',
    apps: 'VS Code, Web Browsers, Any Text Editor',
  },
  xml: {
    ext: '.xml',
    name: 'Extensible Markup Language',
    category: 'Data / Markup',
    mime: 'application/xml',
    safety: 'Safe',
    description: 'Structured hierarchical markup used for sitemaps, feeds, and enterprise data exchange.',
    apps: 'VS Code, Web Browsers, Text Editors',
  },
  txt: {
    ext: '.txt',
    name: 'Plain Text Document',
    category: 'Text',
    mime: 'text/plain',
    safety: 'Safe',
    description: 'Unformatted plain-text document readable on every operating system.',
    apps: 'Notepad, TextEdit, VS Code',
  },
  md: {
    ext: '.md',
    name: 'Markdown Document',
    category: 'Text / Developer',
    mime: 'text/markdown',
    safety: 'Safe',
    description: 'Lightweight plain-text markup used for documentation and README files.',
    apps: 'VS Code, Obsidian, GitHub, Typora',
  },
  html: {
    ext: '.html',
    name: 'HyperText Markup Language',
    category: 'Web / Code',
    mime: 'text/html',
    safety: 'Caution',
    description: 'Web page document structure. Opening untrusted local HTML files may run embedded scripts.',
    apps: 'Web Browsers, VS Code',
  },
  css: {
    ext: '.css',
    name: 'Cascading Style Sheets',
    category: 'Web / Code',
    mime: 'text/css',
    safety: 'Safe',
    description: 'Stylesheet describing layout, colors, and typography for HTML pages.',
    apps: 'VS Code, Web Browsers',
  },
  js: {
    ext: '.js',
    name: 'JavaScript Source File',
    category: 'Code',
    mime: 'text/javascript',
    safety: 'Caution',
    description: 'Executable client or server script. Review untrusted files before running.',
    apps: 'VS Code, Node.js, Web Browsers',
  },
  ts: {
    ext: '.ts',
    name: 'TypeScript Source File',
    category: 'Code',
    mime: 'text/typescript',
    safety: 'Safe',
    description: 'Statically typed superset of JavaScript compiled into JavaScript.',
    apps: 'VS Code, WebStorm, TypeScript Compiler',
  },
  docx: {
    ext: '.docx',
    name: 'Microsoft Word Open XML Document',
    category: 'Document',
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    safety: 'Safe',
    description: 'Modern ZIP-compressed XML word processing format (macro-free).',
    apps: 'Microsoft Word, Google Docs, Apple Pages, LibreOffice',
  },
  xlsx: {
    ext: '.xlsx',
    name: 'Microsoft Excel Open XML Spreadsheet',
    category: 'Spreadsheet',
    mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    safety: 'Safe',
    description: 'Modern macro-free spreadsheet workbook format.',
    apps: 'Microsoft Excel, Google Sheets, Apple Numbers, LibreOffice',
  },
  zip: {
    ext: '.zip',
    name: 'ZIP Compressed Archive',
    category: 'Archive',
    mime: 'application/zip',
    safety: 'Caution',
    description: 'Compressed container holding one or more files. Always inspect archive contents before running extracted files.',
    apps: 'Windows Explorer, macOS Archive Utility, 7-Zip',
  },
  'tar.gz': {
    ext: '.tar.gz',
    name: 'Gzipped TAR Archive',
    category: 'Archive',
    mime: 'application/gzip',
    safety: 'Caution',
    description: 'Unix/Linux tarball compressed with gzip.',
    apps: 'tar CLI, macOS Archive Utility, 7-Zip',
  },
  mp3: {
    ext: '.mp3',
    name: 'MPEG Audio Layer III',
    category: 'Audio',
    mime: 'audio/mpeg',
    safety: 'Safe',
    description: 'Universal compressed digital audio format.',
    apps: 'VLC, Apple Music, Windows Media Player, Web Browsers',
  },
  mp4: {
    ext: '.mp4',
    name: 'MPEG-4 Video Container',
    category: 'Video',
    mime: 'video/mp4',
    safety: 'Safe',
    description: 'Standard cross-platform video container supporting H.264/H.265 and AAC audio.',
    apps: 'VLC, QuickTime, Web Browsers',
  },
  exe: {
    ext: '.exe',
    name: 'Windows Executable Binary',
    category: 'Executable',
    mime: 'application/vnd.microsoft.portable-executable',
    safety: 'Executable',
    description: 'Directly executable Windows program. Only run files from trusted, verified publishers.',
    apps: 'Microsoft Windows',
  },
  sh: {
    ext: '.sh',
    name: 'Unix Shell Script',
    category: 'Executable / Script',
    mime: 'application/x-sh',
    safety: 'Executable',
    description: 'Command-line script for bash/zsh/sh shells. Inspect contents before running.',
    apps: 'Terminal, bash, zsh, VS Code',
  },
};

function detectMagicSignature(bytes: Uint8Array): { label: string; expectedExts: string[] } | null {
  const hex = Array.from(bytes.slice(0, 12), (b) => b.toString(16).padStart(2, '0')).join('');
  if (hex.startsWith('25504446')) return { label: 'PDF Document (%PDF)', expectedExts: ['pdf'] };
  if (hex.startsWith('89504e470d0a1a0a')) return { label: 'PNG Image', expectedExts: ['png'] };
  if (hex.startsWith('ffd8ff')) return { label: 'JPEG Image', expectedExts: ['jpg', 'jpeg'] };
  if (hex.startsWith('47494638')) return { label: 'GIF Image', expectedExts: ['gif'] };
  if (hex.startsWith('52494646') && hex.slice(16, 24) === '57454250') {
    return { label: 'WebP Image (RIFF/WEBP)', expectedExts: ['webp'] };
  }
  if (hex.startsWith('504b0304')) {
    return {
      label: 'ZIP / Office Open XML Container (PK)',
      expectedExts: ['zip', 'docx', 'xlsx', 'pptx', 'jar', 'epub'],
    };
  }
  if (hex.startsWith('1f8b')) return { label: 'GZIP Compressed Data', expectedExts: ['gz', 'tar.gz'] };
  if (hex.startsWith('4d5a')) return { label: 'Windows PE Executable (MZ)', expectedExts: ['exe', 'dll'] };
  if (hex.startsWith('494433') || hex.startsWith('fffb')) {
    return { label: 'MP3 Audio', expectedExts: ['mp3'] };
  }
  if (hex.slice(8, 16) === '66747970') return { label: 'MP4 / ISO Base Media', expectedExts: ['mp4', 'm4a', 'mov'] };
  return null;
}

function extractExtension(raw: string): string {
  const clean = raw.trim().toLowerCase().split(/[\\/]/).pop() ?? '';
  if (!clean) return '';
  if (clean.endsWith('.tar.gz')) return 'tar.gz';
  const dot = clean.lastIndexOf('.');
  if (dot === -1) return clean.replace(/^\.+/, '');
  return clean.slice(dot + 1);
}

interface DroppedMeta {
  name: string;
  size: number;
  browserMime: string;
  magicHex: string;
  signature: { label: string; expectedExts: string[] } | null;
}

export const FileExtensionCheckerTool: React.FC = () => {
  const [query, setQuery] = useState<string>('report-2026.pdf');
  const [droppedFile, setDroppedFile] = useState<DroppedMeta | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const ext = useMemo(() => extractExtension(query), [query]);
  const info = ext ? EXTENSION_DB[ext] ?? null : null;

  const handleFilesSelected = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setQuery(file.name);
    const headerBuf = await file.slice(0, 16).arrayBuffer();
    const bytes = new Uint8Array(headerBuf);
    const magicHex = Array.from(bytes.slice(0, 8), (b) => b.toString(16).padStart(2, '0').toUpperCase()).join(
      ' '
    );
    setDroppedFile({
      name: file.name,
      size: file.size,
      browserMime: file.type || '(not reported by OS)',
      magicHex,
      signature: detectMagicSignature(bytes),
    });
  };

  const signatureMismatch = Boolean(
    droppedFile?.signature && ext && !droppedFile.signature.expectedExts.includes(ext)
  );

  const handleReset = () => {
    setQuery('report-2026.pdf');
    setDroppedFile(null);
  };

  const handleCopyReport = async () => {
    const lines = [
      `Input: ${query}`,
      `Extension: .${ext || '(none)'}`,
      info ? `Format: ${info.name} (${info.category})` : 'Format: Unlisted extension',
      `MIME Type: ${info?.mime ?? droppedFile?.browserMime ?? 'Unknown'}`,
      droppedFile ? `File Size: ${formatBytes(droppedFile.size)}` : '',
      droppedFile?.signature ? `Detected Magic Header: ${droppedFile.signature.label}` : '',
    ].filter(Boolean);
    const ok = await copyToClipboard(lines.join('\n'));
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-4">
          <div>
            <label htmlFor="ext-query" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Type a Filename or Extension
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="ext-query"
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setDroppedFile(null);
                }}
                placeholder="e.g., invoice.pdf, .webp, archive.tar.gz"
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['.pdf', '.webp', '.docx', '.csv', '.json', '.tar.gz', '.svg', '.exe'].map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setQuery(ex);
                  setDroppedFile(null);
                }}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-1 font-mono text-xs text-slate-700 dark:text-slate-200 hover:border-blue-500/40"
              >
                {ex}
              </button>
            ))}
          </div>

          <div className="pt-2">
            <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              Or Drop a Local File for Magic-Byte Verification
            </p>
            <FileDropZone
              id="ext-checker-drop"
              accept="*/*"
              title="Inspect local file header (first 16 bytes only)"
              subtitle="Verifies true file signature without uploading anything"
              buttonLabel="Select Any File"
              onFilesSelected={handleFilesSelected}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileSearch className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Extension & Signature Report
              </h3>
            </div>
            <button
              type="button"
              disabled={!ext}
              onClick={handleCopyReport}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Report'}
            </button>
          </div>

          {!ext ? (
            <p className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
              Enter a file extension or drop a local file to inspect its type and MIME details.
            </p>
          ) : (
            <div className="space-y-4">
              {signatureMismatch && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3.5 text-xs text-amber-800 dark:text-amber-200"
                >
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Extension Mismatch Detected!</p>
                    <p className="mt-0.5">
                      Filename ends with <span className="font-mono">.{ext}</span>, but its binary magic bytes
                      identify it as <strong>{droppedFile?.signature?.label}</strong>.
                    </p>
                  </div>
                </div>
              )}

              {droppedFile?.signature && !signatureMismatch && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 p-3 text-xs text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    Binary signature verified: <strong>{droppedFile.signature.label}</strong> matches{' '}
                    <span className="font-mono">.{ext}</span>.
                  </span>
                </div>
              )}

              <dl className="space-y-2.5 text-xs">
                <div className="flex justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-2">
                  <dt className="text-slate-500 dark:text-slate-400">Detected Extension</dt>
                  <dd className="font-mono font-bold text-blue-600 dark:text-blue-400">.{ext}</dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-2">
                  <dt className="text-slate-500 dark:text-slate-400">Format Name</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white text-right">
                    {info?.name ?? 'Custom or Specialized Extension'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-2">
                  <dt className="text-slate-500 dark:text-slate-400">Category</dt>
                  <dd className="font-medium text-slate-900 dark:text-white">
                    {info?.category ?? 'Unclassified'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-2">
                  <dt className="text-slate-500 dark:text-slate-400">Standard MIME Type</dt>
                  <dd className="font-mono text-slate-900 dark:text-white text-right break-all">
                    {info?.mime ?? droppedFile?.browserMime ?? 'application/octet-stream'}
                  </dd>
                </div>
                {info && (
                  <>
                    <div className="flex justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-2">
                      <dt className="text-slate-500 dark:text-slate-400">Risk Profile</dt>
                      <dd
                        className={`font-semibold ${
                          info.safety === 'Executable'
                            ? 'text-red-600 dark:text-red-400'
                            : info.safety === 'Caution'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {info.safety}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-2">
                      <dt className="text-slate-500 dark:text-slate-400">Common Applications</dt>
                      <dd className="text-slate-800 dark:text-slate-200 text-right">{info.apps}</dd>
                    </div>
                  </>
                )}
                {droppedFile && (
                  <>
                    <div className="flex justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-2">
                      <dt className="text-slate-500 dark:text-slate-400">Local File Size</dt>
                      <dd className="font-mono text-slate-900 dark:text-white">
                        {formatBytes(droppedFile.size)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500 dark:text-slate-400">First 8 Header Bytes (Hex)</dt>
                      <dd className="font-mono text-[11px] text-slate-700 dark:text-slate-300">
                        {droppedFile.magicHex || '(empty file)'}
                      </dd>
                    </div>
                  </>
                )}
              </dl>

              {info && (
                <p className="rounded-xl bg-slate-50 dark:bg-navy-950 p-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {info.description}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
