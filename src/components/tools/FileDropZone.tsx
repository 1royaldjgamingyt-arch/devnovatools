import React, { useRef, useState } from 'react';
import { AlertCircle, Upload } from 'lucide-react';

interface FileDropZoneProps {
  id: string;
  accept: string;
  multiple?: boolean;
  title: string;
  subtitle: string;
  buttonLabel: string;
  error?: string | null;
  onFilesSelected: (files: File[]) => void;
}

export const FileDropZone: React.FC<FileDropZoneProps> = ({
  id,
  accept,
  multiple = false,
  title,
  subtitle,
  buttonLabel,
  error,
  onFilesSelected,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleList = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    onFilesSelected(Array.from(fileList));
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleList(e.dataTransfer.files);
      }}
      className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 sm:p-10 text-center transition-colors ${
        isDragging
          ? 'border-blue-500 bg-blue-500/5'
          : 'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-navy-900/60 hover:border-blue-500/60'
      }`}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
        <Upload className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h2>
      <p className="mt-1.5 max-w-lg text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => handleList(e.target.files)}
        className="sr-only"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 whitespace-nowrap"
      >
        {buttonLabel}
      </button>
      {error && (
        <p
          role="alert"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-red-600 dark:text-red-400"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
};
