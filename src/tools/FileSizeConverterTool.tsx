import React from 'react';
import { SingleUnitConverter, UnitSpec } from '../components/tools/SingleUnitConverter';

const FILE_SIZE_UNITS: UnitSpec[] = [
  { id: 'B', label: 'Byte', symbol: 'B', factor: 1 },
  { id: 'KB', label: 'Kilobyte (1,000 B)', symbol: 'KB', factor: 1e3 },
  { id: 'MB', label: 'Megabyte (1,000 KB)', symbol: 'MB', factor: 1e6 },
  { id: 'GB', label: 'Gigabyte (1,000 MB)', symbol: 'GB', factor: 1e9 },
  { id: 'TB', label: 'Terabyte (1,000 GB)', symbol: 'TB', factor: 1e12 },
  { id: 'KiB', label: 'Kibibyte (1,024 B)', symbol: 'KiB', factor: 1024 },
  { id: 'MiB', label: 'Mebibyte (1,024 KiB)', symbol: 'MiB', factor: 1024 ** 2 },
  { id: 'GiB', label: 'Gibibyte (1,024 MiB)', symbol: 'GiB', factor: 1024 ** 3 },
  { id: 'TiB', label: 'Tebibyte (1,024 GiB)', symbol: 'TiB', factor: 1024 ** 4 },
  { id: 'b', label: 'Bit', symbol: 'b', factor: 0.125 },
];

const TRANSFER_SPEEDS = [
  { label: '10 Mbps (Basic DSL)', mbps: 10 },
  { label: '50 Mbps (Home Broadband)', mbps: 50 },
  { label: '100 Mbps (Fast Fiber)', mbps: 100 },
  { label: '500 Mbps (5G / Cable)', mbps: 500 },
  { label: '1 Gbps (Gigabit Ethernet)', mbps: 1000 },
  { label: '10 Gbps (Data Center)', mbps: 10000 },
];

function formatTransferDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0s';
  if (seconds < 0.01) return '< 0.01s';
  if (seconds < 60) return `${seconds.toFixed(2)}s`;
  const totalSec = Math.round(seconds);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  return `${m}m ${s}s`;
}

export const FileSizeConverterTool: React.FC = () => (
  <SingleUnitConverter
    units={FILE_SIZE_UNITS}
    defaultFrom="MB"
    defaultTo="MiB"
    defaultValue="500"
    quickValues={[1, 25, 100, 500, 4096]}
    formulaNote={() =>
      'Operating systems often show binary sizes (MiB/GiB = 1,024-based), while storage drives and email limits use decimal sizes (MB/GB = 1,000-based).'
    }
    extraPanel={(bytes) => {
      const totalBits = bytes * 8;
      return (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
            Estimated File Transfer Times (Theoretical Line Speed)
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {TRANSFER_SPEEDS.map((tier) => {
              const sec = totalBits / (tier.mbps * 1e6);
              return (
                <div
                  key={tier.label}
                  className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5"
                >
                  <span className="text-xs text-slate-600 dark:text-slate-300">{tier.label}</span>
                  <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                    {formatTransferDuration(sec)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }}
  />
);
