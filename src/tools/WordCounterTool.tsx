import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileText, Trash2 } from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';

const SAMPLE_TEXT = `DevNovaTools brings essential online utilities into one fast, privacy-first workspace. Whether you are editing an article in London, preparing a report in Toronto, compressing images in New York, or formatting API payloads in Sydney, every tool works immediately in your browser with zero registration.

Paste any draft here to inspect exact word count, character totals, sentences, paragraphs, estimated reading time, and keyword density locally on your device.`;

function formatDuration(words: number, wpm: number): string {
  if (words === 0) return '0 min';
  const totalSeconds = Math.max(1, Math.round((words / wpm) * 60));
  if (totalSeconds < 60) {
    return `~${totalSeconds} sec`;
  }
  const minutes = Math.ceil(totalSeconds / 60);
  return `~${minutes} min`;
}

export const WordCounterTool: React.FC = () => {
  const [text, setText] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;
    const charCount = text.length;
    const charNoSpaces = text.replace(/\s/g, '').length;

    // Count sentences cleanly without splitting decimals like 3.14
    const sentences = trimmed
      ? trimmed
          .replace(/(\d)\.(\d)/g, '$1_$2')
          .split(/[.!?]+(?:\s+|$)/)
          .filter((s) => s.trim().length > 0).length
      : 0;

    // Count non-empty paragraphs separated by one or more line breaks
    const paragraphs = trimmed
      ? trimmed.split(/\r?\n+/).filter((p) => p.trim().length > 0).length
      : 0;

    const readingTime = formatDuration(wordCount, 200);
    const speakingTime = formatDuration(wordCount, 130);

    const stopWords = new Set([
      'the', 'and', 'for', 'that', 'with', 'this', 'from', 'are', 'your', 'you', 'have', 'not',
      'but', 'all', 'can', 'one', 'into', 'our', 'will', 'was', 'were', 'has', 'had', 'its',
      'they', 'their', 'there', 'which', 'when', 'where', 'what', 'about', 'any',
    ]);
    const freqMap: Record<string, number> = {};
    for (const raw of words) {
      const clean = raw.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
      if (clean.length >= 3 && !stopWords.has(clean)) {
        freqMap[clean] = (freqMap[clean] || 0) + 1;
      }
    }

    const topKeywords = Object.entries(freqMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([word, count]) => ({
        word,
        count,
        density: wordCount > 0 ? ((count / wordCount) * 100).toFixed(1) : '0.0',
      }));

    return {
      wordCount,
      charCount,
      charNoSpaces,
      sentences,
      paragraphs,
      readingTime,
      speakingTime,
      topKeywords,
    };
  }, [text]);

  const handleCopy = async () => {
    if (!text) return;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    if (!text) return;
    downloadTextFile(text, 'devnovatools-text.txt');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Words', value: stats.wordCount.toLocaleString() },
          { label: 'Characters', value: stats.charCount.toLocaleString() },
          { label: 'No Spaces', value: stats.charNoSpaces.toLocaleString() },
          { label: 'Sentences', value: stats.sentences.toLocaleString() },
          { label: 'Paragraphs', value: stats.paragraphs.toLocaleString() },
          { label: 'Read Time', value: stats.readingTime },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
            <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="word-counter-textarea" className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Paste or type your text
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setText(SAMPLE_TEXT)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              Load Sample
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!text}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-40 whitespace-nowrap"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!text}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-40 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download
            </button>
            <button
              type="button"
              onClick={() => setText('')}
              disabled={!text}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-40 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>

        <textarea
          id="word-counter-textarea"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={9}
          placeholder="Start typing or paste your essay, blog post, or notes here..."
          className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-4 text-sm leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>Estimated speaking time: {stats.speakingTime} (130 wpm)</span>
          <span>Reading pace benchmark: 200 words/min</span>
        </div>
      </div>

      {stats.topKeywords.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Top Keyword Density
          </h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="pb-2 font-medium">Keyword</th>
                  <th className="pb-2 text-right font-medium">Count</th>
                  <th className="pb-2 text-right font-medium">Density</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {stats.topKeywords.map((item) => (
                  <tr key={item.word}>
                    <td className="py-2 font-medium text-slate-800 dark:text-slate-200">{item.word}</td>
                    <td className="py-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {item.count}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums text-blue-600 dark:text-blue-400">
                      {item.density}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
