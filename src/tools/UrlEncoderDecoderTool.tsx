import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Link,
  Trash2,
} from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';

type UrlMode = 'encode' | 'decode';
type ScopeMode = 'component' | 'full-uri';

const SAMPLE_COMPONENT = 'https://devnovatools.com/search?q=image compressor & pdf&region=US/UK#top';

function diagnoseMalformedPercentSequence(source: string): string {
  const badToken = source.match(/%(?![0-9a-fA-F]{2}).{0,2}/);
  if (badToken) {
    return `Malformed percent-encoding sequence "${badToken[0]}". Each "%" must be followed by two hexadecimal digits (for example "%20" for a space or "%25" for a literal "%").`;
  }
  return 'Invalid UTF-8 byte sequence inside percent-encoded URL. Verify the encoded bytes are complete.';
}

export const UrlEncoderDecoderTool: React.FC = () => {
  const [mode, setMode] = useState<UrlMode>('encode');
  const [scope, setScope] = useState<ScopeMode>('component');
  const [plusForSpace, setPlusForSpace] = useState<boolean>(false);
  const [input, setInput] = useState<string>(SAMPLE_COMPONENT);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    if (!input) return { output: '', error: null as string | null };
    try {
      if (mode === 'encode') {
        let encoded = scope === 'component' ? encodeURIComponent(input) : encodeURI(input);
        if (plusForSpace) {
          encoded = encoded.replace(/%20/g, '+');
        }
        return { output: encoded, error: null };
      }

      const prepared = plusForSpace ? input.replace(/\+/g, '%20') : input;
      const decoded = scope === 'component' ? decodeURIComponent(prepared) : decodeURI(prepared);
      return { output: decoded, error: null };
    } catch {
      return {
        output: '',
        error: diagnoseMalformedPercentSequence(input),
      };
    }
  }, [input, mode, scope, plusForSpace]);

  // Optional URL inspector when the active readable text is a valid http(s) URL
  const parsedUrl = useMemo(() => {
    const candidate = mode === 'encode' ? input.trim() : result.output.trim();
    if (!candidate || !/^https?:\/\//i.test(candidate)) return null;
    try {
      const parsed = new URL(candidate);
      return {
        origin: parsed.origin,
        pathname: parsed.pathname,
        params: Array.from(parsed.searchParams.entries()),
        hash: parsed.hash,
      };
    } catch {
      return null;
    }
  }, [input, mode, result.output]);

  const handleSwap = () => {
    if (result.error || !result.output) return;
    setMode((prev) => (prev === 'encode' ? 'decode' : 'encode'));
    setInput(result.output);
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
    downloadTextFile(result.output, mode === 'encode' ? 'encoded-url.txt' : 'decoded-url.txt');
  };

  const handleLoadSample = () => {
    if (mode === 'encode') {
      setInput(SAMPLE_COMPONENT);
    } else {
      let encoded =
        scope === 'component' ? encodeURIComponent(SAMPLE_COMPONENT) : encodeURI(SAMPLE_COMPONENT);
      if (plusForSpace) encoded = encoded.replace(/%20/g, '+');
      setInput(encoded);
    }
  };

  return (
    <div className="space-y-5">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="URL action mode"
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
              Encode URL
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
              Decode URL
            </button>
          </div>

          <select
            aria-label="Encoding scope"
            value={scope}
            onChange={(e) => setScope(e.target.value as ScopeMode)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200"
          >
            <option value="component">Query / Component (encodeURIComponent)</option>
            <option value="full-uri">Full URL Preserve Structure (encodeURI)</option>
          </select>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={plusForSpace}
              onChange={(e) => setPlusForSpace(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Treat spaces as +
          </label>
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
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
          >
            <Link className="h-3.5 w-3.5" aria-hidden="true" />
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

      {/* Input / Output Panels */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <div className="mb-2.5 flex items-center justify-between text-xs">
            <label htmlFor="url-input" className="font-semibold text-slate-700 dark:text-slate-200">
              {mode === 'encode' ? 'Raw URL or Query Value' : 'Percent-Encoded URL'}
            </label>
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {input.length.toLocaleString()} chars
            </span>
          </div>
          <textarea
            id="url-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={7}
            spellCheck={false}
            placeholder={
              mode === 'encode'
                ? 'Paste a URL or parameter containing spaces, &, ?, =, or Unicode...'
                : 'Paste an encoded URL like https%3A%2F%2Fexample.com...'
            }
            className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-sm leading-relaxed text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <label htmlFor="url-output" className="font-semibold text-slate-700 dark:text-slate-200">
              {mode === 'encode' ? 'Encoded Result' : 'Decoded Result'}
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
            id="url-output"
            readOnly
            value={result.error ? '' : result.output}
            rows={7}
            placeholder="Converted URL will appear here..."
            className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-sm leading-relaxed text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Validation Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 px-4 py-3 text-xs">
        {!input ? (
          <span className="text-slate-500 dark:text-slate-400">
            Enter a URL or query parameter above to encode or decode immediately.
          </span>
        ) : result.error ? (
          <span role="alert" className="inline-flex items-start gap-1.5 font-medium text-red-600 dark:text-red-400">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{result.error}</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {mode === 'encode'
              ? `Encoded using ${scope === 'component' ? 'encodeURIComponent' : 'encodeURI'}`
              : 'Decoded cleanly with UTF-8 special character support'}
          </span>
        )}
        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
          {result.output.length.toLocaleString()} output chars
        </span>
      </div>

      {/* URL Component Inspector */}
      {parsedUrl && !result.error && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Detected URL Breakdown
          </h3>
          <dl className="mt-3 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3">
            <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-950/60 p-3">
              <dt className="text-slate-500 dark:text-slate-400">Origin</dt>
              <dd className="mt-1 break-all font-mono font-medium text-slate-900 dark:text-white">
                {parsedUrl.origin}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-950/60 p-3">
              <dt className="text-slate-500 dark:text-slate-400">Path</dt>
              <dd className="mt-1 break-all font-mono font-medium text-slate-900 dark:text-white">
                {parsedUrl.pathname}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-950/60 p-3">
              <dt className="text-slate-500 dark:text-slate-400">Hash / Fragment</dt>
              <dd className="mt-1 break-all font-mono font-medium text-slate-900 dark:text-white">
                {parsedUrl.hash || 'None'}
              </dd>
            </div>
          </dl>
          {parsedUrl.params.length > 0 && (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="pb-2 pr-4 font-medium">Query Key</th>
                    <th className="pb-2 font-medium">Decoded Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono">
                  {parsedUrl.params.map(([k, v], idx) => (
                    <tr key={`${k}-${idx}`}>
                      <td className="py-2 pr-4 font-semibold text-blue-600 dark:text-blue-400">{k}</td>
                      <td className="py-2 break-all text-slate-800 dark:text-slate-200">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
