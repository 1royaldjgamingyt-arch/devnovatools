import React, { useRef, useState } from 'react';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { Download, FileText, RotateCcw, Trash2, Upload } from 'lucide-react';
import { downloadBlob, formatBytes } from '../utils/formatters';

const SAMPLE_TEXT = `Project Brief — Quarterly Operations Review

Executive Summary
This document was generated directly inside your browser using DevNovaTools with zero server uploads and no watermarks.

Key Highlights:
1. Client-side PDF creation keeps confidential notes and drafts strictly on your local device.
2. Automatic word wrapping and multi-page pagination ensure clean, readable margins on both A4 and US Letter paper.
3. Choose between Helvetica, Times Roman, and Courier fonts to match reports, letters, or technical logs.`;

type PageSizeOption = 'a4' | 'letter';
type FontOption = 'helvetica' | 'times' | 'courier';

/** Replace common Unicode punctuation outside WinAnsi so pdf-lib standard fonts never throw. */
function sanitizeWinAnsi(input: string): string {
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '*')
    .replace(/\u00A0/g, ' ')
    .replace(/\t/g, '    ')
    .replace(/[^\x20-\x7E\xA0-\xFF\r\n]/g, '?');
}

export const TextToPdfTool: React.FC = () => {
  const [title, setTitle] = useState<string>('Quarterly Operations Review');
  const [content, setContent] = useState<string>(SAMPLE_TEXT);
  const [pageSize, setPageSize] = useState<PageSizeOption>('a4');
  const [fontChoice, setFontChoice] = useState<FontOption>('helvetica');
  const [fontSize, setFontSize] = useState<number>(11);
  const [includePageNums, setIncludePageNums] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<{ pages: number; size: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImportText = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Please select a text file under 5 MB.');
      return;
    }
    setError(null);
    const text = await file.text();
    setContent(text);
    setTitle(file.name.replace(/\.[^/.]+$/, ''));
    e.target.value = '';
  };

  const handleGeneratePdf = async () => {
    if (!content.trim()) {
      setError('Please enter some text before generating a PDF.');
      return;
    }
    setError(null);
    setIsGenerating(true);

    try {
      const pdfDoc = await PDFDocument.create();
      const safeTitle = sanitizeWinAnsi(title.trim());
      if (safeTitle) pdfDoc.setTitle(safeTitle);
      pdfDoc.setCreator('DevNovaTools');

      const regularFontKey =
        fontChoice === 'times'
          ? StandardFonts.TimesRoman
          : fontChoice === 'courier'
          ? StandardFonts.Courier
          : StandardFonts.Helvetica;
      const boldFontKey =
        fontChoice === 'times'
          ? StandardFonts.TimesRomanBold
          : fontChoice === 'courier'
          ? StandardFonts.CourierBold
          : StandardFonts.HelveticaBold;

      const font = await pdfDoc.embedFont(regularFontKey);
      const boldFont = await pdfDoc.embedFont(boldFontKey);

      const dims: [number, number] = pageSize === 'a4' ? [595.28, 841.89] : [612, 792];
      const [pageWidth, pageHeight] = dims;
      const margin = 54;
      const maxWidth = pageWidth - margin * 2;
      const lineHeight = fontSize * 1.48;

      const wrapParagraph = (para: string): string[] => {
        if (!para.trim()) return [''];
        const words = para.split(/\s+/);
        const wrapped: string[] = [];
        let current = '';

        for (const word of words) {
          const test = current ? `${current} ${word}` : word;
          if (font.widthOfTextAtSize(test, fontSize) <= maxWidth) {
            current = test;
          } else {
            if (current) wrapped.push(current);
            // Break overlong single word if wider than page
            if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
              let chunk = '';
              for (const ch of word) {
                if (font.widthOfTextAtSize(chunk + ch, fontSize) > maxWidth && chunk) {
                  wrapped.push(chunk);
                  chunk = ch;
                } else {
                  chunk += ch;
                }
              }
              current = chunk;
            } else {
              current = word;
            }
          }
        }
        if (current) wrapped.push(current);
        return wrapped;
      };

      const safeBody = sanitizeWinAnsi(content).replace(/\r\n/g, '\n');
      const allLines: string[] = [];
      for (const rawLine of safeBody.split('\n')) {
        allLines.push(...wrapParagraph(rawLine));
      }

      let page = pdfDoc.addPage(dims);
      let cursorY = pageHeight - margin;

      if (safeTitle) {
        const titleSize = Math.min(20, fontSize + 6);
        page.drawText(safeTitle, {
          x: margin,
          y: cursorY - titleSize,
          size: titleSize,
          font: boldFont,
          color: rgb(0.08, 0.12, 0.22),
        });
        cursorY -= titleSize + 16;
        page.drawLine({
          start: { x: margin, y: cursorY + 6 },
          end: { x: pageWidth - margin, y: cursorY + 6 },
          thickness: 0.75,
          color: rgb(0.82, 0.85, 0.9),
        });
        cursorY -= 12;
      }

      const bottomLimit = margin + (includePageNums ? 20 : 0);

      for (const line of allLines) {
        if (cursorY - lineHeight < bottomLimit) {
          page = pdfDoc.addPage(dims);
          cursorY = pageHeight - margin;
        }
        if (line) {
          page.drawText(line, {
            x: margin,
            y: cursorY - fontSize,
            size: fontSize,
            font,
            color: rgb(0.12, 0.16, 0.24),
          });
        }
        cursorY -= lineHeight;
      }

      const pages = pdfDoc.getPages();
      if (includePageNums) {
        pages.forEach((p, idx) => {
          const footer = `Page ${idx + 1} of ${pages.length}`;
          const footerWidth = font.widthOfTextAtSize(footer, 9);
          p.drawText(footer, {
            x: (pageWidth - footerWidth) / 2,
            y: margin * 0.5,
            size: 9,
            font,
            color: rgb(0.45, 0.5, 0.58),
          });
        });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
      const filename = `${(safeTitle || 'document').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`;
      downloadBlob(blob, filename);
      setLastResult({ pages: pages.length, size: blob.size });
    } catch {
      setError('Unable to generate PDF. Please check your text and try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setTitle('Quarterly Operations Review');
    setContent(SAMPLE_TEXT);
    setPageSize('a4');
    setFontChoice('helvetica');
    setFontSize(11);
    setIncludePageNums(true);
    setError(null);
    setLastResult(null);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <label htmlFor="t2p-title" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Document Title (Optional)
            </label>
            <input
              id="t2p-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Document heading..."
              className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="t2p-size" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Paper Size
            </label>
            <select
              id="t2p-size"
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value as PageSizeOption)}
              className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            >
              <option value="a4">A4 (210 × 297 mm)</option>
              <option value="letter">US Letter (8.5 × 11 in)</option>
            </select>
          </div>

          <div>
            <label htmlFor="t2p-font" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Font Family
            </label>
            <select
              id="t2p-font"
              value={fontChoice}
              onChange={(e) => setFontChoice(e.target.value as FontOption)}
              className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            >
              <option value="helvetica">Helvetica (Sans-serif)</option>
              <option value="times">Times Roman (Serif)</option>
              <option value="courier">Courier (Monospace)</option>
            </select>
          </div>

          <div>
            <label htmlFor="t2p-pt" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Font Size ({fontSize} pt)
            </label>
            <input
              id="t2p-pt"
              type="range"
              min={9}
              max={18}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="mt-2.5 w-full accent-blue-600"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="t2p-body" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Document Text Content ({content.length.toLocaleString()} characters)
            </label>
            <div className="flex items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept=".txt,.md,.log,.csv,text/plain"
                onChange={handleImportText}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <Upload className="h-3.5 w-3.5" />
                Import .txt
              </button>
              <button
                type="button"
                onClick={() => {
                  setContent('');
                  setTitle('');
                  setLastResult(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Sample
              </button>
            </div>
          </div>
          <textarea
            id="t2p-body"
            rows={11}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write or paste your document text here..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-4 text-sm leading-relaxed text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includePageNums}
              onChange={(e) => setIncludePageNums(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Add centered page numbers
          </label>

          <div className="flex flex-wrap items-center gap-3">
            {lastResult && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <FileText className="h-3.5 w-3.5" />
                Saved {lastResult.pages} page{lastResult.pages === 1 ? '' : 's'} (
                {formatBytes(lastResult.size)})
              </span>
            )}
            <button
              type="button"
              disabled={isGenerating || !content.trim()}
              onClick={handleGeneratePdf}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-40 transition-opacity"
            >
              <Download className="h-4 w-4" />
              {isGenerating ? 'Building PDF...' : 'Generate & Download PDF'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
