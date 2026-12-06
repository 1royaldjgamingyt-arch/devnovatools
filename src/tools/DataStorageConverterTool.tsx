import React from 'react';
import { SingleUnitConverter, UnitSpec } from '../components/tools/SingleUnitConverter';

// Base unit: Bytes (B)
const STORAGE_UNITS: UnitSpec[] = [
  { id: 'b', label: 'Bit', symbol: 'b', factor: 0.125 },
  { id: 'B', label: 'Byte', symbol: 'B', factor: 1 },
  { id: 'KB', label: 'Kilobyte (Decimal)', symbol: 'KB', factor: 1e3 },
  { id: 'MB', label: 'Megabyte (Decimal)', symbol: 'MB', factor: 1e6 },
  { id: 'GB', label: 'Gigabyte (Decimal)', symbol: 'GB', factor: 1e9 },
  { id: 'TB', label: 'Terabyte (Decimal)', symbol: 'TB', factor: 1e12 },
  { id: 'PB', label: 'Petabyte (Decimal)', symbol: 'PB', factor: 1e15 },
  { id: 'KiB', label: 'Kibibyte (Binary 1024)', symbol: 'KiB', factor: 1024 },
  { id: 'MiB', label: 'Mebibyte (Binary 1024²)', symbol: 'MiB', factor: 1024 ** 2 },
  { id: 'GiB', label: 'Gibibyte (Binary 1024³)', symbol: 'GiB', factor: 1024 ** 3 },
  { id: 'TiB', label: 'Tebibyte (Binary 1024⁴)', symbol: 'TiB', factor: 1024 ** 4 },
];

export const DataStorageConverterTool: React.FC = () => (
  <SingleUnitConverter
    units={STORAGE_UNITS}
    defaultFrom="GB"
    defaultTo="GiB"
    defaultValue="512"
    quickValues={[1, 64, 256, 512, 1024]}
    formulaNote={() =>
      'Decimal SI units use powers of 1,000 (1 GB = 1,000 MB). Binary IEC units use powers of 1,024 (1 GiB = 1,024 MiB).'
    }
  />
);
